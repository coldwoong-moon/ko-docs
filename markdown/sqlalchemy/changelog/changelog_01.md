<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_01.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.1 변경 이력

## 0.1.7

릴리스: Fri May 05 2006

- **[no_tags]**

  위상 정렬 알고리즘에 대한 일부 수정
- **[no_tags]**

  Postgres에 DISTINCT ON 지원을 추가했습니다(distinct=[col1,col2..]를 제공하기만 하면 됩니다)
- **[no_tags]**

  sql 표현식에 __mod__(% 연산자)를 추가했습니다
- **[no_tags]**

  ”order_by” 매퍼 프로퍼티가 상속하는 매퍼로부터 상속됩니다
- **[no_tags]**

  매퍼가 UPDATE/DELETE할 때 사용되는 열 타입을 수정합니다
- **[no_tags]**

  convert_unicode=True일 때 리플렉션이 실패하던 문제가 수정되었습니다
- **[no_tags]**

  타입 타입 타입! 여전히 동작하지 않고 있었습니다…. TypeDecorator를 다시 사용해야 합니다 :(
- **[no_tags]**

  mysql 바이너리 타입이 배열 출력을 버퍼로 변환하여 PickleType을 수정합니다
- **[no_tags]**

  attributes.py의 메모리 누수를 완전히 수정했습니다
- **[no_tags]**

  각 단위 테스트를 지원하는 데이터베이스에 따라 단위 테스트의 실행 대상을 한정합니다
- **[no_tags]**

  열 기본값이 insert 객체의 VALUES 절을 덮어쓰던 버그를 수정했습니다
- **[no_tags]**

  스키마 이름이 있는 테이블 정의가 엔진 연결을 강제하던 버그를 수정했습니다
- **[no_tags]**

  INSERT/UPDATE의 서브쿼리에서 괄호가 올바르게 동작하도록 수정
- **[no_tags]**

  HistoryArraySet에 extend() 메서드가 추가됩니다
- **[no_tags]**

  = 이외의 다른 비교 연산자에 대한 lazyload 지원을 수정했습니다
- **[no_tags]**

  조인 조건의 두 비교가 같은 열을 가리키는 경우의 lazyload 수정
- **[no_tags]**

  매퍼에 “construct_new” 플래그를 추가했습니다. __init__ 대신 __new__를 사용하여 인스턴스를 생성합니다(0.2에서는 표준)
- **[no_tags]**

  지난번에 빠뜨린 selectresults.py를 SVN에 추가했습니다
- **[no_tags]**

  연관 테이블을 통해 테이블에서 자기 자신으로의 다대다 관계를 허용하도록 조정
- **[no_tags]**

  다형적 예제에서 사용하는 “translate_row” 함수를 조금 수정했습니다
- **[no_tags]**

  create_engine이 cgi.parse_qsl을 사용하여 쿼리 문자열을 읽습니다(0.2에서는 없어집니다)
- **[no_tags]**

  CAST 연산자를 조정했습니다
- **[no_tags]**

  함수 이름을 LOCAL_TIME/LOCAL_TIMESTAMP -> LOCALTIME/LOCALTIMESTAMP로 수정했습니다
- **[no_tags]**

  컴파일에서 ORDER BY/HAVING의 순서를 수정했습니다

## 0.1.6

릴리스: Wed Apr 12 2006

- **[no_tags]**

  MS-SQL에 대한 지원을 추가했습니다. Rick Morrison, Runar Petursson님 제공
- **[no_tags]**

  J. Ellis님의 최신 SQLSoup
- **[no_tags]**

  ActiveMapper가 상속에 대한 예비 지원을 갖췄습니다(Jeff Watkins)
- **[no_tags]**

  ”install_mods(*modnames)” 함수를 사용하여 핵심 기능을 수정/확장하는 플러그형 모듈을 허용하는 “mods” 시스템을 추가했습니다.
- **[no_tags]**

  첫 번째 “mod”인 SelectResults를 추가했습니다. 매퍼 select가 범위를 LIMIT/OFFSET 쿼리로 바꾸는 제너레이터를 반환하도록 수정합니다(Jonas Borgstr?
- **[no_tags]**

  Mapper의 쿼리 기능을 Session 중심의 별도 Query 객체로 분리했습니다. 이는 mapper.using(session)의 성능을 개선하고 다른 것들도 가능하게 합니다.
- **[no_tags]**

  objectstore/Session을 리팩터링했으며, 이제 객체를 저장하는 공식적인 방법은 flush() 메서드입니다. Session의 begin/commit 기능은 LegacySession으로 분리되었으며, 이는 0.2 시리즈까지 여전히 기본 동작으로 설정됩니다.
- **[no_tags]**

  타입 시스템이 스키마 생성 시점이 아니라 쿼리 컴파일 시점에 엔진에 바인딩됩니다. 이는 ProxyEngine뿐 아니라 타입 시스템도 단순화합니다.
- **[no_tags]**

  매퍼에 ‘version_id’ 키워드 인수를 추가했습니다. 이 키워드는 가급적 null을 허용하지 않는 Integer 타입의 Column 객체를 참조해야 하며, 이 열은 매핑된 테이블에서 버전 번호를 추적하는 데 사용됩니다. 이 번호는 저장 작업마다 증가하고 UPDATE/DELETE 조건에 지정되어 반환되는 행 수에 반영되며, 받은 값이 예상한 수가 아니면 ConcurrencyError가 발생합니다.
- **[no_tags]**

  매퍼에 ‘entity_name’ 키워드 인수를 추가했습니다. 이제 매퍼는 클래스 객체와, 기본값이 None인 문자열인 선택적 entity_name 매개변수를 통해 클래스와 연결됩니다. 엔티티 이름으로 한정하여 하나의 클래스에 대해 기본 매퍼를 몇 개든 생성할 수 있습니다. 해당 클래스의 인스턴스는 모든 로드 및 저장 작업을 entity_name으로 한정된 매퍼를 통해 수행하며, 다른 면에서는 동등한 객체라도 아이덴티티 맵에서 별도의 아이덴티티를 유지합니다.
- **[no_tags]**

  어트리뷰트 시스템을 전면 개편했습니다. 코드를 명확히 했으며, 객체 어트리뷰트에 대한 올바른 다형적 동작을 지원하도록 수정하기도 했습니다.
- **[no_tags]**

  Select 객체에 “for_update” 플래그를 추가했습니다
- **[no_tags]**

  backref에 대한 일부 수정
- **[no_tags]**

  postgres1 DateTime 타입 수정
- **[no_tags]**

  문서 페이지가 대부분 Markdown 구문으로 전환되었습니다

## 0.1.5

릴리스: Mon Mar 27 2006

- **[no_tags]**

  SQLEngine에 SQLSession 개념을 추가했습니다. 이 객체는 연결 풀에서 연결을 가져오는 것과 진행 중인 트랜잭션을 추적합니다. 새 SQLSession을 엔진에 넣고 빼는 push_session()과 pop_session() 메서드를 SQLEngine에 추가하여, 이전 연결 안에 “중첩된” 두 번째 연결에서 작업하고 중첩 트랜잭션을 사용할 수 있게 했습니다. SQLSession과 관련한 다른 기법들도 나중에 분명히 나올 것입니다.
- **[no_tags]**

  objectstore.Session에 nest_on 인수를 추가했습니다. 이는 단일 SQLEngine 또는 엔진의 리스트로, 이 Session이 활성 세션이 될 때마다(objectstore.push_session() 또는 이와 동등한 것을 통해) 해당 엔진에 push_session()/pop_session()이 호출됩니다. 이를 통해 작업 단위 Session은 엔진에 push_session/pop_session을 명시적으로 호출하지 않고도 중첩 트랜잭션 기능을 활용할 수 있습니다.
- **[no_tags]**

  ”세션 범위 지정”을 “uow 커밋의 무거운 작업”에서 분리하기 위해 objectstore/unitofwork를 나눴습니다
- **[no_tags]**

  MapperExtension에 populate_instance() 메서드를 추가했습니다. 확장이 객체 어트리뷰트를 채우는 과정을 수정할 수 있게 합니다. 이 메서드는 다른 매퍼의 populate_instance() 메서드를 호출하여 한 매퍼에서 다른 매퍼로 어트리뷰트 채우기를 프록시할 수 있으며, 이를 돕기 위한 행 변환 로직도 일부 내장되어 있습니다.
- **[no_tags]**

  JOIN을 =와 (+) 연산자를 사용한 비교로 변환하는 Oracle8 호환 “use_ansi” 플래그를 수정했으며, 기본적인 단위 테스트를 통과합니다
- **[no_tags]**

  Oracle LIMIT/OFFSET 지원을 조정했습니다
- **[no_tags]**

  리플렉션할 대상의 더 큰 목록을 얻기 위해 Oracle 리플렉션이 USER_** 대신 ALL_** 뷰를 사용합니다
- **[no_tags]**

  Oracle 외래 키 리플렉션 수정

  참고: [#105](https://www.sqlalchemy.org/trac/ticket/105)
- **[no_tags]**

  전역 커밋이 아니더라도 objectstore.commit(obj1, obj2,…)이 프로퍼티의 비공개 관계를 찾아 하위 객체를 삭제하는 추가 단계를 수행합니다
- **[no_tags]**

  상속을 사용하는 매퍼에 대한 아주 많은 수정을 했으며, 매퍼의 관계가 상속하는 테이블이 아니라 그 매퍼의 “로컬” 테이블을 향해 맺어진다는 개념을 강화했습니다. 더 복잡한 구성 패턴이 지연/즉시 로딩과 함께 동작할 수 있게 합니다.
- **[no_tags]**

  같은 테이블을 기반으로 하는 다른 매퍼를 상속하는 매퍼에 대한 지원을 추가했습니다. 상위/하위 매퍼 모두에 같은 테이블을 지정하기만 하면 됩니다.
- **[no_tags]**

  새 객체의 인스턴스화 및 채우기와 관련하여 어트리뷰트 시스템의 속도를 조금 개선했습니다.
- **[no_tags]**

  MySQL 바이너리 단위 테스트를 수정했습니다
- **[no_tags]**

  INSERT가 리터럴 값뿐 아니라 절 요소도 VALUES 인수로 받을 수 있습니다
- **[no_tags]**

  여러 토큰으로 된 함수, 즉 schema.mypkg.func()의 호출 지원
- **[no_tags]**

  J. Ellis님의 SQLSoup 모듈을 extensions 패키지에 추가했습니다
- **[no_tags]**

  하나의 매퍼에서 여러 객체 타입을 로드하는 방법을 보여 주는 “polymorphic” 예제를 추가했으며, 그중 두 번째는 새로운 populate_instance() 메서드를 사용합니다. 예제를 돕기 위해 매퍼와 UNION 구성 요소를 조금 개선했습니다
- **[no_tags]**

  session.refresh()/session.expire()(이전에는 “invalidate”라고 불렸을 수 있음..)의 개선/수정
- **[no_tags]**

  현재 세션에서 객체를 완전히 제거하는 session.expunge()를 추가했습니다
- **[no_tags]**

  engine.transaction(func)에 *args, **kwargs 통과 전달을 추가하여 트랜잭션화하는 데코레이터 함수를 더 쉽게 만들 수 있게 했습니다
- **[no_tags]**

  ResultProxy에 이터레이터 인터페이스를 추가했습니다: “for row in result:…”
- **[no_tags]**

  tx = session.begin(); tx.rollback(); tx.begin()에 단언문을 추가했습니다. 즉 rollback() 후에는 사용할 수 없습니다
- **[no_tags]**

  SQLite의 바인드 매개변수에 날짜 변환 수정을 추가하여 pysqlite1에서 날짜가 동작하게 했습니다
- **[no_tags]**

  FROM 절을 더 지능적으로 구성하도록 서브쿼리를 개선했습니다

  참고: [#116](https://www.sqlalchemy.org/trac/ticket/116)
- **[no_tags]**

  타입에 PickleType을 추가했습니다.
- **[no_tags]**

  바인드 매개변수와 관련된 열 레이블의 두 가지 버그를 수정했습니다. 이제 초과 이름 길이 규칙을 활용하기 위해 관련된 모든 경우에 바인드 매개변수 키 이름이 열 “레이블”에서 생성되며, “tablename_colname”과 이름이 같은 열과의 특이한 충돌에 대한 검사를 추가했습니다
- **[no_tags]**

  작업 단위 문서와 다른 문서 절을 크게 개편했습니다.
- **[no_tags]**

  객체가 커밋되면 아직 로드되지 않은 지연 로드 리스트가 사라지던 어트리뷰트 버그를 수정했습니다
- **[no_tags]**

  스레드 로컬 컨텍스트나 현재 트랜잭션에 속하지 않는 연결을 반환하는 unique_connection() 메서드를 엔진과 연결 풀에 추가했습니다
- **[no_tags]**

  풀링된 연결에 invalidate() 함수를 추가했습니다. 연결을 풀에서 제거합니다. 다만 엔진이 오래된 DB 연결에 자동으로 다시 연결하려면 여전히 작업이 필요합니다.
- **[no_tags]**

  func.count(mycol.distinct())를 할 수 있도록 열 요소에 distinct() 함수를 추가했습니다
- **[no_tags]**

  Mapper에 “always_refresh” 플래그를 추가했습니다. DB에서 가져오거나 select하는 객체의 어트리뷰트를 항상 새로 고쳐 변경 내용을 덮어쓰는 매퍼를 생성합니다.

## 0.1.4

릴리스: Mon Mar 13 2006

- **[no_tags]**

  이제 create_engine()이 모든 엔진 연결에 대해 host/hostname, db/dbname/database, password/passwd 등 일반화된 매개변수를 사용합니다. 엔진 URI를 훨씬 더 “보편적”으로 만듭니다
- **[no_tags]**

  ”scalar=True” 플래그를 사용하여 열 절에 포함된 SELECT 문에 대한 지원을 추가했습니다
- **[no_tags]**

  상속하는 매퍼와 함께 사용할 때의 EagerLoading을 또 한 번 전면 개편했습니다. 즉시 로드가 별칭이 지정된 쿼리를 올바르게 파악하도록 개선했으며, 상속된 매퍼가 있는 매퍼에 대해 설정된 관계는 매퍼 자체에 고유한 테이블에 대해 조인을 생성합니다(즉 상속된 테이블이나 상속 체인에서 더 아래에 있는 테이블이 아닙니다). 이는 사용자 지정 기본/보조 조인을 사용하여 재정의할 수 있습니다.
- **[no_tags]**

  쿼리가 둘 이상의 객체 행을 반환하면 selectone()은 예외를 발생시키고 selectfirst()는 예외를 발생시키지 않도록 하는 J.Ellis님의 패치를 mapper.py에 추가했습니다. selectfirst_by(get_by와 같은 의미)와 selectone_by도 추가합니다
- **[no_tags]**

  Column에 onupdate 매개변수를 추가했습니다. 갱신 문이 실행될 때 SQL/python을 실행합니다. 모든 DefaultGenerator 서브클래스에 “for_update=True”도 추가합니다
- **[no_tags]**

  Andrija Zaric님이 기여한 Oracle 테이블 리플렉션 지원을 추가했습니다. 복합 기본 키/딕셔너리 선택과 관련하여 해결해야 할 버그가 아직 있습니다
- **[no_tags]**

  테스트를 기다리는 초기 Firebird 모듈을 체크인했습니다.
- **[no_tags]**

  compiled.get_params()의 결과로 sql.ClauseParameters 딕셔너리 객체를 추가했습니다. 원래 값에 더 쉽게 접근할 수 있도록 바인드 매개변수의 타입 처리를 늦게 수행합니다
- **[no_tags]**

  인덱스, 열 기본값, 연결 풀링, 엔진 생성에 대한 문서를 추가했습니다
- **[no_tags]**

  타입 시스템의 구성을 전면 개편했습니다. 더 단순한 상속 패턴을 사용하므로 TypeDecorator 없이도 모든 제네릭 타입을 쉽게 서브클래싱할 수 있습니다.
- **[no_tags]**

  SQLEngine에 “convert_unicode=False” 매개변수를 추가했습니다. 모든 String 타입이 유니코드 인코딩/디코딩을 수행하게 합니다(String이 Unicode처럼 동작하게 함)
- **[no_tags]**

  엔진에 ‘encoding=”utf8”’ 매개변수를 추가했습니다. 주어진 인코딩은 Unicode 타입과, convert_unicode=True일 때의 String 안에서 모든 인코딩/디코딩 호출에 사용됩니다.
- **[no_tags]**

  UNION에 대한 매핑 지원을 개선했으며, UNION에 대한 다중 클래스 매핑을 보여 주는 polymorph.py 예제를 추가했습니다
- **[no_tags]**

  SQLite LIMIT/OFFSET 구문 수정
- **[no_tags]**

  Oracle LIMIT 구문 수정
- **[no_tags]**

  backref() 함수를 추가했습니다. 역참조가 backref에 전달될 키워드 인수를 가질 수 있게 합니다.
- **[no_tags]**

  Sequence와 ColumnDefault 객체가 독립적으로 execute()/scalar()를 수행할 수 있습니다
- **[no_tags]**

  SQL 함수(즉 func.foo())가 독립적으로 execute()/scalar()를 수행할 수 있습니다
- **[no_tags]**

  current_timestamp 등 ANSI 표준 함수에 괄호를 지정하지 않도록 SQL 함수를 수정합니다. 다른 모든 함수에는 괄호를 지정합니다.
- **[no_tags]**

  SmartProperty에 “dirty” 이벤트나 이력을 유발하지 않고 어트리뷰트를 설정하는 settattr_clean과 append_clean을 추가했습니다. 다음과 같이 사용합니다: myclass.prop1.setattr_clean(myobject, ‘hi’)
- **[no_tags]**

  매퍼가 사용할 때의 열 기본값 지원을 개선했습니다. 매퍼는 문의 실행된 바인드 매개변수(변환 전)에서 미리 실행된 기본값을 가져와 저장된 객체의 어트리뷰트에 채웁니다. PassiveDefault가 하나라도 실행되었다면, 대신 DB에서 행을 사후에 가져와 객체를 채웁니다.
- **[no_tags]**

  objectstore에 ‘get_session().invalidate(*obj)’ 메서드를 추가했습니다. 인스턴스는 다음 어트리뷰트 접근 시 스스로를 refresh()합니다.
- **[no_tags]**

  독립적으로 execute()나 scalar()할 수 있도록 “engine” 키워드 인수를 포함하여 SQL func 호출을 개선했으며, SQLEngine에 func 접근자도 추가했습니다
- **[no_tags]**

  MySQL4 사용자 지정 테이블 엔진, 즉 ENGINE 대신 TYPE을 사용하는 것에 대한 수정
- **[no_tags]**

  본격적인 로깅 시스템을 대신하여, 타임스탬프와 어느 정도 구성 가능한 포매팅 시스템을 포함하도록 로깅을 약간 개선했습니다
- **[no_tags]**

  다대다 관계를 포함하여 TG 팀이 제공한 ActiveMapper 클래스 개선
- **[no_tags]**

  mysql에 Double과 TinyInt 지원을 추가했습니다

## 0.1.3

릴리스: Thu Mar 02 2006

- **[no_tags]**

  ”post_update” 기능을 완성했습니다. 의존성을 만들지 않고 관계를 조정하기 위해 삽입 전과 삭제 후에 두 번째 갱신 문을 추가하며, 서로 의존하는 두 행을 영속화할 때 사용됩니다
- **[no_tags]**

  객체별로 지역화된 Session 기능인 mapper.using(session) 함수를 완성했습니다. 객체를 임의의 사용자 정의 Session에 로컬인 것으로 선언하고 조작할 수 있습니다
- **[no_tags]**

  여러 테이블을 사용하는 Oracle “row_number over” 절 수정
- **[no_tags]**

  상속 관계에서처럼 매퍼의 테이블이 조인인 경우 mapper.get()이 여러 키를 가진 객체를 select하지 않던 문제를 수정했습니다.
- **[no_tags]**

  sql 패키지가 엔진 의존성 없이 독립적으로 실행되어 select, insert 등을 만들어 낼 수 있도록 sql/schema 패키지를 전면 개편했습니다. 새로운 TableClause/ColumnClause 어휘 객체를 기반으로 합니다. Schema의 Table/Column 객체는 이들의 “물리적” 서브클래스입니다. schema/sql 관계와 확장(proxyengine 등)을 단순화하며 전반적인 성능을 큰 폭으로 높입니다. 0.1.1을 괴롭히던 getattr() 동작 전체를 제거합니다.
- **[no_tags]**

  매퍼가 두 객체 사이에서 데이터를 “동기화”하는 방식을 별도의 모듈로 리팩터링했습니다. 관련 테이블 중 하나에 대한 추가 상속 관계가 있는 매퍼에 연결된 프로퍼티와 더 잘 동작하며, 상위/하위 객체를 동기화하는 데 사용되는 것과 같은 방식을 이제 매퍼가 상속된 매퍼와 상속하는 매퍼 사이의 동기화에도 사용합니다.
- **[no_tags]**

  objectstore의 “아이덴티티 맵 이탈 검사”를 더 적극적으로 만들어, 객체 어트리뷰트가 수정되거나 객체가 삭제될 때 검사를 수행합니다
- **[no_tags]**

  Index 객체가 완전히 구현되었으며, 독립적으로 또는 Column의 “index”와 “unique” 인수를 통해 생성할 수 있습니다.
- **[no_tags]**

  SQLEngine에 “convert_unicode” 플래그를 추가했습니다. 바인드 매개변수와 결과 집합 쪽에서 원시 바이트/utf-8 변환을 수행하여 모든 String/CHAR 타입을 Unicode 타입으로 취급합니다.
- **[no_tags]**

  인수가 없는 함수 호출이 일관되게 동작하도록, postgres가 괄호가 없어야 하는 ANSI 함수 목록을 유지합니다
- **[no_tags]**

  엔진을 지정하지 않고 테이블을 생성할 수 있습니다. 이 경우 엔진은 기본적으로 ProxyEngine인 모듈 범위의 “기본 엔진”이 됩니다. 이 엔진은 “global_connect” 함수를 통해 연결할 수 있습니다.
- **[no_tags]**

  임의의 객체 집합의 어트리뷰트를 데이터베이스에서 무조건 다시 로드하는 “refresh(*obj)” 메서드를 objectstore / Session에 추가했습니다

## 0.1.2

릴리스: Fri Feb 24 2006

- **[no_tags]**

  어쩐 일인지 994번 실행된 다음 정상적으로 반환되던 schema의 재귀 호출을 수정했습니다. 아무것도 망가뜨리지는 않았지만 모든 것을 느리게 했습니다. 이를 발견한 jpellerin님께 감사드립니다.

## 0.1.1

릴리스: Thu Feb 23 2006

- **[no_tags]**

  func.foo()가 있는 표현식이 불리언 표현식의 타입으로, 더 유동적인 반대쪽이 아니라 Function 객체(즉 왼쪽)의 타입을 사용하도록 Function 클래스를 조금 수정했습니다(changeset 1020).
- **[no_tags]**

  backref가 있는 자기 참조 매퍼를 만들기가 약간 더 쉬워졌습니다(그래도 여전히 그다지 쉽지는 않습니다 - changeset 1019)
- **[no_tags]**

  일대일 매핑 수정(changeset 1015)
- **[no_tags]**

  None과 관련된 psycopg1 날짜/시간 문제를 수정했습니다(changeset 1005)
- **[no_tags]**

  oid가 사용 중단되어 “lastrowid”를 제공하려 하지 않는 postgres와 관련된 두 가지 문제:

  > - 기본 키 열에 있는 postgres 데이터베이스 측 기본값은 PassiveDefault의 취지에 맞지 않더라도 사전에 명시적으로 실행*됩니다*. 이는 열의 시퀀스가 PassiveDefault로 리플렉션되지만, 방금 무엇을 삽입했는지 알기 위해서는 기본 키 열에서 명시적으로 실행되어야 하기 때문입니다.
  > - 데이터베이스 측 기본값이 많이 있는 행을 추가했고 PassiveDefault가 이전 방식대로, 즉 DB 측에서만 실행되는 방식으로 동작했더라도, 누군가(보통 ORM)가 명시적으로 요청하지 않는 한 “can’t get the row back without an OID” 예외 역시 발생하지 않습니다.
- **[no_tags]**

  engine.execute_compiled가 그냥 버려지는 두 번째 ResultProxy를 만들던 결함을 수정했습니다.
- **[no_tags]**

  객체 프로퍼티에 새로운 로직을 구현하기 시작했습니다. 이제 myclass.attr.property라고 하면 해당 어트리뷰트에 대응하는 PropertyLoader, 즉 myclass.mapper.props[‘attr’]를 얻습니다
- **[no_tags]**

  항상 별칭을 사용하도록 즉시 로딩을 내부적으로 전면 개편했습니다. 이제 명시적인 “별칭 사용” 방식의 지시 없이도 더 복잡한 즉시 로드 체인을 만들 수 있습니다. EagerLoader 코드도 이제 훨씬 더 단순합니다.
- **[no_tags]**

  다소 실험적인 새 플래그 “use_update”를 관계에 추가했습니다. 이 관계가 기본 INSERT 이후 또는 기본 DELETE 이전의 두 번째 UPDATE 문으로 처리되어야 함을 나타냅니다. 순환 행 의존성을 처리합니다.
- **[no_tags]**

  exceptions 모듈을 추가했으며, 발생하는 모든 예외(일부 KeyError/AttributeError 예외 제외)가 이 클래스들을 상속합니다.
- **[no_tags]**

  MySQL의 날짜 타입을 수정하여, 반환된 timedelta를 datetime.time으로 변환합니다
- **[no_tags]**

  이제 2단계 objectstore.commit 작업(즉 begin/commit)이 트랜잭션 경계를 더 명확하게 나타내기 위해 트랜잭션 객체(SessionTrans)를 반환합니다.
- **[no_tags]**

  생성/삭제를 지원하는 Index 객체를 schema에 추가했습니다
- **[no_tags]**

  계속되고 있는 “postgres에서 삽입된 행을 되돌려받을 수 없는” 문제에 따라, 테이블의 PassiveDefault가 기본 키 열인 경우 이를 명시적으로 미리 실행하도록 postgres를 수정합니다
- **[no_tags]**

  postgres 테이블 정의를 가져오는 information_schema 쿼리를 변경하여 이제 명시적인 JOIN 키워드를 사용합니다. 한 사용자가 8.1에서 더 빠른 성능을 얻었기 때문입니다
- **[no_tags]**

  열 이름과 열 키가 다른 테이블에서 올바르게 동작하도록 engine.process_defaults를 수정합니다(changeset 982)
- **[no_tags]**

  열은 하나의 테이블에만 연결할 수 있으며, 이제 이를 단언문으로 확인합니다
- **[no_tags]**

  postgres 시간 타입이 Time 타입을 상속합니다
- **[no_tags]**

  타입 테스트(이제 이름이 testtypes)를 실행하도록 alltests를 수정합니다
- **[no_tags]**

  외래 키를 올바르게 내보내도록 Join 객체를 수정합니다(cs 973)
- **[no_tags]**

  상속을 사용하는 매퍼에 대한 관계 생성을 수정했습니다(cs 973)
