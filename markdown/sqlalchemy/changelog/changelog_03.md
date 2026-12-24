<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_03.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.3 변경 이력

## 0.3.11

릴리스: Sun Oct 14 2007

### orm

- **[orm]**

  서로 다른 두 m2m 테이블을 따라 join()을 사용하여 A->B로 조인하는 것에 대한 검사를 추가했습니다. 이는 0.3에서는 오류를 발생시키지만, 0.4에서는 별칭을 사용하면 가능합니다.

  참고: [#687](https://www.sqlalchemy.org/trac/ticket/687)
- **[orm]**

  Session.merge()의 작은 예외 발생 버그를 수정했습니다
- **[orm]**

  한 테이블에 PK 열이 없는 조인에 연결된 매퍼가, 조인된 테이블에 PK가 없음을 감지하지 못하던 버그를 수정했습니다.
- **[orm]**

  사용자 지정 상속 조건에서 적절한 동기화 절을 결정하는 데 있던 버그를 수정했습니다

  참고: [#769](https://www.sqlalchemy.org/trac/ticket/769)
- **[orm]**

  반대편 컬렉션에 항목이 없어도 backref 객체 제거 작업이 실패하지 않으며, noload 컬렉션을 지원합니다

  참고: [#813](https://www.sqlalchemy.org/trac/ticket/813)

### engine

- **[engine]**

  threadlocal 설정과 함께 풀을 사용할 때 가끔 발생할 수 있던 또 다른 경쟁 상태를 수정했습니다

### sql

- **[sql]**

  func.count(t.c.col.distinct())와 같은 절에 대해 DISTINCT 우선순위를 조정했습니다
- **[sql]**

  :bind$params에서 내부 ‘$’ 문자의 감지를 수정했습니다

  참고: [#719](https://www.sqlalchemy.org/trac/ticket/719)
- **[sql]**

  조인 기준이 열 객체로만 구성된다고 가정하지 않습니다

  참고: [#768](https://www.sqlalchemy.org/trac/ticket/768)
- **[sql]**

  NOT의 연산자 우선순위를 ‘==’ 등과 일치하도록 조정하여, ~(x==y)가 MySQL < 5.0(“NOT x=y”를 좋아하지 않음)과 호환되는 NOT (x=y)를 만들어 내도록 했습니다

  참고: [#764](https://www.sqlalchemy.org/trac/ticket/764)

### mysql

- **[mysql]**

  스키마를 생성할 때 YEAR 열의 지정을 수정했습니다

### sqlite

- **[sqlite]**

  문자열로 변환된 날짜를 그대로 통과시킵니다

### mssql

- **[mssql]**

  TIME 열에 대한 지원을 추가했습니다(DATETIME을 사용하여 시뮬레이션)

  참고: [#679](https://www.sqlalchemy.org/trac/ticket/679)
- **[mssql]**

  BIGINT, MONEY, SMALLMONEY, UNIQUEIDENTIFIER, SQL_VARIANT에 대한 지원을 추가했습니다

  참고: [#721](https://www.sqlalchemy.org/trac/ticket/721)
- **[mssql]**

  이제 리플렉션된 테이블에서 삭제할 때 인덱스 이름을 따옴표로 묶습니다

  참고: [#684](https://www.sqlalchemy.org/trac/ticket/684)
- **[mssql]**

  이제 mssql:///?dsn=bob과 같은 URI를 사용하여 PyODBC에 DSN을 지정할 수 있습니다

### oracle

- **[oracle]**

  타입 객체가 값을 LOB로 읽으려 하지 않도록 “바이너리” 타입에서 LONG_STRING, LONG_BINARY를 제거했습니다.

  참고: [#622](https://www.sqlalchemy.org/trac/ticket/622), [#751](https://www.sqlalchemy.org/trac/ticket/751)

### misc

- **[postgres]**

  다른 스키마의 테이블을 리플렉션할 때 기본 키에 설정되는 “default”, 즉 보통 시퀀스 이름에서 “스키마” 이름을 무조건 따옴표로 묶으므로, 따옴표가 필요한 스키마 이름도 문제가 없습니다. 따옴표가 필요 없는 스키마 이름에는 다소 불필요하지만 해롭지는 않습니다.
- **[firebird]**

  티켓 #370으로 인해 supports_sane_rowcount()를 False로 설정했습니다(올바른 방식).
- **[firebird]**

  Column의 nullable 프로퍼티 리플렉션을 수정했습니다.

## 0.3.10

릴리스: Fri Jul 20 2007

### general

- **[general]**

  0.3.9에서 추가된 새 뮤텍스로 인해 경쟁 상태에서 pool_timeout 기능이 실패합니다. 많은 스레드가 동시에 풀을 오버플로 상태로 밀어 넣으면 스레드가 지연 없이 즉시 TimeoutError를 발생시켰습니다. 이 문제는 수정되었습니다.

### orm

- **[orm]**

  연결에 바인딩된 세션, SessionTransaction을 정리했습니다

### sql

- **[sql]**

  연결에 바인딩된 메타데이터가 암묵적 실행에서 동작하도록 했습니다
- **[sql]**

  외래 키 지정의 식별자에 모든 문자를 사용할 수 있습니다

  참고: [#667](https://www.sqlalchemy.org/trac/ticket/667)
- **[sql]**

  이항 절을 서로 비교할 때 교환 법칙을 인식하도록 하여 ORM 지연 로드 최적화를 개선합니다

  참고: [#664](https://www.sqlalchemy.org/trac/ticket/664)

### misc

- **[postgres]**

  최대 식별자 길이를 수정했습니다(63)

  참고: [#571](https://www.sqlalchemy.org/trac/ticket/571)

## 0.3.9

릴리스: Sun Jul 15 2007

### general

- **[general]**

  NoSuchColumnError에 대한 오류 메시지를 개선했습니다

  참고: [#607](https://www.sqlalchemy.org/trac/ticket/607)
- **[general]**

  마침내 setuptools 버전을 넣는 방법을 알아냈으며, sqlalchemy.__version__으로 사용할 수 있습니다

  참고: [#428](https://www.sqlalchemy.org/trac/ticket/428)
- **[general]**

  ”engine”, “connectable”, “engine_or_url”, “bind_to” 등 다양한 “engine” 인수가 모두 존재하지만 사용 중단되었습니다. 모두 단일 용어 “bind”로 대체됩니다. MetaData의 “bind”도 metadata.bind = <engine or connection>을 사용하여 설정합니다

### orm

- **[orm]**

  0.4와의 상위 호환성: Query에 one(), first(), all()을 추가했습니다. 상위 호환을 위해 0.4의 거의 모든 Query 기능이 0.3.9에 존재합니다.
- **[orm]**

  reset_joinpoint()가 이번에는 정말로 정말로 동작합니다, 약속합니다! 루트에서 다시 조인할 수 있게 합니다: query.join([‘a’, ‘b’]).filter(<crit>).reset_joinpoint(). join([‘a’, ‘c’]).filter(<some other crit>).all() 0.4에서는 모든 join() 호출이 “루트”에서 시작합니다
- **[orm]**

  기존 매퍼가 다른 스레드에서 컴파일 중일 때 스레드 충돌을 피하기 위해 mapper() 생성 단계에 동기화를 추가했습니다

  참고: [#613](https://www.sqlalchemy.org/trac/ticket/613)
- **[orm]**

  이름이 같은 두 기본 키 열이 하나의 어트리뷰트로 합쳐지면 Mapper가 경고를 발생시킵니다. 이는 조인에 매핑하거나 상속할 때 자주 발생합니다.
- **[orm]**

  synonym() 프로퍼티가 모든 Query 조인/with_parent 작업에서 완전히 지원됩니다

  참고: [#598](https://www.sqlalchemy.org/trac/ticket/598)
- **[orm]**

  다대다 uselist=False 관계의 항목을 삭제할 때 발생하던 매우 어리석은 버그를 수정했습니다
- **[orm]**

  polymorphic_union에 대한 그 모든 것을 기억하시나요? 조인 테이블 상속에 대한 것 말입니다. 재미있는 사실은… 조인 테이블 상속에는 그것이 사실 필요하지 않으며, outerjoin()을 통해 모든 테이블을 이어 붙이기만 하면 됩니다. 다만 구체(concrete) 테이블이 관련된 경우에는 (조인할 대상이 없으므로) 여전히 UNION이 적용됩니다.
- **[orm]**

  단순한 “outerjoin” 절을 사용하는 다형적 매퍼에 대한 즉시 로드가 더 잘 동작하도록 즉시 로딩을 조금 수정했습니다

### sql

- **[sql]**

  기본 스키마가 아닌 스키마에 있는 테이블에 대한 ForeignKey는 스키마를 명시적으로 지정해야 합니다. 즉 ForeignKey(‘alt_schema.users.id’)와 같습니다
- **[sql]**

  이제 BoundMetaData와 마찬가지로 엔진이나 url을 첫 번째 인수로 하여 MetaData를 생성할 수 있습니다
- **[sql]**

  이제 BoundMetaData는 사용 중단되었으며, MetaData가 직접적인 대체물입니다.
- **[sql]**

  DynamicMetaData의 이름이 ThreadLocalMetaData로 변경되었습니다. DynamicMetaData 이름은 사용 중단되었으며, ThreadLocalMetaData의 별칭이거나 threadlocal=False인 경우 일반 MetaData의 별칭입니다
- **[sql]**

  이름이 같은 열로 구성된 복합 키를 허용하기 위해 복합 기본 키를 키가 없는 집합으로 표현합니다. 이는 Join 안에서 발생합니다. 상속 시나리오에서 올바른 PK를 구성하는 데 도움이 됩니다.
- **[sql]**

  외래 키와 그 밖에 동등하게 취급되는 열을 동일시하여, 조인에서 “올바르고” 가장 최소한의 기본 키 열 집합을 얻는 기능을 개선했습니다. 이 역시 주로 상속 시나리오에서 기본 키 열을 가장 잘 선택하도록 돕기 위한 것입니다.

  참고: [#185](https://www.sqlalchemy.org/trac/ticket/185)
- **[sql]**

  Sequence.create()/drop(), ColumnDefault.execute()에 ‘bind’ 인수를 추가했습니다
- **[sql]**

  리플렉션된 테이블에서 기본 키 열을 포함하여 열의 이름과 다른 “key” 어트리뷰트로 열을 재정의할 수 있습니다

  참고: [#650](https://www.sqlalchemy.org/trac/ticket/650)
- **[sql]**

  결과에 중복된 열 이름이 존재할 때 “모호한 열” 결과 감지를 수정했습니다

  참고: [#657](https://www.sqlalchemy.org/trac/ticket/657)
- **[sql]**

  열을 다른 셀렉터블의 “대응하는” 열과 일치시키는 기능인 “열 타기팅”을 일부 개선했습니다. 이는 주로 복잡한 조인에 매핑하는 ORM의 기능에 영향을 줍니다
- **[sql]**

  MetaData와 모든 SchemaItem은 pickle과 함께 안전하게 사용할 수 있습니다. 느린 테이블 리플렉션을 피클된 파일로 덤프하여 나중에 재사용할 수 있습니다. 언피클한 후 엔진을 메타데이터에 다시 연결하기만 하면 됩니다.

  참고: [#619](https://www.sqlalchemy.org/trac/ticket/619)
- **[sql]**

  max_overflow를 우회할 수 있는 경쟁 상태를 방지하기 위해 QueuePool의 “오버플로” 계산에 뮤텍스를 추가했습니다
- **[sql]**

  올바른 결과를 내도록 복합 select의 그룹화를 수정했습니다. sqlite에서는 일부 경우 깨지지만, 그러한 경우는 어차피 잘못된 결과를 내고 있었습니다. sqlite는 그룹화된 복합 select를 지원하지 않습니다

  참고: [#623](https://www.sqlalchemy.org/trac/ticket/623)
- **[sql]**

  괄호가 올바르게 적용되도록 연산자의 우선순위를 수정했습니다

  참고: [#620](https://www.sqlalchemy.org/trac/ticket/620)
- **[sql]**

  <column>.in_()을 호출하면(즉 인수 없이) “CASE WHEN (<column> IS NULL) THEN NULL ELSE 0 END = 1)”을 반환하므로, 오류를 발생시키는 대신 모든 경우에 NULL 또는 False가 반환됩니다

  참고: [#545](https://www.sqlalchemy.org/trac/ticket/545)
- **[sql]**

  select()의 “where”/”from” 기준이 일반 문자열뿐 아니라 유니코드 문자열도 받도록 수정했습니다. 둘 다 text()로 변환됩니다
- **[sql]**

  column.distinct() 외에 독립적인 distinct() 함수를 추가했습니다

  참고: [#558](https://www.sqlalchemy.org/trac/ticket/558)
- **[sql]**

  result.last_inserted_ids()는 테이블의 기본 키 제약 조건과 크기가 동일한 리스트를 반환해야 합니다. “수동적으로” 생성되어 cursor.lastrowid를 통해 얻을 수 없는 값은 None이 됩니다.
- **[sql]**

  긴 식별자 감지가 최대 식별자 길이에 대해 >= 대신 >를 사용하도록 수정했습니다

  참고: [#589](https://www.sqlalchemy.org/trac/ticket/589)
- **[sql]**

  셀렉터블이 어떤 테이블과, 같은 테이블이 포함된 또 다른 조인을 조인한 것인 경우 selectable.corresponding_column(selectable.c.col)이 selectable.c.col을 반환하지 않던 버그를 수정했습니다. 이는 ORM의 판단을 엉망으로 만들었습니다

  참고: [#593](https://www.sqlalchemy.org/trac/ticket/593)
- **[sql]**

  types.py에 Interval 타입을 추가했습니다

  참고: [#595](https://www.sqlalchemy.org/trac/ticket/595)

### mysql

- **[mysql]**

  연결이 끊어졌음을 의미하는 일부 오류의 포착을 수정했습니다

  참고: [#625](https://www.sqlalchemy.org/trac/ticket/625)
- **[mysql]**

  모듈로 연산자의 이스케이프를 수정했습니다

  참고: [#624](https://www.sqlalchemy.org/trac/ticket/624)
- **[mysql]**

  예약어에 ‘fields’를 추가했습니다

  참고: [#590](https://www.sqlalchemy.org/trac/ticket/590)
- **[mysql]**

  다양한 리플렉션 개선/수정

### sqlite

- **[sqlite]**

  pysqlite1이 너무 오래되었다고 경고할 시간을 갖도록 방언 초기화를 재배치했습니다.
- **[sqlite]**

  sqlite가 다양한 Date/Time/DateTime 열과 섞여 사용되는 datetime/date/time 객체를 더 잘 처리합니다
- **[sqlite]**

  문자열 PK 열 삽입이 OID로 덮어써지지 않습니다

  참고: [#603](https://www.sqlalchemy.org/trac/ticket/603)

### mssql

- **[mssql]**

  pyodbc의 포트 옵션 처리를 수정합니다

  참고: [#634](https://www.sqlalchemy.org/trac/ticket/634)
- **[mssql]**

  이제 identity 열의 시작 값과 증가 값을 리플렉션할 수 있습니다
- **[mssql]**

  pyodbc에서 scope_identity()를 사용하는 것에 대한 예비 지원

### oracle

- **[oracle]**

  datetime 수정: 초 미만 단위의 TIMESTAMP가 동작하도록 했으며, 연/월/일만 있는 types.Date를 지원하는 OracleDate를 추가했습니다

  참고: [#604](https://www.sqlalchemy.org/trac/ticket/604)
- **[oracle]**

  기본값이 True인 방언 플래그 “auto_convert_lobs”를 추가했습니다. typemap이 없었던 경우(즉 텍스트 형태의 execute()가 실행된 경우), 결과 집합에서 감지된 모든 LOB 객체를 OracleBinary로 강제하여 LOB가 자동으로 read()되게 합니다.
- **[oracle]**

  mod 연산자 ‘%’가 MOD를 만들어 냅니다

  참고: [#624](https://www.sqlalchemy.org/trac/ticket/624)
- **[oracle]**

  Python 2.3을 사용할 때 cx_oracle datetime 객체를 Python datetime.datetime으로 변환합니다

  참고: [#542](https://www.sqlalchemy.org/trac/ticket/542)
- **[oracle]**

  Oracle TEXT 타입의 유니코드 변환을 수정했습니다

### misc

- **[ext]**

  이제 딕셔너리 연관 프록시의 순회가 InstrumentedList 방식이 아니라 딕셔너리 방식입니다(예: 값 대신 키를 순회)
- **[ext]**

  연관 프록시가 더 이상 원본 컬렉션에 강하게 바인딩되지 않으며, 대신 썽크(thunk)로 생성됩니다

  참고: [#597](https://www.sqlalchemy.org/trac/ticket/597)
- **[ext]**

  assignmapper에 selectone_by()를 추가했습니다
- **[postgres]**

  모듈로 연산자의 이스케이프를 수정했습니다

  참고: [#624](https://www.sqlalchemy.org/trac/ticket/624)
- **[postgres]**

  도메인 리플렉션에 대한 지원을 추가했습니다

  참고: [#570](https://www.sqlalchemy.org/trac/ticket/570)
- **[postgres]**

  리플렉션 중 누락된 타입은 오류를 발생시키는 대신 Null 타입으로 해석됩니다
- **[postgres]**

  위 “스키마”의 수정은 다른 스키마의 테이블에서 public 스키마 테이블로 향하는 외래 키의 리플렉션을 수정합니다

## 0.3.8

릴리스: Sat Jun 02 2007

### orm

- **[orm]**

  Query에 “조인 지점”을 시작 매퍼로 되돌리는 reset_joinpoint() 메서드를 추가했습니다. 0.4에서는 모든 경우에 “조인 지점”을 재설정하도록 join()의 동작이 변경되므로 이는 임시 메서드입니다. 상위 호환을 위해 여러 관계에 걸친 조인은 단일 join(), 즉 join([‘a’, ‘b’, ‘c’])를 사용하여 지정하도록 하세요.
- **[orm]**

  추가 매퍼 하나 또는 추가 열 하나를 넘으면 처리하지 못하던 query.instances()의 버그를 수정했습니다.
- **[orm]**

  ”delete-orphan”이 더 이상 “delete”를 함의하지 않습니다. 이 두 작업의 동작을 분리하려는 노력이 계속되고 있습니다.
- **[orm]**

  다대다 관계가 연관 테이블의 삭제 작업에 대한 바인드 매개변수의 타입을 올바르게 설정합니다
- **[orm]**

  다대다 관계가 삭제 작업으로 연관 테이블에서 삭제된 행 수가 예상 결과와 일치하는지 확인합니다
- **[orm]**

  session.get()과 session.load()가 **kwargs를 query로 전달합니다
- **[orm]**

  원래의 polymorphic_union을 상관 서브쿼리에 포함할 수 있도록 다형적 쿼리를 수정합니다

  참고: [#577](https://www.sqlalchemy.org/trac/ticket/577)
- **[orm]**

  다대다 관계와 함께 사용하는 select_by(<propname>=<object instance>) 방식의 조인을 수정합니다. 이 버그는 r2556에서 도입되었습니다
- **[orm]**

  mapper()의 “primary_key” 인수가 “다형적” 매퍼로 전달됩니다. 이 리스트의 기본 키 열은 매퍼의 로컬 테이블의 것으로 정규화됩니다.
- **[orm]**

  0.3.7에서 제거되었던, sa.orm.strategies 로거에서의 “lazy loading clause” 로깅을 복원했습니다
- **[orm]**

  select() 문에 매핑된 매퍼의 프로퍼티를 즉시 로딩하는 지원을 개선했습니다. 즉 즉시 로더가 LEFT OUTER JOIN을 붙일 올바른 셀렉터블을 더 잘 찾습니다.

### sql

- **[sql]**

  _Label 클래스가 compare_self를 재정의하여 최종 객체를 반환합니다. 즉 someexpr.label(‘foo’) == 5라고 하면 올바른 “someexpr == 5”를 만들어 냅니다.
- **[sql]**

  _Label이 “_hide_froms()”를 전파하여 스칼라 select가 FROM 절과 관련하여 더 올바르게 동작합니다 #574
- **[sql]**

  oid_column을 order by로 사용할 때의 긴 이름 생성을 수정합니다(oid는 매퍼 쿼리에서 많이 사용됩니다)
- **[sql]**

  ResultProxy의 속도가 크게 개선되었습니다. TypeEngine 방언 구현을 미리 캐시하고 열마다 함수 호출을 절약합니다
- **[sql]**

  새로운 _Grouping 구성 요소를 통해 절에 괄호가 적용됩니다. 연산자 우선순위를 사용하여 더 지능적으로 절에 괄호를 적용하고, 절을 더 깔끔하게 중첩합니다(다른 절 안에 놓인 절을 변경하지 않습니다. 즉 ‘parens’ 플래그가 없습니다)
- **[sql]**

  func.<foo>처럼 동작하지만 괄호를 추가하지 않는 ‘modifier’ 키워드를 추가했습니다. 예: select([modifier.DISTINCT(…)]) 등
- **[sql]**

  ”UNION의 일부인 select에는 group by를 사용할 수 없음” 제한을 제거했습니다

  참고: [#578](https://www.sqlalchemy.org/trac/ticket/578)

### mysql

- **[mysql]**

  이제 거의 모든 MySQL 열 타입이 선언과 리플렉션에서 지원됩니다. NCHAR, NVARCHAR, VARBINARY, TINYBLOB, LONGBLOB, YEAR를 추가했습니다
- **[mysql]**

  이제 sqltypes.Binary 통과 처리가 항상 BLOB을 만들어 매우 오래된 데이터베이스 버전에서의 문제를 피합니다
- **[mysql]**

  열 수준의 CHARACTER SET 및 COLLATE 선언과 ASCII, UNICODE, NATIONAL, BINARY 약식 표기를 지원합니다.

### misc

- **[engines]**

  Connection에 detach()를 추가했습니다. 기반 DBAPI 연결을 풀에서 분리하여, 풀이 재사용하는 대신 역참조/close() 시 닫히게 합니다.
- **[engines]**

  Connection에 invalidate()를 추가했습니다. Connection과 그 기반 DBAPI 연결을 즉시 무효화합니다.
- **[firebird]**

  최대 식별자 길이를 31로 설정했습니다
- **[firebird]**

  티켓 #370으로 인해 supports_sane_rowcount()를 False로 설정했습니다. versioned_id_col 기능은 FB에서 동작하지 않습니다.
- **[firebird]**

  일부 실행 관련 수정
- **[firebird]**

  리스트, 딕셔너리, 집합 기반 관계 컬렉션에 대한 완전한 프록시를 구현하는 새로운 연관 프록시 구현
- **[firebird]**

  객체 어트리뷰트를 리스트에서 그 객체의 위치와 동기화하는 사용자 지정 리스트 클래스 orderinglist를 추가했습니다
- **[firebird]**

  select() 중에 자신을 우회하지 않도록 SelectResultsExt를 조금 수정했습니다.
- **[firebird]**

  assignmapper에 filter(), filter_by()를 추가했습니다

## 0.3.7

릴리스: Sun Apr 29 2007

### orm

- **[orm]**

  options(eagerload())를 사용한 후, 이후의 쿼리에 즉시 로딩이 적용되지 않더라도 매퍼가 이후의 모든 LIMIT/OFFSET/DISTINCT 쿼리에 항상 쿼리 “감싸기” 동작을 적용하던 심각한 문제를 수정했습니다.
- **[orm]**

  query.with_parent(someinstance) 메서드를 추가했습니다. 상위 인스턴스의 지연 조인 기준을 사용하여 대상 인스턴스를 검색합니다. 원하는 관계를 특정하기 위해 선택적인 문자열 “property”를 받습니다. 정적 버전인 Query.query_from_parent(instance, property)도 추가합니다.

  참고: [#541](https://www.sqlalchemy.org/trac/ticket/541)
- **[orm]**

  with_parent와 비슷한 방식을 사용하도록 query.XXX_by(someprop=someinstance) 쿼리를 개선했습니다. 즉 원격 인스턴스의 테이블이 SQL에 추가되지 않게 하는 “지연” 절을 사용하여 더 복잡한 조건을 가능하게 합니다

  참고: [#554](https://www.sqlalchemy.org/trac/ticket/554)
- **[orm]**

  query에 집계의 생성적 버전, 즉 sum(), avg() 등을 추가했습니다. query.apply_max(), apply_sum() 등을 통해 사용합니다. #552
- **[orm]**

  distinct()나 distinct=True를 join() 및 이와 비슷한 것과 조합하여 사용하는 것을 수정합니다
- **[orm]**

  레이블/바인드 매개변수 이름 생성에 맞추어, 즉시 로더는 md5 해시를 사용하여 자신이 만드는 별칭에 결정적인 이름을 생성합니다.
- **[orm]**

  ”set”/ “sets.Set” 클래스나 서브클래스를 지정할 때의 사용자 지정 컬렉션 클래스를 개선/수정했습니다(지연 로드 중에 이들에서 여전히 append() 메서드를 찾고 있었습니다)
- **[orm]**

  임의의 열 표현식을 매퍼의 프로퍼티로 강제로 추가하는 옛 “column_property()” ORM 함수(예전에는 “column()”이라고 했음)를 복원했으며, 특히 매핑된 셀렉터블에 없는 표현식에 사용합니다. 이를 통해 모든 종류의 “스칼라 표현식”을 관계로 추가할 수 있습니다(다만 즉시 로드와 관련한 문제가 있습니다).
- **[orm]**

  다형적 매퍼를 대상으로 하는 다대다 관계를 수정합니다

  참고: [#533](https://www.sqlalchemy.org/trac/ticket/533)
- **[orm]**

  session.merge()와 이를 entity_name과 함께 사용하는 것에 진전이 있습니다

  참고: [#543](https://www.sqlalchemy.org/trac/ticket/543)
- **[orm]**

  상속 매퍼 간의 관계에 대한 통상적인 조정으로, 이번에는 조인 조건이 슈퍼클래스의 테이블에서 오는 서브클래스 매퍼에 대한 relation()을 설정합니다

### sql

- **[sql]**

  결과 집합 열의 keys()가 소문자로 변환되지 않고 cursor.description에 표현된 그대로 반환됩니다. 이로 인해 oracle에서는 열 이름이 모두 대문자가 된다는 점에 유의하세요.
- **[sql]**

  유니코드 테이블 이름, 열 이름, SQL 문을 지원할 수 있는 데이터베이스에 대해 예비 지원을 추가했습니다. 지금까지 sqlite와 postgres에서 동작합니다. MySQL은 has_table() 함수가 동작하지 않는 것을 제외하면 *대체로* 동작합니다. 리플렉션도 동작합니다.
- **[sql]**

  이제 Unicode 타입은 모든 “convert_unicode” 로직을 담고 있는 String의 직접 서브클래스입니다. 이는 MS-SQL과 같은 DB에서 발생하는 다양한 유니코드 상황을 더 잘 처리하는 데 도움이 되며, Unicode 데이터 타입의 서브클래싱을 허용합니다.

  참고: [#522](https://www.sqlalchemy.org/trac/ticket/522)
- **[sql]**

  이제 바인드 매개변수 등의 ClauseElement를 in_() 절에서 사용할 수 있습니다. #476
- **[sql]**

  CompareMixin 요소에 대한 역방향 연산자가 구현되어 “5 + somecolumn”과 같은 표현식 등을 사용할 수 있습니다. #474
- **[sql]**

  이제 update()와 delete()의 “where” 기준은 포함된 select() 문을 갱신되거나 삭제되는 테이블에 대해 상관시킵니다. 이는 중첩된 select() 문의 상관과 동일하게 동작하며, 포함된 select()의 correlate=False 플래그로 비활성화할 수 있습니다.
- **[sql]**

  이제 열 레이블이 컴파일 단계에서 생성되므로 그 길이는 방언에 따라 달라집니다. 따라서 oracle에서 30자로 잘리는 레이블은 postgres에서 63자까지 나갑니다. 또한 실제 레이블 이름이 항상 상위 Selectable의 접근자로 연결되므로 “잘린” 레이블 이름을 의식할 필요가 없습니다.

  참고: [#512](https://www.sqlalchemy.org/trac/ticket/512)
- **[sql]**

  이제 열 레이블과 바인드 매개변수의 “잘라내기”도 컴파일되는 전체 문 안에서의 순서를 기준으로 결정적인 이름을 생성합니다. 이는 같은 문이 애플리케이션을 재시작해도 같은 문자열을 만들어 내어 DB 쿼리 계획 캐싱이 더 잘 동작하게 됨을 의미합니다.
- **[sql]**

  서브쿼리를 사용할 때 생성되는 “미니” 열 레이블은 “foo.id”가 “id”와 동등함을 이해하지 못하는 SQLite의 결함 있는 동작을 우회하기 위한 것으로, 이제 이름 있는 해당 열이 select되는 경우에만 생성됩니다(의 일부)

  참고: [#513](https://www.sqlalchemy.org/trac/ticket/513)
- **[sql]**

  ColumnElement의 label() 메서드가 기반 요소의 TypeEngine을 레이블로 올바르게 전파합니다. 여기에는 scalar=True인 select() 문에서 생성된 label()도 포함됩니다.
- **[sql]**

  MS-SQL이 쿼리가 서브쿼리인지를 더 잘 감지하며, 이 경우 ORDER BY 구를 생성하지 않아야 함을 압니다

  참고: [#513](https://www.sqlalchemy.org/trac/ticket/513)
- **[sql]**

  대부분의 dbapi에서 fetchmany()의 “size” 인수가 위치 인수인 것에 대한 수정

  참고: [#505](https://www.sqlalchemy.org/trac/ticket/505)
- **[sql]**

  func.<something>에 None을 인수로 보내면 NULL 인수를 만들어 냅니다
- **[sql]**

  **kwargs와의 호환을 위해 유니코드 URL의 쿼리 문자열 키가 ascii로 인코딩됩니다
- **[sql]**

  위치 매개변수에 리스트뿐 아니라 튜플도 지원하도록 원시 execute() 변경을 약간 조정합니다

  참고: [#523](https://www.sqlalchemy.org/trac/ticket/523)
- **[sql]**

  첫 번째 WHEN 조건의 타입을 case 문의 반환 타입으로 전파하도록 case() 구성 요소를 수정합니다

### extensions

- **[extensions]**

  여러 AssociationProxy 객체를 하나의 연관 컬렉션에 연결할 수 있도록 AssociationProxy를 크게 수정했습니다.
- **[extensions]**

  assign_mapper가 메서드의 이름을 키(즉 __name__)에 따라 지정합니다 #551

### mysql

- **[mysql]**

  URL 쿼리 문자열 안에 “ssl_” 접두사를 붙여 인라인으로 지정한 SSL 인수를 지원합니다. [terjeros@gmail](mailto:terjeros%40gmail).com님 제공.
- **[mysql] [<schemaname>]**

  mysql은 테이블이 존재하는지 확인하기 위해 “DESCRIBE.<tablename>”을 사용하고, 테이블이 존재하지 않으면 예외를 포착합니다. 이는 스키마 이름뿐 아니라 유니코드 테이블 이름도 지원합니다. MySQL5에서 테스트했지만 4.1 시리즈에서도 동작할 것입니다. (#557)

### sqlite

- **[sqlite]**

  sqlite가 UNIQUE 인덱스를 기본 키의 일부로 리플렉션하던 어리석은 동작(?!)을 제거했습니다

### mssql

- **[mssql]**

  이제 pyodbc가 MSSQL의 기본 권장 DB-API이며, 특정 모듈을 요청하지 않으면 모듈 탐색 시 가장 먼저 로드됩니다.
- **[mssql]**

  이제 @@IDENTITY 대신 @@SCOPE_IDENTITY가 사용됩니다. 이 동작은 engine_connect “use_scope_identity” 키워드 매개변수로 재정의할 수 있으며, 이는 dburi에도 지정할 수 있습니다.

### oracle

- **[oracle]**

  LIMIT/OFFSET이 있는 동일한 SELECT 객체를 연속으로 컴파일할 수 있도록 조금 수정했습니다. oracle 방언은 ROW_NUMBER OVER를 갖도록 객체를 수정해야 하는데, 연속된 컴파일에서 전체 단계를 수행하지 않고 있었습니다.

### misc

- **[engines]**

  경고를 발생시키는 데 (로깅 대신) warnings 모듈을 사용합니다
- **[engines]**

  모든 엔진에 걸쳐 DBAPI 임포트 전략을 정리했습니다

  참고: [#480](https://www.sqlalchemy.org/trac/ticket/480)
- **[engines]**

  복잡성과 코드 경로의 수를 줄이는 엔진 내부 리팩터링입니다. 방언이 커서 처리와 결과 집합을 더 제어할 수 있도록 ExecutionContext 안에 더 많은 상태를 둡니다. ResultProxy는 완전히 리팩터링되었으며, 서로 다른 목적에 사용되는 두 가지 버전의 “버퍼링된” 결과 집합도 갖습니다.
- **[engines]**

  postgres에서 서버 측 커서 지원이 완전히 동작합니다.

  참고: [#514](https://www.sqlalchemy.org/trac/ticket/514)
- **[engines]**

  기반 데이터베이스를 잃은 연결을 자동으로 무효화하는 프레임워크를, 해당 데이터베이스의 연결 끊김 관련 오류 메시지에 대응하는 예외를 방언별로 감지하는 방식으로 개선했습니다. 또한 “연결이 더 이상 열려 있지 않음” 상태가 감지되면 연결 풀 전체를 버리고 새 인스턴스로 교체합니다. #516
- **[engines]**

  sqlalchemy.databases 안의 방언이 setuptools 엔트리포인트가 됩니다. 내장 데이터베이스 방언의 로딩은 항상 그랬듯이 동일하게 동작하지만, 찾을 수 없으면 pkg_resources로 외부 모듈을 로드하려고 시도합니다

  참고: [#521](https://www.sqlalchemy.org/trac/ticket/521)
- **[engines]**

  Engine은 create_engine()에서 사용하는 url.URL 객체를 참조하는 “url” 어트리뷰트를 갖습니다.
- **[informix]**

  informix 지원이 추가되었습니다! 엄청난 노력을 기울여 주신 James Zhang님 제공.

## 0.3.6

릴리스: Fri Mar 23 2007

### orm

- **[orm]**

  SelectResults 확장의 전체 기능이 Query에서 사용할 수 있는 새로운 메서드 모음으로 병합되었습니다. 이 메서드들은 모두 “생성적” 동작을 제공하며, Query가 복사되고 추가 기준이 더해진 새 Query가 반환됩니다. 새 메서드는 다음과 같습니다.

  > - filter() - 쿼리에 select 기준을 적용합니다
  > - filter_by() - 쿼리에 “by” 방식의 기준을 적용합니다
  > - avg() - 주어진 열에 대한 avg() 함수를 반환합니다
  > - join() - 프로퍼티로(또는 프로퍼티 리스트에 걸쳐) 조인합니다
  > - outerjoin() - join()과 같지만 LEFT OUTER JOIN을 사용합니다
  > - limit()/offset() - LIMIT/OFFSET 범위 기반 접근을 적용하며, 다음은 limit/offset을 적용합니다: session.query(Foo)[3:5]
  > - distinct() - DISTINCT를 적용합니다
  > - list() - 기준을 평가하고 결과를 반환합니다

  Query의 API에 호환되지 않는 변경은 없으며 사용 중단된 메서드도 없습니다. select(), select_by(), get(), get_by()와 같은 기존 메서드는 모두 항상 그랬듯이 쿼리를 즉시 실행하고 결과를 반환합니다. join_to()/join_via()도 여전히 있지만 생성적 join()/outerjoin() 메서드가 더 사용하기 쉽습니다.
- **[orm]**

  이제 instances()에 여러 매퍼를 사용할 때의 반환 값은 요청된 매퍼 리스트의 카테시안 곱이며, 튜플의 리스트로 표현됩니다. 이는 문서화된 동작에 해당합니다. 인스턴스들이 올바르게 짝지어지도록 이 기능을 사용할 때는 “고유화”가 비활성화됩니다.
- **[orm]**

  Query에 add_entity()와 add_column() 생성적 메서드가 있습니다. 이들은 주어진 매퍼/클래스 또는 ColumnElement를 컴파일 시점에 쿼리에 추가하고 instances() 메서드에 적용합니다. 합리적인 조인 조건을 구성하는 것은 사용자의 책임입니다(그렇지 않으면 전체 카테시안 곱을 얻을 수 있습니다). 결과 집합은 고유화되지 않은 튜플의 리스트입니다.
- **[orm]**

  instances()의 *args에 문자열과 열도 전달할 수 있으며, 정확히 그 결과 열이 결과 튜플의 일부가 됩니다.
- **[orm]**

  전체 select() 구성 요소를 query.select()(어차피 동작했음)뿐 아니라 query.selectfirst(), query.selectone()에도 전달할 수 있으며, 있는 그대로 사용됩니다(즉 쿼리가 컴파일되지 않습니다). 결과를 instances()에 전달하는 것과 비슷하게 동작합니다.
- **[orm]**

  다음에 예시된 것과 같은 중복 열의 가능성을 해결하기 위해, 즉시 로딩은 즉시 로더 자체가 아닌 다른 것이 select 문에 넣은 “order by” 절에 “별칭을 붙이지” 않습니다. 하지만 이는 Query.select()의 “order by”에 넣는 열에 더 주의해야 하며, 기준에서 열을 명시적으로 지정했는지 확인해야 함을 의미합니다(즉 즉시 로더가 열을 추가해 주는 것에 의존할 수 없습니다)

  참고: [#495](https://www.sqlalchemy.org/trac/ticket/495)
- **[orm]**

  Session에 편리한 다용도 “identity_key()” 메서드를 추가하여 기본 키 값, 인스턴스, 행에 대한 아이덴티티 키를 생성할 수 있게 했습니다. Daniel Miller님 제공
- **[orm]**

  작업의 “backref” 쪽에서 발생하는 작업에 대해서도 다대다 테이블이 올바르게 처리됩니다

  참고: [#249](https://www.sqlalchemy.org/trac/ticket/249)
- **[orm]**

  ”refresh-expire” 캐스케이드를 추가했습니다. refresh()와 expire() 호출이 관계를 따라 전파될 수 있게 합니다.

  참고: [#492](https://www.sqlalchemy.org/trac/ticket/492)
- **[orm]**

  다형적 매퍼에 대한 다대일 관계에서의 올바른 지연 절 생성을 포함하여 다형적 관계를 추가로 수정했습니다. “방향” 감지에 대한 수정과, 다형적 유니언에 속하는 열과 그렇지 않은 열을 더 구체적으로 지정하는 것도 포함됩니다.

  참고: [#493](https://www.sqlalchemy.org/trac/ticket/493)
- **[orm]**

  관계의 상위/하위 매핑의 상위가 아닌 다른 테이블을 조인 조건으로 끌어오기 위해 “viewonly=True”를 사용할 때의 관계 계산을 일부 수정했습니다
- **[orm]**

  순환 안의 일부 객체가 실제로는 플러시의 일부가 아닐 때, 순환 체인 밖의 다른 인스턴스에 대한 참조를 포함하는 순환 참조 관계에서의 플러시를 수정했습니다
- **[orm]**

  ”B의 컬렉션을 가진 객체 A를 플러시하는데 컬렉션에 C를 넣은” 오류 조건에 대한 적극적인 검사를 넣었습니다. B의 매퍼가 다형적으로 로드하지 않는 한 **C가 B의 서브클래스인 경우에도** 마찬가지입니다. 그렇지 않으면 컬렉션은 나중에 “C”여야 할 것을 “B”로 로드하며(다형적이지 않으므로), 이는 양방향 관계에서 문제를 일으킵니다(즉 C는 자신의 A를 갖지만 A의 backref는 이를 타입 “B”의 다른 인스턴스로 지연 로드합니다). 이 검사는 문제없이 이렇게 하고 있던 일부 사용자를 곤란하게 할 것이므로, 오류 메시지는 이 검사를 비활성화하는 “enable_typechecks=False” 플래그도 안내합니다. 하지만 특히 양방향 관계는 이 검사 없이는 취약해진다는 점에 유의하세요.

  참고: [#500](https://www.sqlalchemy.org/trac/ticket/500)

### sql

- **[sql]**

  이제 bindparam() 이름을 반복할 수 있습니다! 하나의 문에서 같은 이름으로 서로 다른 두 bindparam()을 지정하면 키가 공유됩니다. 적절한 위치/이름 인수는 컴파일 시점에 변환됩니다. 이름이 충돌하는 바인드 매개변수에 “별칭을 붙이는” 이전 동작을 원하면 “unique=True”를 지정하세요. 이 옵션은 자동 생성된 (값 기반) 모든 바인드 매개변수에 여전히 내부적으로 사용됩니다.
- **[sql]**

  bindparam()이나 literal()을 통해 바인드 매개변수를 열 절로 사용하는 것을 약간 더 잘 지원합니다. 즉 select([literal(‘foo’)])와 같습니다
- **[sql]**

  MetaData는 생성자의 “url” 또는 “engine” kwargs를 통해, 또는 connect() 메서드를 사용하여 엔진에 바인딩할 수 있습니다. BoundMetaData는 engine_or_url 매개변수가 필수라는 점을 제외하면 MetaData와 동일합니다. DynamicMetaData도 같으며 기본적으로 스레드 로컬 연결을 제공합니다.
- **[sql]**

  exists()를 WHERE 절에서뿐 아니라 독립적인 셀렉터블로도 사용할 수 있게 됩니다. 즉 exists([columns], criterion).select()와 같습니다
- **[sql]**

  상관 서브쿼리가 ORDER BY, GROUP BY 안에서 동작합니다
- **[sql]**

  명시적 연결을 사용한 함수 실행, 즉 conn.execute(func.dosomething())을 수정했습니다
- **[sql]**

  select()의 use_labels 플래그는 리터럴 텍스트 열 요소에 대해 레이블을 자동으로 생성하지 않습니다. 텍스트에 대해 어떤 가정도 할 수 없기 때문입니다. 리터럴 열의 레이블을 만들려면 “somecol AS somelabel”이라고 하거나 literal_column(“somecol”).label(“somelabel”)을 사용할 수 있습니다
- **[sql]**

  리터럴 열이 셀렉터블의 열 컬렉션으로 “프록시”될 때 따옴표가 적용되지 않습니다(is_literal 플래그가 전파됩니다). 리터럴 열은 literal_column(“somestring”)을 통해 지정합니다.
- **[sql]**

  Join.select()에 “fold_equivalents” 불리언 인수를 추가했습니다. 이는 조인 조건을 바탕으로 동등하다고 알려진 ‘중복’ 열을 결과 열 절에서 제거합니다. 중복된 열 이름이 있으면 Postgres가 불평하는 조인의 서브쿼리를 구성할 때 매우 유용합니다.
- **[sql]**

  ForeignKeyConstraint의 use_alter 플래그를 수정했습니다

  참고: [#503](https://www.sqlalchemy.org/trac/ticket/503)
- **[sql]**

  topological.py에서 2.4 전용인 “reversed”의 사용을 수정했습니다

  참고: [#506](https://www.sqlalchemy.org/trac/ticket/506)
- **[sql]**

  해커를 위한 내용으로, visitor.traverse(item) 메서드를 사용하여 항목의 순회를 ClauseVisitor 자체가 제어하도록 ClauseElement와 SchemaItem의 “visitor” 시스템을 리팩터링했습니다. accept_visitor() 메서드를 여전히 직접 호출할 수 있지만 하위 항목을 순회하지는 않습니다. 이제 ClauseElement/SchemaItem은 각 상위 객체의 하위 요소 컬렉션을 반환하는 구성 가능한 get_children() 메서드를 갖습니다. 이를 통해 항목의 전체 순회가 명확하고 모호하지 않게 되며(로깅도 가능), 순회를 쉽게 제한할 수 있습니다(적절한 get_children() 메서드가 인식하는 플래그를 전달하기만 하면 됩니다).

  참고: [#501](https://www.sqlalchemy.org/trac/ticket/501)
- **[sql]**

  이제 case 문의 “else_” 매개변수를 0으로 설정했을 때 올바르게 동작합니다.

### extensions

- **[extensions]**

  이제 SelectResults의 options() 메서드가 나머지 SelectResults 메서드처럼 “생성적으로” 구현됩니다. 하지만 어차피 이제는 그냥 Query를 사용하게 될 것입니다.

  참고: [#472](https://www.sqlalchemy.org/trac/ticket/472)
- **[extensions]**

  assignmapper가 query() 메서드를 추가합니다. 이는 Query의 모든 새로운 생성적 메서드로 이동하는 데 도움이 됩니다.

### mysql

- **[mysql]**

  잘 알려지지 않은 타입(MS 4.0의 “varchar() binary” 등)의 리플렉션을 돕기 위해 MSString에 포괄적인 **kwargs를 추가했습니다
- **[mysql]**

  types.TIMESTAMP를 사용할 때 적용되는 명시적인 MSTimeStamp 타입을 추가했습니다.

### oracle

- **[oracle]**

  모든 크기의 입력에 대해 바이너리가 동작하도록 했습니다! cx_oracle은 잘 동작하며, setinputsizes에 BLOB이 아니라 BINARY를 전달하고 있었던 제 잘못이었습니다(단위 테스트에서는 입력 크기를 설정하지도 않았습니다).
- **[oracle]**

  별도의 변경 집합에서 CLOB 읽기/쓰기도 수정했습니다.
- **[oracle]**

  Oracle에서 auto_setinputsizes의 기본값이 True가 되었으며, 잘못된 타입을 부적절하게 전파하던 경우를 수정했습니다.

### misc

- **[ms-sql]**

  **DATE 열 타입에서 초 입력을 제거했습니다(아마도**
    시간을 아예 제거해야 할 것입니다)
- **[ms-sql]**

  float 필드의 null 값이 더 이상 오류를 발생시키지 않습니다
- **[ms-sql]**

  이제 OFFSET이 있는 LIMIT가 오류를 발생시킵니다(MS-SQL은 OFFSET을 지원하지 않습니다)
- **[ms-sql]**

  크기가 지정되지 않은 큰 문자열 필드에 TEXT 대신 MSSQL 타입 VARCHAR(max)를 사용하는 기능을 추가했습니다. 켜려면 새로운 “text_as_varchar”를 사용하세요.

  참고: [#509](https://www.sqlalchemy.org/trac/ticket/509)
- **[ms-sql]**

  MS-SQL이 이 사용을 금지하므로, 이제 서브쿼리에서 LIMIT가 없는 ORDER BY 절이 제거됩니다
- **[ms-sql]**

  모듈 임포트 코드를 정리했습니다. DB-API 모듈을 지정할 수 있으며, 모듈 우선순위의 순서가 더 명시적입니다.

  참고: [#480](https://www.sqlalchemy.org/trac/ticket/480)

## 0.3.5

릴리스: Thu Feb 22 2007

### orm

- **[orm] [bugs]**

  관계 계산을 다시 한번 리팩터링했습니다. 매퍼, 특히 다형적 매퍼에서/로/사이의 관계와 Query, SelectResults에서의 사용에 대해 더 정확한 ORM 동작을 가능하게 합니다. 티켓은 다음을 포함합니다: ,,.

  참고: [#439](https://www.sqlalchemy.org/trac/ticket/439), [#441](https://www.sqlalchemy.org/trac/ticket/441), [#448](https://www.sqlalchemy.org/trac/ticket/448)
- **[orm] [bugs]**

  클래스에 사용자 지정 컬렉션을 지정하는 사용 중단된 방법을 제거했습니다. 이제 “collection_class” 옵션을 사용해야 합니다. 이제 “options” 메서드를 패치하는 assign_mapper()를 “options”라는 이름의 관계와 함께 사용할 때 이전 방식이 충돌을 일으키기 시작했습니다. (관계가 몽키 패치된 assign_mapper 메서드보다 우선합니다).
- **[orm] [bugs]**

  extension() 쿼리 옵션이 Mapper._instance() 메서드로 전파되어 로딩과 관련된 모든 메서드가 호출됩니다

  참고: [#454](https://www.sqlalchemy.org/trac/ticket/454)
- **[orm] [bugs]**

  상속하는 매퍼에 대한 즉시 관계가, 관계에 대해 반환된 행이 없어도 실패하지 않습니다.
- **[orm] [bugs]**

  여러 하위 클래스에 대한 즉시 관계의 로딩 버그를 수정했습니다

  참고: [#486](https://www.sqlalchemy.org/trac/ticket/486)
- **[orm] [bugs]**

  매우 큰 위상 정렬을 수정합니다. ants.aasma at gmail님 제공

  참고: [#423](https://www.sqlalchemy.org/trac/ticket/423)
- **[orm] [bugs]**

  즉시 로딩이 특히 다형적 매퍼 사이의 “자기 참조” 관계를 감지하는 데 약간 더 엄격해졌습니다. 그 결과 지연 로딩으로의 “즉시 로딩 격하(eager degrade)”가 발생합니다.
- **[orm] [bugs]**

  query.select()의 “where” 기준에 포함된 복잡한 쿼리에 대한 지원을 개선했습니다

  참고: [#449](https://www.sqlalchemy.org/trac/ticket/449)
- **[orm] [bugs]**

  eagerload(), lazyload(), deferred()와 같은 매퍼 옵션이 “synonym()” 관계에서 동작합니다

  참고: [#485](https://www.sqlalchemy.org/trac/ticket/485)
- **[orm] [bugs]**

  캐스케이드 작업이 삭제된 컬렉션 항목을 캐스케이드에 잘못 포함하던 버그를 수정했습니다

  참고: [#445](https://www.sqlalchemy.org/trac/ticket/445)
- **[orm] [bugs]**

  일대다 하위 항목이 단일 작업 단위 안에서 새 상위로 이동될 때 발생하던 관계 삭제 오류를 수정했습니다

  참고: [#478](https://www.sqlalchemy.org/trac/ticket/478)
- **[orm] [bugs]**

  하위 항목의 단일 열이 PK/FK인 상위/하위에서, 수동으로 삭제하거나 “delete-orphan” 없이 “delete” 캐스케이드를 사용하면 “blank out the primary key” 오류를 발생시키던 관계 삭제 오류를 수정했습니다
- **[orm] [bugs]**

  PK 열 어트리뷰트만 설정되었을 때 로드 작업이 실수로 발생하지 않도록 deferred를 수정합니다
- **[orm] [enhancements]**

  mapper에 foreign_keys 인수를 구현했습니다. primaryjoin/secondaryjoin 인수와 함께 사용하여 Table 인스턴스에 정의된 외래 키를 지정/재정의합니다.

  참고: [#385](https://www.sqlalchemy.org/trac/ticket/385)
- **[orm] [enhancements]**

  contains_eager(‘foo’)가 자동으로 eagerload(‘foo’)를 함의합니다
- **[orm] [enhancements]**

  contains_eager()에 “alias” 인수를 추가했습니다. 즉시 로드되는 하위 항목에 대해 쿼리에서 사용된 별칭의 문자열 이름 또는 Alias 인스턴스를 지정하는 데 사용합니다. “decorator”보다 사용하기 쉽습니다
- **[orm] [enhancements]**

  결과 집합을 매핑된 테이블의 별칭에 매핑하기 위한 “contains_alias()” 옵션을 추가했습니다
- **[orm] [enhancements]**

  SessionTransaction에서 py2.5 “with” 문에 대한 지원을 추가했습니다

  참고: [#468](https://www.sqlalchemy.org/trac/ticket/468)

### sql

- **[sql]**

  이제 “case_sensitive”의 값은 명시적으로 False로 설정하지 않는 한 식별자의 대소문자와 관계없이 기본적으로 True입니다. 객체에 대소문자가 섞인 다른 레이블이 붙을 수 있는데, “case_sensitive=False”를 전파하면 이것이 깨지기 때문입니다. 레이블과 “가짜” 열 객체를 사용할 때의 따옴표 처리도 추가로 수정했습니다
- **[sql]**

  ClauseElement에 “supports_execution()” 메서드를 추가하여, 개별 절 종류가 실행에 적합한지를 표현할 수 있게 했습니다. 예를 들어 “select”는 실행할 수 있지만 “Table”이나 “Join”은 실행할 수 없습니다.
- **[sql]**

  엔진과 연결에서 단순 텍스트 execute()로의 인수 전달을 수정했습니다. 위치 인수에는 *args나 리스트 인스턴스를, 이름 있는 인수에는 **kwargs나 딕셔너리 인스턴스를, executemany()를 호출하려면 리스트나 딕셔너리의 리스트를 처리할 수 있습니다
- **[sql]**

  유니코드 또는 문자열 URL을 받도록 BoundMetaData를 조금 수정했습니다
- **[sql]**

  이름 있는 PrimaryKeyConstraint 생성을 수정했습니다. andrija at gmail님 제공

  참고: [#466](https://www.sqlalchemy.org/trac/ticket/466)
- **[sql]**

  열의 CHECK 제약 조건 생성을 수정했습니다

  참고: [#464](https://www.sqlalchemy.org/trac/ticket/464)
- **[sql]**

  열과 테이블 수준의 Constraint를 전파하도록 tometadata() 작업을 수정합니다

### extensions

- **[extensions]**

  SelectResults에 distinct() 메서드를 추가했습니다. 일반적으로 count()를 사용할 때만 차이가 있을 것입니다.
- **[extensions]**

  query.options()와 동등한 options() 메서드를 SelectResults에 추가했습니다

  참고: [#472](https://www.sqlalchemy.org/trac/ticket/472)
- **[extensions]**

  ActiveMapper에 선택적인 __table_opts__ 딕셔너리를 추가했으며, kw 옵션을 Table 객체에 전달합니다

  참고: [#462](https://www.sqlalchemy.org/trac/ticket/462)
- **[extensions]**

  assign_mapper에 selectfirst(), selectfirst_by()를 추가했습니다

  참고: [#467](https://www.sqlalchemy.org/trac/ticket/467)

### mysql

- **[mysql]**

  ”show variables like” 문에 대해 array() 타입을 반환할 수 있는 오래된 DB의 리플렉션을 수정합니다

### mssql

- **[mssql]**

  pyodbc에 대한 예비 지원(야호!)

  참고: [#419](https://www.sqlalchemy.org/trac/ticket/419)
- **[mssql]**

  NVARCHAR 타입에 대한 더 나은 지원을 추가했습니다

  참고: [#298](https://www.sqlalchemy.org/trac/ticket/298)
- **[mssql]**

  pymssql의 커밋 로직 수정
- **[mssql]**

  스키마를 사용한 query.get() 수정

  참고: [#456](https://www.sqlalchemy.org/trac/ticket/456)
- **[mssql]**

  정수가 아닌 관계 수정

  참고: [#473](https://www.sqlalchemy.org/trac/ticket/473)
- **[mssql]**

  이제 DB-API 모듈을 런타임에 선택할 수 있습니다

  참고: [#419](https://www.sqlalchemy.org/trac/ticket/419)
- **[mssql] [415] [481] [tickets:422]**

  이제 훨씬 더 많은 단위 테스트를 통과합니다
- **[mssql]**

  ANSI 함수와의 단위 테스트 호환성 개선

  참고: [#479](https://www.sqlalchemy.org/trac/ticket/479)
- **[mssql]**

  자동 삽입을 사용하는 암묵적 시퀀스 PK 열에 대한 지원을 개선했습니다

  참고: [#415](https://www.sqlalchemy.org/trac/ticket/415)
- **[mssql]**

  adodbapi의 빈 비밀번호 문제를 수정합니다

  참고: [#371](https://www.sqlalchemy.org/trac/ticket/371)
- **[mssql]**

  pyodbc에서 단위 테스트가 동작하도록 수정합니다

  참고: [#481](https://www.sqlalchemy.org/trac/ticket/481)
- **[mssql]**

  db-url 쿼리의 auto_identity_insert를 수정합니다
- **[mssql]**

  db-url 쿼리 매개변수에 query_timeout을 추가했습니다. 현재는 pymssql에서만 동작합니다
- **[mssql]**

  pymssql 0.8.0(이제 LGPL)에서 테스트했습니다

### oracle

- **[oracle]**

  ”rowid”를 ORDER BY 열로 반환하거나 ROW_NUMBER OVER와 함께 사용할 때, oracle 방언은 적용 대상 셀렉터블을 검사하고 UNION처럼 적용할 수 없는 경우 테이블 PK로 전환합니다. DISTINCT, GROUP BY(rowid가 유효하지 않은 다른 곳)에 대한 검사는 아직 TODO입니다. 다형적 매핑이 동작할 수 있게 합니다.

  참고: [#436](https://www.sqlalchemy.org/trac/ticket/436)
- **[oracle]**

  pk가 아닌 열의 시퀀스가 INSERT 시 올바르게 실행됩니다
- **[oracle]**

  LOB 열이 존재하는 것으로 알려진 경우 이를 미리 가져오는 PrefetchingResultProxy 지원을 추가했습니다. 다음을 수정합니다

  참고: [#435](https://www.sqlalchemy.org/trac/ticket/435)
- **[oracle]**

  dblink를 거치는 경우를 포함하여 동의어(synonym)를 기반으로 한 테이블 리플렉션을 구현했습니다

  참고: [#379](https://www.sqlalchemy.org/trac/ticket/379)
- **[oracle]**

  특정 권한 오류로 인해 관련 테이블을 리플렉션할 수 없으면 로그 경고를 남깁니다

  참고: [#363](https://www.sqlalchemy.org/trac/ticket/363)

### misc

- **[postgres]**

  다른 스키마 테이블의 시퀀스 리플렉션 개선

  참고: [#442](https://www.sqlalchemy.org/trac/ticket/442)
- **[postgres]**

  pk가 아닌 열의 시퀀스가 INSERT 시 올바르게 실행됩니다
- **[postgres]**

  PGInterval 타입, PGInet 타입을 추가했습니다

  참고: [#444](https://www.sqlalchemy.org/trac/ticket/444), [#460](https://www.sqlalchemy.org/trac/ticket/460)

## 0.3.4

릴리스: Tue Jan 23 2007

### general

- **[general]**

  전체에 걸쳐 “insure”->”ensure”로 변경했습니다. 미국 영어에서 “insure”는 실제로 “ensure”와 대체로 바꿔 쓸 수 있으므로(사전에 그렇게 나와 있습니다) 제가 완전히 문맹인 것은 아니지만, 모호하지 않은 “ensure”에 비해 확실히 차선입니다.

### orm

- **[orm]**

  골치 아픈 문제 상자에 첫 구멍을 냈습니다. query.select_by(somerelationname=someinstance)라고 하면 “somerelationname”의 매퍼가 나타내는 기본 키 열과 “someinstance”의 실제 기본 키를 연결하는 조인을 생성합니다.
- **[orm]**

  관계가 “다형적” 매퍼, 즉 select_table과 polymorphic 플래그를 가진 매퍼와 상호작용하는 방식을 재작업했습니다. 적절한 조인 조건의 결정, 사용자 정의 조인 조건과의 상호작용, 자기 참조 다형적 매퍼에 대한 지원이 개선되었습니다.
- **[orm]**

  다형적 매핑 관계와 관련하여, 관계의 양쪽 모두가 기본 조인 조건에 외래 키 참조를 가진 경우의 모호한 “primaryjoin”을 감지하도록 관계를 컴파일할 때 더 깊은 오류 검사를 합니다. 또한 관계의 “foreignkey”를 “primaryjoin”과 연결하여 “관계 방향”을 찾는 데 사용하는 조건을 더 엄격하게 했습니다
- **[orm]**

  ”구체(concrete)” 상속 매핑의 개념을 조금 개선했습니다. 다만 이 개념은 아직 충분히 구체화되지 않았습니다(다형적 기반 위의 구체 매퍼를 지원하는 테스트 케이스를 추가했습니다).
- **[orm]**

  synonym()의 “proxy=True” 동작을 수정합니다
- **[orm]**

  delete-orphan이 다대다 관계에서 사실상 동작하지 않던 버그를 수정했습니다. 대개 backref의 존재가 증상을 가리고 있었습니다

  참고: [#427](https://www.sqlalchemy.org/trac/ticket/427)
- **[orm]**

  매퍼 컴파일 단계에 뮤텍스를 추가했습니다. SA에 어떤 종류든 스레딩을 추가하는 것을 꺼려 왔지만, 매퍼는 보통 “전역”이므로 이곳은 정말로 필요한 지점입니다. 매퍼의 상태는 정상 작동 중에는 변하지 않지만 최초 컴파일 단계에서는 내부 상태가 크게 수정되며, 이 단계는 보통 (compile()을 호출하지 않는 한) 모듈 수준 초기화 시점이 아니라 첫 요청 시점에 발생합니다
- **[orm]**

  ”session.merge()”의 기본 개념이 실제로 구현되었습니다. 더 많은 테스트가 필요합니다.
- **[orm]**

  모든 매퍼를 컴파일하는 단축 방법으로 “compile_mappers()” 함수를 추가했습니다
- **[orm]**

  entity_name이 새 인스턴스와 올바르게 연결되도록 MapperExtension create_instance를 수정합니다
- **[orm]**

  ORM 객체 인스턴스화와 행의 즉시 로딩 속도 개선
- **[orm]**

  ’cascade’ 문자열에 유효하지 않은 옵션을 전달하면 예외를 발생시킵니다

  참고: [#406](https://www.sqlalchemy.org/trac/ticket/406)
- **[orm]**

  즉시 로더가 항목 리스트를 올바르게 다시 채우지 않던 매퍼 refresh/expire의 버그를 수정했습니다

  참고: [#407](https://www.sqlalchemy.org/trac/ticket/407)
- **[orm]**

  삽입/삭제가 아닌 시나리오에서도 행이 갱신되도록 post_update를 수정합니다

  참고: [#413](https://www.sqlalchemy.org/trac/ticket/413)
- **[orm]**

  엔티티의 기본 키 값을 실제로 수정한 다음 플러시하려고 하면 나타나는 오류 메시지를 추가했습니다

  참고: [#412](https://www.sqlalchemy.org/trac/ticket/412)

### sql

- **[sql]**

  ResultProxy에 “fetchmany()” 지원을 추가했습니다
- **[sql]**

  열의 “key” 어트리뷰트를 row[<key>]/row.<key>에서 사용할 수 있도록 지원을 추가했습니다
- **[sql]**

  불리언 표현식도 열 절 동작(즉 label() 등)을 따를 수 있도록 “BooleanExpression”이 “BinaryExpression”의 서브클래스가 되도록 변경했습니다.
- **[sql]**

  func.if_()와 같은 func.<xxx> 호출에서 끝의 밑줄이 제거됩니다
- **[sql]**

  append_column()을 개별 호출하여 select 문의 열 리스트를 구성할 때의 서브쿼리 상관을 수정합니다. 이는 중첩된 select 문이 Query 객체가 생성한 주 select와 상관되지 않던 ORM 버그를 수정합니다.
- **[sql]**

  서브쿼리 상관에 대한 또 다른 수정으로, 쿼리에는 최소 하나의 FROM 요소가 필요하므로 FROM 요소가 하나뿐인 서브쿼리는 그 하나의 요소를 상관시키지 *않습니다*.
- **[sql]**

  이제 기본 “timezone” 설정은 False입니다. 이는 Python의 datetime 동작뿐 아니라 Postgres의 timestamp/time 타입(현재 시간대에 민감한 유일한 방언)과도 일치합니다

  참고: [#414](https://www.sqlalchemy.org/trac/ticket/414)
- **[sql]**

  이제 “op()” 함수는 “비교”가 아니라 “연산”으로 취급됩니다. 차이점은 연산은 추가 연산이 가능한 BinaryExpression을 만들어 내는 반면, 비교는 더 제한적인 BooleanExpression을 만들어 낸다는 것입니다
- **[sql]**

  리플렉션된 기본 키 열을 기본 키가 아닌 것으로 재정의하려고 하면 오류를 발생시킵니다
- **[sql]**

  방언이 재정의할 수 있는 TypeDecorator를 지원하도록 타입 시스템을 약간 수정했습니다(네, 그다지 명확하지 않지만, 아래의 mssql 조정을 가능하게 합니다)

### extensions

- **[extensions]**

  assign_mapper에 “validate=False” 인수를 추가했습니다. True이면 매핑된 어트리뷰트만 이름으로 지정되도록 보장합니다

  참고: [#426](https://www.sqlalchemy.org/trac/ticket/426)
- **[extensions]**

  assign_mapper에 “options”, “instances” 함수가 추가되었습니다(즉 MyClass.instances())

### mysql

- **[mysql]**

  mysql은 SHOW CREATE TABLE 중 외래 키에 사용하는 따옴표 종류가 일관되지 않으므로, 세 가지 방식을 모두 수용하도록 리플렉션을 갱신했습니다

  참고: [#420](https://www.sqlalchemy.org/trac/ticket/420)
- **[mysql]**

  이제 mysql 테이블 생성 옵션이 일반적인 통과 방식으로 동작합니다. 즉 Table(…, mysql_engine=’InnoDB’, mysql_collate=”latin1_german2_ci”, mysql_auto_increment=”5”, mysql_<somearg>…)와 같으며, 다음에 도움이 됩니다

  참고: [#418](https://www.sqlalchemy.org/trac/ticket/418)

### mssql

- **[mssql]**

  NVarchar 타입(NVARCHAR를 만들어 냄)과, 방언의 convert_unicode 설정과 관계없이 NVarchar에 유니코드 변환을 제공하는 MSUnicode를 추가했습니다.

### oracle

- **[oracle]**

  바이너리에 대한 *약간의* 지원이 있지만, 상당히 큰 값(4K 초과)을 삽입하는 방법은 아직 알아내야 합니다. create_engine()에 auto_setinputsizes=True를 전달해야 하고, 행을 개별적으로 완전히 가져와야 하는 등의 조건이 필요합니다.

### misc

- **[postgres]**

  현재 스키마를 고려하도록 테이블에 대한 최초 checkfirst를 수정합니다

  참고: [#424](https://www.sqlalchemy.org/trac/ticket/424)
- **[postgres]**

  postgres에 서버 측 커서를 활용하는 선택적 “server_side_cursors=True” 플래그가 있습니다. 이는 결과의 일부만 가져올 때 적합하며, 매우 크고 제한 없는 결과 집합을 다룰 때 필요합니다. 이를 기본 동작으로 하고 싶지만 환경마다 결과가 다른 것으로 보이고 원인이 밝혀지지 않았으므로, 지금은 이 기능을 기본으로 꺼 둡니다. 최근 psycopg 메일링 리스트에서 발견된, 문서화되지 않은 것으로 보이는 psycopg2 동작을 사용합니다.
- **[postgres]**

  PGBigInteger/autoincrement가 있는 postgres 테이블에 “BIGSERIAL” 지원을 추가했습니다
- **[postgres]**

  스키마 이름이 있을 때 더 잘 처리하도록 postgres 리플렉션을 수정했습니다. jason (at) ncsmags.com님께 감사드립니다

  참고: [#402](https://www.sqlalchemy.org/trac/ticket/402)
- **[firebird]**

  제약 조건 생성 순서에서 기본 키를 다른 모든 제약 조건보다 먼저 둡니다. firebird에 필요하며 다른 데이터베이스에도 나쁘지 않은 방식입니다

  참고: [#408](https://www.sqlalchemy.org/trac/ticket/408)
- **[firebird]**

  여러 필드로 된 외래 키를 자동 로드하도록 Firebird 수정

  참고: [#409](https://www.sqlalchemy.org/trac/ticket/409)
- **[firebird]**

  Firebird NUMERIC 타입이 정밀도가 없는 타입을 올바르게 처리합니다

  참고: [#409](https://www.sqlalchemy.org/trac/ticket/409)

## 0.3.3

릴리스: Fri Dec 15 2006

- **[no_tags]**

  문자열 기반 FROM 절, 즉 select(…, from_obj=[“sometext”])를 수정했습니다
- **[no_tags]**

  passive_deletes 플래그, lazy=None(noload) 플래그 수정
- **[no_tags]**

  큰 컬렉션을 다루는 예제/문서를 추가했습니다
- **[no_tags]**

  sqlalchemy 네임스페이스에 object_session() 메서드를 추가했습니다
- **[no_tags]**

  연결할 수 없었던 데이터베이스에 더 잘 다시 연결하도록 QueuePool 버그를 수정했으며(SÃ©bastien Lelong님께 감사드립니다), dispose() 메서드도 수정했습니다
- **[no_tags]**

  MySQL rowcount가 올바르게 동작하게 하는 패치입니다!

  참고: [#396](https://www.sqlalchemy.org/trac/ticket/396)
- **[no_tags]**

  OperationalError 예외를 올바르게 다시 발생시키도록 MySQL의 2006/2014 오류 포착을 수정합니다

## 0.3.2

릴리스: Sun Dec 10 2006

- **[no_tags]**

  주요 연결 풀 버그를 수정했습니다. MySQL의 동기화 어긋남(out of sync) 오류를 수정하며, 모든 DB에서 트랜잭션이 실수로 롤백되는 것도 방지합니다

  참고: [#387](https://www.sqlalchemy.org/trac/ticket/387)
- **[no_tags]**

  0.3.1 대비 속도를 크게 개선하여 0.2.8 수준으로 되돌렸습니다
- **[no_tags]**

  로그 메시지 생성에 시간이 많이 걸리던 수십 개의 디버그 로그 호출을 조건부로 만들었습니다
- **[no_tags]**

  저장/갱신 캐스케이드에서 전체 객체 그래프가 불필요하게 캐스케이드될 수 있던 캐스케이드 규칙의 버그를 수정했습니다
- **[no_tags]**

  attributes 모듈의 다양한 속도 향상
- **[no_tags]**

  Session의 아이덴티티 맵은 기본적으로 *더 이상 약한 참조가 아닙니다*. 약한 참조로 만들려면 create_session(weak_identity_map=True)를 사용하세요. 다음을 수정합니다

  참고: [#388](https://www.sqlalchemy.org/trac/ticket/388)
- **[no_tags]**

  MySQL이 오류 2006(서버 연결이 사라짐)과 2014(명령의 동기화가 어긋남)를 감지하고, 오류가 발생한 연결을 무효화합니다.
- **[no_tags]**

  MySQL bool 타입 수정:

  참고: [#307](https://www.sqlalchemy.org/trac/ticket/307)
- **[no_tags]**

  postgres 리플렉션 수정:

  참고: [#349](https://www.sqlalchemy.org/trac/ticket/349), [#382](https://www.sqlalchemy.org/trac/ticket/382)
- **[no_tags]**

  EXCEPT, INTERSECT, EXCEPT ALL, INTERSECT ALL에 대한 키워드를 추가했습니다

  참고: [#247](https://www.sqlalchemy.org/trac/ticket/247)
- **[no_tags]**

  assignmapper 확장의 assign_mapper가 생성된 매퍼를 반환합니다

  참고: [#2110](https://www.sqlalchemy.org/trac/ticket/2110)
- **[no_tags]**

  scalar=True를 사용하여 스칼라 서브쿼리, 즉 “select x, y, (select max(foo) from table) AS foomax from table”을 만들 때를 위해 Select 클래스에 label() 함수를 추가했습니다
- **[no_tags]**

  ForeignKey에 onupdate와 ondelete 키워드 인수를 추가했습니다. 기반 ForeignKeyConstraint가 있으면 전파됩니다. (다만 반대 방향으로는 전파되지 않습니다)
- **[no_tags]**

  들어오는 객체의 “dirty” 상태를 보존하도록 session.update()를 수정합니다
- **[no_tags]**

  in_() 함수를 통해 IN에 셀렉터블을 전달할 때 더 이상 여러 select로 “유니언”을 만들지 않습니다. 이제 in_() 함수에는 하나의 셀렉터블만 허용됩니다(유니언이 필요하면 직접 만드세요)
- **[no_tags]**

  cascade=”none” 등을 통해 저장-갱신 캐스케이드를 비활성화하는 지원을 개선했습니다
- **[no_tags]**

  상위/하위 관계의 방향을 강제하기 위해 자기 참조 매퍼에서만 사용되는 “remote_side” 인수를 relation()에 추가했습니다. 방향을 “전환”하기 위해 “foreignkey” 매개변수를 사용하던 것을 대체합니다. “foreignkey” 인수는 모든 용도에서 사용 중단되었으며, 결국 매퍼의 ForeignKey 지정 전용 인수로 대체될 예정입니다.

## 0.3.1

릴리스: Mon Nov 13 2006

### orm

- **[orm]**

  ”delete” 캐스케이드는 아직 로드되지 않은 하위 객체를 모두 로드합니다. relation()에 passive_deletes=True를 설정하여 이를 끌 수 있습니다(즉 이전 동작).
- **[orm]**

  순환하는 즉시 로드 관계(backref 등)에서 실패하지 않도록 재작업된 즉시 쿼리 생성을 조정했습니다
- **[orm]**

  eagerload()(및 lazyload()) 옵션이 LIMIT 쿼리를 만들 때 “중첩”을 사용할지를 Query에 올바르게 지시하지 않던 버그를 수정했습니다.
- **[orm]**

  플러시 시점의 순환 의존성 정렬 버그를 수정했습니다. 객체 A가 객체 B에 대한 순환 다대일 관계를 포함하고 객체 B가 막 객체 A에 연결되었지만 객체 B 자체는 변경되지 *않은* 경우, B의 기본 키 어트리뷰트를 A의 외래 키 어트리뷰트에 맞추는 다대일 동기화가 이루어지지 않았습니다.

  참고: [#360](https://www.sqlalchemy.org/trac/ticket/360)
- **[orm]**

  query.count에 from_obj 인수를 구현하여 selectresults의 count 함수를 개선합니다

  참고: [#325](https://www.sqlalchemy.org/trac/ticket/325)
- **[orm]**

  상위 객체에 연결된 객체의 클래스가 적절한지 확인하는 단언문을 ORM 관계의 “캐스케이드” 단계에 추가했습니다(즉 A.items가 B 객체를 저장하는 경우 A.items에 C가 추가되면 오류를 발생시킵니다)
- **[orm]**

  투명한 “연관 객체” 매핑을 제공하는 새 확장 sqlalchemy.ext.associationproxy입니다. 새 예제 examples/association/proxied_association.py가 이를 보여 줍니다.
- **[orm]**

  대상 클래스 아래의 전체 계층을 로드하도록 단일 테이블 상속을 개선합니다
- **[orm]**

  노드가 두 번 나타날 수 있던 위상 정렬의 미묘한 조건을 수정합니다. 대상은 다음과 같습니다

  참고: [#362](https://www.sqlalchemy.org/trac/ticket/362)
- **[orm]**

  위상 정렬에 대한 추가 재작업, 리팩터링으로 대상은 다음과 같습니다

  참고: [#365](https://www.sqlalchemy.org/trac/ticket/365)
- **[orm]**

  특정 타입에 대한 “delete-orphan”을 둘 이상의 상위 클래스에 설정할 수 있습니다. 인스턴스는 그 상위들 중 *어느 것에도* 연결되지 않은 경우에만 “고아”입니다

### misc

- **[engine/pool]**

  몇 가지 새로운 Pool 유틸리티 클래스와 갱신된 문서
- **[engine/pool]**

  Pool의 “use_threadlocal” 기본값이 False입니다(create_engine과 동일)
- **[engine/pool]**

  Compiled 객체의 직접 실행을 수정했습니다
- **[engine/pool]**

  들어오는 **kwargs를 엄격하게 처리하도록 create_engine()을 재작업했습니다. 모든 키워드 인수는 방언, 연결 풀, 엔진 생성자 중 하나에서 소비되어야 하며, 그렇지 않으면 선택된 방언/풀/엔진 구성과 관련하여 유효하지 않은 kwargs 전체를 설명하는 TypeError가 발생합니다.
- **[databases/types]**

  MySQL이 “describe”에서 예외를 포착하여 NoSuchTableError로 보고합니다
- **[databases/types]**

  기본값으로 동작하지 않던 sqlite 불리언을 추가로 수정합니다
- **[databases/types]**

  스키마를 사용할 때의 postgres 시퀀스 따옴표 처리를 수정합니다

## 0.3.0

릴리스: Sun Oct 22 2006

### general

- **[general]**

  이제 로깅이 표준 python “logging” 모듈을 통해 구현됩니다. “echo” 키워드 매개변수는 여전히 동작하지만 해당 클래스/인스턴스의 로그 수준을 설정/해제합니다. “sqlalchemy” 네임스페이스의 로거에 INFO와 DEBUG 수준을 설정하여 Python API를 통해 모든 로깅을 직접 제어할 수 있습니다. 클래스 수준 로깅은 “sqlalchemy.<module>.<classname>” 아래에, 인스턴스 수준 로깅은 “sqlalchemy.<module>.<classname>.0x..<00-FF>” 아래에 있습니다. 테스트 스위트에는 –verbose/–quiet와 독립적으로 동작하는 “–log-info”와 “–log-debug” 인수가 포함되어 있습니다. 매퍼 구성과 행 순회를 추적할 수 있도록 orm에 로깅을 추가했습니다.
- **[general]**

  문서 생성 시스템이 훨씬 더 단순한 설계와 더 긴밀한 Markdown 통합을 갖도록 전면 개편되었습니다

### orm

- **[orm]**

  특히 가변 타입의 변경을 더 지능적으로 감지하도록 어트리뷰트 추적을 수정했습니다. 이제 TypeEngine 객체는 두 스칼라 인스턴스를 비교하는 방법을 정의하는 데 더 큰 역할을 하며, 여기에는 PickleType이 구현하는 MutableType 믹스인의 추가가 포함됩니다. 이제 작업 단위는 “dirty” 리스트를 어트리뷰트 관리자가 변경을 감지한 모든 영속 객체의 표현으로 추적합니다. 수정된 기본 문제는 PickleType 객체의 변경 감지이지만, 타입 처리와 “수정된” 객체 검사도 더 완전하고 확장 가능하도록 일반화합니다.
- **[orm]**

  ”어트리뷰트 로더”와 “옵션” 아키텍처를 광범위하게 리팩터링했습니다. ColumnProperty와 PropertyLoader는 전환 가능한 “전략”을 통해 로딩 동작을 정의하며, MapperOptions는 동작을 위해 더 이상 매퍼/프로퍼티 복사를 사용하지 않습니다. 대신 쿼리/인스턴스 시점에 QueryContext와 SelectionContext 객체를 통해 전파됩니다. 상속과 options()를 처리하는 데 사용되던 매퍼와 프로퍼티의 내부 복사가 모두 제거되었습니다. 매퍼와 프로퍼티의 구조는 이전보다 훨씬 단순하며 새로운 ‘interfaces’ 모듈에 명확하게 정리되어 있습니다.
- **[orm]**

  매퍼/프로퍼티 전면 개편과 관련하여, 작업 중 상태를 추적하기 위해 SelectionContext 객체를 사용하도록 매퍼 instances() 메서드를 내부적으로 리팩터링했습니다. 약간의 API 호환성 깨짐: 이 변경의 결과로 MapperExtension의 append_result()와 populate_instances() 메서드의 시그니처가 이제 약간 다릅니다. 이 메서드들이 아직 널리 사용되지 않기를 바랍니다.
- **[orm]**

  이제 instances() 메서드가 Query로 이동했으며, 하위 호환 버전은 Mapper에 남아 있습니다.
- **[orm]**

  contains_eager() MapperOption을 추가했습니다. instances()와 함께 사용하여, 기본적으로 일반 열 이름을 사용하거나 사용자 지정 행 변환 함수가 주어지면 변환된 이름을 사용하여 결과 집합에서 즉시 로드할 프로퍼티를 지정합니다.
- **[orm]**

  순환 플러시 안의 의존성이 올바르게 동작하도록 작업 단위 커밋 방식을 추가로 재배치했습니다… 작업(task) 순회/로깅 구현을 갱신했습니다
- **[orm]**

  이제 다형적 매퍼(즉 상속을 사용하는 매퍼)가 상속된 모든 클래스에 걸쳐 테이블 순서대로 INSERT 문을 만들어 냅니다

  참고: [#321](https://www.sqlalchemy.org/trac/ticket/321)
- **[orm]**

  매핑에 자동 “행 전환(row switch)” 기능을 추가했습니다. 같은 아이덴티티 키를 가진 보류 중 인스턴스/삭제된 인스턴스 쌍을 감지하여 INSERT/DELETE를 하나의 UPDATE로 변환합니다
- **[orm]**

  자동 “행 전환(row switch)” 기능을 활용하도록 “연관” 매핑을 단순화했습니다
- **[orm]**

  이제 “사용자 지정 리스트 클래스”가 relation()의 “collection_class” 키워드 인수를 통해 구현됩니다. 이전 방식도 여전히 동작하지만 사용 중단되었습니다

  참고: [#212](https://www.sqlalchemy.org/trac/ticket/212)
- **[orm]**

  relation()에 “viewonly” 플래그를 추가했습니다. flush() 과정에 영향을 주지 않는 관계를 구성할 수 있게 합니다.
- **[orm]**

  기본 잠금 모드를 가진 Query 사본을 얻는 “with_lockmode” 함수를 포함하여, 기본 Query의 select/get 함수에 “lockmode” 인수를 추가했습니다. “read”/”update” 인수를 select 쪽의 for_update 인수로 변환합니다.

  참고: [#292](https://www.sqlalchemy.org/trac/ticket/292)
- **[orm]**

  Query/Mapper에 “버전 검사” 로직을 구현했습니다. version_id_col이 적용되고 query.with_lockmode()를 사용하여 이미 로드된 인스턴스를 get()할 때 사용됩니다
- **[orm]**

  post_update 동작을 개선했습니다. 너무 많은 행을 갱신하지 않도록 더 잘 동작하며, 필요한 열만 갱신합니다

  참고: [#208](https://www.sqlalchemy.org/trac/ticket/208)
- **[orm]**

  ”즉시 체인”이 일반 매퍼 설정과 분리되어 유지되도록 즉시 로딩을 조정하여 지연 로더 작업과의 충돌을 방지합니다. 다음을 수정합니다

  참고: [#308](https://www.sqlalchemy.org/trac/ticket/308)
- **[orm]**

  지연된(deferred) 그룹 로딩을 수정합니다
- **[orm]**

  session.flush()는 자신이 연 연결을 닫지 않습니다

  참고: [#346](https://www.sqlalchemy.org/trac/ticket/346)
- **[orm]**

  매퍼에 “batch=True” 플래그를 추가했습니다. False이면 save_obj가 before_XXXX와 after_XXXX 호출을 포함하여 한 번에 하나의 객체를 완전히 저장합니다
- **[orm]**

  매퍼에 “column_prefix=None” 인수를 추가했습니다. 매퍼의 Table에서 자동으로 설정되는 열 기반 어트리뷰트 앞에 주어진 문자열(보통 ‘_’)을 붙입니다
- **[orm]**

  query.select()의 from_obj 인수에 조인을 지정하면, 주어진 from_obj 안 어딘가에 쿼리의 주 테이블이 있는 경우 그 테이블을 대체합니다. 이를 통해 주 테이블이 두 번 추가되지 않으면서 쿼리에서 사용자 지정 조인과 외부 조인을 만들 수 있습니다.

  참고: [#315](https://www.sqlalchemy.org/trac/ticket/315)
- **[orm]**

  즉시 로딩이 이미 설정되었을 수 있는 사용자 지정 “FROM” 절을 찾아, 주어진 쿼리에 LEFT OUTER JOIN을 더 신중하게 연결하도록 조정되었습니다.
- **[orm]**

  프로퍼티 이름을 기반으로 조인/외부 조인 조건을 구성하는 join_to와 outerjoin_to 변환 메서드를 SelectResults에 추가했습니다. from_obj 매개변수를 명시적으로 설정하는 select_from도 추가했습니다.
- **[orm]**

  매퍼에서 “is_primary” 플래그를 제거했습니다.

### sql

- **[sql] [construction]**

  ”for_update” 매개변수가 False/True/”nowait”와 “read”를 받도록 변경했습니다. 뒤의 두 값은 Oracle과 MySQL에서만 해석됩니다

  참고: [#292](https://www.sqlalchemy.org/trac/ticket/292)
- **[sql] [construction]**

  sql 방언에 extract() 함수를 추가했습니다(SELECT extract(field FROM expr))
- **[sql] [construction]**

  BooleanExpression에 사용할 수 있는 부정 연산자가 있는 경우 적절한 부정 연산자를 지정하는 새 “negate” 인수가 포함됩니다.
- **[sql] [construction]**

  ”IN” 또는 “IS” 절에 부정을 호출하면 (NOT (x IN y)가 아니라) “NOT IN”, “IS NOT”이 됩니다.
- **[sql] [construction]**

  이제 Function 객체는 FROM 절에서 무엇을 해야 하는지 압니다. 동작은 동일하지만, 이제 select([‘*’], from_obj=[func.my_function()])와 같이 하여 결과에서 여러 열을 얻거나, sql.column() 구성 요소를 사용하여 반환 열의 이름을 지정할 수도 있습니다

  참고: [#172](https://www.sqlalchemy.org/trac/ticket/172)

### schema

- **[schema]**

  schema 패키지를 상당히 정리하여 모호한 메서드와 더 이상 필요하지 않은 메서드를 제거했습니다. 사용법이 약간 더 제한되고 명시성을 더 강조합니다
- **[schema]**

  Table과 기타 셀렉터블의 “primary_key” 어트리뷰트가 집합과 비슷한 ColumnCollection 객체가 됩니다. 순서가 있지만 숫자로 인덱싱되지는 않습니다. 같은 기반 테이블에서 파생된 두 pk 사이의 비교 절(예: 두 Alias 객체)은 table1.primary_key==table2.primary_key를 통해 생성할 수 있습니다
- **[schema]**

  ForeignKey(Constraint)가 ALTER를 통해 외래 키를 생성/삭제하는 “use_alter=True”를 지원합니다. 이를 통해 순환 외래 키 관계를 설정할 수 있습니다.
- **[schema]**

  Table과 Column에서 append_item() 메서드가 제거되었습니다. 가급적 Table/Column/관련 객체를 인라인으로 구성하되, 필요하면 append_column(), append_foreign_key(), append_constraint() 등을 사용하세요.
- **[schema]**

  table.create()는 더 이상 Table 객체를 반환하지 않으며 반환 값이 없습니다. 일반적으로 테이블은 메타데이터를 통해 생성되며, 이 방식은 테이블 의존성을 처리하므로 더 바람직합니다.
- **[schema]**

  UniqueConstraint(Table 수준에 위치), CheckConstraint(Table 또는 Column 수준에 위치)를 추가했습니다.
- **[schema]**

  이제 Column의 index=False/unique=True는 UniqueConstraint를, index=True/unique=False는 일반 Index를, Column의 index=True/unique=True는 고유 Index를 생성합니다. 열의 ‘index’와 ‘unique’ 키워드 인수는 이제 불리언만 허용합니다. 인덱스나 고유 제약 조건의 명시적인 이름과 그룹화에는 UniqueConstraint/Index 구성 요소를 명시적으로 사용하세요.
- **[schema]**

  Column에 autoincrement=True를 추가했습니다. 명시적으로 False로 설정하면 postgres/mysql/mssql에서 SERIAL/AUTO_INCREMENT/identity 시퀀스의 스키마 생성을 비활성화합니다
- **[schema]**

  이제 TypeEngine 객체에 해당 타입 값의 복사와 비교를 다루는 메서드가 있습니다. 현재 ORM에서 사용되며, 아래를 참고하세요.
- **[schema]**

  리플렉션 중 기본 키 열이 명시적으로 재정의되었을 때, PrimaryKeyConstraint에 리플렉션된 열과 프로그래밍 방식으로 지정한 열이 모두 중복되어 들어가던 상황을 수정했습니다
- **[schema]**

  Column과 ColumnElement 전반의 “foreign_key” 어트리뷰트는 한 열에 있는 여러 외래 키를 고려하는 “foreign_keys” 리스트/집합 기반 어트리뷰트로 대체되면서 사용 중단되었습니다. “foreign_key”는 “foreign_keys” 리스트/집합의 첫 번째 요소를 반환하며, 리스트가 비어 있으면 None을 반환합니다.

### sqlite

- **[sqlite]**

  sqlite 불리언 데이터 타입이 기본적으로 False/True를 0/1로 변환합니다
- **[sqlite]**

  Date/Time(SLDate/SLTime) 타입을 수정했습니다. 이제 postgres만큼 잘 동작합니다

  참고: [#335](https://www.sqlalchemy.org/trac/ticket/335)

### oracle

- **[oracle]**

  Oracle에 cx_Oracle.TIMESTAMP에 대한 실험적 지원이 있습니다. 이는 커서에 대한 setinputsizes() 호출을 필요로 하며, 이제 oracle 방언의 ‘auto_setinputsizes’ 플래그를 통해 활성화됩니다.

### misc

- **[ms-sql]**

  버그 261을 수정합니다(MS-SQL의 대소문자를 구분하는 데이터베이스에서 테이블 리플렉션이 깨지는 문제)
- **[ms-sql]**

  이제 pymssql에 포트를 지정할 수 있습니다
- **[ms-sql]**

  IDENTITY 열에 값이 지정되었을 때 “SET IDENTITY_INSERT” 모드로 자동 전환하는 새 “auto_identity_insert” 옵션을 도입합니다
- **[ms-sql]**

  이제 여러 열로 된 외래 키를 지원합니다
- **[ms-sql]**

  date/datetime 열의 리플렉션을 수정합니다
- **[ms-sql]**

  NCHAR 및 NVARCHAR 타입 지원을 추가했습니다
- **[firebird]**

  별칭에 “AS”를 사용하지 않습니다
- **[firebird]**

  존재하지 않는 테이블을 리플렉션할 때 NoSuchTableError를 올바르게 발생시킵니다
- **[connections/pooling/execution]**

  연결 풀이 열린 커서를 추적하고, 커서가 여전히 열린 채로 연결이 풀에 반환되면 자동으로 닫습니다. 대신 오류를 발생시키거나 아무것도 하지 않게 하는 옵션으로 동작을 바꿀 수 있습니다. MySQL 등에서의 문제를 수정합니다
- **[connections/pooling/execution]**

  커밋/롤백 후에 Connection이 Transaction을 잃지 않던 버그를 수정했습니다
- **[connections/pooling/execution]**

  ComposedSQLEngine, ResultProxy에 scalar() 메서드를 추가했습니다
- **[connections/pooling/execution]**

  ResultProxy 자체가 닫히면 ResultProxy가 기반 커서를 close()합니다. 이로써 모든 행을 가져온(또는 scalar()가 호출된) ResultProxy 객체의 커서가 자동으로 닫힙니다.
- **[connections/pooling/execution]**

  ResultProxy.fetchall()이 효율을 높이기 위해 내부적으로 DBAPI fetchall()을 사용하며, 매퍼 순회에도 추가되었습니다(Michael Twomey님 제공)
