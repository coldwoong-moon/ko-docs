<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_07.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.7 변경 이력

## 0.7.11

릴리스 날짜 없음

### orm

- **[orm] [bug]**

  리스트 계측이 `[0:0]`의 setslice를 올바르게 표현하지 못하던 버그를 수정했습니다. 특히 연관 프록시와 함께 `insert(0, item)`을 사용할 때 발생할 수 있었습니다. Python 컬렉션의 어떤 특이점 때문에 이 문제는 Python 2보다 Python 3에서 훨씬 더 자주 발생했습니다.

  참고: [#2807](https://www.sqlalchemy.org/trac/ticket/2807)
- **[orm] [bug]**

  `SubClass`가 `BaseClass`의 조인 상속인 `query(SubClass).options(subqueryload(Baseclass.attrname))` 형태의 쿼리가 어트리뷰트 로드 시 서브쿼리 안에 `JOIN`을 적용하지 못하여 카테시안 곱을 생성하던 버그를 수정했습니다. 추가 행은 그냥 무시되므로 채워진 결과는 대체로 올바른 편이었고, 따라서 이 문제는 그 외에는 올바르게 동작하는 애플리케이션에서 성능 저하로 나타날 수 있습니다.

  참고: [#2699](https://www.sqlalchemy.org/trac/ticket/2699)
- **[orm] [bug]**

  두 테이블 사이에 ForeignKey 제약 조건이 설정되어 있지 않은 경우, 조인 상속 서브클래스가 부모 테이블보다 먼저 “하위” 테이블의 행을 삽입할 수 있던 작업 단위의 버그를 수정했습니다.

  참고: [#2689](https://www.sqlalchemy.org/trac/ticket/2689)
- **[orm] [bug]**

  ”backref 루프”가 감지될 때, 즉 어트리뷰트 이벤트가 다른 두 어트리뷰트 사이에서 끝없는 양방향 할당을 유발할 때 발생하는 오류 메시지를 개선했습니다. 이 상황은 잘못된 타입의 객체를 할당할 때뿐만 아니라 어트리뷰트가 기존 backref 쌍으로 backref되도록 잘못 구성된 경우에도 발생할 수 있습니다.

  참고: [#2674](https://www.sqlalchemy.org/trac/ticket/2674)
- **[orm] [bug]**

  기존 프로퍼티를 교체하는 MapperProperty가 매퍼에 할당될 때, 해당 프로퍼티가 일반 열 기반 프로퍼티가 아니면 경고가 발생합니다. 관계 프로퍼티의 교체가 의도된 경우는 드물며(있기는 할까요?) 보통 매퍼의 잘못된 구성을 의미합니다. 상속 관계에서 backref가 기존 backref 위에 자신을 구성하는 경우에도 경고합니다(0.8에서는 오류입니다).

  참고: [#2674](https://www.sqlalchemy.org/trac/ticket/2674)

### engine

- **[engine] [bug]**

  `make_url()` 함수가 사용하는 정규식이 이제 대괄호로 둘러싸인 경우 등의 ipv6 주소를 파싱합니다.

  참고: [#2851](https://www.sqlalchemy.org/trac/ticket/2851)

### sql

- **[sql] [bug]**

  CTE가 여러 FROM 절에서 참조될 때 이름이 제대로 인용되지 않을 수 있던, 0.7.9부터 존재한 회귀를 수정했습니다.

  참고: [#2801](https://www.sqlalchemy.org/trac/ticket/2801)
- **[sql] [bug] [cte]**

  CTE가 `alias()` 구성 요소로만 사용된 경우 WITH 키워드를 사용해 렌더링되지 않던 공통 테이블 표현식(CTE) 시스템의 버그를 수정했습니다.

  참고: [#2783](https://www.sqlalchemy.org/trac/ticket/2783)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 “quote” 플래그가 전파되지 않던 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") DDL의 버그를 수정했습니다.

  참고: [#2784](https://www.sqlalchemy.org/trac/ticket/2784)

### postgresql

- **[postgresql] [feature]**

  PostgreSQL의 전통적인 SUBSTRING 함수 구문 지원을 추가했습니다. 일반 `func.substring()`을 사용하면 “SUBSTRING(x FROM y FOR z)”로 렌더링됩니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2676](https://www.sqlalchemy.org/trac/ticket/2676)

### mysql

- **[mysql] [bug]**

  버전 5.5, 5.6의 MySQL 예약어를 업데이트했습니다. Hanno Schlichting님 제공.

  참고: [#2791](https://www.sqlalchemy.org/trac/ticket/2791)

### tests

- **[tests] [bug]**

  일부 linux 플랫폼에서 동작하지 않던 test_execute의 “logging” 임포트를 수정했습니다.

  참고: [#2669](https://www.sqlalchemy.org/trac/ticket/2669), [pull request 41](https://github.com/sqlalchemy/sqlalchemy/pull/41)

## 0.7.10

릴리스: Thu Feb 7 2013

### orm

- **[orm] [bug]**

  임의 개수의 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 객체를 생성하면 발생할 수 있던 잠재적인 메모리 누수를 수정했습니다. sessionmaker가 생성한 익명 서브클래스는 참조가 해제되어도 event 패키지에 남아 있는 클래스 수준 참조 때문에 가비지 컬렉션되지 않았습니다. 이 문제는 이벤트 디스패처와 함께 임시 서브클래스를 사용하는 모든 사용자 정의 시스템에도 해당합니다.

  참고: [#2650](https://www.sqlalchemy.org/trac/ticket/2650)
- **[orm] [bug]**

  [`Query.merge_result()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.merge_result "sqlalchemy.orm.Query.merge_result")가 이제 엔터티가 `None`일 수 있는 외부 조인의 행을 오류를 던지지 않고 로드할 수 있습니다.

  참고: [#2640](https://www.sqlalchemy.org/trac/ticket/2640)
- **[orm] [bug]**

  [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입은 코드가 그런 의도를 나타내는 것처럼 보였음에도 [`MutableBase.coerce()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드를 사용할 수 없었습니다. 이제 이것이 동작하며 간단한 예제를 추가했습니다. 부수적으로 이 이벤트 핸들러의 작동 방식이 변경되어, 새로운 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입이 더 이상 타입별 전역 이벤트 핸들러를 추가하지 않습니다. 0.8.0b2에도 포함됩니다.

  참고: [#2624](https://www.sqlalchemy.org/trac/ticket/2624)
- **[orm] [bug]**

  아이덴티티 맵에서 삭제된 객체를 같은 기본 키를 가진 다른 객체로 교체할 때, 교체된 기본 키가 작업 단위가 설정하지 않은 INSERT 문이나 다른 인스턴스의 기본 키 전환을 통해 설정된 경우 rollback()에서 “conflicting state” 오류가 발생하던 세션 관리 버그를 수정했습니다.

  참고: [#2583](https://www.sqlalchemy.org/trac/ticket/2583)

### engine

- **[engine] [bug]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")가 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 주어진 경우 해당 연결의 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 두 번째 연결을 열지 않고 주어진 연결을 올바르게 사용하도록 수정했습니다.

  참고: [#2604](https://www.sqlalchemy.org/trac/ticket/2604)

### sql

- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 `__repr__` 조정을 0.7로 백포트했습니다. 이로써 [`PickleType`](../core/type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")이 깔끔한 `repr()`을 생성하여 Alembic에 도움이 됩니다.

  참고: [#2584](https://www.sqlalchemy.org/trac/ticket/2584), [#2594](https://www.sqlalchemy.org/trac/ticket/2594)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 외래 키와 열의 대체 “.key” 이름이 모두 있으면 [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata")가 실패하던 버그를 수정했습니다.

  참고: [#2643](https://www.sqlalchemy.org/trac/ticket/2643)
- **[sql] [bug]**

  ”for_update=True” 플래그를 전달하지 않고 server_onupdate=<FetchedValue|DefaultClause>를 사용하면 기본값 객체가 server_default에 적용되어 기존 내용을 덮어쓰던 버그를 수정했습니다. 이 사용법에는 명시적인 for_update=True 인수가 필요하지 않아야 하므로(특히 문서에 이를 사용하지 않는 예제가 있기 때문에), 플래그가 해당 인수에 대응하는 값으로 설정되어 있지 않으면 이제 내부적으로 주어진 기본값 객체의 복사본을 사용하여 처리합니다.

  참고: [#2631](https://www.sqlalchemy.org/trac/ticket/2631)
- **[sql] [gae] [mysql]**

  개발 플랫폼과 운영 플랫폼 모두에서 동작하도록 rdbms_apiproxy와 rdbms_googleapi 중 하나의 임포트를 시도하는 조건부 임포트를 `gaerdbms` 방언에 추가했습니다. 또한 이제 `instance` 어트리뷰트를 따릅니다. Sean Lynch님 제공. 사용자 이름/비밀번호를 허용하는 개선과 오류 코드 해석 수정도 0.8에서 백포트했습니다.

  참고: [#2649](https://www.sqlalchemy.org/trac/ticket/2649)

### mysql

- **[mysql] [feature]**

  OurSQL 방언에 “raise_on_warnings” 플래그를 추가했습니다.

  참고: [#2523](https://www.sqlalchemy.org/trac/ticket/2523)
- **[mysql] [feature]**

  MySQLdb 방언에 “read_timeout” 플래그를 추가했습니다.

  참고: [#2554](https://www.sqlalchemy.org/trac/ticket/2554)

### sqlite

- **[sqlite] [bug]**

  외래 키를 리플렉션할 때 레거시 SQLite 인용 문자를 가로채도록, 0.7.9에서 릴리스된 이 SQLite 관련 문제를 추가로 조정했습니다. 큰따옴표뿐만 아니라 대괄호, 백틱, 작은따옴표 같은 다른 인용 문자도 이제 가로챕니다.

  참고: [#2568](https://www.sqlalchemy.org/trac/ticket/2568)

### mssql

- **[mssql] [bug]**

  소유 Table에 “schema”를 사용하면서 Column에 “key”를 사용하면, MSSQL 방언의 “스키마 렌더링” 로직이 .key를 고려하지 않아 결과 행을 찾지 못하던 버그를 수정했습니다.
- **[mssql] [bug]**

  mssql 정보 스키마의 불필요한 .decode() 호출을 Py3K 조건문으로 감싸 Py3k에서의 리플렉션을 수정했습니다.

  참고: [#2638](https://www.sqlalchemy.org/trac/ticket/2638)

### oracle

- **[oracle] [bug]**

  Oracle LONG 타입은 길이 제한이 없는 텍스트 타입이지만 결과 행이 반환될 때 cx_Oracle.LOB 타입을 사용하지 않는 것으로 보이므로, LONG에 cx_Oracle.LOB 필터링이 적용되지 않도록 방언을 고쳤습니다.

  참고: [#2620](https://www.sqlalchemy.org/trac/ticket/2620)
- **[oracle] [bug]**

  cx_Oracle과 함께 `.prepare()`를 사용하는 방식을 고쳐, 반환 값이 `False`이면 `connection.commit()`을 호출하지 않게 하여 “no transaction” 오류를 피합니다. 이제 2단계 트랜잭션이 SQLAlchemy와 cx_oracle에서 기초적인 수준으로 동작하는 것을 확인했지만, 드라이버에서 관찰된 주의 사항의 영향을 받습니다. 자세한 내용은 문서를 확인하세요.

  참고: [#2611](https://www.sqlalchemy.org/trac/ticket/2611)
- **[oracle] [bug]**

  setinputsizes() 단계에서 제외되는 cx_oracle 타입 목록이 STRING과 UNICODE만 포함하도록 변경했습니다. CLOB과 NCLOB은 제거되었습니다. 이는 executemany() 호출에서 깨지는 cx_oracle 동작을 우회하기 위한 것입니다. 0.8에서도 같은 변경이 적용되지만 exclude_setinputsizes 인수로 구성할 수도 있습니다.

  참고: [#2561](https://www.sqlalchemy.org/trac/ticket/2561)

## 0.7.9

릴리스: Mon Oct 01 2012

### orm

- **[orm] [bug]**

  슈퍼클래스의 “type” 어트리뷰트가 서브클래스에서 “reserved for base” 오류 메시지를 생성하도록 재정의되지 않고 대신 아무 일도 하지 않는 어트리뷰트가 놓이던, 주로 새로운 AbstractConcreteBase 헬퍼에 국한된 버그를 수정했습니다. 이는 ConcreteBase를 사용하는 경우나, 명시적으로 재정의하지 않는 한 다형성 기반의 “type” 열이 서브클래스에서 명시적으로 비활성화되는 기존 방식 구체 매핑의 모든 동작과 일관되지 않았습니다.
- **[orm] [bug]**

  lazy=’dynamic’을 uselist=False와 함께 사용하면 경고가 발생합니다. 0.8에서는 예외가 발생합니다.
- **[orm] [bug]**

  관련 객체 할당에서의 사용자 오류로 인해, 해당 할당이 같은 대상에 대한 잘못된 클래스의 양방향 어트리뷰트와 같은 이름의 backref를 유발하면 재귀 오버플로가 발생할 수 있던 버그를 수정했습니다. 이제 유용한 정보를 담은 오류가 발생합니다.
- **[orm] [bug]**

  ”version” 기능을 사용할 때 ORM이 “version” 열을 바인딩하면서 잘못된 타입 정보를 전달하던 버그를 수정했습니다. 테스트는 Daniel Miller님 제공.

  참고: [#2539](https://www.sqlalchemy.org/trac/ticket/2539)
- **[orm] [bug]**

  Session.commit() 안에서 일어나는 “플러시”에 추가 로직을 더하여, after_flush() 또는 after_flush_postexec() 훅이 추가한 상태도 “커밋”이 완료되기 전에 이후 플러시에서 플러시됩니다. after_flush 훅이 새로운 상태 추가를 멈출 때까지 flush() 호출이 계속됩니다. 고장 난 after_flush() 훅이 매번 새로운 내용을 추가하는 경우에 대비하여 100의 “오버플로” 카운터도 있습니다.

  참고: [#2566](https://www.sqlalchemy.org/trac/ticket/2566)

### engine

- **[engine] [feature]**

  이벤트 시스템의 메모리 사용량을 극적으로 개선했습니다. 특정 유형의 이벤트에 대한 인스턴스 수준 컬렉션은 이제 해당 이벤트의 인스턴스 수준 리스너가 설정될 때까지 생성되지 않습니다.

  참고: [#2516](https://www.sqlalchemy.org/trac/ticket/2516)
- **[engine] [bug]**

  QueuePool에 연결을 기다리는 스레드가 있을 때 연결 끊김 감지와 폐기가 발생하면, 해당 스레드가 이전 풀에서 타임아웃 기간 동안(타임아웃이 비활성화된 경우 무기한) 계속 기다리던 버그를 수정했습니다. 이제 이 수정으로 특수한 예외 사례를 통해 대기자에게 알리고 새 풀로 이동하게 합니다.

  참고: [#2522](https://www.sqlalchemy.org/trac/ticket/2522)
- **[engine] [bug]**

  mysql/__init__.py에 gaerdbms 임포트를 추가했습니다. 이것이 없어서 새로운 GAE 방언이 로드되지 않았습니다.

  참고: [#2529](https://www.sqlalchemy.org/trac/ticket/2529)
- **[engine] [bug]**

  주어진 인덱스가 문자열이 아닌 Column 객체인 경우 “ambiguous column error”가 제대로 동작하지 않던 cextension 버그를 수정했습니다. 여기에는 0.8에서 수정된 열 대상 지정 문제가 아직 일부 남아 있다는 점에 유의하세요.

  참고: [#2553](https://www.sqlalchemy.org/trac/ticket/2553)
- **[engine] [bug]**

  Enum의 repr()이 “name”과 “native_enum” 플래그를 포함하도록 수정했습니다. Alembic 자동 생성에 도움이 됩니다.

### sql

- **[sql] [bug]**

  DropIndex 구성 요소가 원격 스키마에 있는 Table과 연관된 Index를 지원하도록 수정했습니다.

  참고: [#2571](https://www.sqlalchemy.org/trac/ticket/2571)
- **[sql] [bug]**

  partition_by 또는 order_by에 None이 아닌 빈 리스트를 전달하면 올바르게 생성되지 않던 over() 구성 요소의 버그를 수정했습니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2574](https://www.sqlalchemy.org/trac/ticket/2574)
- **[sql] [bug]**

  CTE 자체에 있는 위치 기반 바인드 매개변수가 바인드 매개변수의 전체 순서를 손상시키던 CTE 버그를 수정했습니다. 이는 주로 위치 기반 바인드와 CTE를 모두 지원하는 플랫폼인 SQL Server에 영향을 주었습니다.

  참고: [#2521](https://www.sqlalchemy.org/trac/ticket/2521)
- **[sql] [bug]**

  CTE에 별칭을 지정하지 않으면 자기 자신의 union 안에서 CTE를 참조할 수 없게 하던 CTE의 비직관적인 부분을 추가로 수정했습니다. CTE는 이제 이름을 기준으로 고유하게 렌더링되며, 주어진 이름의 가장 바깥쪽 CTE만 렌더링하고 그 밖의 모든 참조는 이름만 렌더링합니다. 여기에는 SELECT나 그 SELECT의 UNION ALL처럼 같은 CTE 객체의 다른 버전을 참조하는 다른 CTE/SELECT까지 포함됩니다. 이 경우 객체 동일성과 어휘적 동일성 사이의 일반적인 연결을 다소 느슨하게 합니다. 서로 관련 없는 두 CTE 사이의 진짜 이름 충돌은 이제 오류를 발생시킵니다.
- **[sql] [bug]**

  공통 테이블 표현식의 WITH RECURSIVE 절 안에 있는 열 이름에, 원본 Column의 인용 규칙에 따라 인용이 적용됩니다.

  참고: [#2512](https://www.sqlalchemy.org/trac/ticket/2512)
- **[sql] [bug]**

  특정 “복제+교체” 시나리오에서 SELECT 문의 FROM 목록이 잘못될 수 있던, 0.7.6에서 생긴 회귀를 수정했습니다.

  참고: [#2518](https://www.sqlalchemy.org/trac/ticket/2518)
- **[sql] [bug]**

  결과 열의 최종 이름이 내장된 서브쿼리의 UNION 안에 있는 이름과 같은 경우, 서브쿼리 안에서 UNION 등을 사용하면 결과 열 대상 지정에 간섭하던 버그를 수정했습니다.

  참고: [#2552](https://www.sqlalchemy.org/trac/ticket/2552)
- **[sql] [bug]**

  결과 행 대상 지정과 관련하여 0.6 이후 존재한 회귀를 수정했습니다. 문자열 기반 열이 있는 select() 문, 즉 select([‘id’, ‘name’]).select_from(‘mytable’)을 사용하고 이 문을 해당 이름의 Column 객체로 대상 지정할 수 있어야 합니다. 이것이 query(MyClass).from_statement(some_statement)가 동작하는 메커니즘입니다. 어느 시점부터 select([literal_column(‘id’)])와 동등한 select([‘id’])를 사용하는 특정 사례가 여기서 동작하지 않게 되었으므로, 이를 복원하고 당연히 테스트도 했습니다.

  참고: [#2558](https://www.sqlalchemy.org/trac/ticket/2558)
- **[sql] [bug]**

  ColumnOperators 기반에 누락된 연산자 is_(), isnot()을 추가하여, 오래전부터 사용할 수 있던 이 연산자가 다른 모든 연산자처럼 메서드로 존재하도록 했습니다.

  참고: [#2544](https://www.sqlalchemy.org/trac/ticket/2544)

### postgresql

- **[postgresql] [bug]**

  리플렉션된 기본 키 제약 조건의 열이 이제 테이블의 정렬 순서가 아니라 제약 조건 자체가 정의한 순서로 반환됩니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2531](https://www.sqlalchemy.org/trac/ticket/2531)
- **[postgresql] [bug]**

  PG와의 연결 끊김을 감지하는 데 사용하는 메시지 목록에 ‘terminating connection’을 추가했습니다. 서버가 재시작될 때 일부 버전에서 나타나는 것으로 보입니다.

  참고: [#2570](https://www.sqlalchemy.org/trac/ticket/2570)

### mysql

- **[mysql] [bug]**

  업데이트된 “client flag” 및 “charset” API를 사용하도록 mysqlconnector 인터페이스를 업데이트했습니다. David McNelis님 제공.

### sqlite

- **[sqlite] [feature]**

  SQLite에 구현된 localtimestamp() SQL 함수 지원을 추가했습니다. Richard Mitchell님 제공.
- **[sqlite] [bug]**

  ”foreign_key_list” pragma를 사용할 때 테이블 이름을 둘러싼 따옴표와 관련하여, sqlite 3.6.14부터 자체적으로 “수정된” SQLite 문제를 우회하려 했던 아주 오래된 버그 수정을 조정했습니다. 열이나 테이블의 *이름에 실제로 포함된* 따옴표를 가능한 한 방해하지 않도록 조정했습니다. 대상 테이블 이름의 *일부로* 실제로 이름을 둘러싼 따옴표가 있으면(즉 “””mytable”””), sqlite는 여전히 foreign_key_list()에 대해 올바른 결과를 반환하지 않습니다.

  참고: [#2568](https://www.sqlalchemy.org/trac/ticket/2568)
- **[sqlite] [bug]**

  기본값 정보를 문자열로 전달하지 않는 오래된 SQLite 버전을 수용하기 위해, 문자열이 아닌 값을 문자열로 변환하도록 열 기본값 리플렉션 코드를 조정했습니다.

  참고: [#2265](https://www.sqlalchemy.org/trac/ticket/2265)

### mssql

- **[mssql] [bug]**

  문이 LIMIT/OFFSET도 사용하는 경우 ROW_NUMBER() OVER 절 안의 잘못된 렌더링으로 인해 ORDER BY 안에서 상관 서브쿼리를 사용하면 올바르게 렌더링되지 않던 컴파일러 버그를 수정했습니다. 수정은 sayap님 제공

  참고: [#2538](https://www.sqlalchemy.org/trac/ticket/2538)
- **[mssql] [bug]**

  주어진 select()에 “offset” 어트리뷰트가 있으면 해당 select()가 수정되어 두 번째에는 구성 요소가 올바르게 컴파일되지 않던 컴파일러 버그를 수정했습니다.

  참고: [#2545](https://www.sqlalchemy.org/trac/ticket/2545)
- **[mssql] [bug]**

  동일한 제약 조건/테이블이 여러 스키마에 존재하면 기본 키 제약 조건의 리플렉션이 열을 중복시키던 버그를 수정했습니다.

## 0.7.8

릴리스: Sat Jun 16 2012

### orm

- **[orm] [feature]**

  몇 가지 유효한 사용 사례가 확인되어 flush()의 ‘objects’ 인수는 더 이상 사용 중단 상태가 아닙니다.
- **[orm] [bug]**

  다형성 매핑에서 대상으로의 subqueryload()가 다형성 결과에서 만난 서로 다른 클래스마다 쿼리를 새로 호출하던 버그를 수정했습니다.

  참고: [#2480](https://www.sqlalchemy.org/trac/ticket/2480)
- **[orm] [bug]**

  열이 어트리뷰트 이름과 다른 이름을 가진 경우, 조인 테이블 복합 열(보통 id용)에서 열의 우선순위가 올바르지 않던 declarative의 버그를 수정했습니다. 이로 인해 엔터티 어트리뷰트에 대해 만든 primaryjoin 조건 등이 잘못되곤 했습니다. 이 수정은 원래 그 일부로 포함될 예정이었으므로 서로 관련되어 있습니다.

  참고: [#1892](https://www.sqlalchemy.org/trac/ticket/1892), [#2491](https://www.sqlalchemy.org/trac/ticket/2491)
- **[orm] [bug]**

  identity에 스칼라 인수를 받지 않던 identity_key() 함수를 수정했습니다.

  참고: [#2508](https://www.sqlalchemy.org/trac/ticket/2508)
- **[orm] [bug]**

  populate_existing 옵션이 서브쿼리 즉시 로더로 전파되지 않던 버그를 수정했습니다.

  참고: [#2497](https://www.sqlalchemy.org/trac/ticket/2497)

### engine

- **[engine] [bug]**

  결과 행에 순수 Python 튜플을 전달하지 않는 DBAPI에서 참조 횟수를 올바르게 감소시키지 못하던, C 버전 결과 프록시의 메모리 누수를 수정했습니다. 가장 두드러지게 영향을 받는 DBAPI는 pyodbc입니다.

  참고: [#2489](https://www.sqlalchemy.org/trac/ticket/2489)
- **[engine] [bug]**

  Py3K 문자열에 __iter__가 존재하기 때문에 engine/connection execute()에 전달된 문자열 위치 매개변수를 올바르게 해석하지 못하던, Py3K에 영향을 주는 버그를 수정했습니다.

  참고: [#2503](https://www.sqlalchemy.org/trac/ticket/2503)

### sql

- **[sql] [bug]**

  types.__all__에 BIGINT를, sqlalchemy 모듈 네임스페이스에 BIGINT, BINARY, VARBINARY를 추가했으며, 이러한 손상이 다시 발생하지 않도록 테스트도 추가했습니다.

  참고: [#2499](https://www.sqlalchemy.org/trac/ticket/2499)
- **[sql] [bug]**

  SELECT 문에 UNION 또는 기타 복합 표현식이 포함된 경우 올바르게 동작하도록 공통 테이블 표현식 렌더링을 고쳤습니다. btbuilder님 제공.

  참고: [#2490](https://www.sqlalchemy.org/trac/ticket/2490)
- **[sql] [bug]**

  복제된 select() 구성 요소에서 append_column()이 올바르게 동작하지 않던 버그를 수정했습니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2482](https://www.sqlalchemy.org/trac/ticket/2482)

### postgresql

- **[postgresql] [bug]**

  enum을 리플렉션할 때 불필요한 table 절을 제거했습니다. Gunnlaugur Þór Briem님 제공.

  참고: [#2510](https://www.sqlalchemy.org/trac/ticket/2510)

### mysql

- **[mysql] [feature]**

  Google App Engine용 새 방언을 추가했습니다. Richie Foreman님 제공.

  참고: [#2484](https://www.sqlalchemy.org/trac/ticket/2484)

### oracle

- **[oracle] [bug]**

  oracle.*에 ROWID를 추가했습니다.

  참고: [#2483](https://www.sqlalchemy.org/trac/ticket/2483)

## 0.7.7

릴리스: Sat May 05 2012

### orm

- **[orm] [feature]**

  Query에 prefix_with() 메서드를 추가했습니다. select().prefix_with()를 호출하여 문에 MySQL SELECT 지시문을 배치할 수 있게 합니다. Diana Clarke님 제공

  참고: [#2443](https://www.sqlalchemy.org/trac/ticket/2443)
- **[orm] [feature]**

  @validates에 새로운 플래그 include_removes를 추가했습니다. True이면 컬렉션 제거 이벤트와 어트리뷰트 삭제 이벤트도 유효성 검사 함수로 전송되며, 이 플래그를 사용할 때 함수는 추가 인수 “is_remove”를 받습니다.
- **[orm] [bug]**

  이전 값이 아직 로드되지 않은 경우, None이 아닌 자기 참조 다대일 관계를 None으로 설정해도 변경 사항이 저장되지 않던 작업 단위의 문제를 수정했습니다.

  참고: [#2477](https://www.sqlalchemy.org/trac/ticket/2477)
- **[orm] [bug]**

  조인이나 그 밖의 간접 selectable로 매핑된 열에 대해 사용한 column_mapped_collection이 동작하지 않던, 0.7.6에서 생긴 버그를 수정했습니다.

  참고: [#2409](https://www.sqlalchemy.org/trac/ticket/2409)
- **[orm] [bug]**

  클래스에 달리 매핑되지 않은 polymorphic_on 열이 merge() 작업에 잘못 포함되어 오류를 발생시키던 버그를 수정했습니다.

  참고: [#2449](https://www.sqlalchemy.org/trac/ticket/2449)
- **[orm] [bug]**

  특히 column_property()를 사용할 때, 별칭과 조인이 있는 SELECT 문이 잘못 렌더링될 수 있던 표현식 어노테이션 메커니즘의 버그를 수정했습니다.

  참고: [#2453](https://www.sqlalchemy.org/trac/ticket/2453)
- **[orm] [bug]**

  OrderingList를 피클할 수 없게 하던 버그를 수정했습니다. Jeff Dairiki님 제공

  참고: [#2454](https://www.sqlalchemy.org/trac/ticket/2454)
- **[orm] [bug]**

  SomeClass.somerelationship.like()처럼 구현되지 않은 메서드를 호출하면 NotImplementedError 대신 재귀 오버플로가 발생하던 관계 비교의 버그를 수정했습니다.

### sql

- **[sql] [feature]**

  새로운 연결 이벤트 dbapi_error()를 추가했습니다. SQLAlchemy가 커서의 상태를 수정하기 전에 원래 DBAPI 예외를 전달하면서 모든 DBAPI 수준 오류에 대해 호출됩니다.
- **[sql] [bug]**

  열 없이 Index를 생성할 때의 경고를 제거했습니다. 이는 사용자가 의도한 것이 아닐 수도 있지만, Index가 특정 이름의 인덱스에 대한 자리 표시자일 수 있으므로 유효한 사용 사례입니다.
- **[sql] [bug]**

  ”with engine.begin()”을 호출할 때 conn.begin()이 실패하면, 예외를 정상적으로 전파하기 전에 새로 획득한 Connection을 명시적으로 닫습니다.
- **[sql] [bug]**

  types.__all__에 BINARY, VARBINARY를 추가합니다.

  참고: [#2474](https://www.sqlalchemy.org/trac/ticket/2474)

### postgresql

- **[postgresql] [feature]**

  PostgreSQL에 새로운 for_update/with_lockmode() 옵션을 추가했습니다: for_update=”read”/ with_lockmode(“read”), for_update=”read_nowait”/ with_lockmode(“read_nowait”). 각각 “FOR SHARE”와 “FOR SHARE NOWAIT”를 내보냅니다. Diana Clarke님 제공

  참고: [#2445](https://www.sqlalchemy.org/trac/ticket/2445)
- **[postgresql] [bug]**

  도메인을 리플렉션할 때 불필요한 table 절을 제거했습니다.

  참고: [#2473](https://www.sqlalchemy.org/trac/ticket/2473)

### mysql

- **[mysql] [bug]**

  InnoDB에서 자동 증가 복합 열의 “KEY” 절 안에 있는 열 이름이 예약어인 경우 이중으로 인용되던 버그를 수정했습니다. Jeff Dairiki님 제공.

  참고: [#2460](https://www.sqlalchemy.org/trac/ticket/2460)
- **[mysql] [bug]**

  ”information_schema” 스키마에 대한 get_view_names()가 “SYSTEM VIEW”로 표시된 뷰를 가져오지 못하던 버그를 수정했습니다. Matthew Turland님 제공.
- **[mysql] [bug]**

  cast()가 지원하지 않는 타입의 SQL 표현식에 cast()를 사용하여 방언이 CAST를 렌더링하지 않는 경우, 캐스트되는 표현식을 그룹화해야 하면 평가 순서가 바뀔 수 있던 버그를 수정했습니다. 이제 이러한 표현식에 그룹화가 적용됩니다.

  참고: [#2467](https://www.sqlalchemy.org/trac/ticket/2467)

### sqlite

- **[sqlite] [feature]**

  SQLite 실행 옵션 “sqlite_raw_colnames=True”를 추가했습니다. SQLite cursor.description이 반환하는 열 이름에서 “.”을 제거하려는 시도를 우회합니다.

  참고: [#2475](https://www.sqlalchemy.org/trac/ticket/2475)
- **[sqlite] [bug]**

  extend_existing 등을 통해 Table의 기본 키 열이 교체되면, insert() 구성 요소가 사용하는 “auto increment” 열이 재설정됩니다. 이전에는 계속 이전 기본 키 열을 참조했습니다.

  참고: [#2525](https://www.sqlalchemy.org/trac/ticket/2525)

### mssql

- **[mssql] [feature]**

  방언이 Python 유니코드 리터럴을 PyODBC에 전달할지 여부를 강제하기 위해, PyODBC 방언에 임시 create_engine 플래그 supports_unicode_binds를 추가했습니다.
- **[mssql] [bug]**

  pyodbc 방언을 사용할 때의 use_scope_identity create_engine() 플래그를 고쳤습니다. 이전에는 이 플래그를 False로 설정하면 무시되었습니다. False로 설정하면 “implicit_returning”이 False로 설정된 테이블에서 마지막으로 삽입된 ID를 얻기 위해 각 INSERT 후에 “SELECT @@identity”가 실행됩니다.
- **[mssql] [bug]**

  SQL Server의 UPDATE..FROM 구문은 업데이트되는 테이블의 별칭이 FROM 절에 있으면 해당 테이블 자체도 FROM 절에 있어야 합니다. 이제 FROM이 있는 경우 업데이트되는 테이블이 항상 FROM에 포함됩니다. sayap님 제공.

  참고: [#2468](https://www.sqlalchemy.org/trac/ticket/2468)

## 0.7.6

릴리스: Wed Mar 14 2012

### orm

- **[orm] [feature]**

  Session에 “no_autoflush” 컨텍스트 관리자를 추가했습니다. with와 함께 사용하면 autoflush를 일시적으로 비활성화합니다.
- **[orm] [feature]**

  Query에 cte() 메서드를 추가했습니다. Core의 공통 테이블 표현식 지원을 호출합니다(아래 참조).

  참고: [#1859](https://www.sqlalchemy.org/trac/ticket/1859)
- **[orm] [feature]**

  query(sometable).filter_by(colname=value)를 사용할 때 Table에 바인딩된 열 이름으로 쿼리하는 기능을 추가했습니다.

  참고: [#2400](https://www.sqlalchemy.org/trac/ticket/2400)
- **[orm] [bug]**

  이벤트가 Session 클래스와 연결된 후 생성된 sessionmaker() 인스턴스에 이벤트가 등록되지 않는 형태로 주로 나타나던 이벤트 등록 버그를 수정했습니다.

  참고: [#2424](https://www.sqlalchemy.org/trac/ticket/2424)
- **[orm] [bug]**

  같은 바인드 매개변수 이름을 여러 번 렌더링해야 하는 특정 종류의 깊이 중첩된 표현식에서, “리터럴”이 있는 primaryjoin 조건이 컴파일 시 오류를 발생시키던 버그를 수정했습니다.

  참고: [#2425](https://www.sqlalchemy.org/trac/ticket/2425)
- **[orm] [bug]**

  매핑된 객체에 대해 다중 삭제를 할 때 영향받은 행 수를 확인하는 검사를 제거했습니다. 두 행 사이에 ON DELETE CASCADE가 있으면 DBAPI에서 정확한 행 수를 얻을 수 없습니다. 어쨌든 대부분의 DBAPI는 이 개수를 지원하지 않으며, 지원하는 대표적인 사례는 MySQLdb입니다.

  참고: [#2403](https://www.sqlalchemy.org/trac/ticket/2403)
- **[orm] [bug]**

  attribute_mapped_collection 또는 column_mapped_collection을 사용하는 객체를 피클할 수 없던 버그를 수정했습니다.

  참고: [#2409](https://www.sqlalchemy.org/trac/ticket/2409)
- **[orm] [bug]**

  MappedCollection이 @collection.internally_instrumented를 사용한 사용자 정의 서브클래스에서만 사용된 경우 적절한 컬렉션 계측을 받지 못하던 버그를 수정했습니다.

  참고: [#2406](https://www.sqlalchemy.org/trac/ticket/2406)
- **[orm] [bug]**

  조인 상속, joinedload(), limit(), columns 절의 파생 함수가 관련된 매우 깊이 중첩된 시나리오에서 SQL 적응 메커니즘이 실패하던 버그를 수정했습니다.

  참고: [#2419](https://www.sqlalchemy.org/trac/ticket/2419)
- **[orm] [bug]**

  CascadeOptions의 repr()이 refresh-expire를 포함하도록 수정했습니다. 또한 CascadeOptions를 <frozenset>이 되도록 재작업했습니다.

  참고: [#2417](https://www.sqlalchemy.org/trac/ticket/2417)
- **[orm] [bug]**

  단일 테이블 상속, prepare()의 여러 번 호출, 대체 스키마에 있는 테이블, 클래스의 일부만 리플렉션 대상으로 설정하는 것을 지원하도록 “선언적 리플렉션” 예제를 개선했습니다.
- **[orm] [bug]**

  한 테이블 안에서 부분적으로 NULL인 PK에 대한 UPDATE를 확인하기 위해 flush() 안에서 적용되는 검사를, 실제로 UPDATE가 발생할 때만 수행하도록 축소했습니다.

  참고: [#2390](https://www.sqlalchemy.org/trac/ticket/2390)
- **[orm] [bug]**

  메서드 이름이 열 이름과 충돌하면, 매퍼가 메서드 객체의 __get__() 메서드를 검사하려 할 때 TypeError가 발생하던 버그를 수정했습니다.

  참고: [#2352](https://www.sqlalchemy.org/trac/ticket/2352)

### examples

- **[examples] [bug]**

  columns 절의 서브쿼리 등을 포함한 모든 것을 얻는 빠른 수단으로, 완전히 컴파일된 문에서 bindparam을 가져오도록 Beaker 예제의 _params_from_query() 함수를 변경했습니다.

### engine

- **[engine] [feature]**

  연결에 “no_parameters=True” 실행 옵션을 추가했습니다. 매개변수가 없으면 문을 cursor.execute(statement)로 전달하여, 매개변수 컬렉션이 없을 때의 DBAPI 동작을 호출합니다. psycopg2와 mysql-python에서 이는 문자열의 % 기호를 해석하지 않는다는 의미입니다. 이 동작은 이 옵션을 사용할 때만 발생하며 단순히 매개변수 목록이 비어 있다고 발생하지는 않습니다. 그렇지 않으면 보통 퍼센트 기호를 이스케이프하는 SQL 표현식의 동작이 일관되지 않게 되기 때문입니다(또한 일부 경우 컴파일하는 동안에는 매개변수가 존재할지 미리 알 수 없습니다).

  참고: [#2407](https://www.sqlalchemy.org/trac/ticket/2407)
- **[engine] [feature]**

  create_engine에 pool_reset_on_return 인수를 추가하여 “연결 반환” 동작을 제어할 수 있습니다. 또한 연결 반환 활동을 더 세밀하게 제어할 수 있도록 pool.reset_on_return에 새로운 인수 ‘rollback’, ‘commit’, None을 추가했습니다.

  참고: [#2378](https://www.sqlalchemy.org/trac/ticket/2378)
- **[engine] [feature]**

  Engine, Connection에 괜찮은 컨텍스트 관리자를 추가했습니다:

  ```python
  with engine.begin() as conn:
      # <work with conn in a transaction>
      ...
  ```

  그리고:

  ```python
  with engine.connect() as conn:
      # <work with conn>
      ...
  ```

  둘 다 완료되면 연결을 닫으며, engine.begin()에서는 트랜잭션을 커밋하거나 오류가 있으면 롤백합니다.
- **[engine] [bug]**

  MockConnection(즉 strategy=”mock”과 함께 사용되는 것)에 인수를 그대로 통과시키는 execution_options() 호출을 추가했습니다.

### sql

- **[sql] [feature]**

  SQL 표준 공통 테이블 표현식(CTE) 지원을 추가하여 SELECT 객체를 CTE 소스로 사용할 수 있게 했습니다(DML은 아직 지원되지 않음). 모든 select() 구성 요소의 cte() 메서드를 통해 호출합니다.

  참고: [#1859](https://www.sqlalchemy.org/trac/ticket/1859)
- **[sql] [bug]**

  특정 유형의 결과 가져오기에 C 확장을 사용할 때, 특히 orm query.count()를 호출할 때 발생하던 코어의 메모리 누수를 수정했습니다.

  참고: [#2427](https://www.sqlalchemy.org/trac/ticket/2427)
- **[sql] [bug]**

  행에 대한 어트리뷰트 기반 열 접근이 비 C 버전에서는 AttributeError를, C 버전에서는 NoSuchColumnError를 발생시키던 문제를 수정했습니다. 이제 두 경우 모두 AttributeError를 발생시킵니다.

  참고: [#2398](https://www.sqlalchemy.org/trac/ticket/2398)
- **[sql] [bug]**

  결과 집합 행에서 Column의 .key를 문자열 식별자로 사용하는 기능을 추가했습니다. .key는 현재 열의 “대체” 이름으로 등록되며, 해당 키 값을 일반 이름으로 가진 열의 이름이 이보다 우선합니다. SQLAlchemy의 다음 메이저 릴리스에서는 .key가 우선하도록 이 우선순위를 뒤집을 수도 있지만 아직 결정되지 않았습니다.

  참고: [#2392](https://www.sqlalchemy.org/trac/ticket/2392)
- **[sql] [bug]**

  insert() 또는 update() 구성 요소의 values() 절에 존재하지 않는 열을 지정하면 경고가 발생합니다. 0.8에서는 예외로 바뀔 예정입니다.

  참고: [#2413](https://www.sqlalchemy.org/trac/ticket/2413)
- **[sql] [bug]**

  SELECT 문의 열에 레이블을 적용하는 방식을 크게 변경하여, “잘린” 레이블, 즉 Python에서 생성되어 최대 식별자 길이를 초과하는 레이블 이름(create_engine()의 label_length로 구성 가능)을 서브쿼리 안에서 렌더링될 때 올바르게 참조할 수 있고, 결과 집합 행에서도 원래의 Python 내 이름으로 사용할 수 있게 했습니다.

  참고: [#2396](https://www.sqlalchemy.org/trac/ticket/2396)
- **[sql] [bug]**

  리플렉션된 테이블의 기본 키 제약 조건을 보존하지 못하던 새로운 “autoload_replace” 플래그의 버그를 수정했습니다.

  참고: [#2402](https://www.sqlalchemy.org/trac/ticket/2402)
- **[sql] [bug]**

  전달된 인수를 열이나 표현식으로 해석할 수 없으면 Index가 예외를 발생시킵니다. 열이 전혀 없이 Index를 생성하면 경고합니다.

  참고: [#2380](https://www.sqlalchemy.org/trac/ticket/2380)

### mysql

- **[mysql] [feature]**

  Index와 PrimaryKeyConstraint의 새로운 mysql_using 매개변수를 통해 MySQL 인덱스 및 기본 키 제약 조건 타입(즉 USING) 지원을 추가했습니다. Diana Clarke님 제공.

  참고: [#2386](https://www.sqlalchemy.org/trac/ticket/2386)
- **[mysql] [feature]**

  모든 MySQL 방언에 “isolation_level” 매개변수 지원을 추가했습니다. 패치를 제공한 mu_mind님께 감사드립니다.

  참고: [#2394](https://www.sqlalchemy.org/trac/ticket/2394)

### sqlite

- **[sqlite] [bug]**

  정수로 반환된 Numeric 값에 문자열 형식이 적용되지 않던 C 확장의 버그를 수정했습니다. 이는 주로 숫자 소수 자릿수 설정을 유지하지 않는 SQLite에 영향을 주었습니다.

  참고: [#2432](https://www.sqlalchemy.org/trac/ticket/2432)

### mssql

- **[mssql] [feature]**

  UpdateBase의 새로운 with_hint() 메서드를 사용하는 MSSQL INSERT, UPDATE, DELETE 테이블 힌트 지원을 추가했습니다.

  참고: [#2430](https://www.sqlalchemy.org/trac/ticket/2430)

### oracle

- **[oracle] [feature]**

  새로운 create_engine() 플래그 coerce_to_decimal=False를 추가했습니다. 모든 숫자 값을 Decimal로 변환하여 많은 오버헤드를 더할 수 있는 정밀 숫자 처리를 비활성화합니다.

  참고: [#2399](https://www.sqlalchemy.org/trac/ticket/2399)
- **[oracle] [bug]**

  LONG에 대한 누락된 컴파일 지원을 추가했습니다

  참고: [#2401](https://www.sqlalchemy.org/trac/ticket/2401)
- **[oracle] [bug]**

  Oracle 예약어 목록에 ‘LEVEL’을 추가했습니다.

  참고: [#2435](https://www.sqlalchemy.org/trac/ticket/2435)

## 0.7.5

릴리스: Sat Jan 28 2012

### orm

- **[orm] [feature]**

  declarative_base()에 “class_registry” 인수를 추가했습니다. 둘 이상의 선언적 기반이 동일한 클래스 이름 레지스트리를 공유할 수 있습니다.
- **[orm] [feature]**

  query.filter()가 AND로 결합되는 여러 조건을 받습니다. 즉 query.filter(x==y, z>q, …)
- **[orm] [feature]**

  ”기본” 로더 전략을 허용하는 새로운 기능을 관계 로더 옵션에 추가했습니다. joinedload(), lazyload(), subqueryload(), noload() 중 어느 것에든 ‘*’를 전달하면, Query에 명시적으로 지정된 것을 제외한 모든 관계에 해당 로더 전략이 사용됩니다. 철저하고 잘 작성된 테스트 스위트를 제공한 떠오르는 기여자 Kent Bower님께 감사드립니다!

  참고: [#2351](https://www.sqlalchemy.org/trac/ticket/2351)
- **[orm] [feature]**

  테이블 리플렉션을 declarative와 혼합하는 최선의 방법을 보여 주고 일부 새 기능도 사용하는 새로운 선언적 리플렉션 예제를 추가했습니다. 새 기능의 출처:

  참고: [#2356](https://www.sqlalchemy.org/trac/ticket/2356)
- **[orm] [bug]**

  플러시 실패 후 설정된 수정된 세션 상태가, rollback()을 수동으로 호출한 후 자동으로 시작되는 다음 트랜잭션의 일부로 커밋되던 문제를 수정했습니다. 세션의 상태는 rollback() 안에서 확인되며, 새로운 상태가 있으면 경고가 발생하고 restore_snapshot()이 두 번째로 호출되어 해당 변경을 폐기합니다.

  참고: [#2389](https://www.sqlalchemy.org/trac/ticket/2389)
- **[orm] [bug]**

  슈퍼클래스의 이미 계측된 열을 “polymorphic_on”으로 사용하면 기반 Column을 해석하지 못하던, 0.7.4부터 존재한 회귀를 수정했습니다.

  참고: [#2345](https://www.sqlalchemy.org/trac/ticket/2345)
- **[orm] [bug]**

  서로 연결되지 않은 두 관계에 xyzload_all()을 부적절하게 사용하면 예외를 발생시킵니다.

  참고: [#2370](https://www.sqlalchemy.org/trac/ticket/2370)
- **[orm] [bug]**

  event.listen(SomeClass)가 전혀 불필요한 매퍼 컴파일을 강제하여 모듈 임포트 시점에 이벤트를 설정하기 매우 어렵게 만들던 버그를 수정했습니다(아무도 이걸 눈치채지 못했나요??)

  참고: [#2367](https://www.sqlalchemy.org/trac/ticket/2367)
- **[orm] [bug]**

  any(), has()에서 hybrid_property가 키워드 인수로 동작하지 않던 버그를 수정했습니다.
- **[orm] [bug]**

  multiprocessing 호환성을 위해 모든 ORM 예외를 피클할 수 있도록 보장합니다.

  참고: [#2371](https://www.sqlalchemy.org/trac/ticket/2371)
- **[orm] [bug]**

  fset이나 fdel을 정의하지 않은 하이브리드에 setattr/delattr을 사용할 때 표준 “can’t set attribute” / “can’t delete attribute” AttributeError가 발생하도록 구현했습니다.

  참고: [#2353](https://www.sqlalchemy.org/trac/ticket/2353)
- **[orm] [bug]**

  객체가 __eq__() 등의 안에서 ORM 어트리뷰트 접근을 필요로 하는 경우, 언피클된 객체가 mutable 객체 확장이 설정한 unpickle() 이벤트 안에서 올바르게 동작할 만큼 충분한 상태를 갖추지 못하던 버그를 수정했습니다.

  참고: [#2362](https://www.sqlalchemy.org/trac/ticket/2362)
- **[orm] [bug]**

  relationship()에 load_on_pending 플래그를 사용한 경우 “merge” 캐스케이드가 로드되지 않은 어트리뷰트를 잘못 해석할 수 있던 버그를 수정했습니다. 테스트를 제공한 Kent Bower님께 감사드립니다.

  참고: [#2374](https://www.sqlalchemy.org/trac/ticket/2374)
- **[orm]**

  pending 객체에 대해 “get()”이 아닌 지연 로드 절을 내보내야 하는 상황에서 “load_on_pending” relationship() 플래그를 사용하면 로드하지 못하던, 0.6부터 존재한 회귀를 수정했습니다.

### examples

- **[examples] [feature]**

  메타클래스 + SessionExtension 대신 선언적 믹스인과 이벤트 리스너를 사용하도록 버전 관리 예제를 조금 단순화했습니다.

  참고: [#2313](https://www.sqlalchemy.org/trac/ticket/2313)
- **[examples] [bug]**

  테이블을 삭제하기 전에 세션을 닫도록 large_collection.py를 수정했습니다.

  참고: [#2346](https://www.sqlalchemy.org/trac/ticket/2346)

### engine

- **[engine] [bug]**

  multiprocessing을 사용할 때처럼 예외를 피클할 수 있도록 StatementError, DBAPIError, 열 오류에 __reduce__를 추가했습니다. 하지만 psycopg2처럼 아직 모든 DBAPI가 이를 지원하지는 않습니다.

  참고: [#2371](https://www.sqlalchemy.org/trac/ticket/2371)
- **[engine] [bug]**

  SQLite가 사용하는 날짜/시간 프로세서에 문자열이 아닌 값이나 잘못된 문자열이 전달될 때의 오류 메시지를 C 버전과 Python 버전 모두에서 개선했습니다.

  참고: [#2382](https://www.sqlalchemy.org/trac/ticket/2382)
- **[engine] [bug]**

  결과 집합 행에서 대상을 지정할 때, “<tablename>_<colname>”으로 레이블이 지정된 열과 일치하는 이름 “<a>_<b>”를 가진 테이블 바인딩 Column 객체가 부적절하게 일치할 수 있던 버그를 수정했습니다.

  참고: [#2377](https://www.sqlalchemy.org/trac/ticket/2377)
- **[engine] [bug]**

  올바른 DDL visit 메서드가 호출되지 않아 “CREATE/DROP SEQUENCE” 문이 중복되던 “mock” 전략의 버그를 수정했습니다

  참고: [#2384](https://www.sqlalchemy.org/trac/ticket/2384)

### sql

- **[sql] [feature]**

  새로운 리플렉션 기능 “autoload_replace”가 추가되었습니다. Table에서 False로 설정하면 기존 열을 교체하지 않고 Table을 자동 로드할 수 있습니다. 더 유연한 Table 구성/리플렉션 체인을 만들 수 있으며, Declarative를 테이블 리플렉션과 결합하는 데도 도움이 됩니다. 위키의 새 예제를 참조하세요.

  참고: [#2356](https://www.sqlalchemy.org/trac/ticket/2356)
- **[sql] [feature]**

  sqlalchemy.sql 네임스페이스에 “false()”와 “true()” 표현식 구성 요소를 추가했습니다. 다만 아직 __all__의 일부는 아닙니다.
- **[sql] [feature]**

  방언별 컴파일러가 이제 모든 타입/문 컴파일 문제에 대해 InvalidRequestError나 ArgumentError 대신 CompileError를 발생시킵니다. CREATE TABLE의 DDL은 문제가 있는 열의 테이블/열 정보를 포함하도록 CompileError를 다시 발생시킵니다.

  참고: [#2361](https://www.sqlalchemy.org/trac/ticket/2361)
- **[sql] [bug]**

  같은 열을 자신의 테이블에 추가해도 오류가 발생하지 않고 제약 조건이 중복되지 않도록 add_column()의 API를 개선했습니다. 일부 리플렉션/선언적 패턴에도 도움이 됩니다.

  참고: [#2356](https://www.sqlalchemy.org/trac/ticket/2356)
- **[sql] [bug]**

  문에 매개변수가 전혀 주어지지 않은 경우, required=True인 bindparam()에 대해 “required” 예외가 발생하지 않던 문제를 수정했습니다.

  참고: [#2381](https://www.sqlalchemy.org/trac/ticket/2381)

### mysql

- **[mysql] [bug]**

  리플렉션되지 않은 “PARTITION” 지시문에 대한 경고를 걸러 내는 정규식을 수정했습니다. George Reilly님께 감사드립니다

  참고: [#2376](https://www.sqlalchemy.org/trac/ticket/2376)

### sqlite

- **[sqlite] [bug]**

  SQLite의 FK 제약 조건 “name”이 “0”이나 다른 정수 값이 아니라 “None”으로 리플렉션됩니다. 어쨌든 SQLite는 제약 조건 이름 지정을 지원하지 않는 것으로 보입니다.

  참고: [#2364](https://www.sqlalchemy.org/trac/ticket/2364)
- **[sqlite] [bug]**

  sqlite에서 sql.false()와 sql.true()가 각각 0과 1로 컴파일됩니다

  참고: [#2368](https://www.sqlalchemy.org/trac/ticket/2368)
- **[sqlite] [bug]**

  테이블 이름과 뷰 이름을 가져올 때 SQLite 방언의 잘못된 “raise”를 제거했습니다. 이 부분에는 “sqlite_temp_master” 테이블이 없는 오래된 SQLite 버전으로 폴백하는 로직이 있습니다.

### mssql

- **[mssql] [bug]**

  mssql.TIME 타입에 사용되는 정규식을 조정하여, 값의 “microseconds” 부분에 Python의 datetime.time()이 기대하는 여섯 자리 숫자만 받도록 했습니다. 적어도 pyodbc에서는 마이크로초를 보내는 것이 아직 가능하지 않은 것으로 보인다는 점에 유의하세요.

  참고: [#2340](https://www.sqlalchemy.org/trac/ticket/2340)
- **[mssql] [bug]**

  요즘은 더 잘 동작한다는 보고를 바탕으로 pymssql의 “30자” 제한을 없앴습니다. pymssql은 충분히 테스트되지 않았으며 DBAPI가 유동적인 상태이므로, 이 드라이버의 상태가 어떤지, SQLAlchemy의 구현을 어떻게 맞춰야 하는지는 아직 명확하지 않습니다.

  참고: [#2347](https://www.sqlalchemy.org/trac/ticket/2347)

### oracle

- **[oracle] [bug]**

  끝없이 늘어나는 oracle “connection lost” 오류 목록에 ORA-03135를 추가했습니다

  참고: [#2388](https://www.sqlalchemy.org/trac/ticket/2388)

### misc

- **[bug] [core]**

  매퍼가 INSERT/UPDATE/DELETE 문을 캐시하는 데 사용하는 LRUCache가 항목을 추적할 때 타임스탬프 대신 증가하는 카운터를 사용하도록 변경했습니다. 일부 플랫폼에서 테스트 실패를 일으킬 수 있는 time.time()을 사용하는 것보다 신뢰성이 높습니다.

  참고: [#2379](https://www.sqlalchemy.org/trac/ticket/2379)
- **[bug] [core]**

  애플리케이션이 종료되는 중이고 weakref 콜백이 호출되기 전에 gc가 모듈에서 함수를 제거한 경우 이 함수가 None이라는 경고가 발생하지 않도록, 풀 연결 프록시의 weakref 콜백 안에서 “finalize” 함수를 호출하기 전에 불리언 검사를 추가했습니다.

  참고: [#2383](https://www.sqlalchemy.org/trac/ticket/2383)
- **[bug] [py3k]**

  util.py3k 플래그의 부적절한 사용을 수정하고 이름을 util.py3k_warning으로 변경했습니다. 이 플래그는 -3 플래그 계열의 임포트 제한만 감지하기 위한 것이기 때문입니다.

  참고: [#2348](https://www.sqlalchemy.org/trac/ticket/2348)

## 0.7.4

릴리스: Fri Dec 09 2011

### orm

- **[orm] [feature]**

  polymorphic_on이 이제 여러 새로운 종류의 값을 받습니다.

  > - 달리 매핑되지 않은 독립 표현식
  > - column_property() 객체
  > - column_property()의 문자열 이름 또는 매핑된 Column의 어트리뷰트 이름

  문서에는 여기서 흔히 사용될 구성 요소인 case() 구성 요소를 사용하는 예제가 포함되어 있습니다. 또한 다음의 일부입니다.

  polymorphic_on의 독립 표현식은 단일 테이블 상속 서브클래스로 전파되어, 일반적인 동작처럼 행을 해당 서브클래스로 제한하기 위해 WHERE/JOIN 절에서 사용됩니다.

  참고: [#2238](https://www.sqlalchemy.org/trac/ticket/2238), [#2345](https://www.sqlalchemy.org/trac/ticket/2345)
- **[orm] [feature]**

  IdentitySet이 difference()와 동일한 - 연산자를 지원합니다. Session.dirty 등을 다룰 때 편리합니다.

  참고: [#2301](https://www.sqlalchemy.org/trac/ticket/2301)
- **[orm] [feature]**

  Column autoincrement에 “ignore_fk”라는 새로운 값을 추가했습니다. 여전히 ForeignKeyConstraint의 일부인 열에 자동 증가를 강제하는 데 사용할 수 있습니다. 관계 문서의 새 예제에서 사용법을 보여 줍니다.
- **[orm] [bug]**

  오래된 일대다에서의 제거에 대응하여 다대일에서 값을 “팝”할 때의 backref 동작을 수정했습니다. 다대일은 그 이후 업데이트되었으므로 이 작업은 건너뜁니다.

  참고: [#2315](https://www.sqlalchemy.org/trac/ticket/2315)
- **[orm] [bug]**

  몇 년간 하지 않다가 이제 “X가 Y의 부모인가” 기능을 더 세분화했습니다. 이 기능은 “Y”의 FK를 “null로 처리”해야 하는지, 그리고 delete-orphan 캐스케이드로 “Y”를 삭제해야 하는지 결정할 때 사용됩니다. 이 검사는 이제 마지막으로 알려진 Y의 부모가 확실히 X인지 확인하기 위해 부모의 아이덴티티 키뿐만 아니라 Python 동일성도 고려합니다. 결정을 내릴 수 없으면 StaleDataError가 발생합니다. 이 오류가 발생하는 조건은 이전 부모가 가비지 컬렉션되어야 하는 등 상당히 드물며, 이전에는 이미 새로운 부모로 옮겨진 레코드를 부적절하게 업데이트/삭제할 가능성이 충분히 있었습니다. 다만 이전에는 “조용한 성공”이 일어났지만 이제 모호한 상황에서 예외가 발생하는 경우도 일부 있을 수 있습니다. “Y”를 만료시키면 “부모” 추적기가 재설정되므로 X가 오래된 상태이더라도 X.remove(Y)가 결국 Y를 삭제할 수 있지만, 이는 이전과 동일한 동작입니다. 이 경우 X도 만료시키는 것이 좋습니다.

  참고: [#2264](https://www.sqlalchemy.org/trac/ticket/2264)
- **[orm] [bug]**

  query.get() 안에서 사용자가 매핑한 객체를 불리언 컨텍스트에서 부적절하게 평가하던 것을 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2310](https://www.sqlalchemy.org/trac/ticket/2310)
- **[orm] [bug]**

  PASSIVE_RETURN_NEVER_SET 심볼에 누락된 쉼표를 추가했습니다

  참고: [#2304](https://www.sqlalchemy.org/trac/ticket/2304)
- **[orm] [bug]**

  Cls.column.collate(“some collation”)이 이제 동작합니다. 0.6.9에도 포함됩니다

  참고: [#1776](https://www.sqlalchemy.org/trac/ticket/1776)
- **[orm] [bug]**

  복합 어트리뷰트의 값이 이제 insert 또는 update 작업 후에 제자리에서 다시 생성되지 않고 만료됩니다. 이로써 플러시 안에서 만료된 열 값이 먼저 로드된 후 그 값을 사용하여 복합 어트리뷰트가 다시 생성되도록 보장합니다.

  참고: [#2309](https://www.sqlalchemy.org/trac/ticket/2309)
- **[orm] [bug]**

  이 수정은 또한 모든 열 값이 이미 존재하더라도 복합 값이 접근 시 로드되면 적절하게 “refresh” 이벤트를 발생시킵니다. 이는 _parents 딕셔너리를 최신 상태로 유지하기 위해 “load” 이벤트에 의존하는 “mutable” 확장을 수정합니다. 테스트 사례를 제공한 Scott Torborg님께 감사드립니다.

  참고: [#2308](https://www.sqlalchemy.org/trac/ticket/2308), [#2309](https://www.sqlalchemy.org/trac/ticket/2309)
- **[orm] [bug]**

  새로운 ConcreteBase 또는 AbstractConcreteBase와 함께 구체 상속을 사용하는 서브클래스의 서브클래스가, 각 기반의 “다형성 로더”에 한 수준보다 깊은 서브클래스를 적용하지 못하던 버그를 수정했습니다

  참고: [#2312](https://www.sqlalchemy.org/trac/ticket/2312)
- **[orm] [bug]**

  새로운 AbstractConcreteBase를 사용하는 서브클래스의 서브클래스가 “base” 매퍼가 생성될 때 올바른 “base_mapper” 어트리뷰트를 획득하지 못하여 이후 실패를 일으키던 버그를 수정했습니다.

  참고: [#2312](https://www.sqlalchemy.org/trac/ticket/2312)
- **[orm] [bug]**

  ORM 수준 열에 대해 생성된 column_property()가 특정 종류의 조인 상속 조인을 생성할 때 별개의 엔터티로 처리될 수 있던 버그를 수정했습니다.

  참고: [#2316](https://www.sqlalchemy.org/trac/ticket/2316)
- **[orm] [bug]**

  session.query()에 실수로 튜플을 전달했을 때 발생하는 오류 형식을 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2297](https://www.sqlalchemy.org/trac/ticket/2297)
- **[orm] [bug]**

  단일 테이블 상속 서브클래스로의 query.join() 호출이 이제 추적되며, 단일 테이블 상속에서 보통 덧붙는 추가 WHERE.. IN 조건을 제거하는 데 사용됩니다. 조인이 이를 수용해야 하기 때문입니다. 이로써 단일 테이블 서브클래스에 대한 OUTER JOIN이 올바른 결과를 생성할 수 있으며, 단일 테이블 상속 조인을 다룰 때 전반적으로 더 적은 WHERE 조건이 생성됩니다.

  참고: [#2328](https://www.sqlalchemy.org/trac/ticket/2328)
- **[orm] [bug]**

  __table_args__를 이제 빈 딕셔너리뿐만 아니라 빈 튜플로도 전달할 수 있습니다. 패치를 제공한 Fayaz Yusuf Khan님께 감사드립니다.

  참고: [#2339](https://www.sqlalchemy.org/trac/ticket/2339)
- **[orm] [bug]**

  delete 없이 delete-orphan을 설정할 때의 경고 메시지가 더 이상 0.6을 언급하지 않도록 업데이트했습니다. 이를 예외로 격상하는 작업을 하지 못했기 때문입니다. 이상적으로는 예외가 더 나을 수 있지만 어느 쪽이든 중대한 사항은 아닙니다.

  참고: [#2325](https://www.sqlalchemy.org/trac/ticket/2325)
- **[orm] [bug]**

  값이 없는 복합 어트리뷰트를 참조할 때의 get_history() 버그를 수정했습니다. 그 외에는 단순한 사용자 영역 함수인 get_history()의 복합 관련 테스트 커버리지를 추가했습니다.

### examples

- **[examples] [bug]**

  기반에 올릴 열을 생성하는 단일 테이블 상속 서브클래스에서 “unique” 플래그가 제거되지 않던 history_meta.py 예제의 버그를 수정했습니다.

### engine

- **[engine] [bug]**

  트랜잭션이 2단계 트랜잭션이거나 세이브포인트 트랜잭션인 경우, 무효화된 연결에서 transaction.rollback()이 오류를 던지던 버그를 수정했습니다. 일반 트랜잭션의 경우 연결이 무효화되면 rollback()은 아무 작업도 하지 않습니다. 따라서 아무 작업도 하지 않아야 하는지가 100% 명확하지는 않았지만, 적어도 이제 인터페이스는 일관됩니다.

  참고: [#2317](https://www.sqlalchemy.org/trac/ticket/2317)

### sql

- **[sql] [feature]**

  update() 구성 요소가 이제 WHERE 절에서 여러 테이블을 수용할 수 있으며, PostgreSQL과 MSSQL이 인식하는 “UPDATE..FROM” 구성 요소를 렌더링합니다. MySQL에서 컴파일하면 대신 “UPDATE t1, t2, ..”를 생성합니다. MySQL은 또한 “values” 매개변수나 생성적 메서드에서 Column 객체를 키로 사용하면 SET 절에서 여러 테이블에 대해 렌더링할 수 있습니다.

  참고: [#1944](https://www.sqlalchemy.org/trac/ticket/1944), [#2166](https://www.sqlalchemy.org/trac/ticket/2166)
- **[sql] [feature]**

  타입에 “python_type”이라는 접근자를 추가했습니다. 특정 TypeEngine 인스턴스에 대해 알려진 경우 기초적인 Python 타입 객체를 반환하고, 그렇지 않으면 NotImplementedError를 발생시킵니다.

  참고: [#77](https://www.sqlalchemy.org/trac/ticket/77)
- **[sql] [bug]**

  관련 항목으로, select()의 “from” 목록에 관한 변경을 일부 조정했습니다. _froms 컬렉션은 더 이상 메모이즈되지 않습니다. 이로써 다양한 사용 사례가 단순해지고, 표현식에서 이미 사용된 후 열이 테이블에 연결되는 경우의 “경고”가 필요 없어집니다. select() 구성 요소는 이제 항상 올바른 표현식을 생성합니다. 여기에 실질적인 성능 저하는 아마 없을 것입니다. select() 객체는 거의 항상 그때그때 만들어지며, select()의 재사용을 최적화하려는 시스템은 “compiled_cache” 기능을 사용할 것이기 때문입니다. select.bind를 호출할 때 발생하던 비용은 줄었지만, 어차피 대다수 사용자는 “바인딩된 메타데이터”를 사용하지 않아야 합니다 :).

  참고: [#2261](https://www.sqlalchemy.org/trac/ticket/2261), [#2316](https://www.sqlalchemy.org/trac/ticket/2316)
- **[sql] [bug]**

  복제본에서 생성적 메서드가 조금 더 잘 동작하도록 해당 수정을 추가로 조정했습니다(다만 거의 사용되지 않는 사례입니다). 특히 with_only_columns()가 더 일관되게 동작할 수 있습니다. 기대 동작을 명확히 하기 위해 with_only_columns()에 문서를 추가했습니다. 이 동작은 다음의 결과로 변경되었습니다.

  참고: [#2261](https://www.sqlalchemy.org/trac/ticket/2261), [#2319](https://www.sqlalchemy.org/trac/ticket/2319)

### schema

- **[schema] [feature]**

  원격 “스키마”에 대한 새로운 지원을 추가했습니다:
- **[schema] [feature]**

  Table의 “extend_existing” 플래그가 이제 이미 정의된 Table 객체에 대해서도 리플렉션 과정이 적용되도록 합니다. autoload=True와 extend_existing=True를 모두 설정하면, 아무 일도 일어나지 않는 대신 전체 열 집합이 Table에서 리플렉션되어 이미 존재하는 열을 *덮어씁니다*. 다만 autoload 실행에 직접 지정된 열은 언제나처럼 그대로 사용됩니다.

  참고: [#1410](https://www.sqlalchemy.org/trac/ticket/1410)
- **[schema] [bug]**

  CHAR/UUID 타입처럼 타입을 “전환”하는 TypeDecorator를 사용할 때 TypeDecorator가 _type_affinity에 대해 오래된 값을 반환하던 버그를 수정했습니다.
- **[schema] [bug]**

  Inspector.get_table_names의 “order_by=’foreign_key’” 옵션이 정렬을 제대로 구현하지 않던 버그를 수정하고 기존 정렬 알고리즘으로 교체했습니다
- **[schema] [bug]**

  열 수준 CHECK 제약 조건의 “name”이 있으면 이제 CREATE TABLE 문에서 “CONSTRAINT <name> CHECK <expression>”을 사용하여 렌더링됩니다.

  참고: [#2305](https://www.sqlalchemy.org/trac/ticket/2305)
- **[schema]**

  MetaData()가 “schema”와 “quote_schema” 인수를 받습니다. 이 값은 같은 이름의 인수를 기본값 `None`으로 둔 Table이나 Sequence에 적용됩니다.
- **[schema]**

  Sequence가 “quote_schema” 인수를 받습니다
- **[schema]**

  Table의 tometadata()는 schema 인수가 명시적으로 “None”이면 새 Table에 전달된 MetaData의 “schema”를 사용합니다
- **[schema]**

  CreateSchema와 DropSchema DDL 구성 요소를 추가했습니다. 이들은 스키마의 문자열 이름과 “quote” 플래그만 받습니다.
- **[schema]**

  MetaData에서 기본 “schema”를 사용할 때 ForeignKey도 원격 테이블을 찾을 때 “기본” 스키마를 가정합니다. 이로써 MetaData의 “schema” 인수를 달리 “schema”가 없는 모든 Table 객체 집합에 적용할 수 있습니다.
- **[schema]**

  방언에 “has_schema” 메서드가 구현되었지만 지금까지는 PostgreSQL에서만 동작합니다. Manlio Perillo님 제공.

  참고: [#1679](https://www.sqlalchemy.org/trac/ticket/1679)

### postgresql

- **[postgresql] [feature]**

  pg.ENUM에 create_type 생성자 인수를 추가했습니다. False이면 테이블 생성/삭제 이벤트의 일부로 타입의 CREATE/DROP이나 검사를 수행하지 않으며, 직접 호출한 create()/drop)() 메서드만 이를 수행합니다. Alembic “오프라인” 스크립트에 도움이 됩니다.
- **[postgresql] [bug]**

  PostgreSQL 방언이 생성/삭제 과정 중에 특정 이름의 ENUM이 처리되었음을 메모이즈합니다. 이로써 “checkfirst”를 호출하지 않고도 생성/삭제 과정이 동작하며, “checkfirst”를 켠 경우에도 ENUM을 한 번만 확인하면 됩니다.

  참고: [#2311](https://www.sqlalchemy.org/trac/ticket/2311)

### mysql

- **[mysql] [bug]**

  유니코드 조정으로 최신 pymysql(0.4 이후)이 Python 2에서 100% 통과합니다.

### mssql

- **[mssql] [feature]**

  SQL Server의 SAVEPOINT 제한을 해제했습니다. 이를 사용하면 모든 테스트가 통과하지만, 더 깊은 문제가 있는지는 알려지지 않았습니다.

  참고: [#822](https://www.sqlalchemy.org/trac/ticket/822)
- **[mssql] [bug]**

  MSSQL에서 올바르게 구현되지 않았던 with_hint() 기능을 고쳤습니다. 보통 “WITH (NOLOCK)” 힌트에 사용됩니다(어쨌든 이 힌트는 사용하지 않아야 합니다! 대신 스냅샷 격리를 사용하세요 :) )

  참고: [#2336](https://www.sqlalchemy.org/trac/ticket/2336)
- **[mssql] [bug]**

  _need_decimal_fix 옵션에 새로운 pyodbc 버전 감지를 사용합니다.

  참고: [#2318](https://www.sqlalchemy.org/trac/ticket/2318)
- **[mssql] [bug]**

  SQL Server 2000에서 “table name”을 NVARCHAR로 캐스트하지 않습니다. 하지만 여기서 PyODBC가 FreeTDS 0.91과 완전히 동작하게 하려면 어떤 주문이 필요한지는 여전히 대부분 알지 못합니다.

  참고: [#2343](https://www.sqlalchemy.org/trac/ticket/2343)
- **[mssql] [bug]**

  인덱스 이름 목록과 해당 인덱스에 포함된 열 이름을 가져올 때 들어오는 값을 디코딩합니다.

  참고: [#2269](https://www.sqlalchemy.org/trac/ticket/2269)

### misc

- **[feature] [ext]**

  하이브리드 문서에 “변환기”, 즉 사용자 정의 비교자와 함께 쿼리를 변환하는 콜러블을 반환하는 하이브리드의 예제를 추가했습니다. with_transformation()이라는 Query의 새 메서드를 사용합니다. 여기의 사용 사례는 상당히 실험적이지만 Query에는 코드 한 줄만 추가됩니다.
- **[bug] [pyodbc]**

  pyodbc 기반 방언이 이제 “py3-3.0.1-beta4” 같은 재미있는 것을 포함하여, 관찰된 pyodbc 문자열에 한해 pyodbc를 정확하게 파싱합니다

  참고: [#2318](https://www.sqlalchemy.org/trac/ticket/2318)
- **[bug] [ext]**

  ”기본” 컴파일 핸들러가 없으면 @compiles 데코레이터가 KeyError 대신 유용한 정보를 담은 오류 메시지를 발생시킵니다.

## 0.7.3

릴리스: Sun Oct 16 2011

### general

- **[general]**

  임포트 순환을 해결하기 위해 내부적으로 사용되는 “importlater” 메커니즘을 조정하여, sqlalchemy 또는 sqlalchemy.orm의 임포트가 끝날 때 __import__ 사용이 완료되도록 했습니다. 이로써 애플리케이션이 새 스레드를 시작한 후 __import__를 사용하는 일이 없어집니다. 0.6.9에도 포함됩니다.

  참고: [#2279](https://www.sqlalchemy.org/trac/ticket/2279)

### orm

- **[orm]**

  ”왼쪽”이 서브쿼리 같은 비 ORM selectable일 때 더 유연하게 동작하도록 query.join()을 개선했습니다. select_from()에 배치된 selectable이 이제 왼쪽으로 사용되며, 매핑된 엔터티의 암묵적 사용보다 우선합니다. 외래 키가 없어 조인이 여전히 실패하면 오류 메시지에 이 세부 정보가 포함됩니다. 테스트 사례를 제공한 IRC의 brianrhude님께 감사드립니다.

  참고: [#2298](https://www.sqlalchemy.org/trac/ticket/2298)
- **[orm]**

  after_soft_rollback() 세션 이벤트를 추가했습니다. 이 이벤트는 실제 DBAPI 수준 롤백이 발생했는지와 관계없이 rollback()이 호출될 때마다 무조건 발생합니다. 이 이벤트는 특히 Session.is_active가 True일 때 롤백 후 Session 작업을 진행할 수 있도록 설계되었습니다.

  참고: [#2241](https://www.sqlalchemy.org/trac/ticket/2241)
- **[orm]**

  orm.aliased() 구성 요소에 “adapt_on_names” 불리언 플래그를 추가했습니다. 이름이 엔터티가 매핑한 열의 이름과 동일하다면, aliased() 구성 요소가 특정 어트리뷰트의 집계나 그 밖의 파생 형태를 포함하는 selectable에 ORM 엔터티를 연결할 수 있습니다.
- **[orm]**

  column_property()에 새로운 플래그 expire_on_flush=False를 추가했습니다. SQL 표현식에서 파생되어 “읽기 전용”으로 간주될 프로퍼티가, 부모 객체 자체가 업데이트에 관련된 경우를 포함하여 플러시가 발생한 후에도 값을 유지하도록 표시합니다.
- **[orm]**

  Py3K의 새로운 인수 방식인 “필수 키워드 인수”, 즉 fn(a, b, *, c, d), fn(a, b, *args, c, d)를 지원하도록 ORM의 계측을 개선했습니다. 매핑된 객체의 __init__ 메서드 인수 시그니처는 필수 키워드 규칙을 포함하여 보존됩니다.

  참고: [#2237](https://www.sqlalchemy.org/trac/ticket/2237)
- **[orm]**

  고도로 상호 연결된 패턴에서 클래스 간 “순환” 감지가 결정적인 결과를 내지 못하던 작업 단위의 버그를 수정했습니다. 이로 인해 순환으로 간주되어야 할 일부 노드를 놓치고 이후에 추가 문제를 일으키는 경우가 있었습니다. 이 버그는 0.6에도 있으며 현재는 백포트되지 않았다는 점에 유의하세요.

  참고: [#2282](https://www.sqlalchemy.org/trac/ticket/2282)
- **[orm]**

  0.6부터 존재한 여러 synonym() 관련 회귀를 수정했습니다.

  > - 동의어에 대한 동의어를 만드는 것이 이제 동작합니다.
  > - relationship()에 대해 만든 동의어를 query.join(), query.options()에 보내는 옵션에 전달하고, query.with_parent()에 이름으로 전달할 수 있습니다.
- **[orm]**

  서브쿼리 즉시 로드의 “안쪽” 쿼리에서 mapper.order_by 어트리뷰트가 무시되던 버그를 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2287](https://www.sqlalchemy.org/trac/ticket/2287)
- **[orm]**

  결정적이지 않은 gc 정리 중에 KeyError/경고를 피하기 위해 아이덴티티 맵의 .discard()가 내부적으로 “del” 대신 dict.pop(,None)을 사용합니다

  참고: [#2267](https://www.sqlalchemy.org/trac/ticket/2267)
- **[orm]**

  누락된 임포트 때문에 deferred=True 옵션이 실패하던, 새로운 composite 재작성에서 생긴 회귀를 수정했습니다

  참고: [#2253](https://www.sqlalchemy.org/trac/ticket/2253)
- **[orm]**

  0.7이 릴리스될 때 제거된 composite()의 “comparator_factory” 인수를 복원했습니다.

  참고: [#2248](https://www.sqlalchemy.org/trac/ticket/2248)
- **[orm]**

  같은 테이블이 두 번 조인될 수 있는 복잡한 다중 중첩 경로 시나리오에서 발생하던 query.join()의 버그를 수정했습니다. 훌륭하게 수정해 준 Dave Vitek님께 *대단히* 감사드립니다.

  참고: [#2247](https://www.sqlalchemy.org/trac/ticket/2247)
- **[orm]**

  불필요한 OFFSET 절이 호출되지 않도록 Query가 슬라이싱할 때 OFFSET 0을 None으로 변환합니다.
- **[orm]**

  새 매퍼의 관계가 첫 번째 매퍼에 backref를 설정할 때 매퍼가 내부 상태를 완전히 업데이트하지 못하던 극단적인 사례를 고쳤습니다.
- **[orm]**

  __eq__()가 재정의된 경우 관계의 다대일 지연 로드가 __eq__()를 호출하여 실패하던 버그를 수정했습니다. 0.6.9에는 해당하지 않습니다.

  참고: [#2260](https://www.sqlalchemy.org/trac/ticket/2260)
- **[orm]**

  class_mapper()를 호출하면서 “type”(즉 매핑될 수 있는 클래스)이 아닌 객체를 전달하면 이제 UnmappedClassError 대신 유용한 정보를 담은 ArgumentError가 발생합니다.

  참고: [#2196](https://www.sqlalchemy.org/trac/ticket/2196)
- **[orm]**

  새로운 이벤트 훅 MapperEvents.after_configured()가 추가되었습니다. configure() 단계가 완료되고 매퍼가 실제로 영향을 받은 후 호출됩니다. 기존 매핑이 이미 사용된 후 새 매핑이 구성되지 않는 한, 이론적으로 이 이벤트는 애플리케이션당 한 번 호출됩니다.
- **[orm]**

  열린 Session이 가비지 컬렉션되면 그 안에 남아 있는 객체는 새 Session에 add()될 때 다시 분리된 것으로 간주됩니다. 이는 이전 “session_key”가 Session 풀에 실제로 존재하지 않는지 추가로 확인하여 이루어집니다.

  참고: [#2281](https://www.sqlalchemy.org/trac/ticket/2281)
- **[orm]**

  새로운 선언적 기능:

  > - __declare_last__() 메서드는 최종 “configure” 단계로 매퍼가 완성될 때 호출될 클래스 메서드의 이벤트 리스너를 설정합니다.
  > - __abstract__ 플래그. 클래스에 이 플래그가 있으면 클래스가 전혀 매핑되지 않습니다.
  > - 새로운 헬퍼 클래스 ConcreteBase, AbstractConcreteBase. “configure” 매퍼 단계가 호출될 때 “polymorphic_union”을 자동으로 설정하는, declarative를 사용한 구체 매핑을 허용합니다.
  > - 매퍼 자체에는 이미 구성된 후에도 “with_polymorphic” selectable을 매퍼에 할당할 수 있게 하는 반쯤 비공개인 메서드가 있습니다.

  참고: [#2239](https://www.sqlalchemy.org/trac/ticket/2239)
- **[orm]**

  서브클래스의 기반 클래스가 일반 열에 @declared_attr을 사용하면 declarative가 경고합니다. 이 어트리뷰트는 서브클래스로 전파되지 않습니다.

  참고: [#2283](https://www.sqlalchemy.org/trac/ticket/2283)
- **[orm]**

  매핑된 인스턴스를 소유 Session과 연결하는 데 사용되는 정수 “id”가 이제 id(Session)이 아니라 시퀀스 생성 함수로 생성됩니다. 재사용된 id() 값이 잘못된 결과를 일으킬 가능성을 없애며, 객체가 실제로 세션 안에 있는지 확인할 필요가 없습니다.

  참고: [#2280](https://www.sqlalchemy.org/trac/ticket/2280)
- **[orm]**

  동작 개선: and_()와 or_() 같은 빈 접속문은 바깥쪽 접속문의 컨텍스트에서 평탄화됩니다. 즉 and_(x, or_())는 ‘X AND ()’가 아니라 ‘X’를 생성합니다.

  참고: [#2257](https://www.sqlalchemy.org/trac/ticket/2257)
- **[orm]**

  select() 요소의 “from” 목록 계산과 관련된 버그를 수정했습니다. “from” 계산이 이제 지연되므로, 아직 Table에 연결되지 않았지만 나중에 Table과 연관되는 Column 객체를 구성 요소가 사용하는 경우 해당 테이블을 FROM으로 사용하여 SQL을 생성합니다. 이 변경은 FROM 목록과 “correlates” 컬렉션이 계산되는 메커니즘에 상당히 깊은 영향을 주었습니다. 일부 “절 적응” 방식(ORM에서 매우 많이 사용됨)이 적응이 완료되기 전에 “froms” 컬렉션이 보통 캐시된다는 사실에 의존했기 때문입니다. 이 재작업으로 “froms” 컬렉션을 언제든 비우고 다시 생성할 수 있습니다.

  참고: [#2261](https://www.sqlalchemy.org/trac/ticket/2261)
- **[orm]**

  selectable이 전달되면 Select의 with_only_columns() 메서드가 실패하던 버그를 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2270](https://www.sqlalchemy.org/trac/ticket/2270)

### examples

- **[examples]**

  PG와 다른 데이터베이스에서 동작하도록 CAST를 적용하게 dictlike-polymorphic.py 예제를 조정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2266](https://www.sqlalchemy.org/trac/ticket/2266)

### engine

- **[engine]**

  서브클래싱하는 경우를 위해 모든 풀 클래스의 recreate() 메서드가 self.__class__를 사용하여 생성할 풀의 타입을 얻습니다. 일반적으로 풀을 서브클래싱할 필요는 없다는 점에 유의하세요.

  참고: [#2254](https://www.sqlalchemy.org/trac/ticket/2254)
- **[engine]**

  다중 매개변수 문 로깅을 개선하여, 긴 바인드 매개변수 집합 목록은 압축이 이루어지고 있음을 알리는 표시와 함께 압축됩니다. 예외 메시지도 같은 개선된 형식을 사용합니다.

  참고: [#2243](https://www.sqlalchemy.org/trac/ticket/2243)
- **[engine]**

  인수를 직렬화할 필요가 없도록 pool.manage(dbapi).connect()에 선택적 “sa_pool_key” 인수를 추가했습니다.
- **[engine]**

  create_engine()이 지원하는 엔트리포인트 해석이 이제 표준 ‘+’ 표기법을 사용하여, 내장 방언이나 엔트리포인트로 해석된 방언 위에서 개별 DBAPI 드라이버를 해석하는 것을 지원합니다. 엔트리포인트로 해석되기 전에 ‘.’로 변환됩니다.

  참고: [#2286](https://www.sqlalchemy.org/trac/ticket/2286)
- **[engine]**

  connect 안의 “반환 유니코드 감지” 단계에 예외 포착과 경고를 추가했습니다. NVARCHAR에서 충돌하는 데이터베이스가 NVARCHAR 타입이 구현되지 않았다고 가정하고 초기화를 계속할 수 있습니다.

  참고: [#2299](https://www.sqlalchemy.org/trac/ticket/2299)

### schema

- **[schema]**

  Column.copy()가 새 객체를 생성할 때 기본값이 self.__class__인 _constructor()를 사용하도록 수정했습니다. 이로써 Column 서브클래싱을 더 쉽게 지원할 수 있습니다.

  참고: [#2284](https://www.sqlalchemy.org/trac/ticket/2284)
- **[schema]**

  SchemaItem 클래스에 조금 더 나은 __repr__()을 추가했습니다. 스키마 항목은 매우 깊이 중첩되거나 순환할 수 있고 일부 항목이 늦게 초기화되는 등의 이유로, 여기의 repr은 “repr이 곧 생성자”라는 개념을 완전히 지원할 수 없다는 점에 유의하세요.

  참고: [#2223](https://www.sqlalchemy.org/trac/ticket/2223)

### postgresql

- **[postgresql]**

  Index()에 “postgresql_using” 인수를 추가했습니다. PG의 인덱스 구현을 지정하는 USING 절을 생성합니다. 패치를 제공한 Ryan P. Kelly님께 감사드립니다.

  참고: [#2290](https://www.sqlalchemy.org/trac/ticket/2290)
- **[postgresql]**

  postgresql+psycopg2 방언을 사용할 때의 create_engine()에 client_encoding 매개변수를 추가했습니다. 연결 시 해당 값으로 psycopg2 set_client_encoding() 메서드를 호출합니다.

  참고: [#1839](https://www.sqlalchemy.org/trac/ticket/1839)
- **[postgresql]**

  PG 9에서 수정된 동일한 인덱스 동작이 이름이 변경된 열의 기본 키 리플렉션에 영향을 주던 버그를 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2141](https://www.sqlalchemy.org/trac/ticket/2141), [#2291](https://www.sqlalchemy.org/trac/ticket/2291)
- **[postgresql]**

  Table, Sequence의 리플렉션 함수가 더 이상 대소문자를 무시하지 않습니다. 이름이 대소문자만 달라도 올바르게 구분됩니다.

  참고: [#2256](https://www.sqlalchemy.org/trac/ticket/2256)
- **[postgresql]**

  서버 측 커서 이름의 “난수” 원본으로 원자적 카운터를 사용합니다. 드물게 충돌이 보고되었습니다.
- **[postgresql]**

  현재 검색 경로에 있는 스키마를 가진, 외래 키로 참조되는 테이블을 리플렉션할 때의 가정을 좁혔습니다. 명시적 스키마는 참조하는 테이블에도 명시적 스키마가 있고 실제로 그 스키마와 일치하는 경우에만 참조되는 테이블에 적용됩니다. 이전에는 “현재” 스키마가 전체 search_path와 동의어라고 가정했습니다.

  참고: [#2249](https://www.sqlalchemy.org/trac/ticket/2249)

### mysql

- **[mysql]**

  CREATE TABLE이 COLLATE 옵션을 CHARSET 뒤에 배치합니다. 이는 실제로 동작할지 여부에 관한 MySQL의 임의적인 규칙 중 일부로 보입니다. 0.6.9에도 포함됩니다.

  참고: [#2225](https://www.sqlalchemy.org/trac/ticket/2225)
- **[mysql]**

  Index 구성 요소에 인덱스의 “길이”를 지정하는 mysql_length 매개변수를 추가했습니다.

  참고: [#2293](https://www.sqlalchemy.org/trac/ticket/2293)

### sqlite

- **[sqlite]**

  C 확장 사용 여부와 관계없이 데이터베이스에서 파싱한 잘못된 date/time/datetime 문자열에 대해 동일한 ValueError가 발생하도록 했습니다.

### mssql

- **[mssql]**

  Pyodbc에서 FreeTDS 0.91 지원을 시도하기 위한 변경입니다. FreeTDS 0.91이 감지되면 문자열 바인드를 Python 유니코드 객체로 보내고, 테이블을 감지할 때 CAST(? AS NVARCHAR)를 사용하는 것이 포함됩니다. 하지만 Pyodbc + FreeTDS 0.91의 동작은 여전히 꽤 형편없다고 하겠습니다. 리플렉션에 사용되는 것과 같은 많은 쿼리가 Linux에서 코어 덤프를 일으키며, OSX에서는 MemoryError가 넘쳐나고 유니코드 지원이 아예 깨져 있어 사실상 전혀 사용할 수 없습니다.

  참고: [#2273](https://www.sqlalchemy.org/trac/ticket/2273)
- **[mssql]**

  스칼라 select를 값과 비교할 때의 =/!= 동작은 0.8부터 더 이상 IN/NOT IN을 생성하지 않습니다. 이 동작은 다소 지나치게 강압적이며(IN을 내보내려면 `in_()`을 사용하세요) 이제 사용 중단 경고를 발생시킵니다. 0.8 동작을 즉시 적용하고 경고를 제거하려면, visit_binary()의 동작을 재정의하는 컴파일러 레시피를 <https://www.sqlalchemy.org/docs/07/dialects/mssql.html#scalar-select-comparisons> 에서 확인하세요.

  참고: [#2277](https://www.sqlalchemy.org/trac/ticket/2277)
- **[mssql]**

  limit()의 인수로 “0”을 받으며, 이 경우 “TOP 0”을 생성합니다.

  참고: [#2222](https://www.sqlalchemy.org/trac/ticket/2222)

### oracle

- **[oracle]**

  zxjdbc 방언의 ReturningResultProxy를 수정했습니다. 0.6부터의 회귀입니다.

  참고: [#2272](https://www.sqlalchemy.org/trac/ticket/2272)
- **[oracle]**

  String 타입이 이제 Oracle에서 기본 VARCHAR로 권장되는 VARCHAR2를 생성합니다. Oracle 방언에 명시적인 VARCHAR2와 NVARCHAR2도 추가했습니다. NVARCHAR를 사용하면 여전히 “NVARCHAR2”가 생성됩니다. Oracle에는 “NVARCHAR”가 없기 때문입니다. 이는 “대문자 타입은 항상 정확히 그것을 제공한다”는 정책을 약간 어기는 것입니다. VARCHAR는 정책에 따라 여전히 “VARCHAR”를 생성합니다. Oracle이 자신들의 주장대로 “VARCHAR”를 다른 무언가로 정의하는 날이 온다면(제 소견으로는 절대 일어나지 않을 일입니다) 해당 타입을 사용할 수 있을 것입니다.

  참고: [#2252](https://www.sqlalchemy.org/trac/ticket/2252)

### misc

- **[types]**

  기본 Float 타입에 “precision”과 “asdecimal” 외의 추가 키워드 인수는 무시됩니다. 여기에 사용 중단 경고와 추가 문서를 더했습니다. 관련 항목:

  참고: [#2258](https://www.sqlalchemy.org/trac/ticket/2258)
- **[ext]**

  SQLSoup은 SQLAlchemy 버전 0.8에 포함되지 않습니다. 유용하기는 하지만 SQLAlchemy 자체는 하나의 ORM 사용 패러다임에 집중하고자 합니다. SQLSoup은 곧 서드 파티 프로젝트로 대체되기를 바랍니다.

  참고: [#2262](https://www.sqlalchemy.org/trac/ticket/2262)
- **[ext]**

  AssociationProxy에 local_attr, remote_attr, attr 접근자를 추가하여 클래스 수준에서 프록시된 어트리뷰트에 빠르게 접근할 수 있게 했습니다.

  참고: [#2236](https://www.sqlalchemy.org/trac/ticket/2236)
- **[ext]**

  연관 프록시 딕셔너리의 update() 메서드가 덕 타이핑 방식, 즉 “keys”를 확인하여 update({})와 update((a, b))를 구분하도록 변경했습니다. 이전에는 튜플을 키로 가진 딕셔너리를 전달하면 시퀀스로 잘못 해석되었습니다.

  참고: [#2275](https://www.sqlalchemy.org/trac/ticket/2275)

## 0.7.2

릴리스: Sun Jul 31 2011

### orm

- **[orm]**

  기능 개선: 조인 로딩과 서브쿼리 로딩이 이제 정의된 즉시 로드의 전체 범위에서 채워지지 않은 어트리뷰트를 찾아 이미 존재하는 관련 객체와 컬렉션을 순회합니다. 따라서 매핑이나 쿼리 옵션으로 지정한 즉시 로딩이 전체 깊이에 걸쳐 무조건 수행되어 아직 채워지지 않은 것을 채웁니다. 이전에는 관련 객체나 컬렉션이 이미 존재하면 이 순회가 중단되어 동작이 일관되지 않았습니다(다만 이미 로드된 그래프에 대해서는 로드/순환을 절약했습니다). subqueryload의 경우 이는 기존 그래프가 얼마나 존재하는지와 관계없이 subqueryload가 내보내는 추가 SELECT 문이 무조건 호출된다는 의미입니다(그래서 논란이 있습니다). 쿼리가 어트리뷰트로 시작된 지연 로드의 결과인 경우에는 이전의 “중단” 동작이 여전히 유효합니다. 그렇지 않으면 같은 관련 객체를 반복해서 만날 때 “N+1” 방식의 컬렉션 순회가 불필요하게 비싸질 수 있기 때문입니다. 이전/새 동작을 선택하는 아직 공개되지 않은 생성적 Query 메서드 _with_invoke_all_eagers()도 있습니다

  참고: [#2213](https://www.sqlalchemy.org/trac/ticket/2213)
- **[orm]**

  ORM이 selectable을 별칭에 대한 것으로 변경할 때(즉 절 적응) 사용하는 “교체 순회”의 재작업에는, 조인된 테이블 구조에 대해 여러 번 중첩된 any()/has() 구성 요소의 수정이 포함됩니다.

  참고: [#2195](https://www.sqlalchemy.org/trac/ticket/2195)
- **[orm]**

  자식 테이블에 조인 조건이 있는 relationship()에서, 조인 상속 구조에서 자기 자신으로의 query.join() + aliased=True가 앞쪽 엔터티를 조인된 엔터티로 부적절하게 변환하던 버그를 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2234](https://www.sqlalchemy.org/trac/ticket/2234)
- **[orm]**

  컬렉션에 None이 포함된 객체에 대한 Session.add()가 내부 예외를 발생시키던, 0.6부터 존재한 회귀를 수정했습니다. None을 받아들이지만 당연히 아무것도 저장되지 않는 0.6의 동작으로 되돌렸습니다. 이상적으로는 None이 있거나 append()되는 컬렉션은 적어도 경고를 발생시켜야 하며, 이는 0.8에서 검토 중입니다.

  참고: [#2205](https://www.sqlalchemy.org/trac/ticket/2205)
- **[orm]**

  행을 찾을 수 없는 객체에서 deferred() 어트리뷰트를 로드하면 나중에 실패하는 대신 ObjectDeletedError가 발생합니다. 단순한 “삭제” 외의 다른 조건도 포함하도록 ObjectDeletedError의 메시지를 개선했습니다.

  참고: [#2191](https://www.sqlalchemy.org/trac/ticket/2191)
- **[orm]**

  지연 로드가 발생할 때 일부 relationship() 기반 어트리뷰트의 이력 가져오기 작업이 실패하던, 0.6부터 존재한 회귀를 수정했습니다. 특정 조건에서 flush() 안에서 발생할 수 있었습니다. 이에 대한 훌륭한 테스트를 제출해 준 사용자님께 감사드립니다.

  참고: [#2224](https://www.sqlalchemy.org/trac/ticket/2224)
- **[orm]**

  영속 객체의 기본 키가 단일 정수가 아닌 경우 플러시 중에 persistent + pending 객체를 정렬하면 잘못된 비교가 발생하던, Python 3에서만 나타나는 버그를 수정했습니다. 0.6.9에도 포함됩니다

  참고: [#2228](https://www.sqlalchemy.org/trac/ticket/2228)
- **[orm]**

  여러 엔터티를 함께 결합한 열 표현식에 대해 query.join()이 사용하는 원본 절이 일관되지 않던 버그를 수정했습니다. 0.6.9에도 포함됩니다

  참고: [#2197](https://www.sqlalchemy.org/trac/ticket/2197)
- **[orm]**

  매핑된 클래스가 __hash__() 또는 __eq__()를 비표준적인 것으로 재정의한 경우, 해당 클래스가 “복합”(즉 단일 엔터티가 아닌) 결과 집합의 일부이면 이 메서드가 호출되던 버그를 수정했습니다. SQLA는 이러한 메서드를 절대 사용해서는 안 되므로 이는 지원되는 사용 사례입니다. 0.6.9에도 포함됩니다.

  참고: [#2215](https://www.sqlalchemy.org/trac/ticket/2215)
- **[orm]**

  Mapper에 공개 어트리뷰트 “.validators”를 추가했습니다. @validates 데코레이터로 장식된 모든 어트리뷰트의 불변 딕셔너리 뷰입니다. Stefano Fontanelli님 제공

  참고: [#2240](https://www.sqlalchemy.org/trac/ticket/2240)
- **[orm]**

  서브쿼리에 대한 column_property() + joinedload + LIMIT + 해당 column property()로 order by 하는 경우 SQL이 실패하던 미묘한 버그를 수정했습니다. 0.6.9에도 포함됩니다

  참고: [#2188](https://www.sqlalchemy.org/trac/ticket/2188)
- **[orm]**

  with_parent가 생성하거나 부모에 대해 “dynamic” 관계를 사용할 때 생성되는 조인 조건이, 같은 bindparam을 잘못 반복하지 않고 고유한 bindparam을 생성합니다. 0.6.9에도 포함됩니다.

  참고: [#2207](https://www.sqlalchemy.org/trac/ticket/2207)
- **[orm]**

  relationship.order_by, foreign_keys, remote_side 등에 사용자 인수를 받을 때 사용하는 것과 동일한 “열만 허용” 검사를 mapper.polymorphic_on에 추가했습니다.
- **[orm]**

  열 표현식을 Query()와 비교할 때, Query().subquery()에서 호출했을 때와 같은 방식으로 스칼라 서브쿼리를 생성하도록 기반 SELECT 문에 as_scalar()를 호출하지 않던 버그를 수정했습니다.

  참고: [#2190](https://www.sqlalchemy.org/trac/ticket/2190)
- **[orm]**

  같은 이름의 슈퍼클래스를 상속하는 클래스가 _decl_class_registry에서 이름을 불필요하게 조회하여 실패하던 선언적 버그를 수정했습니다.

  참고: [#2194](https://www.sqlalchemy.org/trac/ticket/2194)
- **[orm]**

  from_statement()가 호출된 후 생성적 메서드가 호출되면 예외를 발생시키려 하던 Query의 “문 조건 없음” 단언문을 고쳤습니다. 0.6.9에도 포함됩니다.

  참고: [#2199](https://www.sqlalchemy.org/trac/ticket/2199)

### examples

- **[examples]**

  SQLAlchemy 테스트 라이브러리에 의존하지 않도록 examples/versioning 테스트 러너를 고쳤습니다. setup.cfg가 이를 손상시키는 문제를 피하려면 examples/versioning 안에서 nosetests를 실행해야 합니다.
- **[examples]**

  다단계 상속 상황에서 올바른 외래 키를 선택하도록 examples/versioning을 조정했습니다.
- **[examples]**

  0.7 방식으로 바인드 매개변수 콜러블을 올바르게 확인하도록 어트리뷰트 샤드 예제를 수정했습니다.

### engine

- **[engine]**

  Connection.begin()이 제공하는 컨텍스트 관리자가 예외가 발생할 때뿐만 아니라 commit()이 실패할 때도 rollback()을 실행합니다.
- **[engine]**

  Python 2.6 이상에서 urllib.parse_qsl()을 사용하여 cgi.parse_qsl()에 관한 사용 중단 경고가 없습니다

  참고: [#1682](https://www.sqlalchemy.org/trac/ticket/1682)
- **[engine]**

  믹스인 클래스 sqlalchemy.ext.DontWrapMixin을 추가했습니다. 이 타입의 사용자 정의 예외는 문 실행 컨텍스트에서 발생할 때 절대 StatementException으로 감싸지지 않습니다.
- **[engine]**

  StatementException으로 감쌀 때 메시지에 원래 예외 클래스가 표시됩니다.
- **[engine]**

  연결 시 dbapi.Error를 발생시키는 실패는 오류를 dialect.is_disconnect()로 전달하며, 방언이 이를 잠재적으로 “재시도 가능한” 조건으로 알고 있으면 “connection_invalidated” 플래그를 설정합니다. 현재는 Oracle ORA-01033만 구현되어 있습니다.

  참고: [#2201](https://www.sqlalchemy.org/trac/ticket/2201)

### sql

- **[sql]**

  selectable에서의 열 대응과 관련된 미묘한 버그 두 가지를 수정했습니다. 하나는 레이블이 붙은 같은 서브쿼리가 반복되는 경우이고, 다른 하나는 레이블이 “그룹화”되어 자신을 잃어버리는 경우입니다. 다음에 영향을 줍니다.

  참고: [#2188](https://www.sqlalchemy.org/trac/ticket/2188)

### schema

- **[schema]**

  새로운 기능: 모든 타입의 with_variant() 메서드. 사용 중인 방언에 따라 다른 타입의 사용을 선택하는 특수한 TypeDecorator인 Variant()의 인스턴스를 생성합니다.

  참고: [#2187](https://www.sqlalchemy.org/trac/ticket/2187)
- **[schema]**

  ForeignKeyConstraint가 부모에서 찾을 수 없는 열 이름을 참조할 때 유용한 정보를 담은 오류 메시지를 추가했습니다. 0.6.9에도 포함됩니다.
- **[schema]**

  이전 append_ddl_listener() 함수의 적응이 예상치 못한 **kw를 Table 이벤트로 전달하던 버그를 수정했습니다. Table은 kw를 받지 않으며, 0.6의 MetaData 이벤트는 “tables=somecollection”을 받는데 이 동작은 유지됩니다.

  참고: [#2206](https://www.sqlalchemy.org/trac/ticket/2206)
- **[schema]**

  타입에 “affinity” 값이 없으면 Table의 “autoincrement” 감지가 실패하던 버그를 수정했습니다. 특히 사이트의 UUID 예제에서 TypeEngine을 “impl”로 사용하는 경우에 발생했습니다.
- **[schema]**

  위치 인수인 생성자 인수나 기본값과 다른 kwargs만 표시하는 개선된 repr()을 TypeEngine 객체에 추가했습니다.

  참고: [#2209](https://www.sqlalchemy.org/trac/ticket/2209)

### postgresql

- **[postgresql]**

  Index에 새로운 “postgresql_ops” 인수를 추가하여 인덱싱된 열에 PostgreSQL 연산자 클래스를 지정할 수 있습니다. Filip Zyzniewski님 제공.

  참고: [#2198](https://www.sqlalchemy.org/trac/ticket/2198)

### mysql

- **[mysql]**

  OurSQL 방언이 XA 명령에 ‘”’ 대신 ansi 중립 인용 기호 “‘“를 사용하도록 수정했습니다. 0.6.9에도 포함됩니다.

  참고: [#2186](https://www.sqlalchemy.org/trac/ticket/2186)

### sqlite

- **[sqlite]**

  SQLite 방언이 더 이상 리플렉션된 기본값에서 따옴표를 제거하지 않아 CREATE TABLE의 왕복이 동작합니다. 이는 기본값의 정확한 형태를 유지하는 다른 방언과 일관됩니다.

  참고: [#2189](https://www.sqlalchemy.org/trac/ticket/2189)

### mssql

- **[mssql]**

  ”Easysoft” unix 드라이버가 감지되면 바인드 값을 유니코드가 아닌 바이트로 전달하도록 pyodbc 방언을 조정했습니다. 이는 FreeTDS에서 발생하는 것과 동일한 동작입니다. Easysoft는 특정 상황에서 Python 유니코드를 전달하면 세그폴트가 발생하는 것으로 보입니다.

### oracle

- **[oracle]**

  연결 끊김 코드에 ORA-00028을 추가하고, 코드를 얻기 위해 cx_oracle _Error.code를 사용합니다. 0.6.9에도 포함됩니다.

  참고: [#2200](https://www.sqlalchemy.org/trac/ticket/2200)
- **[oracle]**

  연결 이벤트 중에 포착할 수 있는 ORA-01033을 연결 끊김 코드에 추가했습니다.

  참고: [#2201](https://www.sqlalchemy.org/trac/ticket/2201)
- **[oracle]**

  올바른 DDL을 생성하지 않던 oracle.RAW 타입을 고쳤습니다. 0.6.9에도 포함됩니다.

  참고: [#2220](https://www.sqlalchemy.org/trac/ticket/2220)
- **[oracle]**

  예약어 목록에 CURRENT를 추가했습니다. 0.6.9에도 포함됩니다.

  참고: [#2212](https://www.sqlalchemy.org/trac/ticket/2212)
- **[oracle]**

  한 매핑에서 같은 타입을 두 번 사용하면 첫 번째 이후의 어트리뷰트가 계측되지 않던 mutable 확장의 버그를 수정했습니다.
- **[oracle]**

  None 또는 대응하지 않는 타입을 설정하면 오류가 발생하던 mutable 확장의 버그를 수정했습니다. 이제 None을 받아 모든 어트리뷰트에 None을 할당하며, 잘못된 값은 ValueError를 발생시킵니다.

## 0.7.1

릴리스: Sun Jun 05 2011

### general

- **[general]**

  Windows 64비트 + VC express에서 C 확장 빌드 실패가 적절한 예외를 발생시키지 않는 Python 버그 7511의 우회 방법을 추가했습니다

  참고: [#2184](https://www.sqlalchemy.org/trac/ticket/2184)

### orm

- **[orm]**

  이제 자기 참조 관계에서 “delete-orphan” 캐스케이드를 사용할 수 있습니다. SQLA 0.7부터는 ORM 수준에서 “자식 없는 부모”를 더 이상 강제하지 않으며, 이 검사는 외래 키의 null 허용 여부에 맡겨지기 때문입니다. 관련 항목:

  참고: [#1912](https://www.sqlalchemy.org/trac/ticket/1912)
- **[orm]**

  새로운 “mutable” 확장이 이벤트를 서브클래스로 올바르게 전파하도록 고쳤습니다. 서브클래스에 대해 여러 이벤트 리스너를 생성하지도 않습니다.

  참고: [#2180](https://www.sqlalchemy.org/trac/ticket/2180)
- **[orm]**

  플러시 시 “identity” 키가 감지되지 않을 때 나타나는 메시지의 텍스트를 수정하여, Column이 자동 증가를 올바르게 감지하도록 설정되지 않았다는 흔한 원인을 포함하도록 했습니다. 0.6.8에도 포함됩니다.

  참고: [#2170](https://www.sqlalchemy.org/trac/ticket/2170)
- **[orm]**

  트랜잭션 수준의 “deleted” 컬렉션에서 제거된(expunged) 상태가 정리되지 않아, 나중에 transient가 되면 오류가 발생하던 버그를 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2182](https://www.sqlalchemy.org/trac/ticket/2182)

### engine

- **[engine]**

  잘 알려지지 않았고 중복되는 Connection/Engine의 스키마/SQL 지향 메서드를 사용 중단합니다: reflecttable(), create(), drop(), text(), engine.func
- **[engine]**

  내부적으로 예외가 발생하지 않도록 RowProxy 결과 행의 __contains__() 메서드를 조정했습니다. NoSuchColumnError()도 열 구성 요소를 문자열로 강제 변환할 수 있는지와 관계없이 메시지를 생성합니다. 0.6.8에도 포함됩니다.

  참고: [#2178](https://www.sqlalchemy.org/trac/ticket/2178)

### sql

- **[sql]**

  metadata.reflect(bind)가 bind 인수로 전달된 Connection을 닫던 버그를 수정했습니다. 0.6부터의 회귀입니다.
- **[sql]**

  Select가 ‘.c’ 컬렉션에 무엇이 있는지 결정하는 과정을 간소화했습니다. 동작은 동일하지만, select([])에 전달된 원시 ClauseList()(어차피 문서화된 경우는 아님)가 이제 무시되지 않고 개별 열 요소로 확장됩니다.

### postgresql

- **[postgresql]**

  숫자 배열, MATCH 연산자와 관련된 단위 테스트 일부를 수정했습니다. 잠재적인 부동 소수점 부정확성 문제를 수정했으며, MATCH 연산자의 특정 테스트는 현재 EN 지향 로캘 안에서만 실행됩니다. 0.6.8에도 포함됩니다.

  참고: [#2175](https://www.sqlalchemy.org/trac/ticket/2175)

### mysql

- **[mysql]**

  windows에 설치된 MySQL에서 단위 테스트가 100% 통과합니다.
- **[mysql]**

  windows의 MySQL에서 대소문자가 섞인 이름의 테이블을 리플렉션할 때 실패하던 “대소문자 조정” 단계를 제거했습니다. windows MySQL 서버로 몇 가지 실험을 한 결과, 이 단계가 상황에 별로 도움이 되지 않는다고 판단했습니다. MySQL은 windows가 아닌 플랫폼에서도 FK 이름을 올바른 대소문자로 반환하지 않으며, 이 단계를 제거하면 적어도 리플렉션이 다른 OS에서와 더 비슷하게 동작합니다. 여기에 경고를 넣는 것도 고려했지만 어떤 조건에서 그런 경고를 발생시킬 수 있는지 판단하기 어려워 일단 미루고, 대신 문서를 추가했습니다.

  참고: [#2181](https://www.sqlalchemy.org/trac/ticket/2181)
- **[mysql]**

  MySQLdb를 사용하고 DBAPI가 constants.CLIENT 모듈을 제공하지 않으면 supports_sane_rowcount가 False로 설정됩니다.

### sqlite

- **[sqlite]**

  연결 시 현재 격리 모드를 확인하기 위해 “PRAGMA read_uncommitted”를 호출할 때 cursor.fetchone()에서 None을 받아들이고 SERIALIZABLE을 기본값으로 사용합니다. 이는 이 기능이 없던 3.3.0 이전 SQLite 버전을 지원하기 위한 것입니다.

  참고: [#2173](https://www.sqlalchemy.org/trac/ticket/2173)

## 0.7.0

릴리스: Fri May 20 2011

### orm

- **[orm]**

  query.options(someoption(“nonexistent name”))이 오류를 발생시키지 않던, 0.7b4에서 생긴(!) 회귀를 수정했습니다. 또한 옵션이 열 기반 요소를 기준으로 구성하려는 경우에 대한 추가 오류 포착을 추가하고, 맞춤형 오류 메시지 일부도 추가로 손보았습니다. 해당 항목:

  참고: [#2069](https://www.sqlalchemy.org/trac/ticket/2069)
- **[orm]**

  query.count()가 “count(1)” 대신 “count(*)”를 내보냅니다.

  참고: [#2162](https://www.sqlalchemy.org/trac/ticket/2162)
- **[orm]**

  from_self(), union() 또는 그 밖의 “자기 자신에서 select” 작업에서의 Query 절 적응을 미세 조정했습니다. 중첩된 “자기 자신에서” 쿼리에 존재하는, filter(), order_by() 등에 추가된 일반 SQL 표현식 요소는 ORM 표현식 요소와 같은 방식으로 *실제로* 적응됩니다. 이러한 요소는 달리 쉽게 접근할 수 없기 때문입니다.

  참고: [#2155](https://www.sqlalchemy.org/trac/ticket/2155)
- **[orm]**

  자기 자신과 관련된 조인 상속 서브클래스, 또는 하위 서브클래스의 열이 조인 조건에 없는 서브클래스의 서브클래스와 관련된 조인 상속 서브클래스에서, “자기 참조” 관계의 판단이 우회 방법 없이 실패하던 버그를 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2149](https://www.sqlalchemy.org/trac/ticket/2149)
- **[orm]**

  mapper()가 부모와 자식 클래스 사이의 상속 조건을 결정할 때 관련 없는 테이블에 대한 구성되지 않은 외래 키를 무시하지만, 상속되는 테이블에 관해 해석되지 않은 열과 테이블 이름에 대해서는 평소처럼 예외를 발생시킵니다. 이는 이전에 declarative에 이미 적용된 동작을 개선하고 일반화한 것입니다. 0.6.8에는 조인 조건이 결정되는 방식을 근본적으로 바꾸지 않는, 더 보수적인 버전이 있습니다.

  참고: [#2153](https://www.sqlalchemy.org/trac/ticket/2153)
- **[orm]**

  주어진 엔터티가 단일한 전체 클래스 엔터티나 매퍼가 아닌 경우(즉 열인 경우) query.get()을 호출하는 것은 오류입니다. 0.6.8에서는 사용 중단 경고입니다.

  참고: [#2144](https://www.sqlalchemy.org/trac/ticket/2144)
- **[orm]**

  일부 상황에서 아이덴티티 맵과 함께 발생할 수 있던 잠재적인 KeyError를 수정했습니다. 다음의 일부입니다.

  참고: [#2148](https://www.sqlalchemy.org/trac/ticket/2148)
- **[orm]**

  다른 세션을 사용하도록 Query를 전환하는 Query.with_session() 메서드를 추가했습니다.
- **[orm]**

  수평 샤드 쿼리는 다음에 따라 연결별로 실행 옵션을 사용해야 합니다.

  참고: [#2131](https://www.sqlalchemy.org/trac/ticket/2131)
- **[orm]**

  non_primary 매퍼가 기본 매퍼의 _identity_class를 상속합니다. 보통 상속 매핑에 있는 클래스에 대해 설정된 non_primary가 기본 매퍼의 결과와 아이덴티티 맵이 호환되는 결과를 생성하도록 하기 위한 것입니다(0.6.8에도 포함)

  참고: [#2151](https://www.sqlalchemy.org/trac/ticket/2151)
- **[orm]**

  ”can’t execute syncrule for destination column ‘q’; mapper ‘X’ does not map this column” 오류 메시지가 올바른 매퍼를 참조하도록 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2163](https://www.sqlalchemy.org/trac/ticket/2163)
- **[orm]**

  polymorphic_union()에 “cast_nulls” 옵션이 추가되었습니다. 레이블이 지정된 NULL 열을 렌더링할 때 CAST 사용을 비활성화합니다.

  참고: [#1502](https://www.sqlalchemy.org/trac/ticket/1502)
- **[orm]**

  polymorphic_union()이 열을 원래 테이블 순서로 렌더링합니다. 이 순서는 해당 열이 나타나는 다형성 union 목록의 첫 번째 테이블/selectable을 따릅니다(이 목록 자체는 OrderedDict를 전달하지 않는 한 순서가 없는 매핑입니다).
- **[orm]**

  익명 별칭에 매핑된 매퍼가 로깅을 사용할 때 별칭 이름의 이스케이프되지 않은 % 기호 때문에 실패하던 버그를 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2171](https://www.sqlalchemy.org/trac/ticket/2171)

### examples

- **[examples]**

  아주 오래된 “다형성 연관” 예제를 제거하고, 선언적 믹스인을 사용하는 업데이트된 예제 집합 “generic_associations”로 교체했습니다. 각각 대안적인 테이블 배치를 보여 줍니다.

### sql

- **[sql]**

  다른 레이블을 포함하는 select()의 레이블을 중첩하면 잘못된 내보낸 열이 생성되던 버그를 수정했습니다. 특히 다른 column_property()에 대한 ORM column_property() 매핑이 손상되었습니다. 0.6.8에도 포함됩니다

  참고: [#2167](https://www.sqlalchemy.org/trac/ticket/2167)
- **[sql]**

  조인 조건을 결정할 때의 처리를 변경하여 외래 키 오류를 주어진 두 테이블 사이에서만 고려합니다. 즉 t1.join(t2)는 ‘t1’ 또는 ‘t2’와 관련된 FK 오류를 보고하지만 ‘t3’과 관련된 것은 모두 건너뜁니다. 이는 join()뿐만 아니라 ORM 관계와 상속 조건 로직에도 영향을 줍니다.
- **[sql]**

  매우 특이한 DBAPI 오류가 발생할 때 자동으로 닫히는 연결이 실제로 닫히도록 execute 절차 안의 오류 처리를 일부 개선했습니다.
- **[sql]**

  metadata.reflect()와 reflection.Inspector()가 내부적으로 획득한 연결을 닫을 때 GC에 일부 의존하던 것을 수정했습니다.
- **[sql]**

  Column .name에 빈 문자열이 할당되는 경우에 대한 명시적 검사를 추가했습니다

  참고: [#2140](https://www.sqlalchemy.org/trac/ticket/2140)
- **[sql]**

  열의 server_onupdate에 FetchedValue를 전달하면 부모 “column”이 할당되지 않던 버그를 수정하고, 모든 열 기본값 할당 패턴에 대한 테스트 커버리지를 추가했습니다. 0.6.8에도 포함됩니다

  참고: [#2147](https://www.sqlalchemy.org/trac/ticket/2147)

### postgresql

- **[postgresql]**

  psycopg2 방언의 psycopg2_version 파싱을 수정했습니다.
- **[postgresql]**

  이름이 변경된 열에 대한 인덱스 리플렉션이 실패하던, PG 9에 영향을 주는 버그를 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2141](https://www.sqlalchemy.org/trac/ticket/2141)

### mssql

- **[mssql]**

  스키마로 한정된 테이블에 적용된 별칭이 바깥쪽 select 문으로 새어 나가던 MSSQL 방언의 버그를 수정했습니다. 0.6.8에도 포함됩니다.

  참고: [#2169](https://www.sqlalchemy.org/trac/ticket/2169)

### misc

- **[no_tags]**

  이 섹션은 0.7b4에서 0.7.0까지의 변경 사항을 문서화합니다. SQLAlchemy 0.7의 새로운 기능 개요는 <https://docs.sqlalchemy.org/en/latest/changelog/migration_07.html> 을 참조하세요
- **[documentation]**

  ext.mutable 문서에서 “collections.MutableMapping” abc의 사용을 제거했습니다. 잘못 사용되고 있었으며 어쨌든 예제를 이해하기 더 어렵게 만들기 때문입니다.

  참고: [#2152](https://www.sqlalchemy.org/trac/ticket/2152)
- **[ext]**

  None이 적절히 처리되지 않고 교체 이벤트가 적절히 처리되지 않던 sqlalchemy.ext.mutable 확장의 버그를 수정했습니다.

  참고: [#2143](https://www.sqlalchemy.org/trac/ticket/2143)

## 0.7.0b4

릴리스: Sun Apr 17 2011

### general

- **[general]**

  이 파일인 CHANGES의 형식을 변경했습니다. 형식 변경은 0.7 릴리스에 적용되었습니다.
- **[general]**

  ”-declarative” 변경 사항은 밀접하게 관련되어 있으므로 이제 “-orm” 섹션 바로 아래에 나열됩니다.
- **[general]**

  0.5 시리즈의 변경 사항은 CHANGES_PRE_05를 대체하는 CHANGES_PRE_06 파일로 옮겨졌습니다.
- **[general]**

  0.6.7과 0.6 시리즈 내 이후 버전의 변경 이력은 이제 0.6 브랜치의 CHANGES 파일에만 나열됩니다. 0.7 CHANGES 파일(즉 이 파일)에는 모든 0.6 변경 사항이 함께 적용된 0.7 섹션 안에 인라인으로 나열됩니다(모든 0.6 변경 사항이 0.7에도 있기 때문입니다). 여기서 0.6 버전에도 적용되는 변경 사항은 그렇게 표시되며, 구현/동작에 차이가 있으면 그것도 표시됩니다.

### orm

- **[orm]**

  query.update(), query.delete()를 호출할 때의 “evaluate”와 “fetch” 평가를 일부 수정했습니다. 레코드 조회는 모든 경우에 autoflush 후, update/delete가 내보내지기 전에 수행되어, 플러시되지 않은 데이터가 있는 경우와 만료된 객체가 평가 중에 실패하는 경우를 방지합니다.

  참고: [#2122](https://www.sqlalchemy.org/trac/ticket/2122)
- **[orm]**

  슈퍼타입에 대해 다형성이 아닌 서브클래스를 플러시하려고 할 때 발생하는 예외의 문구를 다듬었습니다.

  참고: [#2063](https://www.sqlalchemy.org/trac/ticket/2063)
- **[orm]**

  쿼리 옵션이 대상 엔터티를 찾을 수 없을 때의 문구를 한 번 더 조정했습니다. 경로가 루트 엔터티 중 하나에서 시작해야 한다고 설명합니다.
- **[orm]**

  backref와 관련된 상태 처리를 일부 수정했습니다. 보통 autoflush=False일 때 역참조된 컬렉션이 순 변경이 없는 추가/제거를 제대로 처리하지 못했습니다. 테스트 사례와 패치를 제공한 Richard Murri님께 감사드립니다. (0.6.7에도 포함).

  참고: [#2123](https://www.sqlalchemy.org/trac/ticket/2123)
- **[orm]**

  NULL이 포함된 기본 키 값에 대해 UPDATE 또는 DELETE를 요청받는 비정상적인 조건을 감지하는 검사를 UOW 안에 추가했습니다.

  참고: [#2127](https://www.sqlalchemy.org/trac/ticket/2127)
- **[orm]**

  어트리뷰트 이력을 일부 다듬었습니다. 아마 0.8에서 더 많은 변경이 예정되어 있지만, 지금은 스칼라 이력이 존재하지 않는 값에 None을 채우는 “부작용”을 갖지 않도록 이력을 수정했습니다. 이로써 None 설정과 실제 변경 없음을 조금 더 잘 구분할 수 있으며, 다음에도 영향을 줍니다.

  참고: [#2127](https://www.sqlalchemy.org/trac/ticket/2127)
- **[orm]**

  from_self()를 사용하면 “having” 절이 안쪽 쿼리에서 바깥쪽 쿼리로 복사되던 문제를 수정했습니다. 특히 이로 인해 0.7 방식의 count() 쿼리가 손상되었습니다. (0.6.7에도 포함)

  참고: [#2130](https://www.sqlalchemy.org/trac/ticket/2130)
- **[orm]**

  Query.execution_options() 메서드가 이제 옵션을 SELECT 문이 아닌 Connection에 전달하므로, 격리 수준과 컴파일된 캐시를 포함한 모든 사용 가능한 옵션을 사용할 수 있습니다.

  참고: [#2131](https://www.sqlalchemy.org/trac/ticket/2131)

### engine

- **[engine]**

  C 확장이 이제 CPython 2.x에서 기본적으로 활성화되며, 컴파일에 실패하면 순수 python으로 폴백합니다.

  참고: [#2129](https://www.sqlalchemy.org/trac/ticket/2129)

### sql

- **[sql]**

  ”compiled_cache” 실행 옵션을 Connection이 아닌 SELECT 문에 전달하면 이제 오류가 발생합니다. 이전에는 완전히 무시되었습니다. 언젠가 이 옵션이 문 단위로 동작하게 하는 것을 검토할 수도 있습니다.

  참고: [#2131](https://www.sqlalchemy.org/trac/ticket/2131)
- **[sql]**

  기본 TypeEngine 클래스에 “모두 받는” 생성자를 사용 중단 경고와 함께 복원했습니다. Integer(11) 같은 코드가 여전히 성공하도록 하기 위한 것입니다.
- **[sql]**

  언피클되어 돌아온 MetaData()가 이제 추적하는 새로운 것들, 즉 Sequence 객체의 컬렉션과 스키마 이름 목록을 추적하지 않던 회귀를 수정했습니다.

  참고: [#2104](https://www.sqlalchemy.org/trac/ticket/2104)
- **[sql]**

  select()의 limit/offset 키워드와 select.limit()/offset()에 전달된 값이 정수로 강제 변환됩니다. (0.6.7에도 포함)

  참고: [#2116](https://www.sqlalchemy.org/trac/ticket/2116)
- **[sql]**

  over() 절에서 “from” 절을 수집한 결과가 리스트가 아닌 itertools.chain()이어서, 다른 절과 결합할 때 “can only concatenate list” TypeError가 발생하던 버그를 수정했습니다.
- **[sql]**

  over() 절에서 “partition”과 “order by” 절 사이에 “,”가 잘못 배치되던 것을 수정했습니다.

  참고: [#2134](https://www.sqlalchemy.org/trac/ticket/2134)
- **[sql]**

  PrimaryKeyConstraint의 before/after attach 이벤트가 이제 동작하며, 모든 제약 조건 타입의 before/after 이벤트에 대한 테스트를 추가했습니다.

  참고: [#2105](https://www.sqlalchemy.org/trac/ticket/2105)
- **[sql]**

  표현식 라이브러리에 명시적인 true()/false() 구성 요소를 추가했습니다. 강제 변환 규칙이 “False”/”True”를 가로채 이러한 구성 요소로 만듭니다. 0.6에서는 구성 요소가 보통 곧바로 문자열로 변환되었는데, 0.7에서는 더 이상 허용되지 않았습니다.

  참고: [#2117](https://www.sqlalchemy.org/trac/ticket/2117)

### schema

- **[schema]**

  Table의 ‘useexisting’ 플래그가 새로운 플래그 쌍 ‘keep_existing’과 ‘extend_existing’으로 대체되었습니다. ‘extend_existing’은 ‘useexisting’과 동일하며, 기존 Table이 반환되고 추가 생성자 요소가 더해집니다. ‘keep_existing’을 사용하면 기존 Table이 반환되지만 추가 생성자 요소는 더해지지 않습니다. 이러한 요소는 Table이 새로 생성될 때만 적용됩니다.

  참고: [#2109](https://www.sqlalchemy.org/trac/ticket/2109)

### postgresql

- **[postgresql]**

  Python 3용 Psycopg2를 이제 지원합니다.
- **[postgresql]**

  pg8000을 사용할 때의 정밀 숫자 지원을 수정했습니다.

  참고: [#2132](https://www.sqlalchemy.org/trac/ticket/2132)

### sqlite

- **[sqlite]**

  열 이름 없이 “REFERENCES <tablename>”으로 생성된 외래 키의 리플렉션이 실패하던 버그를 수정했습니다. (0.6.7에도 포함)

  참고: [#2115](https://www.sqlalchemy.org/trac/ticket/2115)

### oracle

- **[oracle]**

  특수 문자, 밑줄, 비 ASCII 문자가 있는 이름처럼 열 자체나 이름으로 생성된 바인드 매개변수에 따옴표가 필요한 열 이름을 사용할 때, 이제 cx_oracle과 통신하면서 바인드 매개변수 키를 올바르게 변환합니다. (0.6.7에도 포함)

  참고: [#2100](https://www.sqlalchemy.org/trac/ticket/2100)
- **[oracle]**

  Oracle 방언에 use_binds_for_limits=False create_engine() 플래그를 추가했습니다. LIMIT/OFFSET 값을 바인드 대신 인라인으로 렌더링하며, Oracle이 사용하는 실행 계획을 바꾸는 것으로 보고되었습니다. (0.6.7에도 포함)

  참고: [#2116](https://www.sqlalchemy.org/trac/ticket/2116)

### misc

- **[types]**

  코어 타입에 REAL이 추가되었습니다. PostgreSQL, SQL Server, MySQL, SQLite에서 지원됩니다. 추가 인수를 더하는 SQL Server와 MySQL 버전도 해당 방언에서 여전히 사용할 수 있다는 점에 유의하세요.

  참고: [#2081](https://www.sqlalchemy.org/trac/ticket/2081)
- **[types]**

  대상 + 이벤트 이름이 주어지면 장식된 함수를 리스너로 적용하는 @event.listens_for() 데코레이터를 추가했습니다.

  참고: [#2106](https://www.sqlalchemy.org/trac/ticket/2106)
- **[pool]**

  AssertionPool이 이제 현재 체크아웃된 연결이 어디에서 획득되었는지 나타내는 트레이스백을 저장합니다. 이 트레이스백은 두 번째 동시 체크아웃 시 발생하는 단언문 안에 보고됩니다. Gunnlaugur Briem님 제공

  참고: [#2103](https://www.sqlalchemy.org/trac/ticket/2103)
- **[pool]**

  ”pool.manage” 기능이 더 이상 각 풀의 인수를 해시하는 데 피클을 사용하지 않습니다.
- **[documentation]**

  SQLite DATE/TIME/DATETIME 타입을 문서화했습니다. (0.6.7에도 포함)

  참고: [#2029](https://www.sqlalchemy.org/trac/ticket/2029)
- **[documentation]**

  올바른 타입 연관 메서드를 표시하도록 mutable 확장 문서를 수정했습니다.

  참고: [#2118](https://www.sqlalchemy.org/trac/ticket/2118)

## 0.7.0b3

릴리스: Sun Mar 20 2011

### general

- **[general]**

  PyPy에서 실행할 때의 단위 테스트를 대폭 수정했습니다(Alex Gaynor님 제공).

### orm

- **[orm]**

  query.count()의 기반 접근 방식을 변경했습니다. query.count()는 이제 모든 경우에 정확히 다음과 같습니다.

  > **query.**
  >   from_self(func.count(literal_column(‘1’))).
  >   scalar()

  즉 “select count(1) from (<full query>)”입니다. 이는 모든 경우에 서브쿼리를 생성하지만, count()가 이전에 시도하던 모든 추측을 크게 단순화합니다. 그러한 추측은 특히 조인 테이블 상속과 그 밖의 조인이 관련된 많은 시나리오에서 여전히 실패하곤 했습니다. 그 외에는 매우 단순한 count에 대해 생성되는 서브쿼리가 정말 문제라면 최적화로 query(func.count())를 사용하세요.

  참고: [#2093](https://www.sqlalchemy.org/trac/ticket/2093)
- **[orm]**

  반복 중에 드물게 발생하는 weakref 콜백과 관련하여 아이덴티티 맵을 일부 변경했습니다. 뮤텍스는 제거되었습니다. gc가 더 많은 메모리를 얻으려고 반복 시점에 객체를 수집할 때 재진입(즉 한 스레드 안) 교착 상태를 일으킬 수 있는 것으로 보이기 때문입니다. 반복 메서드가 내부적으로 단일 values() 호출로 전체 객체 목록을 획득하므로 “dictionary changed during iteration”은 극히 드물 것으로 기대합니다. 0.6.7에는 여전히 뮤텍스를 유지하는 더 보수적인 수정이 있다는 점에 유의하세요.

  참고: [#2087](https://www.sqlalchemy.org/trac/ticket/2087)
- **[orm]**

  주어진 객체에 메모리상의 어트리뷰트 간 참조가 없더라도 relationship() 의존성에 따라 플러시 순서를 정하도록 작업 단위를 조정했습니다. 이는 0.5 이전의 동작이었으며, 외래 키/기본 키만 설정된 Parent/Child의 플러시가 성공합니다. 그러면서도 현재 플러시 안에 실제로 있는 상태와 대응하지 않는 쓸모없는 내부 의존성 구조를 플러시 안에 대량으로 생성하지 않는 0.6 이상의 특성은 유지합니다.

  참고: [#2082](https://www.sqlalchemy.org/trac/ticket/2082)
- **[orm]**

  부모 엔터티가 완전히 존재하지 않는데 (보통 잘못) 로더 옵션을 사용하면서 열만 있는 엔터티에 대해 쿼리할 때 발생하는 오류 메시지를 개선했습니다.

  참고: [#2069](https://www.sqlalchemy.org/trac/ticket/2069)
- **[orm]**

  문자열 키를 사용하여 지연 로드에 적용된 경로가 잘못된 엔터티의 같은 이름을 가진 어트리뷰트와 겹칠 수 있던 query.options()의 버그를 수정했습니다. 0.6.7에는 이에 대한 더 보수적인 수정이 있다는 점에 유의하세요.

  참고: [#2098](https://www.sqlalchemy.org/trac/ticket/2098)

### examples

- **[examples]**

  declarative를 사용하도록 연관 및 연관 프록시 예제를 업데이트하고, 연관 프록시의 “한계를 넓히는” 예제인 새로운 dict_of_sets_with_default.py를 추가했습니다.
- **[examples]**

  Beaker 캐싱 예제에서 query_callable() 함수에 “query_cls” 인수를 사용할 수 있습니다. (0.6.7에도 포함)

  참고: [#2090](https://www.sqlalchemy.org/trac/ticket/2090)

### engine

- **[engine]**

  AssertionPool의 회귀 버그를 수정했습니다.

  참고: [#2097](https://www.sqlalchemy.org/trac/ticket/2097)
- **[engine]**

  잘못된 방언이 지정되었을 때 발생하는 예외를 ArgumentError로 변경했습니다.

  참고: [#2060](https://www.sqlalchemy.org/trac/ticket/2060)

### sql

- **[sql]**

  Column이 서브클래싱되었고 생성자의 TypeError 때문에 _make_proxy()가 복사본을 만들지 못하는 경우에 대해 상세히 설명하는 오류 메시지를 추가했습니다. 이 경우 _constructor 메서드를 구현해야 합니다.
- **[sql]**

  Table 객체를 위한 새로운 이벤트 “column_reflect”를 추가했습니다. 리플렉션 안에서 객체가 생성되기 전에 Column에 관한 info 딕셔너리를 받으며, 딕셔너리를 수정하여 키, 이름, 타입, info 딕셔너리를 포함한 결과 Column의 대부분의 측면을 제어할 수 있습니다.

  참고: [#2095](https://www.sqlalchemy.org/trac/ticket/2095)
- **[sql]**

  ”column_reflect” 이벤트를 Table의 모든 인스턴스가 아닌 특정 Table 객체와 함께 사용할 수 있도록 돕기 위해, 새로운 인수 “listeners”를 사용하여 Table 객체를 구성하면서 인라인으로 리스너를 추가할 수 있습니다. 이 인수는 (<eventname>, <fn>) 형태의 튜플 리스트이며, 리플렉션 과정이 시작되기 전에 Table에 적용됩니다.
- **[sql]**

  새로운 범용 함수 “next_value()”를 추가했습니다. Sequence 객체를 인수로 받아 대상 플랫폼에서 지원되는 경우 적절한 “다음 값” 생성 문자열을 렌더링합니다. Sequence 자체에도 “.next_value()” 메서드를 제공합니다.

  참고: [#2085](https://www.sqlalchemy.org/trac/ticket/2085)
- **[sql]**

  func.next_value() 또는 그 밖의 SQL 표현식을 insert() 구성 요소에 직접 포함할 수 있으며, 기본 키 열과 함께 암묵적 또는 명시적 “returning”을 사용하면 새로 생성된 값이 result.inserted_primary_key에 나타납니다.

  참고: [#2084](https://www.sqlalchemy.org/trac/ticket/2084)
- **[sql]**

  ResultProxy에 “returns_rows”, “is_insert” 접근자를 추가했습니다 (0.6.7에도 포함)

  참고: [#2089](https://www.sqlalchemy.org/trac/ticket/2089)

### postgresql

- **[postgresql]**

  postgresql 방언에 RESERVED_WORDS를 추가했습니다. (0.6.7에도 포함)

  참고: [#2092](https://www.sqlalchemy.org/trac/ticket/2092)
- **[postgresql]**

  ”length” 매개변수와 “varying” 매개변수를 허용하도록 BIT 타입을 수정했습니다. 리플렉션도 수정했습니다. (0.6.7에도 포함)

  참고: [#2073](https://www.sqlalchemy.org/trac/ticket/2073)

### mssql

- **[mssql]**

  보통 Inspector 인터페이스를 사용할 때 뷰의 정의를 얻는 데 사용되는 쿼리를 정보 스키마 대신 sys.sql_modules를 사용하도록 재작성했습니다. 이로써 4000자보다 긴 뷰 정의를 완전히 반환할 수 있습니다. (0.6.7에도 포함)

  참고: [#2071](https://www.sqlalchemy.org/trac/ticket/2071)

### misc

- **[declarative]**

  __mapper_args__의 “해시 가능”하지 않은 인수가 항상 해시 가능하고 열일 수도 있는 인수로 오인되지 않습니다. (0.6.7에도 포함)

  참고: [#2091](https://www.sqlalchemy.org/trac/ticket/2091)
- **[firebird]**

  create_engine()의 “implicit_returning” 플래그를 False로 설정하면 이를 따릅니다. (0.6.7에도 포함)

  참고: [#2083](https://www.sqlalchemy.org/trac/ticket/2083)
- **[informix]**

  informix 방언에 RESERVED_WORDS를 추가했습니다. (0.6.7에도 포함)

  참고: [#2092](https://www.sqlalchemy.org/trac/ticket/2092)
- **[ext]**

  ShardedQuery를 추가로 서브클래싱할 수 있도록 horizontal_shard의 ShardedSession 클래스가 일반적인 Session 인수 “query_cls”를 생성자 인수로 받습니다. (0.6.7에도 포함)

  참고: [#2090](https://www.sqlalchemy.org/trac/ticket/2090)

## 0.7.0b2

릴리스: Sat Feb 19 2011

### orm

- **[orm]**

  Session.merge()가 인수 하나를 빠뜨린 채 load() 이벤트를 호출하던 버그를 수정했습니다.

  참고: [#2053](https://www.sqlalchemy.org/trac/ticket/2053)
- **[orm]**

  MapperExtension 또는 SessionExtension에서 이벤트를 생성할 때, 재정의되지 않은 모든 메서드에 대해 아무 일도 하지 않는 이벤트가 생성되지 않게 하는 로직을 추가했습니다.

  참고: [#2052](https://www.sqlalchemy.org/trac/ticket/2052)

### examples

- **[examples]**

  Beaker 예제가 이제 캐시 키를 생성할 때 ‘limit’과 ‘offset’, 그리고 내장된 FROM 절 안의 바인드 매개변수(union()이나 from_self()를 사용할 때처럼)를 고려합니다.

### sql

- **[sql]**

  EngineEvents 이벤트 클래스의 이름을 ConnectionEvents로 변경했습니다. 최종 사용자 코드가 이러한 클래스에 직접 접근하는 일은 없으므로, 최종 사용자에게는 엄밀히 문서 변경입니다. 또한 이벤트가 내부적으로 엔진과 연결에 연결되는 방식을 단순화했습니다.

  참고: [#2059](https://www.sqlalchemy.org/trac/ticket/2059)
- **[sql]**

  ’metadata’ 인수로 MetaData() 객체를 전달한 Sequence() 구성 요소가 “checkfirst” 로직을 포함하여 metadata.create_all()과 metadata.drop_all() 안의 CREATE/DROP 문에 포함됩니다.

  참고: [#2055](https://www.sqlalchemy.org/trac/ticket/2055)
- **[sql]**

  Column.references() 메서드가 이제 부모 테이블만이 아니라 주어진 열을 정확히 참조하는 외래 키가 있으면 True를 반환합니다.

  참고: [#2064](https://www.sqlalchemy.org/trac/ticket/2064)

### postgresql

- **[postgresql]**

  정수 PK 열에서 SMALLINT와 BIGINT 타입이 SMALLINT와 BIGSERIAL 대신 둘 다 SERIAL을 생성하던, 0.6부터 존재한 회귀를 수정했습니다

  참고: [#2065](https://www.sqlalchemy.org/trac/ticket/2065)

### misc

- **[declarative]**

  인라인으로 배치된 Column 객체가 있는 composite()가 초기화되지 않던 회귀를 수정했습니다. Column 객체는 이제 composite()와 인라인으로 두거나, 외부에 두고 이름이나 객체 참조로 가져올 수 있습니다.

  참고: [#2058](https://www.sqlalchemy.org/trac/ticket/2058)
- **[declarative]**

  이전 @classproperty 이름을 참조하던 오류 메시지가 @declared_attr을 참조하도록 수정합니다 (0.6.7에도 포함)

  참고: [#2061](https://www.sqlalchemy.org/trac/ticket/2061)
- **[declarative]**

  __table_args__ 튜플 끝의 딕셔너리가 이제 선택 사항입니다.

  참고: [#1468](https://www.sqlalchemy.org/trac/ticket/1468)
- **[ext]**

  연관 프록시가 다대일 스칼라 어트리뷰트를 일대다 컬렉션으로 프록시할 때(즉 ‘전형적인’ 연관 프록시 사용 사례의 반대인 경우) 이제 any(), has(), contains()가 올바르게 동작합니다

  참고: [#2054](https://www.sqlalchemy.org/trac/ticket/2054)

## 0.7.0b1

릴리스: Sat Feb 12 2011

### general

- **[general]**

  새로운 이벤트 시스템, 모든 확장, 리스너 등을 대체

  참고: [#1902](https://www.sqlalchemy.org/trac/ticket/1902)
- **[general]**

  로깅 개선

  참고: [#1926](https://www.sqlalchemy.org/trac/ticket/1926)
- **[general]**

  설치 시 더 이상 Nose 플러그인을 설치하지 않음

  참고: [#1949](https://www.sqlalchemy.org/trac/ticket/1949)
- **[general]**

  sys.modules의 “sqlalchemy.exceptions” 별칭을 제거했습니다. 기본 SQLA 예외는 “from sqlalchemy import exc”를 통해 사용할 수 있습니다. “exc”의 “exceptions” 별칭은 당분간 “sqlalchemy”에 남아 있으며, 단지 sys.modules에 패치되지 않을 뿐입니다.

### orm

- **[orm]**

  더 간결한 형태의 query.join(target, onclause)

  참고: [#1923](https://www.sqlalchemy.org/trac/ticket/1923)
- **[orm]**

  하이브리드 어트리뷰트, synonym()을 구현/대체

  참고: [#1903](https://www.sqlalchemy.org/trac/ticket/1903)
- **[orm]**

  복합(composite)의 재작성

  참고: [#2008](https://www.sqlalchemy.org/trac/ticket/2008)
- **[orm]**

  변경 이벤트 확장, “mutable=True”를 대체

  더 보기

  [변경 이벤트 확장, “mutable=True”를 대체](migration_07.md#migration-mutation-extension)
- **[orm]**

  PickleType과 ARRAY의 변경 가능성이 기본적으로 꺼짐

  참고: [#1980](https://www.sqlalchemy.org/trac/ticket/1980)
- **[orm]**

  단순화된 polymorphic_on 할당

  참고: [#1895](https://www.sqlalchemy.org/trac/ticket/1895)
- **[orm]**

  부모가 없는 고아의 플러시 허용

  참고: [#1912](https://www.sqlalchemy.org/trac/ticket/1912)
- **[orm]**

  autocommit=True인 경우 플러시 집계 단계가 커밋 전에 일어나도록 조정했습니다. 이로써 autocommit=True가 expire_on_commit=True와 적절히 동작하며, 플러시 후 세션 훅이 autocommit=False일 때와 동일한 트랜잭션 컨텍스트에서 동작할 수 있습니다.

  참고: [#2041](https://www.sqlalchemy.org/trac/ticket/2041)
- **[orm]**

  컬렉션 멤버, 스칼라 참조 대상이 플러시의 일부가 아닐 때 경고 생성

  참고: [#1973](https://www.sqlalchemy.org/trac/ticket/1973)
- **[orm]**

  Table에서 파생되지 않은 구성 요소를 매핑할 수 있음

  참고: [#1876](https://www.sqlalchemy.org/trac/ticket/1876)
- **[orm]**

  Query의 튜플 레이블 이름 개선

  참고: [#1942](https://www.sqlalchemy.org/trac/ticket/1942)
- **[orm]**

  매핑된 열 어트리뷰트가 가장 구체적인 열을 먼저 참조

  참고: [#1892](https://www.sqlalchemy.org/trac/ticket/1892)
- **[orm]**

  같은 이름의 열이 둘 이상 있는 조인에 매핑하려면 명시적 선언이 필요

  참고: [#1896](https://www.sqlalchemy.org/trac/ticket/1896)
- **[orm]**

  매퍼는 polymorphic_on 열이 매핑된 selectable에 존재할 것을 요구

  참고: [#1875](https://www.sqlalchemy.org/trac/ticket/1875)
- **[orm]**

  compile_mappers()의 이름이 configure_mappers()로 변경되고, 구성 내부가 단순화됨

  참고: [#1966](https://www.sqlalchemy.org/trac/ticket/1966)
- **[orm]**

  aliased() 함수에 SQL FromClause 요소(즉 매핑된 클래스가 아닌 것)를 전달하면 AliasedClass에서 오류를 발생시키는 대신 element.alias()를 반환합니다.

  참고: [#2018](https://www.sqlalchemy.org/trac/ticket/2018)
- **[orm]**

  매핑이 버전 id를 사용하고 들어오는 상태에 version_id가 할당되어 있으면, Session.merge()가 들어오는 상태의 버전 id를 데이터베이스의 버전 id와 비교하여 일치하지 않을 때 StaleDataError를 발생시킵니다.

  참고: [#2027](https://www.sqlalchemy.org/trac/ticket/2027)
- **[orm]**

  Session.connection(), Session.execute()가 ‘bind’를 받아, execute/connection 작업이 엔진의 열린 트랜잭션에 명시적으로 참여할 수 있게 합니다.

  참고: [#1996](https://www.sqlalchemy.org/trac/ticket/1996)
- **[orm]**

  Query.join(), Query.outerjoin(), eagerload(), eagerload_all() 등이 더 이상 어트리뷰트의 리스트를 인수로 허용하지 않습니다(즉 0.5부터 사용 중단된 option([x, y, z]) 형태)
- **[orm]**

  ScopedSession.mapper가 제거되었습니다(0.5부터 사용 중단됨).
- **[orm]**

  수평 샤드 쿼리가 ‘shard_id’를 context.attributes에 배치하여 “load()” 이벤트에서 접근할 수 있습니다.

  참고: [#2031](https://www.sqlalchemy.org/trac/ticket/2031)
- **[orm]**

  여러 엔터티에 걸친 단일 contains_eager() 호출이, 각 끝점마다 별도의 contains_eager() 호출을 요구하는 대신(이는 제대로 문서화된 적이 없음) 해당 경로의 모든 컬렉션이 로드되어야 함을 나타냅니다.

  참고: [#2032](https://www.sqlalchemy.org/trac/ticket/2032)
- **[orm]**

  orm.aliased()에 사용된 “name” 필드가 이제 결과 SQL 문에 렌더링됩니다.
- **[orm]**

  Session weak_instance_dict=False는 사용 중단되었습니다.

  참고: [#1473](https://www.sqlalchemy.org/trac/ticket/1473)
- **[orm]**

  부모 객체의 참조가 해제된 후 컬렉션에 append나 이와 비슷한 이벤트가 발생하여 부모가 세션에서 “dirty”로 표시되지 못하는 비정상적인 경우에 예외가 발생합니다. 0.6.6에서는 경고였습니다.

  참고: [#2046](https://www.sqlalchemy.org/trac/ticket/2046)
- **[orm]**

  Query.distinct()가 이제 열 표현식을 *args로 받으며, PostgreSQL 방언은 이를 DISTINCT ON (<expr>)으로 해석합니다.

  참고: [#1069](https://www.sqlalchemy.org/trac/ticket/1069)
- **[orm]**

  flush() 중의 “다대일” 관계 로드를 추가로 조정했습니다. 버전 0.6.6의 변경([ticket:2002])으로 인해 플러시 중에 더 많은 “불필요한” 다대일 로드가 발생할 수 있었습니다. 추가 로딩 모드를 더하여, 플러시가 아무것도 놓치지 않는 데 필요한 정보를 계속 가져오면서도 이 특정 사용 사례에서 내보내는 SQL을 줄였습니다.

  참고: [#2049](https://www.sqlalchemy.org/trac/ticket/2049)
- **[orm]**

  attributes.get_history()에 전달되는 “passive” 값은 attributes 패키지에 정의된 상수 중 하나여야 합니다. True나 False를 보내는 것은 사용 중단되었습니다.
- **[orm]**

  별칭 객체에 고정된 이름을 할당할 수 있도록 Query.subquery()에 name 인수를 추가했습니다. (0.6.7에도 포함)

  참고: [#2030](https://www.sqlalchemy.org/trac/ticket/2030)
- **[orm]**

  조인 테이블 상속 매퍼의 로컬 매핑 테이블에 기본 키가 없으면(하지만 슈퍼클래스 테이블에는 pk가 있는 경우) 경고가 발생합니다. (0.6.7에도 포함)

  참고: [#2019](https://www.sqlalchemy.org/trac/ticket/2019)
- **[orm]**

  다형성 계층의 “중간” 클래스가 ‘polymorphic_identity’도 지정하지 않으면 ‘polymorphic_on’ 열을 갖지 못하여, 새로 고침 시 이상한 오류가 발생하고 해당 대상에서 쿼리할 때 잘못된 클래스가 로드되던 버그를 수정했습니다. 단일 테이블 상속을 사용할 때도 올바른 WHERE 조건을 내보냅니다. (0.6.7에도 포함)

  참고: [#2038](https://www.sqlalchemy.org/trac/ticket/2038)
- **[orm]**

  SQL 또는 서버 측 기본값이 있는 열을 include_properties나 exclude_properties로 매핑에서 제외하면 UnmappedColumnError가 발생하던 버그를 수정했습니다. (0.6.7에도 포함)

  참고: [#1995](https://www.sqlalchemy.org/trac/ticket/1995)
- **[orm]**

  부모 객체의 참조가 해제된 후 컬렉션에 append나 이와 비슷한 이벤트가 발생하여 부모가 세션에서 “dirty”로 표시되지 못하는 비정상적인 경우에 경고가 발생합니다. 0.7에서는 예외가 됩니다. (0.6.7에도 포함)

  참고: [#2046](https://www.sqlalchemy.org/trac/ticket/2046)

### sql

- **[sql]**

  over() 함수와 FunctionElement 클래스의 메서드를 추가했습니다. _Over() 구성 요소를 생성하며, 이는 다시 “윈도 함수”, 즉 “<window function> OVER (PARTITION BY <partition by>, ORDER BY <order by>)”를 생성합니다.

  참고: [#1844](https://www.sqlalchemy.org/trac/ticket/1844)
- **[sql]**

  LIMIT/OFFSET 절이 이제 바인드 매개변수를 사용

  참고: [#805](https://www.sqlalchemy.org/trac/ticket/805)
- **[sql]**

  select.distinct()가 이제 열 표현식을 *args로 받으며, PostgreSQL 방언은 이를 DISTINCT ON (<expr>)으로 해석합니다. select()의 distinct 키워드 인수에 리스트를 전달하는 방식으로 이미 사용할 수 있었다는 점에 유의하세요.

  참고: [#1069](https://www.sqlalchemy.org/trac/ticket/1069)
- **[sql]**

  select.prefix_with()가 여러 표현식(즉 *expr)을 받으며, select()의 ‘prefix’ 키워드 인수가 리스트나 튜플을 받습니다.
- **[sql]**

  특수한 MySQL 키워드(DISTINCTROW 등)를 내보내기 위해 select()의 distinct 키워드 인수에 문자열을 전달하는 것은 사용 중단되었습니다. 이 용도에는 prefix_with()를 사용하세요.
- **[sql]**

  TypeDecorator가 기본 키 열과 함께 동작

  참고: [#2005](https://www.sqlalchemy.org/trac/ticket/2005), [#2006](https://www.sqlalchemy.org/trac/ticket/2006)
- **[sql]**

  DDL() 구성 요소가 이제 퍼센트 기호를 이스케이프

  참고: [#1897](https://www.sqlalchemy.org/trac/ticket/1897)
- **[sql]**

  Table.c / MetaData.tables를 약간 다듬어 직접 변경을 허용하지 않음

  참고: [#1893](https://www.sqlalchemy.org/trac/ticket/1893), [#1917](https://www.sqlalchemy.org/trac/ticket/1917)
- **[sql]**

  bindparam()에 전달된 콜러블이 평가되지 않음

  참고: [#1950](https://www.sqlalchemy.org/trac/ticket/1950)
- **[sql]**

  types.type_map이 이제 비공개 types._type_map

  참고: [#1870](https://www.sqlalchemy.org/trac/ticket/1870)
- **[sql]**

  공개되지 않은 Pool 메서드에 밑줄 추가

  참고: [#1982](https://www.sqlalchemy.org/trac/ticket/1982)
- **[sql]**

  NULLS FIRST와 NULLS LAST 지원을 추가했습니다. asc() 및 desc() 연산자의 확장으로 구현되며, nullsfirst()와 nullslast()라고 합니다.

  참고: [#723](https://www.sqlalchemy.org/trac/ticket/723)
- **[sql]**

  Table 외부에서 인덱스를 생성하는 것의 대안으로, 문자열을 열 이름으로 사용하여 Table 정의와 함께 인라인으로 Index() 구성 요소를 생성할 수 있습니다.
- **[sql]**

  Connection의 execution_options()가 “isolation_level” 인수를 받아, 연결 풀로 반환될 때까지만 해당 연결의 트랜잭션 격리 수준을 설정합니다. 이를 지원하는 백엔드(SQLite, PostgreSQL)에 해당합니다

  참고: [#2001](https://www.sqlalchemy.org/trac/ticket/2001)
- **[sql]**

  Integer의 TypeDecorator를 기본 키 열과 함께 사용할 수 있으며, 여러 방언의 “autoincrement” 기능과 “sqlite_autoincrement” 플래그는 기반 데이터베이스 타입이 Integer 기반임을 인식합니다.

  참고: [#2005](https://www.sqlalchemy.org/trac/ticket/2005)
- **[sql]**

  Integer PK 열에 server_default가 있을 때의 일관성을 확립했습니다. SQLA는 이를 미리 가져오지 않으며 cursor.lastrowid(DBAPI)로도 돌아오지 않습니다. 모든 백엔드가 이에 대해 result.inserted_primary_key에서 일관되게 None을 반환하도록 했습니다. 이 경우의 리플렉션과 관련하여, server_default가 있는 정수 PK 열을 리플렉션하면 시퀀스 기본값이 감지된 PG SERIAL 열의 경우를 제외하고 “autoincrement” 플래그가 False로 설정됩니다.

  참고: [#2020](https://www.sqlalchemy.org/trac/ticket/2020), [#2021](https://www.sqlalchemy.org/trac/ticket/2021)
- **[sql]**

  result.inserted_primary_key의 내용을 결정할 때, 미리 실행된 SQL 기본값과 cursor.lastrowid에 결과 행 프로세서가 적용됩니다.

  참고: [#2006](https://www.sqlalchemy.org/trac/ticket/2006)
- **[sql]**

  select의 “columns 절”에 있는 바인드 매개변수가 이제 다른 “익명” 절처럼 자동으로 레이블이 지정됩니다. 이로써 특히 결과 행 프로세서에서처럼 행을 가져올 때 “타입”이 의미를 갖게 됩니다.
- **[sql]**

  TypeDecorator가 “sqlalchemy” 임포트 공간에 존재합니다.
- **[sql]**

  execute() 호출 범위에서 발생하는 비 DBAPI 오류가 이제 sqlalchemy.exc.StatementError로 감싸지며, SQL 문의 텍스트와 매개변수의 repr()이 포함됩니다. 이로써 DBAPI가 관여하기 전에 실패하는 문 실행을 더 쉽게 식별할 수 있습니다.

  참고: [#2015](https://www.sqlalchemy.org/trac/ticket/2015)
- **[sql]**

  ”.bind”를 ClauseElement와 직접 연관시키는 개념이 Executable, 즉 엔진에서 실행할 수 있는 구성 요소를 나타내는 ClauseElement를 기술하는 믹스인으로 명시적으로 옮겨졌습니다. 이 변경은 내부 구성의 개선이며 실제 사용에 영향을 줄 가능성은 낮습니다.

  참고: [#2048](https://www.sqlalchemy.org/trac/ticket/2048)
- **[sql]**

  table.tometadata()에서 사용되는 Column.copy()가 ‘doc’ 어트리뷰트를 복사합니다. (0.6.7에도 포함)

  참고: [#2028](https://www.sqlalchemy.org/trac/ticket/2028)
- **[sql]**

  확장이 Python 2.4에서 컴파일되고 실행되도록 resultproxy.c 확장에 일부 정의를 추가했습니다. (0.6.7에도 포함)

  참고: [#2023](https://www.sqlalchemy.org/trac/ticket/2023)
- **[sql]**

  컴파일러 확장이 이제 expression._BindParamClause의 기본 컴파일 재정의를 지원하며, insert()/update() 문의 VALUES/SET 절 안에서 자동 생성된 바인드도 새로운 컴파일 규칙을 사용합니다. (0.6.7에도 포함)

  참고: [#2042](https://www.sqlalchemy.org/trac/ticket/2042)
- **[sql]**

  SQLite 방언이 이제 파일 기반 데이터베이스에 NullPool을 사용

  참고: [#1921](https://www.sqlalchemy.org/trac/ticket/1921)
- **[sql]**

  sqlite 데이터베이스의 위치로 주어진 경로가 이제 os.path.abspath()를 통해 정규화되므로, 프로세스 안의 디렉터리 변경이 상대 파일 경로의 최종 위치에 영향을 주지 않습니다.

  참고: [#2036](https://www.sqlalchemy.org/trac/ticket/2036)

### postgresql

- **[postgresql]**

  명시적 시퀀스 실행이 SERIAL 열의 자동 생성된 시퀀스 이름을 유도할 때(현재는 implicit_returning=False인 경우에만 발생), 이제 테이블 + 열 이름이 63자를 초과하는 경우를 PostgreSQL이 사용하는 것과 동일한 로직으로 수용합니다. (0.6.7에도 포함)

  참고: [#1083](https://www.sqlalchemy.org/trac/ticket/1083)
- **[postgresql]**

  ”연결 끊김” 예외 목록에 추가 libpq 메시지 “could not receive data from server”를 추가했습니다 (0.6.7에도 포함)

  참고: [#2044](https://www.sqlalchemy.org/trac/ticket/2044)

### mysql

- **[mysql]**

  MySQL-python을 순수 Python으로 포팅한 pymysql의 새로운 DBAPI 지원을 추가했습니다.

  참고: [#1991](https://www.sqlalchemy.org/trac/ticket/1991)
- **[mysql]**

  oursql 방언이 create_engine()에서 MySQLdb와 동일한 “ssl” 인수를 받습니다. (0.6.7에도 포함)

  참고: [#2047](https://www.sqlalchemy.org/trac/ticket/2047)

### mssql

- **[mssql]**

  String/Unicode 타입과 이에 대응하는 VARCHAR/NVARCHAR가 길이가 지정되지 않으면 길이로 “max”를 내보냅니다. 따라서 SQL server 문서에 따르면 보통 ‘1’인 기본 길이가 대신 ‘무제한’이 됩니다. VARBINARY 타입에서도 마찬가지입니다.

  이 동작으로 이러한 타입은 길이가 지정되지 않으면 마찬가지로 무제한인 PostgreSQL의 VARCHAR 타입과 더 가깝게 호환됩니다.

  참고: [#1833](https://www.sqlalchemy.org/trac/ticket/1833)

### misc

- **[no_tags]**

  아래 각 변경 사항에 대한 자세한 설명은 다음에 있습니다: <https://docs.sqlalchemy.org/en/latest/changelog/migration_07.html>
- **[declarative]**

  선언적 클래스의 열 어트리뷰트에 ‘metadata’라는 이름을 사용하는 경우에 대한 명시적 검사를 추가했습니다. (0.6.7에도 포함)

  참고: [#2050](https://www.sqlalchemy.org/trac/ticket/2050)
- **[firebird]**

  Interbase도 지원되도록 일부 조정했습니다. FB/Interbase 버전 식별자가 (8, 1, 1, ‘interbase’) 또는 (2, 1, 588, ‘firebird’) 같은 구조로 파싱되어 서로 구분할 수 있습니다.

  참고: [#1885](https://www.sqlalchemy.org/trac/ticket/1885)
