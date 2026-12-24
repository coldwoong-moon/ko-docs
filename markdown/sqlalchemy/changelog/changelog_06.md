<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_06.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.6 변경 이력

## 0.6.9

릴리스: Sat May 05 2012

### general

- **[general]**

  임포트 순환을 해결하기 위해 내부적으로 사용되는 “importlater” 메커니즘을 조정하여, sqlalchemy 또는 sqlalchemy.orm의 임포트가 끝날 때 __import__의 사용이 완료되도록 했습니다. 이로써 애플리케이션이 새 스레드를 시작한 뒤에는 __import__를 전혀 사용하지 않게 되며, 다음을 수정합니다.

  참고: [#2279](https://www.sqlalchemy.org/trac/ticket/2279)

### orm

- **[orm] [bug]**

  query.get() 안에서 사용자가 매핑한 객체가 불리언 컨텍스트에서 부적절하게 평가되던 문제를 수정했습니다.

  참고: [#2310](https://www.sqlalchemy.org/trac/ticket/2310)
- **[orm] [bug]**

  session.query()에 실수로 튜플을 전달했을 때 발생하는 오류의 형식을 수정했습니다.

  참고: [#2297](https://www.sqlalchemy.org/trac/ticket/2297)
- **[orm]**

  여러 엔터티를 결합한 열 표현식에 대해 query.join()을 사용할 때 query.join()이 사용하는 소스 절이 일관되지 않던 버그를 수정했습니다.

  참고: [#2197](https://www.sqlalchemy.org/trac/ticket/2197)
- **[orm]**

  영속(persistent) 객체의 기본 키가 단일 정수가 아닐 때, 플러시 중에 영속 + 보류(pending) 객체를 정렬하면 잘못된 비교가 일어나던, Python 3에서만 나타나는 버그를 수정했습니다.

  참고: [#2228](https://www.sqlalchemy.org/trac/ticket/2228)
- **[orm]**

  자식 테이블에 조인 조건이 있는 relationship()에서 조인 상속 구조를 자기 자신에게 query.join() + aliased=True로 조인하면 선두 엔터티가 조인된 엔터티로 부적절하게 변환되던 버그를 수정했습니다.

  참고: [#2234](https://www.sqlalchemy.org/trac/ticket/2234)
- **[orm]**

  서브쿼리 즉시 로딩의 “내부” 쿼리에서 mapper.order_by 어트리뷰트가 무시되던 버그를 수정했습니다. .

  참고: [#2287](https://www.sqlalchemy.org/trac/ticket/2287)
- **[orm]**

  매핑된 클래스가 __hash__() 또는 __eq__()를 비표준적인 것으로 재정의한 경우, SQLA는 이를 절대 참조하지 않아야 하므로 이는 지원되는 사용 사례임에도, 클래스가 “복합”(즉 단일 엔터티가 아닌) 결과 집합의 일부이면 해당 메서드가 참조되던 버그를 수정했습니다.

  참고: [#2215](https://www.sqlalchemy.org/trac/ticket/2215)
- **[orm]**

  서브쿼리에 대한 column_property() + joinedload + LIMIT + 해당 column property()에 의한 order by가 함께 쓰이면 SQL이 깨지던 미묘한 버그를 수정했습니다. .

  참고: [#2188](https://www.sqlalchemy.org/trac/ticket/2188)
- **[orm]**

  with_parent가 만드는 조인 조건과 부모에 대해 “dynamic” 관계를 사용할 때의 조인 조건은 이제 같은 bindparam을 잘못 반복하지 않고 고유한 bindparam을 생성합니다. .

  참고: [#2207](https://www.sqlalchemy.org/trac/ticket/2207)
- **[orm]**

  from_statement()가 호출된 뒤 생성(generative) 메서드가 호출되면 예외를 발생시키려 하는 Query의 “no statement condition” 단언문을 고쳤습니다..

  참고: [#2199](https://www.sqlalchemy.org/trac/ticket/2199)
- **[orm]**

  이제 Cls.column.collate(“some collation”)이 동작합니다.

  참고: [#1776](https://www.sqlalchemy.org/trac/ticket/1776)

### examples

- **[examples]**

  dictlike-polymorphic.py 예제가 PG와 다른 데이터베이스에서도 동작하도록 CAST를 적용하게 조정했습니다.

  참고: [#2266](https://www.sqlalchemy.org/trac/ticket/2266)

### engine

- **[engine]**

  0.7.4에서 도입된 수정 사항을 백포트했습니다. 이 수정은 세이브포인트 및 2단계 트랜잭션에서 rollback()/prepare()/release()를 호출하기 전에 연결이 유효한 상태인지 보장합니다.

  참고: [#2317](https://www.sqlalchemy.org/trac/ticket/2317)

### sql

- **[sql]**

  selectable에서의 열 대응과 관련된 미묘한 버그 두 가지를 수정했습니다. 하나는 레이블이 붙은 같은 서브쿼리가 반복되는 경우이고, 다른 하나는 레이블이 “그룹화”되어 자신을 잃어버리는 경우입니다. 다음에 영향을 줍니다.

  참고: [#2188](https://www.sqlalchemy.org/trac/ticket/2188)
- **[sql]**

  특정 방언과 함께 사용할 때 String 타입에 “warn on unicode” 플래그가 설정되던 버그를 수정했습니다. 이 버그는 0.7에는 없습니다.
- **[sql]**

  selectable이 전달되면 Select의 with_only_columns() 메서드가 실패하던 버그를 수정했습니다.. 다만 여기서의 FROM 동작은 여전히 올바르지 않으므로, 이 사용 사례를 쓰려면 어쨌든 0.7이 필요합니다.

  참고: [#2270](https://www.sqlalchemy.org/trac/ticket/2270)

### schema

- **[schema]**

  ForeignKeyConstraint가 부모에서 찾을 수 없는 열 이름을 참조할 때 유용한 정보를 담은 오류 메시지를 추가했습니다.

### postgresql

- **[postgresql]**

  PG 9에서 변경된 동일한 인덱스 동작이 이름이 바뀐 열의 기본 키 리플렉션에 영향을 주던 것과 관련된 버그를 수정했습니다..

  참고: [#2141](https://www.sqlalchemy.org/trac/ticket/2141), [#2291](https://www.sqlalchemy.org/trac/ticket/2291)

### mysql

- **[mysql]**

  OurSQL 방언이 XA 명령에 ‘”’ 대신 ANSI 중립적인 따옴표 기호 “‘“를 사용하도록 수정했습니다. .

  참고: [#2186](https://www.sqlalchemy.org/trac/ticket/2186)
- **[mysql]**

  CREATE TABLE이 COLLATE 옵션을 CHARSET 뒤에 배치합니다. 이는 옵션이 실제로 동작할지 여부에 관한 MySQL의 임의적인 규칙의 일부로 보입니다.

  참고: [#2225](https://www.sqlalchemy.org/trac/ticket/2225)

### mssql

- **[mssql] [bug]**

  인덱스 이름 목록과 해당 인덱스에 포함된 열 이름을 가져올 때 들어오는 값을 디코딩합니다.

  참고: [#2269](https://www.sqlalchemy.org/trac/ticket/2269)

### oracle

- **[oracle]**

  연결 끊김 코드에 ORA-00028을 추가했으며, 코드를 얻기 위해 cx_oracle _Error.code를 사용합니다,.

  참고: [#2200](https://www.sqlalchemy.org/trac/ticket/2200)
- **[oracle]**

  올바른 DDL을 생성하지 않던 oracle.RAW 타입을 고쳤습니다.

  참고: [#2220](https://www.sqlalchemy.org/trac/ticket/2220)
- **[oracle]**

  예약어 목록에 CURRENT를 추가했습니다.

  참고: [#2212](https://www.sqlalchemy.org/trac/ticket/2212)

## 0.6.8

릴리스: Sun Jun 05 2011

### orm

- **[orm]**

  열 기반 엔터티에 대해 query.get()을 호출하는 것은 유효하지 않으며, 이제 이 조건에서 사용 중단 경고가 발생합니다.

  참고: [#2144](https://www.sqlalchemy.org/trac/ticket/2144)
- **[orm]**

  non_primary 매퍼는 기본 매퍼의 _identity_class를 상속합니다. 이는 평소 상속 매핑에 속한 클래스에 대해 만든 non_primary가 기본 매퍼의 것과 identity map 호환이 되는 결과를 산출하도록 하기 위한 것입니다

  참고: [#2151](https://www.sqlalchemy.org/trac/ticket/2151)
- **[orm]**

  제거 작업에 뮤텍스를 사용하지 않는 0.7의 identity map 구현을 백포트했습니다. 0.6.7의 조정에도 불구하고 일부 사용자가 여전히 교착 상태를 겪었기 때문입니다. 뮤텍스를 사용하지 않는 0.7의 방식은 뮤텍스의 원래 도입 이유였던 “dictionary changed size” 문제를 일으키지 않는 것으로 보입니다.

  참고: [#2148](https://www.sqlalchemy.org/trac/ticket/2148)
- **[orm]**

  ”can’t execute syncrule for destination column ‘q’; mapper ‘X’ does not map this column”에 대해 내보내는 오류 메시지가 올바른 매퍼를 참조하도록 수정했습니다. .

  참고: [#2163](https://www.sqlalchemy.org/trac/ticket/2163)
- **[orm]**

  자기 자신과 관련된 조인 상속 서브클래스, 또는 조인 조건에 하위 서브클래스의 열이 없는 상태로 자신의 서브클래스와 관련된 조인 상속 서브클래스에서 “자기 참조” 관계의 판별이 우회 방법 없이 실패하던 버그를 수정했습니다.

  참고: [#2149](https://www.sqlalchemy.org/trac/ticket/2149)
- **[orm]**

  mapper()는 부모 클래스와 자식 클래스 사이의 상속 조건을 결정할 때 관련 없는 테이블에 대한 설정되지 않은 외래 키를 무시합니다. 이는 이미 declarative에 적용된 동작과 동등합니다. 0.7에는 join() 자체가 FK 오류를 판단하는 방식을 바꾸는 더 포괄적인 해결책이 있습니다.

  참고: [#2153](https://www.sqlalchemy.org/trac/ticket/2153)
- **[orm]**

  익명 별칭에 매핑된 매퍼가 로깅을 사용하면 별칭 이름의 이스케이프되지 않은 % 기호 때문에 실패하던 버그를 수정했습니다.

  참고: [#2171](https://www.sqlalchemy.org/trac/ticket/2171)
- **[orm]**

  플러시할 때 “identity” 키가 감지되지 않으면 나타나는 메시지의 문구를 수정하여, Column이 자동 증가를 올바르게 감지하도록 설정되지 않았다는 흔한 원인을 포함했습니다;.

  참고: [#2170](https://www.sqlalchemy.org/trac/ticket/2170)
- **[orm]**

  트랜잭션 수준의 “deleted” 컬렉션에서 expunge된 상태가 지워지지 않아, 나중에 그 상태가 일시적(transient)이 되면 오류가 발생하던 버그를 수정했습니다.

  참고: [#2182](https://www.sqlalchemy.org/trac/ticket/2182)

### engine

- **[engine]**

  내부적으로 예외가 발생하지 않도록 RowProxy 결과 행의 __contains__() 메서드를 조정했습니다. 또한 NoSuchColumnError()는 열 구성체를 문자열로 강제 변환할 수 있는지와 관계없이 메시지를 생성합니다..

  참고: [#2178](https://www.sqlalchemy.org/trac/ticket/2178)

### sql

- **[sql]**

  FetchedValue가 열의 server_onupdate에 전달되면 부모 “column”이 할당되지 않던 버그를 수정했으며, 모든 열 기본값 할당 패턴에 대한 테스트 커버리지를 추가했습니다.

  참고: [#2147](https://www.sqlalchemy.org/trac/ticket/2147)
- **[sql]**

  안에 다른 레이블이 있는 select()의 레이블을 중첩하면 잘못된 내보내기 열이 만들어지던 버그를 수정했습니다. 무엇보다도 이 버그는 다른 column_property()에 대한 ORM column_property() 매핑을 깨뜨렸습니다. .

  참고: [#2167](https://www.sqlalchemy.org/trac/ticket/2167)

### postgresql

- **[postgresql]**

  이름이 변경된 열에 대한 인덱스 리플렉션이 실패하던, PG 9에 영향을 주는 버그를 수정했습니다. .

  참고: [#2141](https://www.sqlalchemy.org/trac/ticket/2141)
- **[postgresql]**

  숫자 배열과 MATCH 연산자에 관한 일부 단위 테스트 수정. 잠재적인 부동소수점 부정확성 문제를 수정했으며, MATCH 연산자의 일부 테스트는 당분간 EN 기반 로캘에서만 실행됩니다. .

  참고: [#2175](https://www.sqlalchemy.org/trac/ticket/2175)

### mssql

- **[mssql]**

  스키마로 한정된 테이블에 적용된 별칭이 바깥쪽 select 문으로 새어 나가던 MSSQL 방언의 버그를 수정했습니다.

  참고: [#2169](https://www.sqlalchemy.org/trac/ticket/2169)
- **[mssql]**

  DATETIME2 타입이 결과 집합이나 바인드된 매개변수에 사용될 때 “adapt” 단계에서 실패하던 버그를 수정했습니다. 이 문제는 0.7에는 없습니다.

  참고: [#2159](https://www.sqlalchemy.org/trac/ticket/2159)

## 0.6.7

릴리스: Wed Apr 13 2011

### orm

- **[orm]**

  (매우 드문) 재진입 gc 작업이 교착 상태를 일으킬 가능성을 줄이기 위해 identity map 반복 주변의 반복 대 제거 뮤텍스를 더 엄격하게 했습니다. 0.7에서는 뮤텍스를 제거할 수도 있습니다.

  참고: [#2087](https://www.sqlalchemy.org/trac/ticket/2087)
- **[orm]**

  별칭 객체에 고정된 이름을 할당할 수 있도록 Query.subquery()에 name 인수를 추가했습니다.

  참고: [#2030](https://www.sqlalchemy.org/trac/ticket/2030)
- **[orm]**

  조인된 테이블을 상속하는 매퍼의 로컬 매핑 테이블에 기본 키가 없으면(슈퍼클래스 테이블에는 pk가 있는 경우) 경고가 발생합니다.

  참고: [#2019](https://www.sqlalchemy.org/trac/ticket/2019)
- **[orm]**

  다형성 계층의 “중간” 클래스가 ‘polymorphic_identity’도 함께 지정하지 않으면 ‘polymorphic_on’ 열을 갖지 않게 되어, 새로 고칠 때 이상한 오류가 발생하고 해당 대상을 조회할 때 잘못된 클래스가 로드되던 버그를 수정했습니다. 또한 단일 테이블 상속을 사용할 때 올바른 WHERE 조건을 내보냅니다.

  참고: [#2038](https://www.sqlalchemy.org/trac/ticket/2038)
- **[orm]**

  SQL 또는 서버 측 기본값이 있는 열을 include_properties나 exclude_properties로 매핑에서 제외하면 UnmappedColumnError가 발생하던 버그를 수정했습니다.

  참고: [#1995](https://www.sqlalchemy.org/trac/ticket/1995)
- **[orm]**

  부모 객체가 역참조된 뒤에 컬렉션에서 append 또는 비슷한 이벤트가 발생하는 드문 경우 경고를 내보냅니다. 이 경우 세션에서 부모가 “dirty”로 표시되지 못합니다. 0.7에서는 예외가 됩니다.

  참고: [#2046](https://www.sqlalchemy.org/trac/ticket/2046)
- **[orm]**

  문자열 키를 사용해 lazyload에 적용된 경로가 잘못된 엔터티의 같은 이름의 어트리뷰트와 겹칠 수 있던 query.options()의 버그를 수정했습니다. 0.7에는 이 수정의 갱신된 버전이 있습니다.

  참고: [#2098](https://www.sqlalchemy.org/trac/ticket/2098)
- **[orm]**

  슈퍼타입에 대해 다형성이 아닌 서브클래스를 플러시하려고 할 때 발생하는 예외의 문구를 다듬었습니다.

  참고: [#2063](https://www.sqlalchemy.org/trac/ticket/2063)
- **[orm]**

  backref와 관련된 상태 처리에 대한 몇 가지 수정. 주로 autoflush=False일 때, 역참조된 컬렉션이 순변화가 없는 추가/제거를 제대로 처리하지 못하던 경우입니다. 테스트 케이스와 패치를 제공한 Richard Murri님께 감사드립니다.

  참고: [#2123](https://www.sqlalchemy.org/trac/ticket/2123)
- **[orm]**

  from_self()를 사용하면 “having” 절이 내부 쿼리에서 외부 쿼리로 복사되던 문제입니다..

  참고: [#2130](https://www.sqlalchemy.org/trac/ticket/2130)

### examples

- **[examples]**

  Beaker 캐싱 예제가 query_callable() 함수에 “query_cls” 인수를 허용합니다.

  참고: [#2090](https://www.sqlalchemy.org/trac/ticket/2090)

### engine

- **[engine]**

  오버플로나 주기적인 cleanup()으로 폐기된 연결이 명시적으로 닫히지 않고 가비지 컬렉션에 맡겨지던 QueuePool, SingletonThreadPool의 버그를 수정했습니다. 이는 일반적으로 Jython이나 PyPy처럼 참조 카운팅을 하지 않는 백엔드에만 영향을 줍니다. 이를 발견한 Jaimy Azle님께 감사드립니다.

  참고: [#2102](https://www.sqlalchemy.org/trac/ticket/2102)

### sql

- **[sql]**

  table.tometadata()에서 사용되는 Column.copy()가 ‘doc’ 어트리뷰트를 복사합니다.

  참고: [#2028](https://www.sqlalchemy.org/trac/ticket/2028)
- **[sql]**

  resultproxy.c 확장이 Python 2.4에서 컴파일되고 실행되도록 몇 가지 정의를 추가했습니다.

  참고: [#2023](https://www.sqlalchemy.org/trac/ticket/2023)
- **[sql]**

  컴파일러 확장이 이제 expression._BindParamClause의 기본 컴파일을 재정의하는 것을 지원합니다. insert()/update() 문의 VALUES/SET 절 안에서 자동 생성되는 바인드도 새로운 컴파일 규칙을 사용합니다.

  참고: [#2042](https://www.sqlalchemy.org/trac/ticket/2042)
- **[sql]**

  ResultProxy에 접근자 “returns_rows”, “is_insert”를 추가했습니다

  참고: [#2089](https://www.sqlalchemy.org/trac/ticket/2089)
- **[sql]**

  select()의 limit/offset 키워드와 select.limit()/offset()에 전달된 값이 정수로 강제 변환됩니다.

  참고: [#2116](https://www.sqlalchemy.org/trac/ticket/2116)

### postgresql

- **[postgresql]**

  명시적 시퀀스 실행이 SERIAL 열의 자동 생성된 시퀀스 이름을 도출할 때(현재는 implicit_returning=False인 경우에만 발생함), 이제 PostgreSQL이 사용하는 것과 같은 로직으로 테이블 + 열 이름이 63자를 넘는 경우를 처리합니다.

  참고: [#1083](https://www.sqlalchemy.org/trac/ticket/1083)
- **[postgresql]**

  ”연결 끊김” 예외 목록에 libpq 메시지 “could not receive data from server”를 추가했습니다

  참고: [#2044](https://www.sqlalchemy.org/trac/ticket/2044)
- **[postgresql]**

  postgresql 방언에 RESERVED_WORDS를 추가했습니다.

  참고: [#2092](https://www.sqlalchemy.org/trac/ticket/2092)
- **[postgresql]**

  BIT 타입이 “length” 매개변수와 “varying” 매개변수를 허용하도록 수정했습니다. 리플렉션도 수정되었습니다.

  참고: [#2073](https://www.sqlalchemy.org/trac/ticket/2073)

### mysql

- **[mysql]**

  oursql 방언이 create_engine()에서 MySQLdb와 같은 “ssl” 인수를 받습니다.

  참고: [#2047](https://www.sqlalchemy.org/trac/ticket/2047)

### sqlite

- **[sqlite]**

  열 이름 없이 “REFERENCES <tablename>”으로 생성된 외래 키의 리플렉션이 실패하던 버그를 수정했습니다.

  참고: [#2115](https://www.sqlalchemy.org/trac/ticket/2115)

### mssql

- **[mssql]**

  주로 Inspector 인터페이스를 사용할 때 뷰의 정의를 가져오는 데 쓰이는 쿼리를 정보 스키마 대신 sys.sql_modules를 사용하도록 다시 작성하여, 4000자보다 긴 뷰 정의도 온전히 반환되게 했습니다.

  참고: [#2071](https://www.sqlalchemy.org/trac/ticket/2071)

### oracle

- **[oracle]**

  특수 문자, 밑줄, ASCII가 아닌 문자가 포함된 이름처럼 열 자체나 이름으로 생성된 바인드 매개변수에 따옴표가 필요한 열 이름을 사용할 때, 이제 cx_oracle과 통신할 때 바인드 매개변수 키가 올바르게 변환됩니다.

  참고: [#2100](https://www.sqlalchemy.org/trac/ticket/2100)
- **[oracle]**

  Oracle 방언에 use_binds_for_limits=False create_engine() 플래그가 추가되었습니다. 이 플래그는 LIMIT/OFFSET 값을 바인드 대신 인라인으로 렌더링하며, Oracle이 사용하는 실행 계획을 바꾸는 것으로 보고되었습니다.

  참고: [#2116](https://www.sqlalchemy.org/trac/ticket/2116)

### misc

- **[informix]**

  informix 방언에 RESERVED_WORDS를 추가했습니다.

  참고: [#2092](https://www.sqlalchemy.org/trac/ticket/2092)
- **[firebird]**

  create_engine()의 “implicit_returning” 플래그가 False로 설정된 경우 이를 따릅니다.

  참고: [#2083](https://www.sqlalchemy.org/trac/ticket/2083)
- **[ext]**

  ShardedQuery를 추가로 서브클래싱할 수 있도록, horizontal_shard의 ShardedSession 클래스가 일반적인 Session 인수 “query_cls”를 생성자 인수로 받습니다.

  참고: [#2090](https://www.sqlalchemy.org/trac/ticket/2090)
- **[declarative]**

  선언적 클래스의 열 어트리뷰트에 ‘metadata’라는 이름을 사용하는 경우에 대한 명시적 검사를 추가했습니다.

  참고: [#2050](https://www.sqlalchemy.org/trac/ticket/2050)
- **[declarative]**

  이전 이름 @classproperty를 언급하던 오류 메시지가 @declared_attr을 언급하도록 수정했습니다

  참고: [#2061](https://www.sqlalchemy.org/trac/ticket/2061)
- **[declarative]**

  __mapper_args__의 “해시 가능”하지 않은 인수가 항상 해시 가능하며 열일 수도 있는 인수로 오인되지 않습니다.

  참고: [#2091](https://www.sqlalchemy.org/trac/ticket/2091)
- **[documentation]**

  SQLite DATE/TIME/DATETIME 타입을 문서화했습니다.

  참고: [#2029](https://www.sqlalchemy.org/trac/ticket/2029)

## 0.6.6

릴리스: Sat Jan 08 2011

### orm

- **[orm]**

  앞선 변경 가능(mutable) 어트리뷰트의 변경을 제외하면 깨끗한 객체에서 “mutable”이 아닌 어트리뷰트의 수정 이벤트가 발생했을 때, 객체가 identity map에서 자신을 강하게 참조하지 못하던 버그를 수정했습니다. 이로 인해 객체가 가비지 컬렉션되어, 이전에 “mutable changes” 딕셔너리에 저장되지 않은 변경 사항을 놓치게 되었습니다.
- **[orm]**

  ”passive_deletes=’all‘“이 플러시 중에 지연 로더에 올바른 심벌을 전달하지 않아 불필요한 로드가 일어나던 버그를 수정했습니다.

  참고: [#2013](https://www.sqlalchemy.org/trac/ticket/2013)
- **[orm]**

  매핑된 select 문에서 복합 매핑 어트리뷰트를 사용할 수 없던 버그를 수정했습니다.. composite의 동작은 0.7에서 크게 바뀔 예정입니다.

  참고: [#1997](https://www.sqlalchemy.org/trac/ticket/1997)
- **[orm]**

  active_history 플래그가 composite()에도 추가되었습니다. 이 플래그는 0.6에서는 아무 효과가 없으며, 0.7에서 composite에 적용되므로 상위 호환을 위한 자리 표시자 플래그입니다.

  참고: [#1976](https://www.sqlalchemy.org/trac/ticket/1976)
- **[orm]**

  Session.delete()에 전달된 만료된 객체를 삭제할 때, passive_deletes가 기본값인 False로 유지되는데도 로드되지 않은 참조나 컬렉션이 고려되지 않던 uow 버그를 수정했습니다.

  참고: [#2002](https://www.sqlalchemy.org/trac/ticket/2002)
- **[orm]**

  상속된 매퍼에 이미 version_id_col이 있는데 상속하는 매퍼에도 version_id_col을 지정하면, 두 열 표현식이 같지 않은 경우 경고를 내보냅니다.

  참고: [#1987](https://www.sqlalchemy.org/trac/ticket/1987)
- **[orm]**

  joinedload() 조인 체인에서 앞선 조인이 외부 조인이면 “innerjoin” 플래그가 그 체인을 따라 적용되지 않습니다. 따라서 참조되는 자식 행이 없는 기본 행이 결과에 올바르게 반환됩니다.

  참고: [#1954](https://www.sqlalchemy.org/trac/ticket/1954)
- **[orm]**

  엔터티가 aliased() 구성체인 경우 실패하던 “subqueryload” 전략의 버그를 수정했습니다.

  참고: [#1964](https://www.sqlalchemy.org/trac/ticket/1964)
- **[orm]**

  A->joined-subclass->C 형태의 다단계 로드를 사용하면 조인이 실패하던 “subqueryload” 전략의 버그를 수정했습니다

  참고: [#2014](https://www.sqlalchemy.org/trac/ticket/2014)
- **[orm]**

  Query 객체를 -1로 인덱싱하는 동작을 수정했습니다. 이것이 빈 슬라이스 -1:0으로 잘못 변환되어 IndexError가 발생했습니다.

  참고: [#1968](https://www.sqlalchemy.org/trac/ticket/1968)
- **[orm]**

  매퍼 인수 “primary_key”를 리스트나 튜플뿐 아니라 단일 열로도 전달할 수 있습니다. 이를 스칼라 값으로 보여 주던 문서 예제는 리스트로 변경되었습니다.

  참고: [#1971](https://www.sqlalchemy.org/trac/ticket/1971)
- **[orm]**

  relationship()과 column_property()에 active_history 플래그를 추가했습니다. 이 플래그는 attributes.get_history()에서 사용할 수 있도록 어트리뷰트 이벤트가 항상 “이전” 값을 로드하게 합니다.

  참고: [#1961](https://www.sqlalchemy.org/trac/ticket/1961)
- **[orm]**

  Query.get()은 복합 키의 매개변수 수가 너무 적을 때뿐 아니라 너무 많을 때도 예외를 발생시킵니다.

  참고: [#1977](https://www.sqlalchemy.org/trac/ticket/1977)
- **[orm]**

  0.7의 “최적화된 get” 수정을 백포트하여, 조인 상속의 “만료된 행 로드” 동작을 생성하는 방식을 개선했습니다.

  참고: [#1992](https://www.sqlalchemy.org/trac/ticket/1992)
- **[orm]**

  조인 조건이 viewonly에서는 “동작”하지만 viewonly가 아닌 경우에는 동작하지 않고 foreign_keys가 사용되지 않은 드문 상황에서 “primaryjoin” 오류의 설명을 조금 더 늘려 제안에 “foreign_keys”를 추가했습니다. 일반적인 “direction” 오류의 제안에도 “foreign_keys”를 추가했습니다.

### examples

- **[examples]**

  versioning 예제가 이제 연관된 relationship()의 변경 감지를 지원합니다.

### engine

- **[engine]**

  유니코드가 아닌 바인드 데이터에 대한 “유니코드 경고”가 이제 Unicode 타입을 명시적으로 사용할 때만 발생합니다. 엔진이나 String 타입에 convert_unicode=True를 사용할 때는 발생하지 않습니다.
- **[engine]**

  C 버전 Decimal 결과 처리기의 메모리 누수를 수정했습니다.

  참고: [#1978](https://www.sqlalchemy.org/trac/ticket/1978)
- **[engine]**

  C 버전 RowProxy에 대한 시퀀스 확인 기능을 구현했으며, RowProxy에 대한 2.7 방식의 “collections.Sequence” 등록도 구현했습니다.

  참고: [#1871](https://www.sqlalchemy.org/trac/ticket/1871)
- **[engine]**

  스레드 로컬 엔진 메서드 rollback(), commit(), prepare()는 진행 중인 트랜잭션이 없어도 예외를 발생시키지 않습니다. 이는 0.6에서 도입된 회귀였습니다.

  참고: [#1998](https://www.sqlalchemy.org/trac/ticket/1998)
- **[engine]**

  스레드 로컬 엔진이 begin(), begin_nested() 시 자기 자신을 반환합니다. 그런 다음 엔진은 “with” 문을 사용할 수 있도록 컨텍스트 관리자 메서드를 구현합니다.

  참고: [#2004](https://www.sqlalchemy.org/trac/ticket/2004)

### sql

- **[sql]**

  결합 법칙이 성립하지 않는 단일 연산자가 여러 번 연쇄될 때의 연산자 우선순위 규칙을 수정했습니다. 즉 “x - (y - z)”는 “x - y - z”가 아니라 “x - (y - z)”로 컴파일됩니다. 레이블과도 동작합니다. 예: “x - (y - z).label(‘foo’)”

  참고: [#1984](https://www.sqlalchemy.org/trac/ticket/1984)
- **[sql]**

  선언적 믹스인에서 열을 사용할 때처럼, Column.copy() 중에 Column의 ‘info’ 어트리뷰트가 복사됩니다.

  참고: [#1967](https://www.sqlalchemy.org/trac/ticket/1967)
- **[sql]**

  값에 단순히 str()을 호출하는 pymssql 같은 DBAPI를 위해, int로 강제 변환하는 불리언용 바인드 처리기를 추가했습니다.
- **[sql]**

  CheckConstraint는 copy()/tometadata() 안에서 자신의 ‘initially’, ‘deferrable’, ‘_create_rule’ 어트리뷰트를 복사합니다

  참고: [#2000](https://www.sqlalchemy.org/trac/ticket/2000)

### postgresql

- **[postgresql]**

  IN 절 안의 단일 요소 튜플 표현식에 괄호가 올바르게 붙습니다. 이 또한 다음에서 나온 것입니다

  참고: [#1984](https://www.sqlalchemy.org/trac/ticket/1984)
- **[postgresql]**

  모든 numeric, float, int 코드가 스칼라와 배열 모두 psycopg2와 pg8000의 “numeric” 기본 타입으로 인식되도록 했습니다.

  참고: [#1955](https://www.sqlalchemy.org/trac/ticket/1955)
- **[postgresql]**

  UUID 타입에 as_uuid=True 플래그를 추가했습니다. 이 플래그를 사용하면 값을 문자열이 아닌 Python UUID() 객체로 받고 반환합니다. 현재 UUID 타입은 psycopg2에서만 동작하는 것으로 알려져 있습니다.

  참고: [#1956](https://www.sqlalchemy.org/trac/ticket/1956)
- **[postgresql]**

  ENUM을 지원하지 않는 PG 버전에서 풀 dispose+recreate가 일어난 뒤 KeyError가 발생하던 버그를 수정했습니다.

  참고: [#1989](https://www.sqlalchemy.org/trac/ticket/1989)

### mysql

- **[mysql]**

  has_table() 프로퍼티가 다시 동작하도록 Jython + zxjdbc의 오류 처리를 수정했습니다. 0.6.3부터의 회귀입니다(Jython 빌드봇이 없습니다, 죄송합니다)

  참고: [#1960](https://www.sqlalchemy.org/trac/ticket/1960)

### sqlite

- **[sqlite]**

  같은 스키마 이름을 가진 다른 테이블에 대한 원격 스키마를 포함하는 CREATE TABLE의 REFERENCES 절이 이제 SQLite의 요구에 따라 스키마 절 없이 원격 이름을 렌더링합니다.

  참고: [#1851](https://www.sqlalchemy.org/trac/ticket/1851)
- **[sqlite]**

  같은 맥락에서, 부모 테이블의 스키마와 *다른* 원격 스키마를 포함하는 CREATE TABLE의 REFERENCES 절은 전혀 렌더링되지 않습니다. 스키마 간 참조는 지원되지 않는 것으로 보이기 때문입니다.

### mssql

- **[mssql]**

  다음에서 이루어진 인덱스 리플렉션 재작성은 안타깝게도 올바르게 테스트되지 않아 잘못된 결과를 반환했습니다. 이 회귀는 이제 수정되었습니다.

  참고: [#1770](https://www.sqlalchemy.org/trac/ticket/1770)

### oracle

- **[oracle]**

  숫자 특성이 모호한 결과 집합 열에 대해 이루어지는 cx_oracle “decimal 감지” 로직이 이제 로캘/ NLS_LANG 설정으로 결정되는 소수점 문자를 사용하며, 이 문자는 첫 연결 시 감지합니다. 마침표가 아닌 소수점을 쓰는 NLS_LANG 설정을 사용할 때는 cx_oracle 5.0.3 이상도 필요합니다..

  참고: [#1953](https://www.sqlalchemy.org/trac/ticket/1953)

### misc

- **[firebird]**

  Firebird numeric 타입이 이제 Decimal을 명시적으로 확인하고 float()는 그대로 통과시켜, float(‘inf’) 같은 특수한 값을 허용합니다.

  참고: [#2012](https://www.sqlalchemy.org/trac/ticket/2012)
- **[declarative]**

  __table_args__가 튜플이나 딕셔너리 형식이 아니고 None도 아니면 오류가 발생합니다.

  참고: [#1972](https://www.sqlalchemy.org/trac/ticket/1972)
- **[sqlsoup]**

  SqlSoup에 “map_to()” 메서드를 추가했습니다. 이는 매핑별 기본 클래스를 포함하여 selectable과 매핑의 각 측면에 대한 명시적 인수를 받는 “마스터” 메서드입니다.

  참고: [#1975](https://www.sqlalchemy.org/trac/ticket/1975)
- **[sqlsoup]**

  map(), with_labels(), join() 메서드와 함께 사용되는 매핑된 selectable이 더 이상 주어진 인수를 내부 “cache” 딕셔너리에 넣지 않습니다. 특히 join()과 select() 객체는 메서드 자체에서 생성되므로 이는 사실상 순전히 메모리를 누수시키는 동작이었습니다.

## 0.6.5

릴리스: Sun Oct 24 2010

### orm

- **[orm]**

  새로운 “lazyload” 옵션 “immediateload”를 추가했습니다. 객체가 채워질 때 일반적인 “지연” 로드 작업을 자동으로 실행합니다. 이 옵션의 사용 사례는 오프라인 캐시에 넣거나 그 밖에 세션을 사용할 수 없게 된 뒤에 쓸 객체를 로드하면서, ‘joined’나 ‘subquery’가 아닌 단순한 ‘select’ 로딩을 원하는 경우입니다.

  참고: [#1914](https://www.sqlalchemy.org/trac/ticket/1914)
- **[orm]**

  새로운 Query 메서드: query.label(name), query.as_scalar()는 쿼리의 문을 레이블이 있거나 없는 스칼라 서브쿼리로 반환합니다. query.with_entities(*ent)는 쿼리의 SELECT 목록을 새 엔터티로 교체합니다. 이는 열 표현식뿐 아니라 매핑된 엔터티도 받는 생성형 query.values()와 대략 동등합니다.

  참고: [#1920](https://www.sqlalchemy.org/trac/ticket/1920)
- **[orm]**

  backref가 관련된 상태에서 객체를 한 참조에서 다른 참조로 옮길 때, 시작하는 부모가 이전 부모의 (자체 매퍼를 가진) 서브클래스이면 발생할 수 있던 재귀 버그를 수정했습니다.
- **[orm]**

  mapper()의 “include_properties”에 빈 리스트를 전달하면 발생하던 0.6.4의 회귀를 수정했습니다

  참고: [#1918](https://www.sqlalchemy.org/trac/ticket/1918)
- **[orm]**

  열 표현식 중 하나라도 레이블이 없으면 NamedTuple이 레이블을 잘못 적용하던 Query의 레이블 버그를 수정했습니다.
- **[orm]**

  query.join()이 오른쪽을 왼쪽 조인의 오른쪽에 부적절하게 맞추어 변환하던 경우를 패치했습니다

  참고: [#1925](https://www.sqlalchemy.org/trac/ticket/1925)
- **[orm]**

  Query.select_from()이 보강되어, 이후의 query.join() 호출이 Query 객체의 엔터티 목록에 있는 첫 번째 엔터티가 아니라 select_from() 엔터티를 기본 “왼쪽”으로 사용하도록 돕습니다. 단, 그 엔터티가 일반 selectable이 아니라 매핑된 엔터티인 경우입니다.
- **[orm]**

  서브트랜잭션 롤백 뒤에(즉 autocommit=False 모드에서 플러시가 실패했을 때 일어나는 상황) Session을 사용하면 발생하는 예외의 문구를 다듬었습니다(“inactive due to a rollback in a subtransaction” 메시지입니다). 특히 롤백이 flush() 중의 예외 때문이었다면 메시지가 그렇다는 사실을 알리고, 플러시 중에 발생한 원래 예외의 문자열 형태를 다시 보여 줍니다. 서브트랜잭션을 명시적으로 사용하여 세션이 닫힌 경우(그리 흔하지 않음) 메시지는 그 사실만 알립니다.
- **[orm]**

  초기화가 이미 실패한 뒤 Mapper의 초기화를 반복해서 요청하면 Mapper가 발생시키는 예외는 더 이상 “hasattr” 경우라고 가정하지 않습니다. 이 메시지가 나오는 다른 시나리오도 있기 때문입니다. 또한 메시지가 여러 번 겹쳐 쌓이지 않으므로, 사용을 시도할 때마다 같은 메시지를 받습니다. 잘못된 명칭인 “compiles”는 “initialize”로 대체되고 있습니다.
- **[orm]**

  열 표현식 키가 실제 열 이름과 다른 키 이름을 가진 클래스 어트리뷰트이면 ‘evaluate’ 또는 ‘fetch’ 만료가 실패하던 query.update()의 버그를 수정했습니다.

  참고: [#1935](https://www.sqlalchemy.org/trac/ticket/1935)
- **[orm]**

  ”새로 영속화된” 객체에 NULL을 담은 식별 키가 생성되지 않도록 보장하는 단언문을 플러시 중에 추가했습니다. 이는 사용자 정의 코드가 완전히 로드되지 않은 객체에 대해 실수로 플러시를 일으킬 때 발생할 수 있습니다.
- **[orm]**

  관계 어트리뷰트의 지연 로딩이 이제 플러시가 진행 중이 아니면 SQL을 실행할 때 외래 키와 기본 키 어트리뷰트의 “커밋된” 상태가 아닌 현재 상태를 사용합니다. 이전에는 데이터베이스에 커밋된 상태만 사용했습니다. 특히 이로 인해 다대일의 지연 로딩 시 get() 작업이 실패했는데, 어트리뷰트가 결정될 때 이런 로드에서는 autoflush가 일어나지 않아 “커밋된” 상태를 사용할 수 없을 수 있기 때문입니다.

  참고: [#1910](https://www.sqlalchemy.org/trac/ticket/1910)
- **[orm]**

  relationship()의 새 플래그 load_on_pending은 플러시가 일어나지 않아도 보류 객체에서, 그리고 세션에 수동으로 “연결된” 일시적 객체에서도 지연 로더가 작동할 수 있게 합니다. 이 플래그는 객체가 로드될 때 어트리뷰트 이벤트가 일어나는 것을 막으므로, 플러시가 끝날 때까지 backref를 사용할 수 없다는 점에 유의하세요. 이 플래그는 매우 특수한 사용 사례만을 위한 것입니다.
- **[orm]**

  relationship()의 또 다른 새 플래그 cascade_backrefs는 이벤트가 양방향 관계의 “반대” 쪽에서 시작되었을 때 “save-update” 캐스케이드를 비활성화합니다. 이는 더 깔끔한 동작으로, 일시적 객체에 다대일을 설정해도 그 객체가 자식 객체의 세션으로 끌려 들어가지 않으면서 순방향 컬렉션은 여전히 캐스케이드됩니다. 0.7에서는 이 값의 기본값을 False로 할 *수도* 있습니다.
- **[orm]**

  관계의 다대일 쪽에만 배치했을 때 “passive_updates=False”의 동작을 약간 개선했습니다. passive_updates=False는 실제로 일대다 쪽에 있어야 한다는 점을 문서에 명확히 했습니다.
- **[orm]**

  다대일에 passive_deletes=True를 배치하면 경고를 내보냅니다. 아마 일대다 쪽에 두려던 것일 가능성이 높기 때문입니다.
- **[orm]**

  서브클래스에서 시작하는 관계의 단일 테이블 상속에서 “subqueryload”가 올바르게 동작하지 못하던 버그를 수정했습니다. “where type in (x, y, z)”는 이제 반복되지 않고 안쪽에만 배치됩니다.
- **[orm]**

  단일 테이블 상속과 함께 from_self()를 사용할 때 “where type in (x, y, z)”가 반복되지 않고 쿼리의 바깥쪽에만 배치됩니다. 이에 대해 몇 가지 조정을 더 할 수도 있습니다.
- **[orm]**

  Session이 이미 있을 때 configure()를 호출하면 scoped_session이 경고를 내보냅니다(현재 스레드만 확인합니다)

  참고: [#1924](https://www.sqlalchemy.org/trac/ticket/1924)
- **[orm]**

  일부 상황에서 메서드 호출을 약 9% 줄이도록 mapper.cascade_iterator()의 내부를 다시 작업했습니다.

  참고: [#1932](https://www.sqlalchemy.org/trac/ticket/1932)

### engine

- **[engine]**

  커서 오류가 일관되게 발생하도록 한 변경이 result.lastrowid 접근자를 깨뜨리던 0.6.4의 회귀를 수정했습니다. result.lastrowid에 대한 테스트 커버리지를 추가했습니다. lastrowid는 Pysqlite와 일부 MySQL 드라이버에서만 지원되므로 일반적인 경우에는 그다지 유용하지 않습니다.
- **[engine]**

  연결을 처음 사용할 때 엔진이 내보내는 로깅 메시지가 이제 “BEGIN (implicit)”입니다. DBAPI에는 명시적인 begin()이 없음을 강조하기 위한 것입니다.
- **[engine]**

  metadata.reflect()에 “views=True” 옵션을 추가했습니다. 사용 가능한 뷰 목록을 리플렉션 대상에 추가합니다.

  참고: [#1936](https://www.sqlalchemy.org/trac/ticket/1936)
- **[engine]**

  engine_from_config()가 이제 ‘echo’, ‘echo_pool’에 ‘debug’를, ‘convert_unicode’에 ‘force’를, ‘use_native_unicode’에 불리언 값을 받습니다.

  참고: [#1899](https://www.sqlalchemy.org/trac/ticket/1899)

### sql

- **[sql]**

  주어진 타입의 DDL을 생성하기 위해 방언별 타입을 끌어오면서 항상 올바른 결과를 반환하지는 않던 TypeDecorator의 버그를 수정했습니다.
- **[sql]**

  TypeDecorator는 이제 타입 클래스뿐 아니라 완전히 생성된 타입도 “impl”로 지정할 수 있습니다.
- **[sql]**

  타입 강제 변환 규칙이 일반적으로 TypeDecorator의 impl 타입을 반환하는 이항 표현식에서, TypeDecorator가 이제 자기 자신을 결과 타입으로 배치합니다. 이전에는 “dialect” impl로 TypeDecorator가 내장된 impl 타입의 사본이 반환되었는데, 이는 아마 원하는 효과를 의도치 않게 얻던 방식이었을 것입니다.
- **[sql]**

  TypeDecorator.load_dialect_impl()이 기본적으로 “self.impl”을 반환합니다. 즉, “self.impl”의 방언 구현 타입이 아닙니다. 이는 컴파일을 올바르게 지원하기 위한 것입니다. 사용자는 이전과 정확히 같은 방식으로 동작을 재정의하여 같은 효과를 낼 수 있습니다.
- **[sql]**

  type_coerce(expr, type_) 표현식 요소를 추가했습니다. 표현식을 평가하고 결과 행을 처리할 때 주어진 표현식을 주어진 타입으로 취급하지만, 익명 레이블을 제외하면 SQL 생성에는 영향을 주지 않습니다.
- **[sql]**

  Table.tometadata()가 이제 Table과 연결된 Index 객체도 복사합니다.
- **[sql]**

  주어진 Table이 대상 MetaData에 이미 있으면 Table.tometadata()가 경고를 내보내고, 기존 Table 객체를 반환합니다.
- **[sql]**

  declarative에서처럼 아직 이름이 할당되지 않은 Column이, 이를 감싸는 select() 구성체의 columns 컬렉션으로 내보내지는 컨텍스트에서 사용되거나, 이름이 할당되기 전에 그 열과 관련된 구성체가 컴파일되면 유용한 정보를 담은 오류 메시지가 발생합니다.
- **[sql]**

  아직 이름이 지정되지 않은 Column을 포함하는 selectable에서 as_scalar(), label()을 호출할 수 있습니다.

  참고: [#1862](https://www.sqlalchemy.org/trac/ticket/1862)
- **[sql]**

  둘 다 “NullType” 타입이지만 싱글턴 NULLTYPE 인스턴스가 아닌 두 표현식으로 연산할 때 발생할 수 있던 재귀 오버플로를 수정했습니다.

  참고: [#1907](https://www.sqlalchemy.org/trac/ticket/1907)

### postgresql

- **[postgresql]**

  ARRAY 타입에 “as_tuple” 플래그를 추가했습니다. 해시할 수 있도록 결과를 리스트 대신 튜플로 반환합니다.
- **[postgresql]**

  ”enum” 같은 사용자 정의 타입으로 만든 “domain”이 리플렉션되지 못하던 버그를 수정했습니다.

  참고: [#1933](https://www.sqlalchemy.org/trac/ticket/1933)

### mysql

- **[mysql]**

  ON UPDATE 절과 함께 사용되는 CURRENT_TIMESTAMP 기본값의 리플렉션과 관련된 버그를 수정했습니다. Taavi Burns님께 감사드립니다

  참고: [#1940](https://www.sqlalchemy.org/trac/ticket/1940)

### mssql

- **[mssql]**

  알 수 없는 타입의 리플렉션을 제대로 처리하지 못하던 리플렉션 버그를 수정했습니다.

  참고: [#1946](https://www.sqlalchemy.org/trac/ticket/1946)
- **[mssql]**

  ”schema”가 있는 테이블의 별칭 지정이 제대로 컴파일되지 않던 버그를 수정했습니다.

  참고: [#1943](https://www.sqlalchemy.org/trac/ticket/1943)
- **[mssql]**

  sys. 카탈로그를 사용하도록 인덱스 리플렉션을 다시 작성하여, 어떤 형태의 열 이름(공백, 포함된 쉼표 등)도 리플렉션할 수 있게 했습니다. 인덱스 리플렉션에는 SQL Server 2005 이상이 필요합니다.

  참고: [#1770](https://www.sqlalchemy.org/trac/ticket/1770)
- **[mssql]**

  mssql+pymssql 방언이 이제 URL의 “port” 부분을 버리지 않고 반영합니다.

  참고: [#1952](https://www.sqlalchemy.org/trac/ticket/1952)

### oracle

- **[oracle]**

  create_engine()의 implicit_returning 인수가 이제 감지된 Oracle 버전과 관계없이 반영됩니다. 이전에는 서버 버전 정보가 < 10이면 이 플래그가 강제로 False가 되었습니다.

  참고: [#1878](https://www.sqlalchemy.org/trac/ticket/1878)

### tests

- **[tests]**

  NoseSQLAlchemyPlugin이 “sqlalchemy”와 함께 설치되는 새 패키지 “sqlalchemy_nose”로 이동했습니다. 이는 “nosetests” 스크립트가 늘 그랬듯 동작하면서도, –with-coverage 옵션이 SQLAlchemy 모듈을 임포트하기 전에 커버리지를 켤 수 있게 하여 커버리지가 올바르게 동작하도록 하기 위한 것입니다.

### misc

- **[declarative]**

  @classproperty(곧/이제 @declared_attr)가 믹스인뿐 아니라 믹스인이 아닌 기본 클래스의 __mapper_args__, __table_args__, __tablename__에도 적용됩니다.

  참고: [#1922](https://www.sqlalchemy.org/trac/ticket/1922)
- **[declarative]**

  declarative와 함께 사용할 때 @classproperty의 공식 이름/위치는 sqlalchemy.ext.declarative.declared_attr입니다. 같은 것이지만, 단순한 어트리뷰트 기법이라기보다 declarative에 특화된 “마커”에 더 가깝기 때문에 그곳으로 옮기는 것입니다.

  참고: [#1915](https://www.sqlalchemy.org/trac/ticket/1915)
- **[declarative]**

  어트리뷰트 이름이 열의 이름과 다른 경우 믹스인의 열이 단일 테이블 또는 조인된 테이블 상속 구조로 올바르게 전파되지 않던 버그를 수정했습니다.,.

  참고: [#1930](https://www.sqlalchemy.org/trac/ticket/1930), [#1931](https://www.sqlalchemy.org/trac/ticket/1931)
- **[declarative]**

  이제 믹스인이 슈퍼클래스와 연결된 같은 이름의 열을 재정의하는 열을 지정할 수 있습니다. Oystein Haaland님께 감사드립니다.
- **[informix]**

  0.6을 위한 Informix 방언의 *대대적인* 정리/현대화, Florian Apolloner님 제공.

  참고: [#1906](https://www.sqlalchemy.org/trac/ticket/1906)
- **[misc]**

  CircularDependencyError에 이제 .cycles와 .edges 멤버가 있습니다. 각각 하나 이상의 순환에 관련된 요소의 집합과, 2-튜플로 된 간선의 집합입니다.

  참고: [#1890](https://www.sqlalchemy.org/trac/ticket/1890)

## 0.6.4

릴리스: Tue Sep 07 2010

### orm

- **[orm]**

  ConcurrentModificationError라는 이름이 StaleDataError로 변경되었으며, 설명하는 오류 메시지가 문제가 정확히 무엇인지 반영하도록 개정되었습니다. “except:” 절에 ConcurrentModificationError를 지정하고 있을 수 있는 방식을 위해, 두 이름 모두 당분간 계속 사용할 수 있습니다.
- **[orm]**

  identity map에 제거 작업을 반복 메서드와 상호 배제하는 뮤텍스를 추가했으며, 반복 메서드는 이제 이터러블을 반환하기 전에 미리 버퍼링합니다. 비동기 gc가 언제든지 gc 스레드를 통해 항목을 제거할 수 있기 때문입니다.

  참고: [#1891](https://www.sqlalchemy.org/trac/ticket/1891)
- **[orm]**

  Session 클래스가 이제 sqlalchemy.orm.*에 있습니다. 한 단계로 된 Session 생성자가 필요한 상황에서, 비표준 기본값을 가진 create_session()의 사용에서 벗어나고 있습니다. 다만 대부분의 사용자는 일반적인 용도에는 sessionmaker()를 계속 사용해야 합니다.
- **[orm]**

  query.with_parent()가 이제 일시적 객체를 받으며, 조건을 구성하기 위해 pk/fk 어트리뷰트의 영속화되지 않은 값을 사용합니다. with_parent()의 목적에 관한 문서도 명확히 했습니다.
- **[orm]**

  mapper()의 include_properties와 exclude_properties 인수가 이제 문자열뿐 아니라 Column 객체도 멤버로 받습니다. 이는 join() 안에 있는 것처럼 이름이 같은 Column 객체를 구별할 수 있게 하기 위한 것입니다.
- **[orm]**

  .c. 컬렉션에 이름이 같은 열이 여러 개 있는 조인 또는 다른 단일 selectable에 대해 매퍼를 생성할 때, 그 열들이 같은 어트리뷰트나 별도의 어트리뷰트의 일부로 명시적으로 이름 지정되지 않으면(또는 제외되지 않으면) 이제 경고를 내보냅니다. 0.7에서는 이 경고가 예외가 됩니다. 이런 조합이 상속의 결과로 생긴 경우에는 이 경고를 내보내지 않으므로, 어트리뷰트를 여전히 자연스럽게 재정의할 수 있습니다.. 0.7에서는 이것이 더 개선됩니다.

  참고: [#1896](https://www.sqlalchemy.org/trac/ticket/1896)
- **[orm]**

  mapper()의 primary_key 인수가 이제 오류 없이, 매핑된 selectable의 계산된 “기본 키” 열의 부분 집합에 불과한 일련의 열을 지정할 수 있습니다. 이는 두 테이블을 기본 키 열로 조인하는 경우처럼, selectable의 실질적인 기본 키가 selectable에서 실제로 “primary_key”로 표시된 열의 수보다 단순한 상황에 도움이 됩니다.

  참고: [#1896](https://www.sqlalchemy.org/trac/ticket/1896)
- **[orm]**

  삭제된 객체에 이제 ‘deleted’ 플래그가 붙어, 그 객체를 세션에 다시 add()하는 것을 금지합니다. 이전에는 어트리뷰트에 접근할 때까지 객체가 identity map에 조용히 남아 있었습니다. make_transient() 함수는 이제 “key” 플래그와 함께 이 플래그도 재설정합니다.
- **[orm]**

  이미 일시적인 인스턴스에 make_transient()를 안전하게 호출할 수 있습니다.
- **[orm]**

  polymorphic_on 열이 매핑된 selectable이나 with_polymorphic selectable에 직접적인 형태로도 파생된 형태로도 없으면, 이를 조용히 무시하는 대신 mapper()가 경고를 내보냅니다. 이는 0.7에서 예외가 될 것입니다.
- **[orm]**

  relationship()이 모호한 인수로 설정되었을 때 나오는 일련의 오류 메시지를 다시 한번 손보았습니다. “foreign_keys” 설정은 거의 필요하지 않고 사용자가 올바른 ForeignKey 메타데이터를 설정하는 편이 바람직하므로 더 이상 언급하지 않으며, 이제 후자를 권장합니다. ‘foreign_keys’를 사용했는데 올바르지 않으면, 메시지는 이 어트리뷰트가 아마 불필요할 것이라고 제안합니다. 이 어트리뷰트에 대한 문서를 보강했습니다. ML에서 relationship()으로 혼란을 겪는 모든 사용자가 메시지 때문에 foreign_keys를 사용하려 하는 것으로 보이는데, Table 메타데이터가 훨씬 명확하므로 이는 혼란을 더할 뿐이기 때문입니다.
- **[orm]**

  ”secondary” 테이블에 ForeignKey 메타데이터가 없고 foreign_keys도 설정되지 않았다면, 사용자가 엉망인 정보를 전달하고 있더라도 primary/secondaryjoin 표현식은 “secondary”에 있는 열 모두를, 그리고 그 열들만을 외래로 간주해야 한다고 가정합니다. “secondary”에서는 어떤 경우에도 외래 키가 다른 곳에 있을 수 없습니다. 이제 오류 대신 경고를 내보내며 매핑은 성공합니다.

  참고: [#1877](https://www.sqlalchemy.org/trac/ticket/1877)
- **[orm]**

  외래 키가 기본 키의 일부이기도 한 상황에서 o2m 객체를 한 컬렉션에서 다른 컬렉션으로 옮기거나, 반대로 m2o로 참조된 객체를 변경하는 경우, 이제 “다” 쪽의 외래 키 값 변경이 “일” 쪽의 기본 키 변경의 결과인지, 아니면 “일”이 그저 다른 객체인지를 플러시 중에 더 신중하게 확인합니다. 한 경우에는 캐스케이드를 지원하는 DB가 이미 값을 캐스케이드했으므로 UPDATE를 하려면 “새” PK 값을 보아야 하고, 다른 경우에는 계속 “이전” 값을 보아야 합니다. 이제 변경을 일으킨 것이 PK 전환임을 알지 못하는 한, passive_updates=True라고 가정하고 “이전” 값을 봅니다.

  참고: [#1856](https://www.sqlalchemy.org/trac/ticket/1856)
- **[orm]**

  version_id_col의 값을 수동으로 변경할 수 있으며, 이 경우 행에 대한 UPDATE가 일어납니다. 버전이 관리되는 UPDATE와 DELETE는 이제 WHERE 절에서 보류 중인 변경된 값이 아니라 version_id_col의 “커밋된” 값을 사용합니다. 어트리뷰트에 수동 변경이 있으면 버전 생성기도 건너뜁니다.

  참고: [#1857](https://www.sqlalchemy.org/trac/ticket/1857)
- **[orm]**

  구체적(concrete) 상속 매퍼와 함께 사용할 때의 merge() 사용을 고쳤습니다. 이런 매퍼에는 부모로부터의 전파를 “비활성화”하는 서브클래스 어트리뷰트인 이른바 “concrete” 어트리뷰트가 자주 있는데, 이 어트리뷰트들이 merge() 작업을 아무 효과 없이 통과시켜야 했습니다.
- **[orm]**

  column_mapped_collection에 문자열, text() 등을 포함해 열 기반이 아닌 인수를 지정하면, 열 요소를 명확히 요구하는 오류 메시지가 발생하며 더 이상 text()나 literal()에 관한 잘못된 정보로 오해를 일으키지 않습니다.

  참고: [#1863](https://www.sqlalchemy.org/trac/ticket/1863)
- **[orm]**

  마찬가지로 relationship()에서 foreign_keys, remote_side, order_by에는 모두 열 기반 표현식이 강제됩니다. 문자열 리스트는 매우 흔한 오류이므로 명시적으로 허용되지 않습니다
- **[orm]**

  동적 어트리뷰트는 컬렉션 채우기를 지원하지 않습니다. set_committed_value()가 호출될 때와 joinedload() 또는 subqueryload() 옵션이 동적 어트리뷰트에 적용될 때, 실패하거나 조용히 실패하는 대신 단언문을 적용하도록 추가했습니다.

  참고: [#1864](https://www.sqlalchemy.org/trac/ticket/1864)
- **[orm]**

  같은 열이 서로 다른 레이블 이름으로 반복되는 Query에서 파생된 Query를 생성할 때, 주로 일부 UNION 상황에서, 내부 열이 외부 쿼리로 완전히 전파되지 못하던 버그를 수정했습니다.

  참고: [#1852](https://www.sqlalchemy.org/trac/ticket/1852)
- **[orm]**

  매핑되지 않은 인스턴스가 주어지면 object_session()이 올바른 UnmappedInstanceError를 발생시킵니다.

  참고: [#1881](https://www.sqlalchemy.org/trac/ticket/1881)
- **[orm]**

  계산된 Mapper 프로퍼티에 메모이제이션을 추가로 적용하여, 다형성이 심한 매핑 설정에서 런타임 mapper.py 호출 횟수를 크게(~90%) 줄였습니다.
- **[orm]**

  versioning 예제가 사용하는 매퍼의 비공개 메서드 _get_col_to_prop가 사용 중단되었습니다. 이제 이를 위한 공개 메서드로 남을 mapper.get_property_by_column()을 사용하세요.
- **[orm]**

  이전에 NULL이던 열을 버전 관리하는 경우에도 이제 versioning 예제가 올바르게 동작합니다.

### examples

- **[examples]**

  beaker_caching 예제를 재구성하여 Session, 캐시 관리자, declarative_base가 environment의 일부가 되고, 사용자 정의 캐시 코드는 이식 가능해져 이제 “caching_query.py” 안에 있습니다. 이로써 기존 프로젝트에 예제를 “끼워 넣기”가 더 쉬워집니다.
- **[examples]**

  history_meta 버전 관리 레시피가 열을 복사할 때 “unique=False”를 설정하여, 버전 관리 테이블이 값이 반복되는 여러 행을 처리할 수 있게 합니다.

  참고: [#1887](https://www.sqlalchemy.org/trac/ticket/1887)

### engine

- **[engine]**

  이미 소진되었거나, 닫혔거나, 결과를 반환하지 않는 결과에 fetchone() 등을 호출하면 이제 백엔드와 관계없이 모든 경우에 InvalidRequestError의 서브클래스인 ResourceClosedError가 발생합니다. 이전에는 일부 DBAPI는 ProgrammingError를 발생시켰고(예: pysqlite), 다른 것은 None을 반환하여 이후 단계에서 문제를 일으켰습니다(예: MySQL-python).
- **[engine]**

  연결 풀의 첫 연결의 “initialize” 단계에서 “연결 끊김” 이벤트가 발생하면, Connection이 DBAPI 연결을 무효화하려 할 때 AttributeError가 발생하던 Connection의 버그를 수정했습니다.

  참고: [#1894](https://www.sqlalchemy.org/trac/ticket/1894)
- **[engine]**

  Connection, ResultProxy, Session은 “이 연결/트랜잭션/결과가 닫혔음” 유형의 모든 오류에 ResourceClosedError를 사용합니다.
- **[engine]**

  Connection.invalidate()를 여러 번 호출할 수 있으며, 이후의 호출은 아무 일도 하지 않습니다.

### sql

- **[sql]**

  alias() 구성체는 그 자체로 “실행 가능한” 구성체가 아니므로, 이에 대한 execute() 호출은 0.7에서 사용 중단될 예정입니다. 현재는 내부 요소를 “프록시”하여 조건부로 “실행 가능”하지만, 요즘 선호하는 종류의 모호함은 아닙니다.
- **[sql]**

  ClauseElement의 execute()와 scalar() 메서드를 이제 적절하게 Executable 서브클래스로 옮겼습니다. ClauseElement.execute()/ scalar()는 아직 있으며 0.7에서 사용 중단될 예정이지만, Executable이 아니라면(앞의 참고 사항에 나온 alias()가 아닌 한) 어차피 항상 오류를 발생시킨다는 점에 유의하세요.
- **[sql]**

  Numeric->Integer에 대한 기본적인 수학 표현식 강제 변환을 추가하여, 표현식의 방향과 관계없이 결과 타입이 Numeric이 되도록 했습니다.
- **[sql]**

  Column에서 “index=True” 플래그를 사용할 때 잘린 “자동” 인덱스 이름을 생성하는 방식을 변경했습니다. 잘라내기는 사용자가 정의한 이름이 아니라(이 경우 대신 오류가 발생함) 자동 생성된 이름에만 이루어지며, 잘라내기 방식 자체도 이제 식별자 이름의 md5 해시 일부를 기반으로 하므로, 이름이 비슷한 열에 대한 여러 인덱스도 고유한 이름을 갖게 됩니다.

  참고: [#1855](https://www.sqlalchemy.org/trac/ticket/1855)
- **[sql]**

  생성된 인덱스 이름은 “최대 식별자 길이”와 별개인 “최대 인덱스 이름 길이” 어트리뷰트에도 기반합니다. 전체 최대 길이 255와 별도로 인덱스 이름의 최대 길이가 64인 MySQL에 맞추기 위한 것입니다.

  참고: [#1412](https://www.sqlalchemy.org/trac/ticket/1412)
- **[sql]**

  text() 구성체를 열 중심의 상황에 배치하면 이제 타입으로 None 대신 최소한 NULLTYPE을 반환하므로, 임시 열 표현식에 이전보다 조금 더 자유롭게 사용할 수 있습니다. 다만 여전히 literal_column()이 더 나은 선택입니다.
- **[sql]**

  ForeignKey가 대상을 해석할 수 없을 때 발생하는 오류 메시지에 부모 테이블/열과 대상 테이블/열에 대한 전체 설명을 추가했습니다.
- **[sql]**

  리플렉션된 테이블에서 복합 외래 키 열을 교체하면 리플렉션된 제약 조건을 테이블에서 두 번 제거하려 하여 KeyError가 발생하던 버그를 수정했습니다.

  참고: [#1865](https://www.sqlalchemy.org/trac/ticket/1865)
- **[sql]**

  _Label 구성체, 즉 somecol.label()을 호출할 때마다 만들어지는 구성체가 이제 포함된 열의 proxy set을 그대로 반환하는 대신, 자신의 “proxy_set”에 자기 자신을 포함하여 포함된 열의 proxy set과 합집합을 만듭니다. 이로써 _Label 자체의 동일성에 의존하는 열 대응 작업이 올바른 결과를 반환할 수 있습니다
- **[sql]**

  ORM 버그를 수정합니다.

  참고: [#1852](https://www.sqlalchemy.org/trac/ticket/1852)

### postgresql

- **[postgresql]**

  psycopg2가 새 트랜잭션마다 격리 수준을 재설정하므로, psycopg2 방언이 기본 “SET SESSION ISOLATION” 명령에 의존하는 대신 자체 set_isolation_level() 메서드를 사용하도록 수정했습니다.

### mssql

- **[mssql]**

  pymssql 백엔드에서 동작하도록 “기본 스키마” 쿼리를 수정했습니다.

### oracle

- **[oracle]**

  명시적인 CAST가 필요할 수 있는 경우를 위해 Oracle 방언에 ROWID 타입을 추가했습니다.

  참고: [#1879](https://www.sqlalchemy.org/trac/ticket/1879)
- **[oracle]**

  기본 키 열의 일부 또는 전부를 포함하지만 기본 키와 열 집합이 동일하지는 않은 인덱스가 리플렉션되도록 Oracle의 인덱스 리플렉션을 조정했습니다. 기본 키와 동일한 열을 포함하는 인덱스는 자동 생성된 기본 키 인덱스로 간주되므로 리플렉션에서 건너뜁니다. 이전에는 PK 열이 있는 모든 인덱스를 건너뛰었습니다. 패치를 제공한 Kent Bower님께 감사드립니다.

  참고: [#1867](https://www.sqlalchemy.org/trac/ticket/1867)
- **[oracle]**

  이제 Oracle이 기본 키 제약 조건의 이름을 리플렉션합니다. 이 또한 Kent Bower님께 감사드립니다.

  참고: [#1868](https://www.sqlalchemy.org/trac/ticket/1868)

### misc

- **[declarative]**

  클래스에 바인드된 일반 매퍼 프로퍼티 어트리뷰트에 @classproperty를 사용하면, 초기화 중에 이를 호출하여 실제 어트리뷰트 값을 얻습니다. 현재 믹스인이 아닌 선언적 클래스의 열 또는 관계 어트리뷰트에 @classproperty를 사용하는 것에는 이점이 없습니다. 평가 시점은 @classproperty를 사용하지 않았을 때와 같습니다. 하지만 여기서는 최소한 예상대로 작동하게 합니다.
- **[declarative]**

  ”Can’t add additional column” 메시지가 잘못된 이름을 표시하던 버그를 수정했습니다.
- **[firebird]**

  ”default” 키워드가 소문자이면 열 기본값이 리플렉션되지 않던 버그를 수정했습니다.
- **[informix]**

  기본적인 Informix 기능을 다시 동작시키기 위해 다음의 패치를 적용했습니다. Informix가 어느 정도 동작하는지 확인하는 데는 최종 사용자의 테스트에 의존합니다.

  참고: [#1904](https://www.sqlalchemy.org/trac/ticket/1904)
- **[documentation]**

  문서를 재구성하여 “API Reference” 절이 없어졌습니다. 그곳에 있던 공개 API의 모든 docstring은 이를 다루는 주요 문서 절의 맥락으로 옮겼습니다. 주요 문서는 “SQLAlchemy Core”와 “SQLAlchemy ORM” 절로 나뉘었고, 매퍼/관계 문서는 따로 분리되었습니다. 많은 절을 다시 쓰거나 재구성했습니다.

## 0.6.3

릴리스: Thu Jul 15 2010

### orm

- **[orm]**

  만료되거나 로드되지 않은 컬렉션에서 불필요하게 일어나던, unitofwork의 잘못된 다대다 로드를 제거했습니다. 이제 이 로드는 passive_updates가 False이고 부모 기본 키가 변경된 경우, 또는 passive_deletes가 False이고 부모의 삭제가 일어난 경우에만 이루어집니다.

  참고: [#1845](https://www.sqlalchemy.org/trac/ticket/1845)
- **[orm]**

  쿼리가 자기 자신 + selectable에서 파생될 때(예: from_self(), union() 등) 열 엔터티(예: query(Foo.id))가 자신의 상태를 더 완전하게 복사하여, join() 등이 올바른 상태에서 작업할 수 있습니다.

  참고: [#1853](https://www.sqlalchemy.org/trac/ticket/1853)
- **[orm]**

  ORM이 아닌 열을 조회한 다음 FROM 절이 이미 있는 상태에서 on 절 없이 조인하면 Query.join()이 실패하던 버그를 수정했습니다. 이제 그 절이 없을 때와 같은 방식으로 검사된 예외를 발생시킵니다.

  참고: [#1853](https://www.sqlalchemy.org/trac/ticket/1853)
- **[orm]**

  슈퍼클래스는 매핑되었지만 서브클래스는 매핑되지 않은 경우를 포함하여 “매핑되지 않은 클래스”에 대한 검사를 개선했습니다. 이제 cls._sa_class_manager.mapper에 접근하려는 모든 시도는 UnmappedClassError()를 발생시킵니다.

  참고: [#1142](https://www.sqlalchemy.org/trac/ticket/1142)
- **[orm]**

  Query에 “column_descriptions” 접근자를 추가했습니다. Query가 반환할 엔터티에 대한 이름/타입 정보를 담은 딕셔너리의 리스트를 반환합니다. ORM 쿼리 위에 GUI를 구축하는 데 도움이 될 수 있습니다.

### mysql

- **[mysql]**

  _extract_error_code() 메서드가 이제 각 MySQL 방언(MySQL-python, OurSQL, MySQL-Connector-Python, PyODBC)에서 올바르게 동작합니다. 이전에는 OperationalError 조건에서 재연결 로직이 실패했지만, MySQLdb와 OurSQL은 자체 재연결 기능이 있으므로 로그를 살펴보지 않는 한 이 드라이버들에서는 증상이 없었습니다.

  참고: [#1848](https://www.sqlalchemy.org/trac/ticket/1848)

### oracle

- **[oracle]**

  cx_oracle Decimal 처리를 추가로 조정했습니다. 소수점 자리가 없는 “모호한” 숫자는 연결 핸들러 수준에서 int로 강제 변환됩니다. 여기서의 이점은 SQLA 타입 객체가 관여하지 않고, 먼저 Decimal로 불필요하게 변환하지도 않으면서 int가 int로 돌아온다는 것입니다.

  안타깝게도 일부 특이한 서브쿼리의 경우에는 개별 결과 행 사이에서도 서로 다른 타입이 나타날 수 있으므로, Decimal을 반환하도록 지시받은 Numeric 핸들러는 “네이티브 decimal” 모드를 온전히 활용할 수 없고 값이 이미 Decimal인지 확인하기 위해 모든 값에 isinstance()를 실행해야 합니다. 다음을 다시 연 것입니다

  참고: [#1840](https://www.sqlalchemy.org/trac/ticket/1840)

## 0.6.2

릴리스: Tue Jul 06 2010

### orm

- **[orm]**

  Query.join()은 query.join(target, clause_expression) 형태, 즉 튜플을 빠뜨린 호출을 확인하고, 잘못된 호출 형태임을 알리는 유용한 오류 메시지를 발생시킵니다.
- **[orm]**

  한 번의 플러시에서 서로를 참조하게 된 두 객체에 대해 양쪽 행을 모두 삽입하지 못하던, 자기 참조 양방향 다대다 관계의 플러시 관련 버그를 수정했습니다. 0.5부터의 회귀입니다.

  참고: [#1824](https://www.sqlalchemy.org/trac/ticket/1824)
- **[orm]**

  relationship()의 post_update 기능을 새로운 0.6 작업 단위(unit of work)와 더 긴밀하게 통합되도록 구조적으로 다시 작업했습니다. 이 변경의 동기는 같은 행의 서로 다른 외래 키 열에 각각 영향을 주는 여러 “post update” 호출이, 행마다 열마다 UPDATE 문 하나씩이 아니라 단일 UPDATE 문으로 실행되게 하는 것입니다. 여러 행 업데이트도 일관된 행 순서를 유지하면서 가능한 한 executemany()로 일괄 처리합니다.
- **[orm]**

  Query.statement, Query.subquery() 등이 이제 바인드 매개변수의 값, 즉 query.params()로 지정한 값을 결과 SQL 표현식으로 전달합니다. 이전에는 값이 전달되지 않아 바인드 매개변수가 None으로 나왔습니다.
- **[orm]**

  서브쿼리 즉시 로딩이 이제 params()를 포함하는 Query 객체와 get() Query에서도 동작합니다.
- **[orm]**

  이제 부모 객체가 다대일로 참조하는 인스턴스에 make_transient()를 호출해도 부모의 외래 키 값이 일시적으로 None으로 설정되지 않습니다. 이는 “기본 키 전환 감지” 플러시 핸들러의 동작이었습니다. 이제 더 이상 “영속” 상태가 아닌 객체를 무시하며, 부모의 외래 키 식별자는 영향을 받지 않습니다.
- **[orm]**

  query.order_by()가 이제 False를 받습니다. 이는 Query의 기존 order_by() 상태를 취소하여, ORDER BY를 지원하지 않는 후속 생성 메서드를 호출할 수 있게 합니다. 이는 매퍼에 설정된 것을 포함하여 기존의 모든 order_by() 설정을 억제하는, None을 전달하는 기존 기능과는 다릅니다. False는 order_by()가 전혀 호출되지 않은 것처럼 만드는 반면, None은 활성 설정입니다.
- **[orm]**

  ”일시적” 상태로 옮겨졌고, 기본 키 어트리뷰트 집합이 불완전하거나 없으며, 만료된 어트리뷰트를 포함하는 인스턴스는 만료된 어트리뷰트에 접근하면 재귀 오버플로를 일으키는 대신 InvalidRequestError를 발생시킵니다.
- **[orm]**

  make_transient() 함수가 이제 생성된 문서에 포함됩니다.
- **[orm]**

  make_transient()는 일시적으로 만드는 상태에서 모든 “로더” 콜러블을 제거하고 “만료된” 상태도 제거합니다. 로드되지 않은 모든 어트리뷰트는 정의되지 않은 상태로 재설정되며, 접근하면 None/빈 값이 됩니다.

### sql

- **[sql]**

  convert_unicode=True인 Unicode 및 String 타입이 내보내는 경고에 더 이상 전달된 실제 값이 포함되지 않습니다. 이는 Python 경고 레지스트리의 크기가 계속 커지지 않게 하고, 경고 필터 설정에 따라 경고를 한 번만 내보내며, 큰 문자열 값이 출력을 어지럽히지 않게 하기 위한 것입니다.

  참고: [#1822](https://www.sqlalchemy.org/trac/ticket/1822)
- **[sql]**

  ORM이 자주 생성하는 “어노테이션된” 표현식 요소에 대해 재정의된 절 컴파일이 동작하지 못하던 버그를 수정했습니다.
- **[sql]**

  LIKE 연산자 등의 “ESCAPE”에 대한 인수가 render_literal_value()를 거치며, 이 메서드는 백슬래시 이스케이프를 구현할 수 있습니다.

  참고: [#1400](https://www.sqlalchemy.org/trac/ticket/1400)
- **[sql]**

  TypeDecorator 또는 다른 변환 시나리오와 함께 사용할 때 native_enum 플래그가 사라지던 Enum 타입의 버그를 수정했습니다.
- **[sql]**

  Inspector가 호출될 때 bind.connect()를 실행하여 initialize가 호출되었음을 보장합니다. 내부 이름 “.conn”은 실제 의미에 맞게 “.bind”로 변경되었습니다.
- **[sql]**

  프록시 등에 관여하지 않는 “설정용” 열 클래스를 만들 목적으로, 사용자 정의 Column 서브클래스가 _constructor를 안전하게 재정의하여 Column을 반환할 수 있도록 “열 어노테이션”의 내부를 수정했습니다.
- **[sql]**

  Column.copy()가 다른 어트리뷰트와 함께 “unique” 어트리뷰트도 가져갑니다. 선언적 믹스인과 관련된 다음을 수정합니다

  참고: [#1829](https://www.sqlalchemy.org/trac/ticket/1829)

### postgresql

- **[postgresql]**

  백슬래시를 이스케이프하도록 render_literal_value()가 재정의되었으며, 현재 LIKE 및 비슷한 표현식의 ESCAPE 절에 적용됩니다. 완전한 동작을 위해서는 궁극적으로 “standard_conforming_strings”의 값을 감지해야 합니다.

  참고: [#1400](https://www.sqlalchemy.org/trac/ticket/1400)
- **[postgresql]**

  8.3 이전 PG 버전에서 types.Enum을 사용하면 “CREATE TYPE” / “DROP TYPE”을 생성하지 않습니다. supports_native_enum 플래그가 온전히 반영됩니다.

  참고: [#1836](https://www.sqlalchemy.org/trac/ticket/1836)

### mysql

- **[mysql]**

  감지된 MySQL 버전이 < 4.0.2이면 MySQL 방언이 CAST()를 내보내지 않습니다. 이로써 연결 시 유니코드 검사가 진행될 수 있습니다.

  참고: [#1826](https://www.sqlalchemy.org/trac/ticket/1826)
- **[mysql]**

  MySQL 방언이 이제 ANSI_QUOTES와 더불어 NO_BACKSLASH_ESCAPES sql 모드도 감지합니다.
- **[mysql]**

  백슬래시를 이스케이프하도록 render_literal_value()가 재정의되었으며, 현재 LIKE 및 비슷한 표현식의 ESCAPE 절에 적용됩니다. 이 동작은 NO_BACKSLASH_ESCAPES 값의 감지에서 도출됩니다.

  참고: [#1400](https://www.sqlalchemy.org/trac/ticket/1400)

### mssql

- **[mssql]**

  server_version_info가 일반적인 범위인 (8, ), (9, ), (10, )을 벗어나면, FreeTDS 버전 설정이 4.2가 아니라 7.0 또는 8.0을 사용하는지 확인하도록 제안하는 경고를 내보냅니다.

  참고: [#1825](https://www.sqlalchemy.org/trac/ticket/1825)

### oracle

- **[oracle]**

  첫 번째 데이터베이스 연결이 실제로 일어나기 전의 오래된 값을 캐시하지 않도록 ora-8 호환성 플래그를 수정했습니다.

  참고: [#1819](https://www.sqlalchemy.org/trac/ticket/1819)
- **[oracle]**

  열이 서브쿼리에 포함될 때, 그리고 limit/offset에서처럼 서브쿼리와 함께 ROWNUM을 참조할 때 Oracle의 “네이티브 decimal” 메타데이터가 숫자에 대해 모호한 타입 정보를 반환하기 시작합니다. 이러한 모호한 조건을 cx_oracle “Decimal()로 변환” 핸들러에 추가하여, 더 많은 경우에 숫자를 float 대신 Decimal로 받습니다. 그런 다음 요청에 따라 Integer나 Float로 변환하거나, 그렇지 않으면 손실 없는 Decimal로 유지합니다.

  참고: [#1840](https://www.sqlalchemy.org/trac/ticket/1840)

### misc

- **[firebird]**

  0.6.1에서 생긴 오류인 do_execute()의 잘못된 시그니처를 수정했습니다.

  참고: [#1823](https://www.sqlalchemy.org/trac/ticket/1823)
- **[firebird]**

  Firebird 방언에 Firebird “CHARACTER SET” 절을 지원하기 위해 “charset” 플래그를 받는 CHAR, VARCHAR 타입이 추가되었습니다.

  참고: [#1813](https://www.sqlalchemy.org/trac/ticket/1813)
- **[declarative]**

  외래 키가 있는 열, 관계, column_property, deferred를 포함하여 선언적 믹스인에서 모든 종류의 스키마/매핑 구성체를 제공할 수 있도록 @classproperty에 대한 지원을 추가했습니다. 이로써 선언적 믹스인의 이런 문제가 모두 해결됩니다. @classproperty를 사용하지 않고 믹스인에 MapperProperty 서브클래스를 지정하면 오류가 발생합니다.

  참고: [#1751](https://www.sqlalchemy.org/trac/ticket/1751), [#1796](https://www.sqlalchemy.org/trac/ticket/1796), [#1805](https://www.sqlalchemy.org/trac/ticket/1805)
- **[declarative]**

  믹스인 클래스가 이제 서브클래스에 정의된 __table__에 있는 열과 일치하는 열을 정의할 수 있습니다. 그러나 __table__에 없는 열은 정의할 수 없으며, 이 경우의 오류 메시지가 이제 동작합니다.

  참고: [#1821](https://www.sqlalchemy.org/trac/ticket/1821)
- **[compiler] [extension]**

  내장 절 구성체의 컴파일을 재정의할 때 ‘default’ 컴파일러가 자동으로 복사되므로, 사용자 정의 컴파일러가 특정 백엔드 전용이고 다른 백엔드에 대한 컴파일이 호출되어도 KeyError가 발생하지 않습니다.

  참고: [#1838](https://www.sqlalchemy.org/trac/ticket/1838)
- **[documentation]**

  Inspector에 대한 문서를 추가했습니다.

  참고: [#1820](https://www.sqlalchemy.org/trac/ticket/1820)
- **[documentation]**

  Sphinx 문서화가 ResultProxy.inserted_primary_key 같은 어트리뷰트와 메서드를 인식하도록 @memoized_property와 @memoized_instancemethod 데코레이터를 수정했습니다.

  참고: [#1830](https://www.sqlalchemy.org/trac/ticket/1830)

## 0.6.1

릴리스: Mon May 31 2010

### orm

- **[orm]**

  변경 가능한 어트리뷰트의 부적절한 이력 처리와 관련하여 0.6.0에서 도입된 회귀를 수정했습니다.

  참고: [#1782](https://www.sqlalchemy.org/trac/ticket/1782)
- **[orm]**

  post_update=True인 양방향 relationship()의 업데이트를 깨뜨린, 0.6.0 작업 단위 리팩터링에서 도입된 회귀를 수정했습니다.

  참고: [#1807](https://www.sqlalchemy.org/trac/ticket/1807)
- **[orm]**

  반환된 인스턴스가 “보류” 상태이면 session.merge()가 그 인스턴스의 어트리뷰트를 만료시키지 않습니다.

  참고: [#1789](https://www.sqlalchemy.org/trac/ticket/1789)
- **[orm]**

  부모 InstanceState가 아직 역직렬화되지 않은 상태에서 역직렬화 중에 실패하지 않도록 CollectionAdapter의 __setstate__ 메서드를 수정했습니다.

  참고: [#1802](https://www.sqlalchemy.org/trac/ticket/1802)
- **[orm]**

  완전한 PK가 없는 인스턴스가 만료된 다음 새로 고침을 요청받는 경우에 대한 내부 경고를 추가했습니다.

  참고: [#1797](https://www.sqlalchemy.org/trac/ticket/1797)
- **[orm]**

  매퍼의 UPDATE, INSERT, DELETE 표현식 사용에 더 적극적인 캐싱을 추가했습니다. 문에 객체별 SQL 표현식이 붙어 있지 않다면, 매퍼는 첫 생성 후 표현식 객체를 캐시하며 그 컴파일된 형태는 관련 Engine이 존재하는 동안 캐시 딕셔너리에 지속적으로 저장됩니다. 매퍼가 UPDATE로 극히 많은 수의 서로 다른 열 패턴을 받는 드문 경우를 위해 캐시는 LRUCache입니다.

### sql

- **[sql]**

  expr.in_()이 이제 text() 구성체를 인수로 받습니다. 그룹화 괄호는 자동으로 추가됩니다. 즉, col.in_(text(“select id from table”)) 처럼 사용합니다.

  참고: [#1793](https://www.sqlalchemy.org/trac/ticket/1793)
- **[sql]**

  _Binary 타입의 열(즉 LargeBinary, BLOB 등)이 필요한 DBAPI 처리가 이루어지도록 오른쪽의 “basestring”도 _Binary로 강제 변환합니다.
- **[sql]**

  table.add_is_dependent_on(othertable)을 추가했습니다. create_all(), drop_all(), sorted_tables 안에서 사용할 두 Table 객체 사이의 의존성 규칙을 수동으로 배치할 수 있게 합니다.

  참고: [#1801](https://www.sqlalchemy.org/trac/ticket/1801)
- **[sql]**

  0이 포함된 복합 기본 키에서 암시적 RETURNING이 제대로 작동하지 못하던 버그를 수정했습니다.

  참고: [#1778](https://www.sqlalchemy.org/trac/ticket/1778)
- **[sql]**

  이름이 있는 UNIQUE 제약 조건에 대해 ADD CONSTRAINT를 생성할 때의 잘못된 공백 문자를 수정했습니다.
- **[sql]**

  ForeignKeyConstraint 생성자의 “table” 인수를 수정했습니다

  참고: [#1571](https://www.sqlalchemy.org/trac/ticket/1571)
- **[sql]**

  커서가 close()에서 예외를 던지면 메시지 로깅이 실패하던 연결 풀 커서 래퍼의 버그를 수정했습니다.

  참고: [#1786](https://www.sqlalchemy.org/trac/ticket/1786)
- **[sql]**

  ColumnClause와 Column의 _make_proxy() 메서드가 이제 ColumnClause/Column으로 하드코딩하는 대신 self.__class__를 사용하여 반환할 객체의 클래스를 결정합니다. 이로써 별칭/서브쿼리 상황에서 동작하는 이들의 특정 서브클래스를 만들기가 조금 더 쉬워집니다.
- **[sql]**

  func.XXX()가 실수로 Function이 아닌 클래스로 해석되지 않습니다(예: func.text() 수정).

  참고: [#1798](https://www.sqlalchemy.org/trac/ticket/1798)

### mysql

- **[mysql]**

  func.sysdate()가 MySQL에서 “SYSDATE()”, 즉 끝에 괄호가 붙은 형태를 내보냅니다.

  참고: [#1794](https://www.sqlalchemy.org/trac/ticket/1794)

### sqlite

- **[sqlite]**

  SQLite AUTOINCREMENT 키워드가 렌더링되어 “PRIMARY KEY” 제약 조건이 열 수준으로 옮겨질 때의 제약 조건 연결을 수정했습니다.

  참고: [#1812](https://www.sqlalchemy.org/trac/ticket/1812)

### oracle

- **[oracle]**

  버전 5보다 낮은 cx_oracle 버전에 대한 확인을 추가했으며, 이 경우 호환되지 않는 “output type handler”를 사용하지 않습니다. 이는 decimal 정확도와 일부 유니코드 처리 문제에 영향을 줍니다.

  참고: [#1775](https://www.sqlalchemy.org/trac/ticket/1775)
- **[oracle]**

  거의 모든 경우에 깨진 WHERE 절을 만들어 내던 use_ansi=False 모드를 수정했습니다.

  참고: [#1790](https://www.sqlalchemy.org/trac/ticket/1790)
- **[oracle]**

  cx_oracle에서 Oracle 8 지원을 다시 확립했습니다. 여기에는 use_ansi가 자동으로 False로 설정되고, Unicode에 NVARCHAR2와 NCLOB이 렌더링되지 않으며, “네이티브 유니코드” 검사가 실패하지 않고, cx_oracle “네이티브 유니코드” 모드가 비활성화되며, VARCHAR()가 문자 수 대신 바이트 수로 내보내지는 것이 포함됩니다.

  참고: [#1808](https://www.sqlalchemy.org/trac/ticket/1808)
- **[oracle]**

  oracle_xe 5는 일반적인 Python 2.x 모드에서 연결 문자열에 Python unicode 객체를 받지 않으므로 str()로 직접 강제 변환합니다. 어떤 인코딩을 사용할 수 있는지 알 수 없으므로 여기서는 연결 문자열에 ASCII가 아닌 문자가 지원되지 않습니다.

  참고: [#1670](https://www.sqlalchemy.org/trac/ticket/1670)
- **[oracle]**

  limit/offset을 사용할 때, 즉 ROWNUM 서브쿼리가 있을 때 FOR UPDATE가 구문상 올바른 위치에 내보내집니다. 그러나 Oracle은 ORDER BY나 서브쿼리와 함께 쓰인 FOR UPDATE를 사실상 처리하지 못하므로 여전히 그다지 쓸모가 없지만, 적어도 SQLA의 SQL이 Oracle 파서를 통과합니다.

  참고: [#1815](https://www.sqlalchemy.org/trac/ticket/1815)

### misc

- **[engines]**

  Python 2.4에서 C 확장을 빌드하는 문제를 수정했습니다.

  참고: [#1781](https://www.sqlalchemy.org/trac/ticket/1781)
- **[engines]**

  Pool 클래스가 dispose()가 일어난 뒤에도 같은 “pool_logging_name” 설정을 재사용합니다.
- **[engines]**

  Engine에 “execution_options” 인수와 update_execution_options() 메서드가 추가되었으며, 이는 이 엔진이 생성하는 모든 연결에 적용됩니다.
- **[firebird]**

  결과 열에 레이블을 제공하지 않는 이전 버전의 Firebird에서도 동작하도록 has_table()과 has_sequence() 안에서 사용하는 쿼리에 레이블을 추가했습니다.

  참고: [#1521](https://www.sqlalchemy.org/trac/ticket/1521)
- **[firebird]**

  쿼리 문자열로 전달되는 “type_conv” 어트리뷰트에 정수 강제 변환을 추가하여, Kinterbasdb가 이를 올바르게 해석하도록 했습니다.

  참고: [#1779](https://www.sqlalchemy.org/trac/ticket/1779)
- **[firebird]**

  끊어진 연결을 나타내는 예외 문자열 목록에 ‘connection shutdown’을 추가했습니다.

  참고: [#1646](https://www.sqlalchemy.org/trac/ticket/1646)
- **[sqlsoup]**

  SqlSoup 생성자가 매핑된 클래스에 사용할 기본 클래스를 지정하는 base 인수를 받습니다. 기본값은 object입니다.

  참고: [#1783](https://www.sqlalchemy.org/trac/ticket/1783)

## 0.6.0

릴리스: Sun Apr 18 2010

### orm

- **[orm]**

  작업 단위(unit of work)의 내부를 다시 작성했습니다. 더 이상 재귀 호출에 의존하지 않으므로, 서로 의존하는 객체가 많은 작업 단위도 이제 재귀 오버플로 없이 플러시할 수 있습니다. 내부 구조의 수는 이제 매핑에 관계가 몇 개 있든 특정 세션 상태에 대해 일정하게 유지됩니다. 이벤트의 흐름은 이제 실제로 수행할 작업에 기반해 매퍼와 관계가 생성하고, 올바른 순서를 위해 단일 위상 정렬을 거친 선형 단계 목록에 대응합니다. 플러시 동작은 훨씬 적은 단계와 메모리로 구성됩니다.

  참고: [#1081](https://www.sqlalchemy.org/trac/ticket/1081), [#1742](https://www.sqlalchemy.org/trac/ticket/1742)
- **[orm]**

  UOW 재작성과 함께, 긴 의존성 순환을 가진 작업 단위의 위상 순환 감지와 관련하여 0.6beta3에서 도입된 문제도 제거되었습니다. 이제 Guido가 작성한 알고리즘을 사용합니다(Guido에게 감사드립니다!).
- **[orm]**

  일대다 관계가 이제 플러시 안에서 유효한 부모-자식 연결의 목록을 유지합니다. 이로써 최종 사용자가 이전 연결에서 자식을 제거하지 않았더라도, 삭제된 것으로 표시된 이전 부모가 그 자식 객체에 삭제나 NULL 외래 키 설정을 캐스케이드하지 않게 됩니다.

  참고: [#1764](https://www.sqlalchemy.org/trac/ticket/1764)
- **[orm]**

  컬렉션 지연 로드가 역방향 다대일 쪽의 기본 즉시 로딩을 끕니다. 그 로딩은 정의상 불필요하기 때문입니다.

  참고: [#1495](https://www.sqlalchemy.org/trac/ticket/1495)
- **[orm]**

  Session.refresh()가 이제 주어진 인스턴스에 대해 먼저 expire()와 동등한 작업을 수행하므로 “refresh-expire” 캐스케이드가 전파됩니다. 이전에는 “refresh-expire” 캐스케이드의 존재가 refresh()에 아무 영향도 주지 않았습니다. 이는 refresh()에 전달된 “lockmode” 플래그가 버전 확인을 일으키던 0.6beta2의 동작에서 변경된 것입니다. 인스턴스가 먼저 만료되므로 refresh()는 항상 객체를 가장 최신 버전으로 올립니다.
- **[orm]**

  ’refresh-expire’ 캐스케이드가 보류 객체에 도달하면, 캐스케이드에 “delete-orphan”도 포함된 경우 그 객체를 expunge하고, 그렇지 않으면 단순히 분리합니다.

  참고: [#1754](https://www.sqlalchemy.org/trac/ticket/1754)
- **[orm]**

  정렬 함수가 이제 해시 가능한 객체만 요구하므로, topological.py 내부에서 더 이상 id(obj)를 사용하지 않습니다.

  참고: [#1756](https://www.sqlalchemy.org/trac/ticket/1756)
- **[orm]**

  ORM이 생성된 모든 디스크립터의 docstring을 기본적으로 None으로 설정합니다. 이는 ‘doc’을 사용하여 재정의할 수 있습니다(Sphinx를 사용한다면 어트리뷰트 docstring도 동작합니다).
- **[orm]**

  모든 매퍼 프로퍼티 콜러블과 Column()에 키워드 인수 ‘doc’을 추가했습니다. 문자열 ‘doc’을 디스크립터의 ‘__doc__’ 어트리뷰트로 조립합니다.
- **[orm]**

  execute()에는 cursor.rowcount를 지원하지만 executemany()에는 지원하지 않는 백엔드에서 version_id_col을 사용할 때, 이제 삭제가 실행되는 경우에도 동작합니다(저장은 executemany()를 사용하지 않으므로 이미 동작했습니다). cursor.rowcount를 전혀 지원하지 않는 백엔드에서는 저장과 마찬가지로 경고를 내보냅니다.

  참고: [#1761](https://www.sqlalchemy.org/trac/ticket/1761)
- **[orm]**

  ORM이 이제 모두 같은 클래스인 객체 목록을 플러시할 때 insert() 및 update() 구성체의 “컴파일된” 형태를 단기간 캐시하여, 개별 flush() 호출 안에서 개별 INSERT/UPDATE마다 중복 컴파일하는 것을 피합니다.
- **[orm]**

  ColumnProperty, CompositeProperty, RelationshipProperty의 내부 메서드 getattr(), setattr(), getcommitted()에 밑줄이 붙었고(즉 비공개가 되었고), 시그니처가 변경되었습니다.

### examples

- **[examples]**

  열을 리터럴 값과 비교하는 이항 표현식을 Query에서 찾을 때 더 견고한 방법을 사용하도록 attribute_shard.py 예제를 갱신했습니다.

### sql

- **[sql]**

  ”<tablename>_<columnname>” 형태의 다른 열과 겹치는 열 이름을 가진 테이블이, UPDATE 중에 column._label이 바인드 이름으로 사용되더라도 오류를 일으키지 않도록 보장하는 0.5의 일부 바인드 레이블 로직을 복원했습니다. 0.5에는 없던 테스트 커버리지를 추가했습니다.

  참고: [#1755](https://www.sqlalchemy.org/trac/ticket/1755)
- **[sql]**

  somejoin.select(fold_equivalents=True)가 더 이상 사용 중단 상태가 아니며, 결국 다음 기능의 더 포괄적인 버전에 통합될 예정입니다.

  참고: [#1729](https://www.sqlalchemy.org/trac/ticket/1729)
- **[sql]**

  float를 반환하는 DBAPI에서 float를 Decimal로 변환해야 할 때 Numeric 타입이 *어마어마한* 경고를 발생시킵니다. 여기에는 SQLite, Sybase, MS-SQL이 포함됩니다.

  참고: [#1759](https://www.sqlalchemy.org/trac/ticket/1759)
- **[sql]**

  두 개의 NULL 타입이 있는 표현식에서 무한 루프를 일으키던 표현식 타입 지정의 오류를 수정했습니다.
- **[sql]**

  부모 연결의 기존 Transaction과 그 밖의 상태 정보가 하위 연결로 전파되지 않던 execution_options() 기능의 버그를 수정했습니다.
- **[sql]**

  새로운 ‘compiled_cache’ 실행 옵션을 추가했습니다. 이는 Connection이 절 표현식을 방언 및 매개변수별 Compiled 객체로 컴파일할 때 Compiled 객체를 캐시할 딕셔너리입니다. 이 딕셔너리의 크기를 관리하는 것은 사용자의 책임이며, 키는 방언, 절 요소, INSERT나 UPDATE의 VALUES 또는 SET 절에 있는 열 이름, 그리고 INSERT나 UPDATE 문의 “배치” 모드에 대응합니다.
- **[sql]**

  reflection.Inspector에 get_pk_constraint()를 추가했습니다. get_primary_keys()와 비슷하지만, 지원되는 백엔드(현재까지는 PG)에서 제약 조건의 이름이 포함된 딕셔너리를 반환합니다.

  참고: [#1769](https://www.sqlalchemy.org/trac/ticket/1769)
- **[sql]**

  Table.create()와 Table.drop()이 더 이상 메타데이터 수준의 create/drop 이벤트를 적용하지 않습니다.

  참고: [#1771](https://www.sqlalchemy.org/trac/ticket/1771)

### postgresql

- **[postgresql]**

  시퀀스의 이름이 변경된 뒤에도 PostgreSQL이 이제 SERIAL 열과 연결된 시퀀스 이름을 올바르게 리플렉션합니다. 패치를 제공한 Kumar McMillan님께 감사드립니다.

  참고: [#1071](https://www.sqlalchemy.org/trac/ticket/1071)
- **[postgresql]**

  알 수 없는 숫자를 받았을 때 psycopg2._PGNumeric 타입에서 누락되던 임포트를 고쳤습니다.
- **[postgresql]**

  psycopg2/pg8000 방언이 이제 예외를 발생시키지 않고 REAL[], FLOAT[], DOUBLE_PRECISION[], NUMERIC[] 반환 타입을 인식합니다.
- **[postgresql]**

  PostgreSQL이 기본 키 제약 조건의 이름이 있으면 이를 리플렉션합니다.

  참고: [#1769](https://www.sqlalchemy.org/trac/ticket/1769)

### oracle

- **[oracle]**

  이제 DBAPI가 선호하는 종류의 값을 네이티브로 반환하도록 cx_oracle 출력 변환기를 사용합니다.
- **[oracle]**

  양의 정밀도 + 스케일을 가진 NUMBER 값은 cx_oracle.STRING으로 변환된 다음 Decimal로 변환됩니다. 이로써 cx_oracle을 사용할 때 Numeric 타입의 정밀도가 완벽해집니다.

  참고: [#1759](https://www.sqlalchemy.org/trac/ticket/1759)
- **[oracle]**

  STRING/FIXED_CHAR가 이제 네이티브로 유니코드로 변환됩니다. 따라서 SQLAlchemy의 String 타입은 어떤 종류의 변환도 적용할 필요가 없습니다.

### misc

- **[engines]**

  C 확장이 이제 튜플뿐 아니라 사용자 정의 시퀀스를 행으로 사용하는 DBAPI에서도 동작합니다.

  참고: [#1757](https://www.sqlalchemy.org/trac/ticket/1757)
- **[ext]**

  컴파일러 확장이 이제 자식 클래스로 확장되는 기본 클래스의 @compiles 데코레이터와, 기본 클래스의 @compiles 데코레이터 때문에 깨지지 않는 자식 클래스의 @compiles 데코레이터를 허용합니다.
- **[ext]**

  문자열 기반 relationship() 인수에서 매핑되지 않은 클래스 어트리뷰트를 참조하면 Declarative가 유용한 정보를 담은 오류 메시지를 발생시킵니다.
- **[ext]**

  polymorphic_identity를 동적으로 할당하는 경우처럼, 믹스인에서 __mapper_args__를 @classproperty로 추가로 허용하도록 declarative의 “믹스인” 로직을 더 손보았습니다.
- **[firebird]**

  create_engine()에 ‘enable_rowcount=False’를 설정하여 엔진별로 result.rowcount 기능을 비활성화할 수 있습니다. 일반적으로 cursor.rowcount는 모든 UPDATE 또는 DELETE 문 뒤에 무조건 호출되는데, 이후 커서가 닫히고 Firebird는 행 수를 얻으려면 열린 커서가 필요하기 때문입니다. 그러나 이 호출은 약간 비용이 들기 때문에 비활성화할 수 있습니다. 실행별로 다시 활성화하려면 ‘enable_rowcount=True’ 실행 옵션을 사용할 수 있습니다.

## 0.6beta3

릴리스: Sun Mar 28 2010

### orm

- **[orm]**

  주요 기능: relationship()에 새로운 “subquery” 로딩 기능을 추가했습니다. 이는 쿼리에 나타나는 각 컬렉션에 대해 모든 부모를 한꺼번에 대상으로 하는 두 번째 SELECT를 생성하는 즉시 로딩 옵션입니다. 이 쿼리는 서브쿼리로 감싼 원래의 최종 사용자 쿼리를 다시 실행하고, 대상 컬렉션으로 조인을 적용하며, 하나의 결과에서 그 컬렉션들을 모두 완전히 로드합니다. “joined” 즉시 로딩과 비슷하지만 모두 내부 조인을 사용하고, 부모 행 전체를 반복해서 다시 가져오지 않습니다(열을 건너뛰더라도 대부분의 DBAPI는 그렇게 하는 것으로 보입니다). 서브쿼리 로딩은 매퍼 설정 수준에서는 “lazy=’subquery‘“로, 쿼리 옵션 수준에서는 “subqueryload(props..)”, “subqueryload_all(props…)”로 사용할 수 있습니다.

  참고: [#1675](https://www.sqlalchemy.org/trac/ticket/1675)
- **[orm]**

  이제 두 종류의 즉시 로딩을 사용할 수 있다는 점에 맞추어, eagerload()와 eagerload_all()의 새 이름은 joinedload()와 joinedload_all()입니다. 이전 이름은 당분간 동의어로 유지됩니다.
- **[orm]**

  relationship() 함수의 “lazy” 플래그가 이제 모든 종류의 로딩에 대해 문자열 인수를 받습니다: “select”, “joined”, “subquery”, “noload”, “dynamic”. 이제 기본값은 “select”입니다. 이전 값인 True/ False/None은 기존 의미를 그대로 유지하며 당분간 동의어로 남습니다.
- **[orm]**

  Query() 구성체에 with_hint() 메서드를 추가했습니다. 이는 select().with_hint()를 직접 호출하며, 테이블과 별칭뿐 아니라 엔터티도 받습니다. 아래 SQL 절의 with_hint()를 참조하세요.

  참고: [#921](https://www.sqlalchemy.org/trac/ticket/921)
- **[orm]**

  q.join(prop).from_self(…). join(prop)을 호출할 때 안쪽과 같은 조건으로 조인하면 두 번째 조인이 서브쿼리 바깥에 렌더링되지 않던 Query의 버그를 수정했습니다.
- **[orm]**

  q.from_self() 또는 q.select_from()이 생성한 서브쿼리 안에서 기반 테이블(실제 별칭이 아니라)을 참조하면 aliased() 구성체 사용이 실패하던 Query의 버그를 수정했습니다.
- **[orm]**

  ”원격” 즉시 로드, 즉 query(A).options(eagerload(A.b, B.c))처럼 지연 로드에서 이어지는 eagerload가 아무것도 즉시 로드하지 않던, 모든 eagerload() 및 비슷한 옵션에 영향을 주는 버그를 수정했습니다. eagerload(“b.c”)를 사용하면 정상적으로 동작했습니다.
- **[orm]**

  Query에 add_columns(*columns) 메서드가 추가되었습니다. 이는 add_column(col)의 다중 버전입니다. add_column(col)은 향후 사용 중단될 예정입니다.
- **[orm]**

  Query.join()은 최종 결과가 “FROM A JOIN A”가 될지 감지하고, 그렇다면 오류를 발생시킵니다.
- **[orm]**

  Query.join(Cls.propname, from_joinpoint=True)가 “Cls”가 현재 조인 지점과 호환되는지 더 신중하게 확인하며, 이 점에서 Query.join(“propname”, from_joinpoint=True)와 같은 방식으로 동작합니다.

### sql

- **[sql]**

  select() 구성체에 with_hint() 메서드를 추가했습니다. 테이블/별칭, 힌트 텍스트, 선택적인 방언 이름을 지정하면 “힌트”가 문의 적절한 위치에 렌더링됩니다. Oracle, Sybase, MySQL에서 동작합니다.

  참고: [#921](https://www.sqlalchemy.org/trac/ticket/921)
- **[sql]**

  이미 레이블이 할당된 열 표현식 안에서 열 레이블이 렌더링되던, 0.6beta2에서 도입된 버그를 수정했습니다.

  참고: [#1747](https://www.sqlalchemy.org/trac/ticket/1747)

### postgresql

- **[postgresql]**

  psycopg2 방언이 “sqlalchemy.dialects.postgresql” 로거 이름으로 NOTICE 메시지를 로깅합니다.

  참고: [#877](https://www.sqlalchemy.org/trac/ticket/877)
- **[postgresql]**

  TIME과 TIMESTAMP 타입을 이제 postgresql 방언에서 직접 사용할 수 있으며, 두 타입 모두에 PG 전용 인수 ‘precision’이 추가되었습니다. TIME과 TIMEZONE 타입 모두에서 ‘precision’과 ‘timezone’이 올바르게 리플렉션됩니다.

  참고: [#997](https://www.sqlalchemy.org/trac/ticket/997)

### mysql

- **[mysql]**

  리플렉션할 때 TINYINT(1)이 BOOLEAN일 것으로 더 이상 추측하지 않으며, TINYINT(1)을 반환합니다. 불리언 변환 동작을 얻으려면 테이블 정의에서 Boolean/ BOOLEAN을 사용하세요.

  참고: [#1752](https://www.sqlalchemy.org/trac/ticket/1752)

### oracle

- **[oracle]**

  Oracle 방언이 문자 수를 사용하는 VARCHAR 타입 정의, 즉 VARCHAR2(50 CHAR)를 내보내어 열의 크기가 바이트가 아닌 문자 단위로 정해집니다. 문자 타입의 열 리플렉션도 ALL_TAB_COLUMNS.DATA_LENGTH 대신 ALL_TAB_COLUMNS.CHAR_LENGTH를 사용합니다. 이 두 동작은 서버 버전이 9 이상일 때 적용되며, 버전 8에서는 이전 동작을 사용합니다.

  참고: [#1744](https://www.sqlalchemy.org/trac/ticket/1744)

### misc

- **[declarative]**

  믹스인이 Zope 인터페이스처럼 예측할 수 없는 __getattribute__()를 구현하더라도 믹스인 사용이 깨지지 않습니다.

  참고: [#1746](https://www.sqlalchemy.org/trac/ticket/1746)
- **[declarative]**

  믹스인에서 __tablename__, __table_args__ 등을 정의하기 위해 @classdecorator 등을 사용할 때, 메서드가 최종 서브클래스의 어트리뷰트를 참조하는 경우에도 이제 동작합니다.

  참고: [#1749](https://www.sqlalchemy.org/trac/ticket/1749)
- **[declarative]**

  선언적 믹스인에는 관계와 외래 키가 있는 열이 허용되지 않습니다. 죄송합니다.

  참고: [#1751](https://www.sqlalchemy.org/trac/ticket/1751)
- **[ext]**

  sqlalchemy.orm.shard 모듈이 이제 확장인 sqlalchemy.ext.horizontal_shard가 됩니다. 이전 임포트는 사용 중단 경고와 함께 동작합니다.

## 0.6beta2

릴리스: Sat Mar 20 2010

### orm

- **[orm]**

  관계 대수 용어와의 혼동을 없애기 위해 relation() 함수의 공식 이름이 이제 relationship()이 되었습니다. 다만 relation()은 당분간 동등하게 계속 사용할 수 있습니다.

  참고: [#1740](https://www.sqlalchemy.org/trac/ticket/1740)
- **[orm]**

  Mapper에 “version_id_generator” 인수를 추가했습니다. 이는 “version_id_col”의 현재 값이 주어지면 다음 버전 번호를 반환하는 콜러블입니다. uuid, 타임스탬프 같은 대안적인 버전 관리 방식에 사용할 수 있습니다.

  참고: [#1692](https://www.sqlalchemy.org/trac/ticket/1692)
- **[orm]**

  Session.refresh()에 “lockmode” 키워드 인수를 추가했습니다. with_lockmode()와 마찬가지로 문자열 값을 Query로 그대로 전달하며, version_id_col이 활성화된 매핑에 대해서는 버전 확인도 수행합니다.
- **[orm]**

  조인된 상속 시나리오에서 query(A).join(A.bs).add_entity(B)를 호출하면 B가 대상으로 두 번 추가되어 유효하지 않은 쿼리가 만들어지던 버그를 수정했습니다.

  참고: [#1188](https://www.sqlalchemy.org/trac/ticket/1188)
- **[orm]**

  ”삭제된” 객체를 다시 통합하기 전에 이전에 “보류” 상태였던 객체를 세션에서 제거하지 않던 session.rollback()의 버그를 수정했습니다. 이는 주로 자연 기본 키에서 발생했습니다. 이들 사이에 기본 키 충돌이 있으면 삭제된 객체의 연결이 내부적으로 실패했습니다. 이제 이전에 “보류” 상태였던 객체를 먼저 expunge합니다.

  참고: [#1674](https://www.sqlalchemy.org/trac/ticket/1674)
- **[orm]**

  아무도 별로 신경 쓰지 않는 로깅을 많이 제거했으며, 남아 있는 로깅은 로그 수준의 실시간 변경에 반응합니다. 유의미한 오버헤드는 추가되지 않습니다.

  참고: [#1719](https://www.sqlalchemy.org/trac/ticket/1719)
- **[orm]**

  딕셔너리 형태의 컬렉션이 병합되지 못하던 session.merge()의 버그를 수정했습니다.
- **[orm]**

  session.merge()가 캐스케이드 옵션에 “merge”를 명시적으로 포함하지 않는 관계에서 동작합니다. 대상은 완전히 무시됩니다.
- **[orm]**

  대상에 해당 어트리뷰트의 값이 있으면, 들어오는 병합 객체에 그 어트리뷰트의 값이 없더라도 session.merge()가 기존 대상의 기존 스칼라 어트리뷰트를 만료시키지 않습니다. 이로써 기존 항목에 대한 불필요한 로드를 막습니다. 그러나 대상에 해당 어트리뷰트가 없으면 여전히 그 어트리뷰트를 만료된 것으로 표시하는데, 이는 지연된(deferred) 열의 일부 규약을 충족합니다.

  참고: [#1681](https://www.sqlalchemy.org/trac/ticket/1681)
- **[orm]**

  ”allow_null_pks” 플래그의 이름이 이제 “allow_partial_pks”이고 기본값은 True이며, 다시 0.5에서처럼 동작합니다. 다만 merge() 안에도 구현되어 있어, 플래그가 False이면 기본 키가 부분적으로 NULL인 들어오는 인스턴스에 대해 SELECT가 실행되지 않습니다.

  참고: [#1680](https://www.sqlalchemy.org/trac/ticket/1680)
- **[orm]**

  0.6에서 다시 작업한 “다대일” 최적화의 버그를 수정했습니다. 원격 테이블의 기본 키가 아닌 열에 대한 다대일(즉 UNIQUE 열에 대한 외래 키)은 변경 중에 데이터베이스에서 “이전” 값을 가져옵니다. 그 값이 세션에 있다면 올바른 이력/backref 처리를 위해 필요하며, 기본 키가 아닌 열에 대해서는 로컬 identity map에서 가져올 수 없기 때문입니다.

  참고: [#1737](https://www.sqlalchemy.org/trac/ticket/1737)
- **[orm]**

  단일 테이블 상속 relation()에서 has() 또는 비슷한 복잡한 표현식을 호출하면 발생하던 내부 오류를 수정했습니다.

  참고: [#1731](https://www.sqlalchemy.org/trac/ticket/1731)
- **[orm]**

  query.one()이 더 이상 쿼리에 LIMIT를 적용하지 않습니다. 이는 조인이 두 행 이상에 걸친 여러 식별자를 숨길 수 있는 경우에도 결과에 있는 모든 객체 식별자를 온전히 세도록 하기 위한 것입니다. 덤으로 쿼리를 더 이상 수정하지 않으므로, 이제 from_statement()로 시작한 쿼리에도 one()을 호출할 수 있습니다.

  참고: [#1688](https://www.sqlalchemy.org/trac/ticket/1688)
- **[orm]**

  요청한 클래스와 다른 클래스로 identity map에 존재하는 식별자를 조회하면(즉 다형성 로딩을 사용할 때) query.get()이 이제 None을 반환합니다.

  참고: [#1727](https://www.sqlalchemy.org/trac/ticket/1727)
- **[orm]**

  query.join()의 주요 수정으로, “on” 절이 aliased() 구성체의 어트리뷰트인데 호환되는 대상으로 이미 조인이 되어 있는 경우, 쿼리가 기존 조인의 오른쪽에 붙지 않고 올바른 aliased() 구성체에 제대로 조인합니다.

  참고: [#1706](https://www.sqlalchemy.org/trac/ticket/1706)
- **[orm]**

  이른바 “행 전환” 작업, 즉 PK가 같은 두 객체의 추가 + 삭제 중에 기본 키 열에 대한 불필요한 업데이트를 실행하지 않도록 한 다음의 수정을 약간 개선했습니다.

  참고: [#1362](https://www.sqlalchemy.org/trac/ticket/1362)
- **[orm]**

  객체가 어떤 Session에서도 분리되어 있어 어트리뷰트 로드 또는 새로 고침 동작이 실패하면 이제 sqlalchemy.orm.exc.DetachedInstanceError를 사용합니다. UnboundExecutionError는 세션과 문에 바인드된 엔진에 한정됩니다.
- **[orm]**

  표현식의 컨텍스트에서 호출된 Query는 모든 경우에 모호성을 없애는 레이블을 렌더링합니다. 이는 여전히 기본값이 False인 .with_labels() 설정을 따르는 기존 .statement 및 .subquery() 접근자/메서드에는 적용되지 않습니다.
- **[orm]**

  Query.union()이 반환된 문 안에서 모호성을 없애는 레이블을 유지하므로, 열 이름 충돌로 생길 수 있는 다양한 SQL 구성 오류를 피합니다.

  참고: [#1676](https://www.sqlalchemy.org/trac/ticket/1676)
- **[orm]**

  매핑된 인스턴스에서 실수로 __eq__를 호출하던 어트리뷰트 이력의 버그를 수정했습니다.
- **[orm]**

  객체 로딩의 내부를 일부 간소화하여 큰 결과에서 속도가 조금 빨라졌으며, 추정치는 약 10-15%입니다. “state” 내부를 철저하게 정리하여 복잡도, 데이터 멤버, 메서드 호출, 빈 딕셔너리 생성을 줄였습니다.
- **[orm]**

  query.delete()에 대한 문서를 명확히 했습니다

  참고: [#1689](https://www.sqlalchemy.org/trac/ticket/1689)
- **[orm]**

  어트리뷰트가 None으로 설정되었을 때의 다대일 relation() 캐스케이드 버그를 수정했습니다. 이는 r6711에서 도입되었습니다(add() 중에 삭제된 항목을 세션으로 캐스케이드).
- **[orm]**

  query.select_from(), query.with_polymorphic(), query.from_statement()를 호출하기 전에 query.order_by()나 query.distinct()를 호출하면, 이제 그 조건을 조용히 버리는 대신 예외를 발생시킵니다.

  참고: [#1736](https://www.sqlalchemy.org/trac/ticket/1736)
- **[orm]**

  query.scalar()가 이제 둘 이상의 행이 반환되면 예외를 발생시킵니다. 다른 모든 동작은 그대로입니다.

  참고: [#1735](https://www.sqlalchemy.org/trac/ticket/1735)
- **[orm]**

  version_id_col을 사용 중일 때 “행 전환” 로직, 즉 INSERT와 DELETE가 UPDATE로 대체되는 동작이 실패하던 버그를 수정했습니다.

  참고: [#1692](https://www.sqlalchemy.org/trac/ticket/1692)

### examples

- **[examples]**

  지연 로드 캐싱을 위한 별도의 RelationCache 옵션을 갖도록 beaker 캐시 예제를 조금 변경했습니다. 이 객체는 여러 어트리뷰트를 공통 구조로 묶어, 임의 개수의 잠재적 어트리뷰트 중에서 더 효율적으로 조회합니다. FromCache와 RelationCache는 각각 더 단순해졌습니다.

### sql

- **[sql]**

  join()이 이제 기본적으로 NATURAL JOIN을 모사합니다. 즉, 왼쪽이 조인이면 먼저 오른쪽을 왼쪽의 가장 오른쪽에 조인하려고 시도하며, 성공하면 왼쪽의 나머지 부분에 다른 조인 대상이 있더라도 모호한 조인 조건에 대한 예외를 발생시키지 않습니다.

  참고: [#1714](https://www.sqlalchemy.org/trac/ticket/1714)
- **[sql]**

  가장 일반적인 결과 처리기 변환 함수를 새로운 “processors” 모듈로 옮겼습니다. 방언 작성자는 사용자 정의 함수를 구현하는 대신, 필요에 부합할 때마다 이 함수들을 사용하기를 권장합니다.
- **[sql]**

  SchemaType과 그 서브클래스인 Boolean, Enum이 ddl 리스너와 그 밖의 이벤트 콜러블을 포함하여 이제 직렬화할 수 있습니다.

  참고: [#1694](https://www.sqlalchemy.org/trac/ticket/1694), [#1698](https://www.sqlalchemy.org/trac/ticket/1698)
- **[sql]**

  일부 플랫폼은 이제 특정 리터럴 값을 바인드가 아닌 매개변수로 해석하여 SQL 문에 리터럴로 렌더링합니다. 이는 MS-SQL과 Sybase를 포함한 일부 플랫폼이 강제하는 엄격한 SQL-92 규칙을 지원하기 위한 것입니다. 이 모델에서는 SELECT의 columns 절에 바인드 매개변수가 허용되지 않으며, “?=?” 같은 특정 모호한 표현식도 허용되지 않습니다. 이 모드가 활성화되면 기본 컴파일러는 바인드를 인라인 리터럴로 렌더링하지만, 문자열과 숫자 값에 대해서만 그렇게 합니다. 날짜 같은 다른 타입은 방언 서브클래스가 그에 대한 리터럴 렌더링 함수를 정의하지 않는 한 오류를 발생시킵니다. 바인드 매개변수에는 이미 리터럴 값이 내장되어 있어야 하며, 그렇지 않으면 오류가 발생합니다(즉 단순한 bindparam(‘x’)로는 동작하지 않습니다). 방언은 함수의 인수 목록(네이티브 SQL 바인딩을 사용할 때 MS-SQL에서 동작하지 않음)처럼 바인드가 허용되지 않는 영역을 확장할 수도 있습니다.
- **[sql]**

  String, Unicode 등에 “unicode_errors” 매개변수를 추가했습니다. 표준 라이브러리의 string.decode() 함수에 대한 ‘errors’ 키워드 인수처럼 동작합니다. 이 플래그를 사용하려면 convert_unicode가 “force”로 설정되어 있어야 합니다. 그렇지 않으면 SQLAlchemy가 유니코드 변환 작업을 처리한다고 보장할 수 없습니다. 이미 유니코드 객체를 네이티브로 반환하는 백엔드(대부분의 DBAPI가 그렇습니다)에서는 이 플래그가 행을 가져오는 작업에 상당한 성능 오버헤드를 더한다는 점에 유의하세요. 이 플래그는 인코딩이 다양하거나 손상된 열에서 문자열을 읽기 위한 최후의 수단으로만 사용해야 하며, 이는 애초에 유효하지 않은 인코딩을 받아들이는 데이터베이스에만 해당합니다(즉 MySQL. PG, Sqlite 등은 *아님*).
- **[sql]**

  수학 부정 연산자 -x에 대한 지원을 추가했습니다.
- **[sql]**

  FunctionElement 서브클래스를 이제 모든 func.foo() 구성체와 같은 방식으로 직접 실행할 수 있으며, execute()에 전달하면 SELECT가 자동으로 적용됩니다.
- **[sql]**

  func.foo() 구성체의 “type”과 “bind” 키워드 인수가 이제 “func.” 구성체에 국한되며 FunctionElement 기본 클래스의 일부가 아닙니다. 이로써 “type”을 사용자 정의 생성자나 클래스 수준 변수에서 처리할 수 있습니다.
- **[sql]**

  ResultProxy에 keys() 메서드를 복원했습니다.
- **[sql]**

  타입/표현식 시스템이 이제 주어진 표현식의 왼쪽/오른쪽/연산자 전체를 바탕으로, 표현식의 반환 타입을 결정하고 Python 연산자를 SQL 연산자로 변환하는 작업을 더 완전하게 수행합니다. 특히 다음에서 PostgreSQL EXTRACT를 위해 만들어진 날짜/시간/간격 시스템이 이제 타입 시스템으로 일반화되었습니다. “열 + 리터럴” 표현식이 “리터럴”의 타입을 “열”의 타입과 같게 강제하던, 자주 일어나던 이전 동작은 이제 대체로 일어나지 않습니다. “리터럴”의 타입은 표준 네이티브 Python 타입 + 날짜 타입이라고 가정하고 먼저 리터럴의 Python 타입에서 도출하며, 그런 다음 표현식 반대쪽의 알려진 타입으로 대체합니다. “대체” 타입이 호환되면(즉 String에서 CHAR) 리터럴 쪽이 그 타입을 사용합니다. TypeDecorator 타입은 기본적으로 이를 재정의하여 “리터럴” 쪽을 무조건 강제 변환하며, 이는 coerce_compared_value() 메서드를 구현하여 바꿀 수 있습니다. 다음의 일부이기도 합니다.

  참고: [#1647](https://www.sqlalchemy.org/trac/ticket/1647), [#1683](https://www.sqlalchemy.org/trac/ticket/1683)
- **[sql]**

  execute()로 보낼 수 있는 모든 표현식 구성체에 사용되는 sqlalchemy.sql.expressions.Executable을 공개 API의 일부로 만들었습니다. FunctionElement가 이제 Executable을 상속하므로 execution_options()를 얻으며, 이는 execute() 안에서 생성되는 select()로도 전파됩니다. Executable은 다시 @_generative 데코레이터를 지원하는 모든 ClauseElement를 표시하는 _Generative를 상속합니다. 이들도 언젠가 컴파일러 확장을 위해 “공개”될 수 있습니다.
- **[sql]**

  다음에 대한 해결책의 변경 사항으로, 최종 사용자가 정의한 바인드 매개변수 이름이 update/insert의 SET 또는 VALUES 절에서 직접 생성된 열 이름의 바인드와 직접 충돌하면 컴파일 오류를 발생시킵니다. 이로써 호출 횟수가 줄고, 바람직하지 않은 이름 충돌이 여전히 일어날 수 있던 일부 경우가 없어집니다.

  참고: [#1579](https://www.sqlalchemy.org/trac/ticket/1579)
- **[sql]**

  Column()에 외래 키가 없으면 타입이 필요합니다(이는 새로운 것이 아닙니다). 이제 Column()에 타입도 외래 키도 없으면 오류가 발생합니다.

  참고: [#1705](https://www.sqlalchemy.org/trac/ticket/1705)
- **[sql]**

  반환된 부동소수점 값을 Decimal로 만드는 과정에서 문자열로 강제 변환할 때 Numeric() 타입의 “scale” 인수가 반영됩니다. 이로써 SQLite, MySQL에서 정확도가 제대로 작동합니다.

  참고: [#1717](https://www.sqlalchemy.org/trac/ticket/1717)
- **[sql]**

  Column의 copy() 메서드가 이제 초기화되지 않은 “on table attach” 이벤트도 복사합니다. 새로운 선언적 “믹스인” 기능에 도움이 됩니다.

### mysql

- **[mysql]**

  COLLATE가 있으면 nullable 플래그와 서버 기본값이 리플렉션되지 않던 리플렉션 버그를 수정했습니다.

  참고: [#1655](https://www.sqlalchemy.org/trac/ticket/1655)
- **[mysql]**

  UNSIGNED 같은 정수 플래그로 정의된 TINYINT(1) “불리언” 열의 리플렉션을 수정했습니다.
- **[mysql]**

  mysql-connector 방언에 대한 추가 수정입니다.

  참고: [#1668](https://www.sqlalchemy.org/trac/ticket/1668)
- **[mysql]**

  InnoDB에서 “autoincrement” 열이 첫 번째가 아닌 복합 PK 테이블이 CREATE TABLE 안에 명시적인 “KEY” 구문을 내보내어 오류를 피합니다.

  참고: [#1496](https://www.sqlalchemy.org/trac/ticket/1496)
- **[mysql]**

  광범위한 MySQL 키워드에 대한 리플렉션/테이블 생성 지원을 추가했습니다.

  참고: [#1634](https://www.sqlalchemy.org/trac/ticket/1634)
- **[mysql]**

  Windows 호스트에서 테이블을 리플렉션할 때 발생할 수 있던 임포트 오류를 수정했습니다

  참고: [#1580](https://www.sqlalchemy.org/trac/ticket/1580)

### sqlite

- **[sqlite]**

  create_engine()에 “native_datetime=True” 플래그를 추가했습니다. 이 플래그는 연결에 PARSE_DECLTYPES가 활성화되어 있다는 가정 아래 DATE와 TIMESTAMP 타입이 모든 바인드 매개변수 및 결과 행 처리를 건너뛰게 합니다. 문자열로 반환되는 “func.current_date()”와는 완전히 호환되지 않는다는 점에 유의하세요.

  참고: [#1685](https://www.sqlalchemy.org/trac/ticket/1685)

### mssql

- **[mssql]**

  pymssql 방언에 대한 지원을 다시 확립했습니다.
- **[mssql]**

  암시적 반환, 리플렉션 등에 대한 다양한 수정. MS-SQL 방언은 0.6에서 아직 완전하지 않습니다(하지만 거의 다 되었습니다)
- **[mssql]**

  mxODBC에 대한 기본 지원을 추가했습니다.

  참고: [#1710](https://www.sqlalchemy.org/trac/ticket/1710)
- **[mssql]**

  text_as_varchar 옵션을 제거했습니다.

### oracle

- **[oracle]**

  ”out” 매개변수에는 cx_oracle이 지원하는 타입이 필요합니다. cx_oracle 타입을 찾을 수 없으면 오류가 발생합니다.
- **[oracle]**

  Oracle의 DATE 타입은 전체 날짜+시간 객체를 저장하고 그것이 그대로 반환되므로, Oracle ‘DATE’는 이제 결과 처리를 수행하지 않습니다. 다만 일반 types.Date 타입은 들어오는 값에 *여전히* value.date()를 호출한다는 점에 유의하세요. 테이블을 리플렉션할 때 리플렉션된 타입은 ‘DATE’가 됩니다.
- **[oracle]**

  Oracle의 WITH_UNICODE 모드에 대한 예비 지원을 추가했습니다. 최소한 이로써 Python 3에서 cx_Oracle에 대한 초기 지원이 확립됩니다. Python 2.xx에서 WITH_UNICODE 모드를 사용하면, 이 까다로운 작동 모드의 사용을 진지하게 고려하도록 사용자에게 요청하는 크고 무서운 경고를 내보냅니다.

  참고: [#1670](https://www.sqlalchemy.org/trac/ticket/1670)
- **[oracle]**

  except_() 메서드가 이제 Oracle에서 MINUS로 렌더링되며, 이는 해당 플랫폼에서 거의 동등합니다.

  참고: [#1712](https://www.sqlalchemy.org/trac/ticket/1712)
- **[oracle]**

  TIMESTAMP WITH TIME ZONE, 즉 TIMESTAMP(timezone=True)의 렌더링과 리플렉션에 대한 지원을 추가했습니다.

  참고: [#651](https://www.sqlalchemy.org/trac/ticket/651)
- **[oracle]**

  이제 Oracle INTERVAL 타입을 리플렉션할 수 있습니다.

### misc

- **[py3k]**

  이제 Distribute가 Py3k에서 실행되므로 Python 3와 관련된 설치/테스트 설정을 개선했습니다. distribute_setup.py가 이제 포함됩니다. Python 3 설치/ 테스트 지침은 README.py3k를 참조하세요.
- **[engines]**

  RowProxy와 가장 일반적인 결과 처리기를 다시 구현하여 sql 계층의 속도를 높이는 선택적 C 확장을 추가했습니다. 실제 속도 향상은 DBAPI와 테이블에 사용된 데이터 타입의 구성에 크게 좌우되며, 30% 개선에서 200% 이상까지 다양할 수 있습니다. 또한 큰 쿼리에서 ORM 속도도 간접적으로 어느 정도(~15-20%) 개선됩니다. 기본적으로 빌드/설치되지 *않는다는* 점에 유의하세요. 설치 지침은 README를 참조하세요.
- **[engines]**

  ”autocommit” 시나리오에서 실행 순서가 DBAPI 연결에 commit()을 호출하기 전에 커서에서 모든 rowcount/마지막 삽입 ID 정보를 가져옵니다. 이는 mxodbc의 rowcount에 도움이 되며, 전반적으로도 아마 좋은 생각일 것입니다.
- **[engines]**

  isEnabledFor()가 더 자주 호출되도록 로깅을 조금 개방하여, 엔진/풀의 로그 수준 변경이 다음 연결 시 반영됩니다. 이로 인해 메서드 호출 오버헤드가 소량 추가됩니다. 이는 무시할 만하며, create_engine()이 호출된 뒤에 로깅이 설정되는 모든 상황을 훨씬 편하게 만들어 줍니다.

  참고: [#1719](https://www.sqlalchemy.org/trac/ticket/1719)
- **[engines]**

  assert_unicode 플래그가 사용 중단되었습니다. SQLAlchemy는 유니코드가 아닌 Python 문자열을 인코딩하도록 요청받는 모든 경우와, Unicode 또는 UnicodeType 타입에 바이트 문자열이 명시적으로 전달되는 경우에 경고를 발생시킵니다. String 타입은 이미 Python 유니코드 객체를 받는 DBAPI에 대해서는 아무것도 하지 않습니다.
- **[engines]**

  바인드 매개변수를 리스트 대신 튜플로 보냅니다. 일부 백엔드 드라이버는 리스트로 된 바인드 매개변수를 받지 않습니다.
- **[engines]**

  threadlocal 엔진이 close() 시 연결을 제대로 닫지 않던 문제를 수정했습니다.
- **[engines]**

  Transaction 객체가 “활성” 상태가 아니면 롤백하거나 커밋하지 않으므로, begin/rollback/commit을 더 정확하게 중첩할 수 있습니다.
- **[engines]**

  바인드로 사용된 Python 유니코드 객체가 문자열이 아니라 Unicode 타입이 되므로, 유니코드 바인드를 지원하지 않는 드라이버에서 특정 부류의 유니코드 오류가 없어집니다.
- **[engines]**

  create_engine(), Pool() 생성자에 “logging_name” 인수를 추가하고, create_engine()에 Pool의 해당 인수로 전달되는 “pool_logging_name” 인수를 추가했습니다. 기본 16진수 식별자 문자열 대신 주어진 문자열 이름을 로깅 메시지의 “name” 필드에 내보냅니다.

  참고: [#1555](https://www.sqlalchemy.org/trac/ticket/1555)
- **[engines]**

  Dialect의 visit_pool() 메서드가 제거되고 on_connect()로 대체되었습니다. 이 메서드는 각 원시 DBAPI 연결이 생성된 뒤 그 연결을 받는 콜러블을 반환합니다. None이 아니면 연결 전략이 이 콜러블을 first_connect/connect 풀 리스너로 조립합니다. 방언에 더 단순한 인터페이스를 제공합니다.
- **[engines]**

  StaticPool이 이제 새 연결을 열지 않고 초기화, dispose, 재생성을 수행합니다. 연결은 처음 요청될 때만 열립니다. 이제 AssertionPool에서도 dispose()가 동작합니다.

  참고: [#1728](https://www.sqlalchemy.org/trac/ticket/1728)
- **[metadata] [ticket: 1673]**

  ”schema=None”을 인수로 전달하여 “tometadata”를 사용할 때 스키마 정보를 제거하는 기능을 추가했습니다. schema를 지정하지 않으면 테이블의 스키마가 유지됩니다.
- **[declarative]**

  DeclarativeMeta가 클래스 정보의 출처로 (dict_ 가 아니라) cls.__dict__만 사용하며, _as_declarative는 클래스 정보의 출처로 자신에게 전달된 dict_ 만 사용합니다(DeclarativeMeta를 사용할 때 이는 cls.__dict__입니다). 이로써 이론상 사용자 정의 메타클래스가 _as_declarative로 전달되는 상태를 수정하기가 더 쉬워집니다.
- **[declarative]**

  declarative가 이제 모든 서브클래스에 공통 기능 요소와 열 기반 요소를 제공하는 수단이자, 고정된 __table_args__ 또는 __mapper_args__ 집합을 서브클래스로 전파하는 수단으로 믹스인 클래스를 직접 받습니다. 상속된 믹스인의 __table_args__/__mapper_args__를 로컬의 것과 사용자 정의 방식으로 조합하려면 이제 디스크립터를 사용할 수 있습니다. 새로운 세부 사항은 모두 Declarative 문서에 올라와 있습니다. 이 문제에 관한 저의 다툼을 참아 준 Chris Withers님께 감사드립니다.

  참고: [#1707](https://www.sqlalchemy.org/trac/ticket/1707)
- **[declarative]**

  __mapper_args__ 딕셔너리는 서브클래스로 전파될 때 복사되며, 부모로부터의 전파를 피하기 위해 클래스의 __dict__에서 직접 가져옵니다. 매퍼 상속은 부모 매퍼에서 원하는 것을 이미 전파합니다.

  참고: [#1393](https://www.sqlalchemy.org/trac/ticket/1393)
- **[declarative]**

  단일 테이블 서브클래스가 기본 클래스에 이미 있는 열을 지정하면 예외가 발생합니다.

  참고: [#1732](https://www.sqlalchemy.org/trac/ticket/1732)
- **[sybase]**

  Python-Sybase와 Pyodbc용 하위 구현을 갖춘, 예비 단계이지만 동작하는 Sybase 방언을 구현했습니다. 테이블 생성/삭제와 기본적인 왕복 기능을 처리합니다. 아직 리플렉션이나 유니코드/특수 표현식 등에 대한 포괄적인 지원은 포함되지 않습니다.
- **[documentation]**

  클래스, 함수, 메서드 이름을 API 문서로 연결하기 위한 대대적인 문서 정리 작업입니다.

  참고: [#1700](https://www.sqlalchemy.org/trac/ticket/1700)

## 0.6beta1

릴리스: Wed Feb 03 2010

### orm

- **[orm]**

  **query.update()와 query.delete()의 변경 사항:**
    - query.update()의 ‘expire’ 옵션 이름이 ‘fetch’로 변경되어 query.delete()의 옵션과 일치합니다. ‘expire’는 사용 중단되었으며 경고를 내보냅니다.
    - query.update()와 query.delete()의 synchronize 전략 기본값이 모두 ‘evaluate’입니다.
    - update()와 delete()의 ‘synchronize’ 전략이 실패 시 오류를 발생시킵니다. “fetch”로의 암시적 대체는 없습니다. 평가의 실패는 조건의 구조에 기반하므로, 성공/실패는 코드 구조에 따라 결정적입니다.
- **[orm]**

  **다대일 관계의 개선 사항:**
    - 다대일 관계가 이제 더 적은 경우에 지연 로드를 실행하며, 새 값으로 교체될 때 대부분의 경우 “이전” 값을 가져오지 않는 것도 여기에 포함됩니다.
    - 조인된 테이블 서브클래스에 대한 다대일 관계, 즉 Related->Sub(Base)가 이제 기본 테이블 기준으로 primaryjoin 조건을 다시 정의할 필요 없이 단순 로드에 get()을 사용합니다(“use_get” 조건이라고 합니다).
    - 선언적 열로 외래 키를 지정해도, 즉 ForeignKey(MyRelatedClass.id)로 지정해도 “use_get” 조건의 성립이 깨지지 않습니다
    - relation(), eagerload(), eagerload_all()에 이제 “innerjoin”이라는 옵션이 있습니다. True 또는 False를 지정하여 즉시 조인을 INNER 조인으로 구성할지 OUTER 조인으로 구성할지 제어합니다. 기본값은 늘 그렇듯 False입니다. 매퍼 옵션은 relation()에 지정된 설정을 재정의합니다. 조인 성능을 높이려면 일반적으로 다대일이면서 null을 허용하지 않는 외래 키 관계에 설정해야 합니다.
    - LIMIT/OFFSET이 있으면 기본 쿼리를 서브쿼리로 감싸던 즉시 로딩의 동작에서, 이제 모든 즉시 로드가 다대일 조인인 경우는 예외로 합니다. 다대일 조인은 결과에 행을 추가하지 않으므로, 이런 경우 즉시 조인은 서브쿼리라는 추가 오버헤드 없이 limit/offset과 함께 부모 테이블에 직접 적용됩니다.

  참고: [#1186](https://www.sqlalchemy.org/trac/ticket/1186), [#1492](https://www.sqlalchemy.org/trac/ticket/1492), [#1544](https://www.sqlalchemy.org/trac/ticket/1544)
- **[orm]**

  Session.merge()의 개선 / 변경 사항:
- **[orm]**

  Session.merge()의 “dont_load=True” 플래그가 사용 중단되었으며 이제 “load=False”입니다.
- **[orm]**

  Session.merge()의 성능이 최적화되어, “load=False” 모드에서는 0.5에 비해 호출 횟수가 절반이고 “load=True” 모드에서는 컬렉션의 경우 SQL 쿼리가 상당히 적습니다.
- **[orm]**

  주어진 인스턴스가 이미 존재하는 인스턴스와 같은 인스턴스이면 merge()가 불필요한 어트리뷰트 병합을 수행하지 않습니다.
- **[orm]**

  merge()가 이제 주어진 상태와 연결된 “options”, 즉 다양한 어트리뷰트를 즉시 또는 지연 로드하는 옵션처럼 query.options()로 전달되어 인스턴스를 따라다니는 옵션도 병합합니다. 이는 고도로 통합된 캐싱 구조를 구성하는 데 필수적입니다. 0.5에 비해 미묘하게 달라진 동작입니다.
- **[orm]**

  인스턴스의 상태에 있는 “로더 경로”의 직렬화와 관련된 버그를 수정했습니다. 이는 merge()의 사용을, 직렬화된 상태 및 보존해야 하는 관련 옵션과 결합할 때에도 필요합니다.
- **[orm]**

  완전히 새로워진 merge()는 Beaker를 SQLAlchemy와 통합하는 방법에 대한 새로운 종합 예제에서 선보입니다. 아래 “examples” 참고 사항의 내용을 확인하세요.
- **[orm]**

  이제 조인된 테이블 상속 객체에서 기본 키 값을 변경할 수 있으며, 플러시가 일어날 때 ON UPDATE CASCADE가 고려됩니다. SQLite 또는 MySQL/MyISAM을 사용할 때는 mapper()의 새 “passive_updates” 플래그를 False로 설정하세요.

  참고: [#1362](https://www.sqlalchemy.org/trac/ticket/1362)
- **[orm]**

  flush()가 이제 기본 키 열이 다른 기본 키로부터의 ON UPDATE CASCADE 작업으로 업데이트되었음을 감지하고, 새 PK 값에 대한 이후의 UPDATE를 위해 그 행을 찾을 수 있습니다. 이는 관계를 설정하는 relation()이 있고 passive_updates=True일 때 일어납니다.

  참고: [#1671](https://www.sqlalchemy.org/trac/ticket/1671)
- **[orm]**

  ”save-update” 캐스케이드가 이제 add() 작업 중에 스칼라 또는 컬렉션 어트리뷰트에서 보류 중인 *제거된* 값을 새 세션으로 캐스케이드합니다. 이는 flush() 작업이 연결이 끊긴 그 항목들의 행도 삭제하거나 수정하도록 하기 위한 것입니다.
- **[orm]**

  ”secondary” 테이블과 함께 “dynamic” 로더를 사용하면 이제 “secondary” 테이블에 별칭이 지정되지 *않은* 쿼리가 만들어집니다. 이로써 secondary Table 객체를 relation()의 “order_by” 어트리뷰트에 사용할 수 있고, 동적 관계에 대한 필터 조건에도 사용할 수 있습니다.

  참고: [#1531](https://www.sqlalchemy.org/trac/ticket/1531)
- **[orm]**

  uselist=False인 relation()은 즉시 또는 지연 로드가 행에 대해 유효한 값을 둘 이상 찾으면 경고를 내보냅니다. 이는 즉시 LEFT OUTER JOIN에 적합하지 않은 primaryjoin/secondaryjoin 조건이나 그 밖의 조건 때문일 수 있습니다.

  참고: [#1643](https://www.sqlalchemy.org/trac/ticket/1643)
- **[orm]**

  map_column=True로 synonym()을 사용할 때, 매퍼에 전달된 properties 딕셔너리에 같은 키 이름의 ColumnProperty(지연된 것이든 아니든)가 별도로 존재하는지 명시적으로 확인합니다. 기존 프로퍼티(그리고 그 프로퍼티에 있을 수 있는 옵션)를 조용히 교체하는 대신 오류가 발생합니다.

  참고: [#1633](https://www.sqlalchemy.org/trac/ticket/1633)
- **[orm]**

  ”dynamic” 로더가 생성 시점에 쿼리 조건을 설정하므로, “statement” 같은 복제하지 않는 접근자에서 실제 쿼리가 반환됩니다.
- **[orm]**

  Query()를 반복할 때 반환되는 “named tuple” 객체를 이제 피클할 수 있습니다.
- **[orm]**

  select() 구성체에 매핑하려면 이제 그것으로 별도의 alias()를 만들어야 합니다. 이는 다음과 같은 문제에 대한 혼란을 없애기 위한 것입니다

  참고: [#1542](https://www.sqlalchemy.org/trac/ticket/1542)
- **[orm]**

  더 일관된 동작과 더 큰 유연성을 제공하도록 query.join()을 다시 작업했습니다(다음을 포함)

  참고: [#1537](https://www.sqlalchemy.org/trac/ticket/1537)
- **[orm]**

  query.select_from()이 여러 절을 받아 FROM 절 안에 쉼표로 구분된 여러 항목을 만들어 냅니다. 여러 곳에서 시작하는 join() 절에서 조회할 때 유용합니다.
- **[orm]**

  query.select_from()은 매핑된 클래스, aliased() 구성체, 매퍼도 인수로 받습니다. 특히 이는 여러 조인된 테이블 클래스에서 조회할 때 전체 조인이 렌더링되도록 하는 데 도움이 됩니다.
- **[orm]**

  기본 키 값 중 하나 이상이 None인 외부 조인에 대한 매핑에서 query.get()을 사용할 수 있습니다.

  참고: [#1135](https://www.sqlalchemy.org/trac/ticket/1135)
- **[orm]**

  ”SELECT * from (SELECT…)” 유형의 중첩을 수행하는 query.from_self(), query.union() 등이 서브쿼리 안의 열 표현식을 외부 쿼리의 columns 절로 더 잘 변환합니다. 이는 레이블이 적용되지 않은 리터럴 표현식(즉 literal(‘foo’) 등)이 있는 쿼리를 깨뜨릴 수 있다는 점에서 0.5와 하위 호환되지 않을 가능성이 있습니다.

  참고: [#1568](https://www.sqlalchemy.org/trac/ticket/1568)
- **[orm]**

  관계의 primaryjoin과 secondaryjoin이 이제 단순한 절 요소가 아니라 열 표현식인지 확인합니다. 이로써 FROM 표현식 같은 것을 그곳에 직접 배치하는 것이 금지됩니다.

  참고: [#1622](https://www.sqlalchemy.org/trac/ticket/1622)
- **[orm]**

  query.filter(), filter_by() 등에서 객체/컬렉션을 참조하는 어트리뷰트를 비교할 때, expression.null()이 None과 같은 방식으로 온전히 이해됩니다.

  참고: [#1415](https://www.sqlalchemy.org/trac/ticket/1415)
- **[orm]**

  영속/ 분리된 인스턴스를 일시적 인스턴스로 변환하는(즉 instance_key를 삭제하고 모든 세션에서 제거하는) “make_transient()” 도우미 함수를 추가했습니다.

  참고: [#1052](https://www.sqlalchemy.org/trac/ticket/1052)
- **[orm]**

  mapper()의 allow_null_pks 플래그가 사용 중단되었으며, 이 기능은 기본적으로 “켜집니다”. 이는 기본 키 열 중 하나라도 null이 아닌 값을 가진 행을 식별자로 간주한다는 뜻입니다. 이 시나리오는 일반적으로 외부 조인에 매핑할 때만 필요합니다.

  참고: [#1339](https://www.sqlalchemy.org/trac/ticket/1339)
- **[orm]**

  ”backref”의 메커니즘이 더 세분화된 “back_populates” 시스템으로 완전히 통합되었으며, 전부 RelationProperty의 _generate_backref() 메서드 안에서 이루어집니다. 이로써 RelationProperty의 초기화 절차가 더 단순해지고, 설정(예: RelationProperty의 서브클래스의 설정)을 역참조로 전파하기가 더 쉬워집니다. 내부 BackRef()는 사라졌고, backref()는 RelationProperty가 이해하는 일반 튜플을 반환합니다.
- **[orm]**

  mapper()의 version_id_col 기능은 “rowcount”를 적절히 지원하지 않는 방언과 함께 사용하면 경고를 발생시킵니다.

  참고: [#1569](https://www.sqlalchemy.org/trac/ticket/1569)
- **[orm]**

  결과 문에 옵션을 전달할 수 있도록 Query에 “execution_options()”를 추가했습니다. 현재는 Select 문만 이 옵션을 가지며, 사용되는 옵션은 “stream_results”뿐이고, “stream_results”를 아는 방언은 psycopg2뿐입니다.
- **[orm]**

  Query.yield_per()가 “stream_results” 문 옵션을 자동으로 설정합니다.
- **[orm]**

  **사용 중단 또는 제거:**
    - mapper()의 ‘allow_null_pks’ 플래그가 사용 중단되었습니다. 이제 아무 일도 하지 않으며, 이 설정은 모든 경우에 “켜져” 있습니다.
    - sessionmaker() 등의 ‘transactional’ 플래그가 제거되었습니다. ‘transactional=False’를 나타내려면 ‘autocommit=True’를 사용하세요.
    - mapper()의 ‘polymorphic_fetch’ 인수가 제거되었습니다. 로딩은 ‘with_polymorphic’ 옵션으로 제어할 수 있습니다.
    - mapper()의 ‘select_table’ 인수가 제거되었습니다. 이 기능에는 ‘with_polymorphic=(“*”, <some selectable>)’을 사용하세요.
    - synonym()의 ‘proxy’ 인수가 제거되었습니다. “프록시 생성” 동작이 이제 자동이므로, 이 플래그는 0.5 전체에 걸쳐 아무 일도 하지 않았습니다.
    - eagerload(), eagerload_all(), contains_eager(), lazyload(), defer(), undefer()에 여러 위치 인수 *args 대신 요소의 단일 리스트를 전달하는 것이 사용 중단되었습니다.
    - query.order_by(), query.group_by(), query.join(), query.outerjoin()에 여러 위치 인수 *args 대신 요소의 단일 리스트를 전달하는 것이 사용 중단되었습니다.
    - query.iterate_instances()가 제거되었습니다. query.instances()를 사용하세요.
    - Query.query_from_parent()가 제거되었습니다. sqlalchemy.orm.with_parent() 함수를 사용하여 “parent” 절을 만들거나, 대신 query.with_parent()를 사용하세요.
    - query._from_self()가 제거되었습니다. 대신 query.from_self()를 사용하세요.
    - composite()의 “comparator” 인수가 제거되었습니다. “comparator_factory”를 사용하세요.
    - RelationProperty._get_join()이 제거되었습니다.
    - Session의 ‘echo_uow’ 플래그가 제거되었습니다. “sqlalchemy.orm.unitofwork” 이름에 대한 로깅을 사용하세요.
    - session.clear()가 제거되었습니다. session.expunge_all()을 사용하세요.
    - session.save(), session.update(), session.save_or_update()가 제거되었습니다. session.add()와 session.add_all()을 사용하세요.
    - session.flush()의 “objects” 플래그는 사용 중단된 상태로 남아 있습니다.
    - session.merge()의 “dont_load=True” 플래그가 “load=False”로 대체되어 사용 중단되었습니다.
    - ScopedSession.mapper는 사용 중단된 상태로 남아 있습니다. 사용 레시피는 <https://www.sqlalchemy.org/trac/wiki/UsageRecipes/SessionAwareMapper> 를 참조하세요
    - attributes.init_collection() 또는 attributes.get_history()에 InstanceState(SQLAlchemy 내부 상태 객체)를 전달하는 것이 사용 중단되었습니다. 이 함수들은 공개 API이며 일반적으로 보통의 매핑된 객체 인스턴스를 기대합니다.
    - declarative_base()의 ‘engine’ 매개변수가 제거되었습니다. ‘bind’ 키워드 인수를 사용하세요.

### sql

- **[sql]**

  select()와 text()의 “autocommit” 플래그 및 select().autocommit()이 사용 중단되었습니다. 이제 두 구성체 중 어느 것에서든 .execution_options(autocommit=True)를 호출하세요. 이는 Connection과 orm.Query에서도 직접 사용할 수 있습니다.
- **[sql]**

  열의 autoincrement 플래그가 이제, 해당 방식을 사용하는 경우 cursor.lastrowid에 연결되어야 하는 열을 나타냅니다. 자세한 내용은 API 문서를 참조하세요.
- **[sql]**

  executemany()는 이제 첫 번째 바인드 매개변수 집합에 있는 모든 키가 모든 바인드 매개변수 집합에 있을 것을 요구합니다. insert/update 문의 구조와 동작은 어떤 기본값이 실행될지를 포함하여 첫 번째 매개변수 집합에 의해 크게 결정되며, 성능에 영향을 주지 않도록 나머지에 대해서는 최소한의 추측만 수행합니다. 이 때문에 그러지 않으면 누락된 매개변수에 대해 기본값이 조용히 “실패”하게 되므로, 이제 이를 방지합니다.

  참고: [#1566](https://www.sqlalchemy.org/trac/ticket/1566)
- **[sql]**

  insert(), update(), delete()가 returning()을 네이티브로 지원합니다. PostgreSQL, Firebird, MSSQL, Oracle에 대해 다양한 수준의 기능을 갖춘 구현이 있습니다. 열 표현식과 함께 returning()을 명시적으로 호출할 수 있으며, 그 열들은 일반적으로 fetchone()이나 first()를 통해 결과 집합으로 반환됩니다.

  사용 중인 데이터베이스 버전이 지원하면(버전 번호 확인을 수행합니다) insert() 구성체도 새로 생성된 기본 키 값을 얻기 위해 RETURNING을 암시적으로 사용합니다. 이는 최종 사용자가 returning()을 지정하지 않은 경우에 일어납니다.
- **[sql]**

  union(), intersect(), except() 및 그 밖의 “복합” 유형의 문이 괄호 처리에 관해 더 일관되게 동작합니다. 다른 요소 안에 포함된 각 복합 요소는 이제 괄호로 그룹화됩니다. 이전에는 SQLite가 괄호로 시작하는 문을 좋아하지 않기 때문에 목록의 첫 번째 복합 요소는 그룹화되지 않았습니다. 그러나 특히 PostgreSQL에는 INTERSECT에 관한 우선순위 규칙이 있으며, 모든 하위 요소에 괄호를 똑같이 적용하는 편이 더 일관됩니다. 따라서 이제 SQLite를 위한 우회 방법이 이전에 PG를 위한 우회 방법이었던 것과 같아졌습니다. 복합 요소를 중첩할 때 첫 번째 요소는 대개 서브쿼리 안에 감싸도록 “.alias().select()”를 호출해야 합니다.

  참고: [#1665](https://www.sqlalchemy.org/trac/ticket/1665)
- **[sql]**

  insert()와 update() 구성체가 이제 열의 키와 일치하는 이름을 사용하는 bindparam() 객체를 포함할 수 있습니다. 이 바인드 매개변수는 생성된 SQL의 VALUES 또는 SET 절에 해당 키가 나타나는 일반적인 경로를 우회합니다.

  참고: [#1579](https://www.sqlalchemy.org/trac/ticket/1579)
- **[sql]**

  Binary 타입이 이제 내장 “buffer” 타입 대신 Python 문자열(또는 Python 3에서는 “bytes” 타입)로 데이터를 반환합니다. 이로써 이진 데이터의 대칭적인 왕복이 가능해집니다.

  참고: [#1524](https://www.sqlalchemy.org/trac/ticket/1524)
- **[sql]**

  tuple_() 구성체를 추가했습니다. 표현식의 집합을 다른 집합과 비교할 수 있게 하며, 일반적으로 복합 기본 키 등에 대한 IN과 함께 사용합니다. 여러 열이 있는 IN도 받습니다. “scalar select can have only one column” 오류 메시지는 제거되었습니다. 열 불일치 문제의 보고는 데이터베이스에 맡깁니다.
- **[sql]**

  컨텍스트를 받는 사용자 정의 “default” 및 “onupdate” 콜러블은 현재 처리 중인 바인드 매개변수의 딕셔너리를 얻으려면 이제 “context.current_parameters”를 호출해야 합니다. 이 딕셔너리는 단일 실행이든 executemany 방식의 문 실행이든 관계없이 같은 방식으로 사용할 수 있습니다.
- **[sql]**

  여러 부분으로 된 스키마 이름, 즉 “dbo.master”처럼 점이 있는 이름은 이제 select() 레이블에서 점 대신 밑줄로, 즉 “dbo_master_table_column”으로 렌더링됩니다. 이는 결과 집합에서 더 잘 동작하는 “친화적인” 레이블입니다.

  참고: [#1428](https://www.sqlalchemy.org/trac/ticket/1428)
- **[sql]**

  테이블의 열 이름과 일치하는 select() 레이블 이름에 대한 불필요한 “카운터” 동작을 제거했습니다. 즉, 테이블에 실제로 “tablename_id”라는 이름의 열이 있을 때 이름 충돌을 피하려고 “tablename_id_1”을 생성하는 대신, “id”에 대해 “tablename_id”를 생성합니다. 레이블 로직은 항상 모든 열에 적용되므로 이름 충돌이 결코 일어나지 않기 때문입니다.
- **[sql]**

  expr.in_([])을 호출하면, 즉 빈 리스트로 호출하면, 일반적인 “expr != expr” 절을 내보내기 전에 경고를 내보냅니다. “expr != expr”는 비용이 매우 클 수 있으므로, 리스트가 비어 있으면 사용자가 in_()을 호출하지 말고 아예 조회하지 않거나 더 복잡한 상황에서는 적절히 조건을 수정하는 편이 바람직합니다.

  참고: [#1628](https://www.sqlalchemy.org/trac/ticket/1628)
- **[sql]**

  Connection의 기본 옵션을 설정하는 “execution_options()”를 select()/text()에 추가했습니다. “engines”의 참고 사항을 확인하세요.
- **[sql]**

  **사용 중단 또는 제거:**
    - select()의 “scalar” 플래그가 제거되었습니다. select.as_scalar()를 사용하세요.
    - bindparam()의 “shortname” 어트리뷰트가 제거되었습니다.
    - insert(), update(), delete()의 postgres_returning, firebird_returning 플래그가 사용 중단되었습니다. 새로운 returning() 메서드를 사용하세요.
    - 조인의 fold_equivalents 플래그가 사용 중단되었습니다(다음이 구현될 때까지 유지됩니다)

  참고: [#1131](https://www.sqlalchemy.org/trac/ticket/1131)

### schema

- **[schema]**

  MetaData의 __contains__() 메서드가 이제 문자열 또는 Table 객체를 인수로 받습니다. Table이 주어지면 인수를 먼저 table.key, 즉 “[schemaname.]<tablename>”으로 변환합니다

  참고: [#1541](https://www.sqlalchemy.org/trac/ticket/1541)
- **[schema]**

  사용 중단되었던 MetaData.connect()와 ThreadLocalMetaData.connect()가 제거되었습니다. 메타데이터를 바인드하려면 “bind” 어트리뷰트를 사용하세요.
- **[schema]**

  사용 중단되었던 metadata.table_iterator() 메서드가 제거되었습니다(sorted_tables를 사용하세요)
- **[schema]**

  PassiveDefault가 사용 중단되었습니다. DefaultClause를 사용하세요.
- **[schema]**

  DefaultGenerator와 그 서브클래스에서 “metadata” 인수가 제거되었지만, DDL에서 독립적인 구성체인 Sequence에는 로컬로 남아 있습니다.
- **[schema]**

  Index와 Constraint 객체에서 공개적인 변경 기능을 제거했습니다:

  > - ForeignKeyConstraint.append_element()
  > - Index.append_column()
  > - UniqueConstraint.append_column()
  > - PrimaryKeyConstraint.add()
  > - PrimaryKeyConstraint.remove()

  이들은 선언적으로(즉 한 번의 생성으로) 구성해야 합니다.
- **[schema]**

  Sequence의 “start”와 “increment” 어트리뷰트가 이제 Oracle과 PostgreSQL에서 기본적으로 “START WITH”와 “INCREMENT BY”를 생성합니다. Firebird는 현재 이 키워드들을 지원하지 않습니다.

  참고: [#1545](https://www.sqlalchemy.org/trac/ticket/1545)
- **[schema]**

  UniqueConstraint, Index, PrimaryKeyConstraint가 모두 열 이름 또는 열 객체의 리스트를 인수로 받습니다.
- **[schema]**

  **그 밖에 제거된 것:**
    - Table.key (무엇을 위한 것이었는지 전혀 모르겠습니다)
    - Table.primary_key는 할당할 수 없습니다. table.append_constraint(PrimaryKeyConstraint(…))를 사용하세요
    - Column.bind (column.table.bind로 얻으세요)
    - Column.metadata (column.table.metadata로 얻으세요)
    - Column.sequence (column.default를 사용하세요)
    - ForeignKey(constraint=some_parent) (이제 비공개 _constraint입니다)
- **[schema]**

  ForeignKey의 use_alter 플래그는 이제 DDL() 이벤트 시스템을 사용해 직접 구성할 수 있는 작업의 단축 옵션입니다. 이 리팩터링의 부수 효과로, 외래 키에 대한 ALTER를 지원하지 않는 SQLite에서는 use_alter=True인 ForeignKeyConstraint 객체가 내보내지지 *않습니다*.
- **[schema]**

  ForeignKey와 ForeignKeyConstraint 객체가 이제 모든 공개 키워드 인수를 올바르게 copy()합니다.

  참고: [#1605](https://www.sqlalchemy.org/trac/ticket/1605)

### postgresql

- **[postgresql]**

  새 방언: pg8000, zxjdbc, 그리고 py3k의 pypostgresql.
- **[postgresql]**

  ”postgres” 방언의 이름이 이제 “postgresql”입니다! 연결 문자열은 다음과 같습니다:

  > > postgresql://scott:tiger@localhost/test
  > > postgresql+pg8000://scott:tiger@localhost/test
  >
  > ”postgres”라는 이름은 다음과 같은 방식으로 하위 호환성을 위해 남아 있습니다:
  >
  > > - 이전 URL, 즉 postgres://scott:tiger@localhost/test 가 동작하게 하는 “postgres.py” 더미 방언이 있습니다
  > > - ”postgres”라는 이름은 이전 “databases” 모듈에서, 즉 “from sqlalchemy.databases import postgres”로 임포트할 수 있고, “dialects”에서도, 즉 “from sqlalchemy.dialects.postgres import base as pg”로 임포트할 수 있으며, 사용 중단 경고를 보냅니다.
  > > - 특수 표현식 인수의 이름이 이제 “postgresql_returning”과 “postgresql_where”이지만, 이전의 “postgres_returning”과 “postgres_where” 이름도 사용 중단 경고와 함께 여전히 동작합니다.
- **[postgresql]**

  ”postgresql_where”가 이제 리터럴도 포함할 수 있는 SQL 표현식을 받으며, 리터럴은 필요에 따라 따옴표로 감쌉니다.
- **[postgresql]**

  psycopg2 방언이 이제 모든 새 연결에서 psycopg2의 “유니코드 확장”을 사용하므로, 모든 String/Text/기타 타입이 바이트 문자열을 유니코드로 후처리하는 과정(양이 많아 비용이 큰 단계)을 건너뛸 수 있습니다. 유니코드를 네이티브로 반환하는 다른 방언(pg8000, zxjdbc)도 유니코드 후처리를 건너뜁니다.
- **[postgresql]**

  스키마 수준의 구성체로 존재하며 일반 Enum 타입을 확장하는 새로운 ENUM 타입을 추가했습니다. 테이블 및 그 부모 메타데이터와 자동으로 연결되어 필요에 따라 적절한 CREATE TYPE/DROP TYPE 명령을 실행하고, 유니코드 레이블을 지원하며, 리플렉션을 지원합니다.

  참고: [#1511](https://www.sqlalchemy.org/trac/ticket/1511)
- **[postgresql]**

  INTERVAL이 PG가 받는 인수에 대응하는 선택적 “precision” 인수를 지원합니다.
- **[postgresql]**

  버전에 따른 동작을 설정하기 위해 새로운 dialect.initialize() 기능을 사용합니다.
- **[postgresql]**

  테이블/열 이름의 % 기호에 대한 지원이 다소 나아졌습니다. 그러나 psycopg2는 %(foobar)s라는 바인드 매개변수 이름을 처리하지 못하며, SQLA는 존재하지도 않는 그 하나의 사용 사례를 처리하려고 오버헤드를 추가하고 싶지 않습니다.

  참고: [#1279](https://www.sqlalchemy.org/trac/ticket/1279)
- **[postgresql]**

  기본 키 + 외래 키 열에 NULL을 삽입하면, 존재하지 않는 “col_id_seq” 시퀀스를 실행하려고 시도하는 대신 “not null 제약 조건” 오류가 발생하게 됩니다.

  참고: [#1516](https://www.sqlalchemy.org/trac/ticket/1516)
- **[postgresql]**

  자동 증가 SELECT 문, 즉 행을 수정하는 프로시저에서 조회하는 문이 이제 서버 측 커서 모드에서 동작합니다(이런 문에는 이름 있는 커서를 사용하지 않습니다.)
- **[postgresql]**

  postgresql 방언이 pg “devel” 버전 문자열, 즉 “8.5devel”을 올바르게 감지할 수 있습니다

  참고: [#1636](https://www.sqlalchemy.org/trac/ticket/1636)
- **[postgresql]**

  psycopg2가 이제 문 옵션 “stream_results”를 따릅니다. 이 옵션은 연결 설정 “server_side_cursors”를 재정의합니다. true이면 해당 문에 서버 측 커서를 사용합니다. false이면 연결에서 “server_side_cursors”가 true이더라도 사용하지 않습니다.

  참고: [#1619](https://www.sqlalchemy.org/trac/ticket/1619)

### mysql

- **[mysql]**

  새 방언: 새로운 네이티브 방언 oursql, MySQLdb의 네이티브 Python 포트인 MySQL Connector/Python, 그리고 물론 Jython의 zxjdbc.
- **[mysql]**

  VARCHAR/NVARCHAR는 길이 없이는 렌더링되지 않으며, MySQL로 전달하기 전에 오류를 발생시킵니다. MySQL CAST에서는 어차피 VARCHAR가 허용되지 않으므로 CAST에는 영향을 주지 않으며, 이런 경우 방언은 CHAR/NCHAR를 렌더링합니다.
- **[mysql]**

  모든 _detect_XXX() 함수가 이제 dialect.initialize() 아래에서 한 번 실행됩니다
- **[mysql]**

  테이블/열 이름의 % 기호에 대한 지원이 다소 나아졌습니다. MySQLdb는 executemany()를 사용할 때 SQL의 % 기호를 처리하지 못하며, SQLA는 존재하지도 않는 그 하나의 사용 사례를 처리하려고 오버헤드를 추가하고 싶지 않습니다.

  참고: [#1279](https://www.sqlalchemy.org/trac/ticket/1279)
- **[mysql]**

  BINARY와 MSBinary 타입이 이제 모든 경우에 “BINARY”를 생성합니다. “length” 매개변수를 생략하면 길이 없는 “BINARY”를 생성합니다. 길이가 없는 이진 열을 생성하려면 BLOB을 사용하세요.
- **[mysql]**

  MSEnum/ENUM의 “quoting=’quoted’” 인수가 사용 중단되었습니다. 자동 따옴표 처리에 의존하는 것이 가장 좋습니다.
- **[mysql]**

  ENUM이 이제 새로운 일반 Enum 타입을 상속하며, 주어진 레이블 이름이 유니코드 객체이면 유니코드 값도 암시적으로 처리합니다.
- **[mysql]**

  Column()에 “nullable=False”가 전달되지 않고 기본값도 없으면 TIMESTAMP 타입의 열이 이제 기본적으로 NULL이 됩니다. 이는 이제 다른 모든 타입과 일관되며, TIMESTAMP의 경우 MySQL이 TIMESTAMP 열의 기본 null 허용 여부를 “전환”하기 때문에 “NULL”을 명시적으로 렌더링합니다.

  참고: [#1539](https://www.sqlalchemy.org/trac/ticket/1539)

### sqlite

- **[sqlite]**

  DATE, TIME, DATETIME 타입이 이제 선택적 storage_format 및 regexp 인수를 받을 수 있습니다. storage_format은 이 타입들을 사용자 정의 문자열 형식으로 저장하는 데 사용할 수 있습니다. regexp는 데이터베이스의 문자열 값과 일치시키는 데 사용자 정의 정규 표현식을 사용할 수 있게 합니다.
- **[sqlite]**

  Time과 DateTime 타입이 이제 기본적으로 데이터베이스의 문자열과 일치시킬 때 더 엄격한 정규 표현식을 사용합니다. 레거시 형식으로 저장된 데이터를 사용한다면 regexp 인수를 사용하세요.
- **[sqlite]**

  SQLite Time 및 DateTime 타입의 __legacy_microseconds__는 더 이상 지원되지 않습니다. 대신 storage_format 인수를 사용해야 합니다.
- **[sqlite]**

  Date, Time, DateTime 타입이 이제 바인드 매개변수로 받는 것에 더 엄격합니다. Date 타입은 date 객체(그리고 date를 상속하는 datetime 객체)만 받고, Time은 time 객체만 받으며, DateTime은 date와 datetime 객체만 받습니다.
- **[sqlite]**

  Table()이 키워드 인수 “sqlite_autoincrement”를 지원합니다. 이는 DDL을 생성할 때 단일 정수 기본 키 열에 SQLite 키워드 “AUTOINCREMENT”를 적용합니다. 별도의 PRIMARY KEY 제약 조건은 생성되지 않습니다.

  참고: [#1016](https://www.sqlalchemy.org/trac/ticket/1016)

### mssql

- **[mssql]**

  MSSQL + Pyodbc + FreeTDS가 이제 대부분 동작하지만, 이진 데이터와 유니코드 스키마 식별자에 관해서는 예외가 있을 수 있습니다.
- **[mssql]**

  ”has_window_funcs” 플래그가 제거되었습니다. LIMIT/OFFSET을 사용하면 늘 그랬듯 ROW NUMBER를 사용하며, 이전 버전의 SQL Server라면 작업이 실패합니다. 방언 대신 SQL server가 오류를 발생시키고 이를 활성화하는 데 플래그 설정이 필요 없다는 점을 제외하면 동작은 정확히 같습니다.
- **[mssql]**

  ”auto_identity_insert” 플래그가 제거되었습니다. INSERT 문이 시퀀스가 있는 것으로 알려진 열을 재정의하면 이 기능은 항상 적용됩니다. “has_window_funcs”와 마찬가지로, 기반 드라이버가 이를 지원하지 않으면 어차피 이 작업을 할 수 없으므로 플래그를 둘 이유가 없습니다.
- **[mssql]**

  버전에 따른 동작을 설정하기 위해 새로운 dialect.initialize() 기능을 사용합니다.
- **[mssql]**

  더 이상 사용하지 않는 sequence에 대한 참조를 제거했습니다. mssql의 암시적 identity는 다른 방언의 암시적 시퀀스와 같은 방식으로 동작합니다. 명시적 시퀀스는 “default=Sequence()”를 사용하여 활성화합니다. 자세한 내용은 MSSQL 방언 문서를 참조하세요.

### oracle

- **[oracle]**

  cx_oracle에서 단위 테스트가 100% 통과합니다!
- **[oracle]**

  NLS_LANG을 설정할 필요가 없는 cx_Oracle의 “네이티브 유니코드” 모드를 지원합니다. cx_oracle의 최신 버전인 5.0.2 이상을 사용하세요.
- **[oracle]**

  기본 타입에 NCLOB 타입이 추가되었습니다.
- **[oracle]**

  use_ansi=False가, 역시 JOIN/OUTERJOIN을 사용하는 서브쿼리에서 조회하는 문의 FROM/WHERE 절로 새어 나가지 않습니다.
- **[oracle]**

  방언에 네이티브 INTERVAL 타입을 추가했습니다. cx_oracle이 YEAR TO MONTH를 지원하지 않으므로 지금까지는 DAY TO SECOND 간격 타입만 지원합니다.

  참고: [#1467](https://www.sqlalchemy.org/trac/ticket/1467)
- **[oracle]**

  CHAR 타입을 사용하면 cx_oracle의 FIXED_CHAR dbapi 타입이 문에 바인드됩니다.
- **[oracle]**

  Oracle 방언에 이제 Oracle의 NUMBER 타입과 똑같이 동작하도록 의도된 NUMBER가 있습니다. 이는 테이블 리플렉션이 반환하는 주요 숫자 타입이며, precision/scale 매개변수에 따라 Decimal()/float/int를 반환하려고 시도합니다.

  참고: [#885](https://www.sqlalchemy.org/trac/ticket/885)
- **[oracle]**

  func.char_length는 LENGTH에 대한 일반 함수입니다
- **[oracle]**

  onupdate=<value>를 포함하는 ForeignKey()는 oracle이 지원하지 않는 ON UPDATE CASCADE를 내보내지 않고 경고를 내보냅니다
- **[oracle]**

  RowProxy()의 keys() 메서드가 이제 SQLAlchemy의 대소문자를 구분하지 않는 이름으로 *정규화된* 결과 열 이름을 반환합니다. 즉, 대소문자를 구분하지 않는 이름은 소문자가 되는 반면, DBAPI는 일반적으로 이를 대문자 이름으로 반환합니다. 이로써 행의 keys()가 이후의 SQLAlchemy 작업과 호환됩니다.
- **[oracle]**

  버전에 따른 동작을 설정하기 위해 새로운 dialect.initialize() 기능을 사용합니다.
- **[oracle]**

  Oracle에서 types.BigInteger를 사용하면 NUMBER(19)를 생성합니다

  참고: [#1125](https://www.sqlalchemy.org/trac/ticket/1125)
- **[oracle]**

  ”대소문자 구분” 기능이 리플렉션 중에 모두 소문자이면서 대소문자를 구분하는 열 이름을 감지하고, 생성된 Column에 “quote=True”를 추가하여 올바른 따옴표 처리가 유지되도록 합니다.

### misc

- **[major] [release]**

  전체 기능 설명은 <https://docs.sqlalchemy.org/en/latest/changelog/migration_06.html> 을 참조하세요. 이 문서는 작성 중입니다.
- **[major] [release]**

  가장 최근의 0.5 버전 이하에 있는 모든 버그 수정과 기능 개선이 0.6에도 포함되어 있습니다.
- **[major] [release]**

  대상 플랫폼에 이제 Python 2.4/2.5/2.6, Python 3.1, Jython2.5가 포함됩니다.
- **[engines]**

  create_engine(… isolation_level=”…”)로 트랜잭션 격리 수준을 지정할 수 있습니다. postgresql과 sqlite에서 사용할 수 있습니다.

  참고: [#443](https://www.sqlalchemy.org/trac/ticket/443)
- **[engines]**

  Connection에 execution_options()가 있습니다. 이는 DBAPI에 대해 문이 실행되는 방식에 영향을 주는 키워드를 받는 생성 메서드입니다. 현재 psycopg2가 해당 문에 서버 측 커서를 사용하게 하는 “stream_results”와, select() 및 text()의 “autocommit” 옵션의 새로운 위치인 “autocommit”을 지원합니다. select()와 text(), 그리고 ORM Query()에도 .execution_options()가 있습니다.
- **[engines]**

  엔트리 포인트로 구동되는 방언의 임포트가 임포트 오류 상태를 판단하기 위해 우스꽝스러운 tb_info 트릭에 의존하지 않도록 수정했습니다.

  참고: [#1630](https://www.sqlalchemy.org/trac/ticket/1630)
- **[engines]**

  ResultProxy에 first() 메서드를 추가했습니다. 첫 번째 행을 반환하고 결과 집합을 즉시 닫습니다.
- **[engines]**

  RowProxy 객체, 즉 result.fetchone(), result.fetchall() 등이 반환하는 객체를 이제 피클할 수 있습니다.
- **[engines]**

  행이 더 이상 부모에 대한 참조를 유지하지 않으므로 RowProxy에는 이제 close() 메서드가 없습니다. 대신 부모 ResultProxy에서 close()를 호출하거나 autoclose를 사용하세요.
- **[engines]**

  열을 가져올 때의 메서드 호출 횟수를 크게 줄이도록 ResultProxy의 내부를 전면 개편했습니다. 큰 결과 집합을 가져올 때 속도가 크게(최대 100% 이상) 향상될 수 있습니다. 타입 수준의 처리가 적용되지 않은 열을 가져올 때와 결과를 (딕셔너리가 아닌) 튜플로 사용할 때 개선 폭이 더 큽니다. 이 극적인 개선을 이루어 준 Elixir의 Gaëtan de Menten님께 깊이 감사드립니다!

  참고: [#1586](https://www.sqlalchemy.org/trac/ticket/1586)
- **[engines]**

  생성된 시퀀스 값을 얻기 위해 “마지막 삽입 id”를 사후에 가져오는 방식에 의존하는 데이터베이스(즉 MySQL, MS-SQL)가, “autoincrement” 열이 테이블의 첫 번째 기본 키 열이 아닌 복합 기본 키가 있을 때 이제 올바르게 동작합니다.
- **[engines]**

  last_inserted_ids() 메서드의 이름이 디스크립터 “inserted_primary_key”로 변경되었습니다.
- **[engines]**

  create_engine()에 echo=False를 설정하면 이제 로그 수준이 NOTSET 대신 WARN으로 설정됩니다. 이는 “sqlalchemy.engine”에 대한 로깅이 전반적으로 활성화되어 있더라도 특정 엔진의 로깅을 비활성화할 수 있게 하기 위한 것입니다. “echo”의 기본 설정은 None입니다.

  참고: [#1554](https://www.sqlalchemy.org/trac/ticket/1554)
- **[engines]**

  ConnectionProxy에 이제 begin(), rollback(), commit() begin_nested(), begin_prepared(), prepare(), release_savepoint() 등을 포함한 모든 트랜잭션 수명 주기 이벤트에 대한 래퍼 메서드가 있습니다.
- **[engines]**

  연결 풀 로깅이 이제 INFO와 DEBUG 로그 수준을 모두 사용합니다. INFO는 무효화된 연결 같은 주요 이벤트용이고, DEBUG는 모든 획득/반환 로깅용입니다. echo_pool은 echo와 같은 방식으로 False, None, True 또는 “debug”가 될 수 있습니다.
- **[engines]**

  모든 pyodbc 방언이 이제 pyodbc 전용 추가 키워드 인수 ‘ansi’, ‘unicode_results’, ‘autocommit’을 지원합니다.

  참고: [#1621](https://www.sqlalchemy.org/trac/ticket/1621)
- **[engines]**

  ”threadlocal” 엔진을 다시 작성하고 단순화했으며, 이제 SAVEPOINT 작업을 지원합니다.
- **[engines]**

  **사용 중단 또는 제거**
    - result.last_inserted_ids()가 사용 중단되었습니다. result.inserted_primary_key를 사용하세요
    - dialect.get_default_schema_name(connection)이 이제 dialect.default_schema_name을 통해 공개됩니다.
    - engine.transaction()과 engine.run_callable()의 “connection” 인수가 제거되었습니다. 이제 Connection 자체에 이 메서드들이 있습니다. 네 메서드 모두 *args와 **kwargs를 받으며, 이는 작업 중인 연결과 함께 주어진 콜러블에 전달됩니다.
- **[reflection/inspection]**

  테이블 리플렉션이 “sqlalchemy.engine.reflection.Inspector”라는 새 API로 확장되고 일반화되었습니다. Inspector 객체는 테이블 이름, 열 이름, 뷰 정의, 시퀀스, 인덱스 등을 포함한 매우 다양한 스키마 정보를 세밀하게 제공하며, 확장의 여지도 있습니다.
- **[reflection/inspection]**

  이제 뷰를 일반 Table 객체로 리플렉션할 수 있습니다. 같은 Table 생성자를 사용하지만, “실질적인” 기본 키 및 외래 키 제약 조건은 리플렉션 결과에 포함되지 않는다는 제한이 있습니다. 원한다면 이들을 명시적으로 지정해야 합니다.
- **[reflection/inspection]**

  기존 autoload=True 시스템이 이제 내부적으로 Inspector를 사용하므로, 각 방언은 테이블과 다른 객체에 대한 “원시” 데이터만 반환하면 됩니다. Inspector는 정보가 Table 객체로 조립되는 유일한 장소이므로 일관성이 극대화됩니다.
- **[ddl]**

  DDL 시스템이 크게 확장되었습니다. DDL() 클래스는 이제 여러 새로운 구성체의 토대가 되는 더 일반적인 DDLElement()를 확장합니다:

  > > - CreateTable()
  > > - DropTable()
  > > - AddConstraint()
  > > - DropConstraint()
  > > - CreateIndex()
  > > - DropIndex()
  > > - CreateSequence()
  > > - DropSequence()
  >
  > 이들은 일반 DDL()과 마찬가지로 “on”과 “execute-at()”을 지원합니다. sqlalchemy.ext.compiler 확장을 사용하여 사용자 정의 DDLElement 서브클래스를 만들고 컴파일러에 연결할 수 있습니다.
- **[ddl]**

  DDL()과 DDLElement()에 전달되는 “on” 콜러블의 시그니처가 다음과 같이 개정되었습니다:

  > **ddl**
  >   DDLElement 객체 자체
  >
  > **event**
  >   문자열 이벤트 이름.
  >
  > **target**
  >   이전의 “schema_item”, 즉 이벤트를 일으키는 Table 또는 MetaData 객체.
  >
  > **connection**
  >   작업에 사용 중인 Connection 객체.
  >
  > **kw**
  >   키워드 인수. MetaData의 생성/삭제 전후의 경우, CREATE/DROP DDL을 실행할 Table 객체의 리스트가 키워드 인수 “tables”로 전달됩니다. 이는 특정 테이블의 존재에 의존하는 메타데이터 수준의 DDL에 필요합니다.

  **DDL의 “schema_item” 어트리뷰트 이름이 다음으로 변경되었습니다**
    ”target”입니다.
- **[dialect] [refactor]**

  방언 모듈이 이제 데이터베이스 방언과 DBAPI 구현으로 나뉩니다. 이제 연결 URL은 dialect+driver://…, 즉 “mysql+mysqldb://scott:tiger@localhost/test” 형태로 지정하는 것이 권장됩니다. 예제는 0.6 문서를 참조하세요.
- **[dialect] [refactor]**

  외부 방언을 위한 setuptools 엔트리 포인트의 이름이 이제 “sqlalchemy.dialects”입니다.
- **[dialect] [refactor]**

  Table에서 “owner” 키워드 인수가 제거되었습니다. 테이블 이름 앞에 붙일 네임스페이스를 나타내려면 “schema”를 사용하세요.
- **[dialect] [refactor]**

  server_version_info가 정적 어트리뷰트가 됩니다.
- **[dialect] [refactor]**

  방언이 연결 프로퍼티를 결정하기 위해 최초 연결 시 initialize() 이벤트를 받습니다.
- **[dialect] [refactor]**

  방언이 visit_pool 이벤트를 받아 풀 리스너를 설정할 기회를 갖습니다.
- **[dialect] [refactor]**

  캐시된 TypeEngine 클래스가 방언별이 아니라 방언 클래스별로 캐시됩니다.
- **[dialect] [refactor]**

  새 타입의 기본 클래스로 새로운 UserDefinedType을 사용해야 합니다. 이는 get_col_spec()의 0.5 동작을 보존합니다.
- **[dialect] [refactor]**

  모든 타입 클래스의 result_processor() 메서드가 이제 cursor.description의 DBAPI 타입 인수인 두 번째 인수 “coltype”을 받습니다. 이 인수는 일부 타입이 결과 값을 가장 효율적으로 처리하는 방법을 결정하는 데 도움이 될 수 있습니다.
- **[dialect] [refactor]**

  사용 중단되었던 Dialect.get_params()가 제거되었습니다.
- **[dialect] [refactor]**

  Dialect.get_rowcount()의 이름이 디스크립터 “rowcount”로 변경되었으며, cursor.rowcount를 직접 호출합니다. 특정 호출에 대해 rowcount를 고정해야 하는 방언은 다른 동작을 제공하도록 이 메서드를 재정의해야 합니다.
- **[dialect] [refactor]**

  DefaultRunner와 그 서브클래스가 제거되었습니다. 이 객체의 역할은 단순화되어 ExecutionContext로 옮겨졌습니다. 시퀀스를 지원하는 방언은 실행 컨텍스트 구현에 fire_sequence() 메서드를 추가해야 합니다.

  참고: [#1566](https://www.sqlalchemy.org/trac/ticket/1566)
- **[dialect] [refactor]**

  컴파일러가 생성하는 함수와 연산자가 이제 사용자 정의 처리를 제공하기 위해 “visit_<opname>”과 “visit_<funcname>_fn” 형태의 (거의) 일반적인 디스패치 함수를 사용합니다. 이는 컴파일러 서브클래스에서 “functions”와 “operators” 딕셔너리를 복사해야 하던 것을 단순한 방문자 메서드로 대체하며, 전체 _Function 또는 _BinaryExpression 객체가 전달되므로 컴파일러 서브클래스가 렌더링을 완전히 제어할 수 있게 합니다.
- **[firebird]**

  RowProxy()의 keys() 메서드가 이제 SQLAlchemy의 대소문자를 구분하지 않는 이름으로 *정규화된* 결과 열 이름을 반환합니다. 즉, 대소문자를 구분하지 않는 이름은 소문자가 되는 반면, DBAPI는 일반적으로 이를 대문자 이름으로 반환합니다. 이로써 행의 keys()가 이후의 SQLAlchemy 작업과 호환됩니다.
- **[firebird]**

  버전에 따른 동작을 설정하기 위해 새로운 dialect.initialize() 기능을 사용합니다.
- **[firebird]**

  ”대소문자 구분” 기능이 리플렉션 중에 모두 소문자이면서 대소문자를 구분하는 열 이름을 감지하고, 생성된 Column에 “quote=True”를 추가하여 올바른 따옴표 처리가 유지되도록 합니다.
- **[types]**

  방언 안에서 타입을 구성하는 방식을 전면 개편했습니다. 방언은 이제 공개적으로 사용할 수 있는 타입을 대문자 이름으로만 정의하고, 내부 구현 타입은 밑줄 식별자를 사용하여 정의합니다(즉 비공개입니다). SQL과 DDL에서 타입을 표현하는 시스템은 컴파일러 시스템으로 옮겨졌습니다. 그 결과 대부분의 방언에서 타입 객체가 훨씬 적어졌습니다. 방언 작성자를 위한 이 아키텍처의 자세한 문서는 lib/sqlalchemy/dialects/type_migration_guidelines.txt 에 있습니다.
- **[types]**

  타입이 더 이상 기본 매개변수를 추측하지 않습니다. 특히 Numeric, Float, NUMERIC, FLOAT, DECIMAL은 지정하지 않는 한 길이나 스케일을 생성하지 않습니다.
- **[types]**

  types.Binary의 이름이 types.LargeBinary로 변경되었으며, BLOB, BYTEA 또는 비슷한 “긴 이진” 타입만 만들어 냅니다. 이러한 MySQL/MS-SQL 전용 타입에 중립적인 방식으로 접근할 수 있도록 새로운 기본 BINARY 및 VARBINARY 타입을 추가했습니다.

  참고: [#1664](https://www.sqlalchemy.org/trac/ticket/1664)
- **[types]**

  방언이 DBAPI가 Python 유니코드 객체를 네이티브로 반환한다고 감지하면, String/Text/Unicode 타입이 이제 각 결과 열 값에 대한 unicode() 확인을 건너뜁니다. 이 확인은 첫 연결 시 “SELECT CAST ‘some text’ AS VARCHAR(10)” 또는 그와 동등한 것을 실행한 다음, 반환된 객체가 Python 유니코드인지 확인하는 방식으로 이루어집니다. 이로써 pysqlite/sqlite3, psycopg2, pg8000을 포함한 네이티브 유니코드 DBAPI의 성능이 크게 향상됩니다.
- **[types]**

  대부분의 타입 결과 처리기에 대해 속도 개선 가능성을 확인했습니다. 구체적으로 다음 일반 타입이 최적화되어 다양한 정도로 속도가 개선되었습니다: Unicode, PickleType, Interval, TypeDecorator, Binary. 또한 다음 dbapi 전용 구현이 개선되었습니다: Sqlite의 Time, Date, DateTime, PostgreSQL의 ARRAY, MySQL의 Time, MySQL, oursql, pypostgresql의 Numeric(as_decimal=False), cx_oracle의 DateTime과 cx_oracle의 LOB 기반 타입.
- **[types]**

  타입 리플렉션이 이제 types.py에 있는 정확한 대문자 타입을 반환하거나, 표준 SQL 타입이 아니면 방언 자체에 있는 대문자 타입을 반환합니다. 이는 리플렉션이 이제 리플렉션된 타입에 대해 더 정확한 정보를 반환한다는 뜻입니다.
- **[types]**

  새로운 Enum 일반 타입을 추가했습니다. Enum은 enum 또는 그와 동등한 것을 사용하려면 특정 DDL이 필요한 데이터베이스를 지원하기 위한, 스키마를 인식하는 객체입니다. PG의 경우 CREATE TYPE의 세부 사항을 처리하고, 네이티브 enum 지원이 없는 다른 데이터베이스에서는 enum을 강제하기 위해 VARCHAR + 인라인 CHECK 제약 조건을 생성합니다.

  참고: [#1109](https://www.sqlalchemy.org/trac/ticket/1109), [#1511](https://www.sqlalchemy.org/trac/ticket/1511)
- **[types]**

  Interval 타입에 네이티브 INTERVAL 타입(postgresql + oracle)을 사용할 수 있을 때 이를 선택할지 여부를 제어하는 “native” 플래그가 포함됩니다. “day_precision”과 “second_precision” 인수도 추가되었으며, 이는 해당 네이티브 타입으로 적절히 전파됩니다. 다음과 관련이 있습니다.

  참고: [#1467](https://www.sqlalchemy.org/trac/ticket/1467)
- **[types]**

  Boolean 타입을 네이티브 불리언 지원이 없는 백엔드에서 사용하면, int/smallint 기반 열 타입과 함께 CHECK 제약 조건 “col IN (0, 1)”을 생성합니다. 원한다면 create_constraint=False로 끌 수 있습니다. MySQL은 네이티브 불리언도 CHECK 제약 조건도 지원하지 *않으므로* 이 기능은 해당 플랫폼에서 사용할 수 없습니다.

  참고: [#1589](https://www.sqlalchemy.org/trac/ticket/1589)
- **[types]**

  타입에 비교 함수를 담은 “comparator” 인수를 지정하지 않는 한, PickleType이 이제 mutable=True일 때 값의 비교에 ==를 사용합니다. __eq__()를 재정의하지 않았거나 비교 함수를 제공하지 않으면, 피클되는 객체는 동일성을 기준으로 비교됩니다(이는 mutable=True의 목적을 무색하게 합니다).
- **[types]**

  Numeric과 Float의 기본 “precision” 및 “scale” 인수가 제거되어 이제 기본값이 None입니다. 이 값들을 제공하지 않으면 NUMERIC과 FLOAT은 기본적으로 숫자 인수 없이 렌더링됩니다.
- **[types]**

  AbstractType.get_search_list()가 제거되었습니다. 이를 사용하던 술책이 더 이상 필요하지 않습니다.
- **[types]**

  BIGINT 또는 NUMBER(19)로 컴파일되는 일반 BigInteger 타입을 추가했습니다.

  참고: [#1125](https://www.sqlalchemy.org/trac/ticket/1125)
- **[types]**

  autocommit=False, autoflush=True를 사용하는 0.5 방식의 세션을 명시적으로 지원하도록 sqlsoup을 전면 개편했습니다. SQLSoup의 기본 동작에는 이제 일반적인 commit()과 rollback() 사용이 필요하며, 이들이 인터페이스에 추가되었습니다. 명시적인 Session 또는 scoped_session을 생성자에 전달하여 이 인수들을 재정의할 수 있습니다.
- **[types]**

  sqlsoup의 db.<sometable>.update()와 delete()가 이제 각각 query(cls).update()와 delete()를 호출합니다.
- **[types]**

  sqlsoup에 이제 execute()와 connection()이 있습니다. 이들은 같은 이름의 Session 메서드를 호출하며, 바인드가 SqlSoup 객체의 바인드를 기준으로 하도록 보장합니다.
- **[types]**

  sqlsoup 객체에 더 이상 ‘query’ 어트리뷰트가 없습니다. sqlsoup의 사용 방식에는 필요하지 않으며, 실제로 이름이 ‘query’인 열에 방해가 되기 때문입니다.
- **[types]**

  association_proxy에 전달되는 proxy_factory 콜러블의 시그니처가 이제 (lazy_collection, creator, value_attr, association_proxy)이며, 부모 AssociationProxy 인수인 네 번째 인수가 추가되었습니다. 이로써 내장 컬렉션의 직렬화와 서브클래싱이 가능해집니다.

  참고: [#1259](https://www.sqlalchemy.org/trac/ticket/1259)
- **[types]**

  association_proxy에 이제 기본 비교 메서드 .any(), .has(), .contains(), ==, !=가 있습니다. Scott Torborg님께 감사드립니다.

  참고: [#1372](https://www.sqlalchemy.org/trac/ticket/1372)
