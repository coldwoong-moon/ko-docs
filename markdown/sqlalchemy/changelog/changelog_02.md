<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_02.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.2 변경 이력

## 0.2.8

릴리스: Tue Sep 05 2006

- **[no_tags]**

  연결 메서드와 문서를 정리했습니다. 사용자 지정 DBAPI 인수는 쿼리 문자열, ‘create_engine’의 ‘connect_args’ 인수, 또는 ‘create_engine’의 ‘creator’ 함수를 통한 사용자 지정 생성 함수에 지정합니다.
- **[no_tags]**

  Pool에 “recycle” 인수를 추가했습니다. create_engine에서는 “pool_recycle”이며 기본값은 3600초입니다. 오래된 연결을 자동으로 닫는 db를 처리하기 위해, 이 시간이 지난 연결은 닫히고 새 연결로 교체됩니다

  참고: [#274](https://www.sqlalchemy.org/trac/ticket/274)
- **[no_tags]**

  풀링된 연결의 “invalidate” 의미를 변경했습니다. 다음번 호출될 때 다시 연결하도록 기반 연결 레코드에 지시합니다. connection.cursor()에 대한 내부 호출에서 오류가 발생하면 “invalidate”가 자동으로도 호출됩니다. 이로써 연결하는 애플리케이션을 재시작하지 않고도, 중지되었다가 시작된 데이터베이스에 연결 풀이 다시 연결할 수 있기를 기대합니다

  참고: [#121](https://www.sqlalchemy.org/trac/ticket/121)
- **[no_tags]**

  이런! 튜토리얼 doctest가 꽤 오랫동안 깨져 있었습니다.
- **[no_tags]**

  매퍼의 add_property() 메서드는 주어진 프로퍼티가 컴파일되지 않은 매퍼를 참조하는 경우에 대비해 “모든 매퍼 컴파일” 단계를 수행합니다(튜토리얼이 바로 그런 경우였습니다!)
- **[no_tags]**

  생성하기 전에 pg 시퀀스가 이미 존재하는지 확인합니다

  참고: [#277](https://www.sqlalchemy.org/trac/ticket/277)
- **[no_tags]**

  MapperExtension.get_session을 통해 컨텍스트 세션이 설정된 경우(sessioncontext 플러그인 등을 사용할 때처럼), 상위 객체가 이미 어떤 세션과 함께 영속 상태에 있지 않으면 지연 로드 작업은 기본적으로 그 세션을 사용합니다.
- **[no_tags]**

  데이터베이스 아이덴티티가 없는 객체에 대해서는 지연 로드가 실행되지 않습니다(이유는 <https://www.sqlalchemy.org/trac/wiki/WhyDontForeignKeysLoadData> 를 참고하세요)
- **[no_tags]**

  캐스케이드를 시작할 상위 객체를 사용할 수 없는 특정 조건에서, 작업 단위가 “delete-orphan” 캐스케이드의 일부인 “고아” 객체를 더 잘 검사합니다.
- **[no_tags]**

  매퍼는 attribute 패키지와의 상호작용을 바탕으로 자신의 객체 중 하나가 “고아”인지 알 수 있습니다. 이 검사는 객체가 서로 연결되고 분리될 때 각 관계에 대해 유지되는 상태 플래그를 기반으로 합니다.
- **[no_tags]**

  이제 “delete-orphan”이 있는 자기 참조 관계를 선언하는 것은 유효하지 않습니다(위에서 언급한 검사로 인해 저장이 불가능해지기 때문입니다)
- **[no_tags]**

  작업 단위가 관계의 일부로 객체를 flush()하려 할 때 객체가 세션의 일부인지에 대한 검사를 개선했습니다..
- **[no_tags]**

  문 실행이 표현식에서 같은 BindParam 객체를 두 번 이상 사용하는 것을 지원합니다. 위치 매개변수의 처리를 단순화했습니다. 기본 아이디어를 알아낸 Bill Noon님의 훌륭한 작업입니다.

  참고: [#280](https://www.sqlalchemy.org/trac/ticket/280)
- **[no_tags]**

  postgres 리플렉션이 pg_schema 테이블을 사용하도록 옮겨졌으며, create_engine에 use_information_schema=True 인수를 사용하여 재정의할 수 있습니다.

  참고: [#60](https://www.sqlalchemy.org/trac/ticket/60), [#71](https://www.sqlalchemy.org/trac/ticket/71)
- **[no_tags]**

  MetaData, Table, Column에 case_sensitive 인수를 추가했습니다. 상위 schemaitem의 플래그 설정이 None이 아닌지를 바탕으로, 그렇지 않으면 식별자 이름이 모두 소문자인지 여부를 바탕으로 값이 자동으로 결정됩니다. True로 설정하면 대소문자가 섞이거나 대문자인 식별자에 따옴표가 적용됩니다. 예약어로 알려져 있거나 다른 비표준 문자가 포함된 식별자에는 모든 경우에 자동으로 따옴표가 적용됩니다. 여러 데이터베이스 방언이 이 동작 전체를 재정의할 수 있지만, 현재는 모두 기본 동작을 사용하고 있습니다. postgres, mysql, sqlite, oracle에서 테스트했습니다. firebird, ms-sql에서는 더 많은 테스트가 필요합니다. 다음과 관련하여 진행 중인 작업의 일부입니다

  참고: [#155](https://www.sqlalchemy.org/trac/ticket/155)
- **[no_tags]**

  pysqlite가 설치되어 있지 않아도 실행되도록 단위 테스트를 갱신했습니다. 풀 테스트는 모의 DBAPI를 사용합니다
- **[no_tags]**

  url이 비밀번호의 이스케이프된 문자를 지원합니다

  참고: [#281](https://www.sqlalchemy.org/trac/ticket/281)
- **[no_tags]**

  UNION 쿼리에 limit/offset을 추가했습니다(다만 oracle에는 아직 없습니다)
- **[no_tags]**

  DateTime과 Time 타입에 “timezone=True” 플래그를 추가했습니다. 지금까지는 postgres가 이를 “TIME[STAMP] (WITH|WITHOUT) TIME ZONE”으로 변환하므로, 시간대의 존재 여부를 더 잘 제어할 수 있습니다(psycopg2는 가능하면 tzinfo가 있는 datetime을 반환하는데, 이는 tzinfo가 없는 datetime과 혼동을 일으킬 수 있습니다).
- **[no_tags]**

  distinct와 함께 query.count()를 사용하는 것과, SelectResults count()의 **kwargs를 수정합니다

  참고: [#287](https://www.sqlalchemy.org/trac/ticket/287)
- **[no_tags]**

  자동 로드가 실패하면 MetaData에서 Table의 등록을 해제합니다.

  참고: [#289](https://www.sqlalchemy.org/trac/ticket/289)
- **[no_tags]**

  py2.5의 sqlite3 임포트

  참고: [#293](https://www.sqlalchemy.org/trac/ticket/293)
- **[no_tags]**

  startswith()/endswith()의 유니코드 수정

  참고: [#296](https://www.sqlalchemy.org/trac/ticket/296)

## 0.2.7

릴리스: Sat Aug 12 2006

- **[no_tags]**

  모든 쿼리/생성/삭제에 사용될 때 개별 테이블, 스키마, 열 식별자에 데이터베이스별 따옴표 처리를 켤 수 있도록 따옴표 처리 기능을 마련했습니다. Table이나 Column의 “quote=True”와 Table의 “quote_schema=True”를 통해 활성화됩니다. 훌륭한 노력을 기울여 주신 Aaron Spike님께 감사드립니다.
- **[no_tags]**

  assignmapper가 is_primary=True를 설정하고 있어, 중복 매퍼가 설정되어도 오류를 발생시키지 않아 온갖 혼란을 일으키던 것을 수정했습니다
- **[no_tags]**

  Mapper에 allow_null_pks 옵션을 추가했습니다. 일부 기본 키 열이 null인 행을 허용합니다(즉 외부 조인 등에 매핑할 때)
- **[no_tags]**

  ”new” 리스트나 UOWTask “objects” 리스트 안의 순서를 유지하지 않도록 unitofwork를 수정했습니다. 대신 새 객체는 세션에 new로 등록될 때 순서 식별자가 붙고, INSERT 문은 매퍼의 save_obj 안에서 정렬됩니다. 기본적으로 INSERT 순서 지정이 플러시 주기의 맨 끝으로 밀려났습니다. 이렇게 하면 UOWTask 안에서 일어나는 다양한 정렬과 구성(특히 순환 작업 정렬)이 순서 유지를 걱정할 필요가 없습니다(어차피 유지하지도 않고 있었습니다)
- **[no_tags]**

  참조된 테이블이 아직 로드되지 않은 경우 자동 로드하도록 외래 키의 리플렉션을 수정했습니다
- **[no_tags]**

  - URL 쿼리 문자열 인수를 connect() 함수에 전달합니다

  참고: [#256](https://www.sqlalchemy.org/trac/ticket/256)
- **[no_tags]**

  - oracle 불리언 타입

  참고: [#257](https://www.sqlalchemy.org/trac/ticket/257)
- **[no_tags]**

  관계의 사용자 지정 기본/보조 조인 조건이 기본적으로 backref에 전파*됩니다*. backref()를 지정하면 이 동작을 재정의합니다.
- **[no_tags]**

  sql.Join에서 모호한 조인 조건을 더 잘 검사합니다. 조인 조건을 합리적으로 결정할 수 없는 경우 PropertyLoader(즉 relation()/backref())에서 더 나은 오류 메시지로 전파됩니다.
- **[no_tags]**

  sqlite가 테이블 리플렉션 시 ForeignKeyConstraint 객체를 올바르게 생성합니다.
- **[no_tags]**

  다음을 위한 변경에서 비롯된 풀 조정입니다. 오버플로 카운터는 연결이 실제로 성공한 경우에만 감소해야 합니다. 이를 테스트하려는 테스트 스크립트를 추가했습니다.

  참고: [#224](https://www.sqlalchemy.org/trac/ticket/224)
- **[no_tags]**

  기본값의 mysql 리플렉션이 PassiveDefault가 되도록 수정했습니다
- **[no_tags]**

  MS-SQL에 리플렉션되는 ‘tinyint’, ‘mediumint’ 타입을 추가했습니다.

  참고: [#263](https://www.sqlalchemy.org/trac/ticket/263), [#264](https://www.sqlalchemy.org/trac/ticket/264)
- **[no_tags]**

  SingletonThreadPool이 크기를 가지며 정리 단계를 수행하여, 주어진 수의 스레드 로컬 연결만 남게 합니다(스레드를 대량으로 폐기하는 sqlite 애플리케이션에 필요)
- **[no_tags]**

  지연 로더의 작은 pickle 버그를 수정했습니다

  참고: [#265](https://www.sqlalchemy.org/trac/ticket/265), [#267](https://www.sqlalchemy.org/trac/ticket/267)
- **[no_tags]**

  특정 버전이 SHOW CREATE TABLE 호출에 대해 문자열 대신 배열을 반환하던 mysql 리플렉션의 잠재적 오류를 수정했습니다
- **[no_tags]**

  조인에 매핑할 때의 지연 로드를 수정합니다

  참고: [#1770](https://www.sqlalchemy.org/trac/ticket/1770)
- **[no_tags]**

  모든 create()/drop() 호출에 “connectable” 키워드 인수가 있습니다. “engine”은 사용 중단되었습니다.
- **[no_tags]**

  adodbapi에서 동작하도록 ms-sql connect()를 수정했습니다
- **[no_tags]**

  Select()에 “nowait” 플래그를 추가했습니다
- **[no_tags]**

  클래스 A가 B를 상속하는지 확인하는 상속 검사가 직접적인 __mro__ 검사 대신 issubclass()를 사용하여, 매퍼 상속이 클래스 상속에 더 유연하게 대응할 수 있습니다

  참고: [#271](https://www.sqlalchemy.org/trac/ticket/271)
- **[no_tags]**

  ORDER BY 절이 있는 SelectResults에 집계(즉 max, min 등)를 호출하면 SelectResults가 서브셀렉트를 사용합니다

  참고: [#252](https://www.sqlalchemy.org/trac/ticket/252)
- **[no_tags]**

  데이터베이스별 타입을 더 쉽게 사용할 수 있도록 타입을 수정했으며, 이 방식과 함께 동작하도록 mysql 텍스트 타입을 수정했습니다

  참고: [#269](https://www.sqlalchemy.org/trac/ticket/269)
- **[no_tags]**

  sqlite 날짜 타입 구성을 일부 수정했습니다
- **[no_tags]**

  MS-SQL에 MSTinyInteger를 추가했습니다

  참고: [#263](https://www.sqlalchemy.org/trac/ticket/263)

## 0.2.6

릴리스: Thu Jul 20 2006

- **[no_tags]**

  새로운 ForeignKeyConstraint와 PrimaryKeyConstraint 객체를 통해 진정한 복합 기본 키 및 외래 키 제약 조건을 허용하도록 스키마를 크게 개편했습니다. 기존의 기본 키/외래 키 생성 방법은 변경되지 않았지만 내부적으로 이 새 객체들을 사용합니다. 테이블 생성과 리플렉션은 이제 열 중심이 아니라 더 테이블 중심입니다.

  참고: [#76](https://www.sqlalchemy.org/trac/ticket/76)
- **[no_tags]**

  이전에 잘 동작하지 않던 MapperExtension 호출 방식을 전면 개편했습니다
- **[no_tags]**

  ActiveMapper를 조정하여 자기 참조 관계를 지원합니다
- **[no_tags]**

  SessionContext를 직접 서브클래싱하는 대신 ‘.context’로 참조하도록 (activemapper/threadlocal의) objectstore를 약간 재배치했습니다.
- **[no_tags]**

  activemapper를 임포트할 때 해당 모듈이 활성화되어 있으면 activemapper가 threadlocal의 objectstore를 사용합니다
- **[no_tags]**

  ’@’가 포함된 파일 이름을 허용하도록 URL 정규식을 조금 수정했습니다
- **[no_tags]**

  Session expunge/update 등을 수정했습니다… 더 많은 정리가 필요합니다.
- **[no_tags]**

  select_table 매퍼가 *여전히* 항상 컴파일되지는 않던 문제
- **[no_tags]**

  Boolean 데이터 타입을 고쳤습니다
- **[no_tags]**

  assignmapper가 프록시하는 메서드 목록에 count()/count_by()를 추가했습니다. 이로써 activemapper에도 추가됩니다
- **[no_tags]**

  연결 예외를 DBAPIError로 감쌉니다
- **[no_tags]**

  이제 매핑 내부 클래스에 __autoload__ = True 어트리뷰트를 제공하면 ActiveMapper가 데이터베이스에서 열 정의를 자동 로드하는 것을 지원합니다. 현재 관계의 리플렉션은 지원하지 않습니다.
- **[no_tags]**

  지연된(deferred) 열 로드가 일부 상황에서 flush()의 연결 상태를 망가뜨릴 수 있던 문제를 수정했습니다
- **[no_tags]**

  expunge()가 캐스케이드와 함께 동작하지 않던 문제를 수정했습니다.
- **[no_tags]**

  캐스케이드 작업의 잠재적 무한 루프를 수정했습니다.
- **[no_tags]**

  ”synonym()” 함수를 추가했습니다. 프로퍼티에 적용하여 propname을 다른 것과 같게 만들며, 프로퍼티를 재정의하면서도 원래 propname을 select_by()에서 접근할 수 있게 하기 위한 것입니다.
- **[no_tags]**

  특히 polymorphic_union의 타입 문제에 도움이 되도록 절 구성의 타입 처리를 수정합니다(CAST/ColumnClause가 자신의 타입을 프록시 열에 전파합니다)
- **[no_tags]**

  매퍼 컴파일 작업이 계속되고 있으며, 언젠가는 동작할 것입니다…. 순환 컴파일을 더 잘 처리하기 위해 MapperProperty 객체의 초기화를 모든 매퍼가 생성된 이후로 옮겼습니다. 이제 모든 프로퍼티에 do_init() 메서드가 호출되며, 프로퍼티는 “상속된” 상태인 경우 이를 더 잘 인식합니다.
- **[no_tags]**

  자기 참조 관계 또는 (자기 참조이기도 한) 상속 매퍼에 대한 관계에서 즉시 로드가 명시적으로 허용되지 않습니다
- **[no_tags]**

  까다로운 oracle을 달래기 위해 query._get의 바인드 매개변수 크기를 줄였습니다

  참고: [#244](https://www.sqlalchemy.org/trac/ticket/244)
- **[no_tags]**

  table.create()/table.drop()에 ‘checkfirst’ 인수를 추가했으며 table.exists()도 추가했습니다

  참고: [#234](https://www.sqlalchemy.org/trac/ticket/234)
- **[no_tags]**

  상속에 대한 그 밖의 진행 중인 수정

  참고: [#245](https://www.sqlalchemy.org/trac/ticket/245)
- **[no_tags]**

  평소와 같은 attribute/backref/orphan/이력 추적 조정…

## 0.2.5

릴리스: Sat Jul 08 2006

- **[no_tags]**

  순회가 서로를 참조하는 두 매퍼를 만나면 발생하던 select_by()의 무한 루프 버그를 수정했습니다
- **[no_tags]**

  PYTHONPATH를 무력화하는 새로운 setuptools 동작을 우회하여, sys.path에 ‘./lib/’를 삽입하도록 모든 단위 테스트를 업그레이드했습니다
- **[no_tags]**

  어트리뷰트/의존성 등에 대한 추가 수정….
- **[no_tags]**

  DynamicMetaData가 연결되지 않은 경우의 오류 처리를 개선했습니다
- **[no_tags]**

  MS-SQL 지원이 대체로 동작합니다(pymssql로 테스트)
- **[no_tags]**

  이제 그룹 안의 UPDATE와 DELETE 문이 기본 키 값 순서로 정렬되어 순서가 더 결정적입니다
- **[no_tags]**

  이제 after_insert/delete/update 매퍼 확장이 객체별 테이블별이 아니라 객체별로 호출됩니다
- **[no_tags]**

  매퍼 컴파일에 대한 추가 수정/리팩터링

## 0.2.4

릴리스: Tue Jun 27 2006

- **[no_tags]**

  매퍼가 매핑된 클래스에 init.__name__을 설정할 때 try/except를 사용하여 python 2.3을 지원합니다
- **[no_tags]**

  트랜잭션이 진행 중인데도 threadlocal 엔진이 자동 커밋하던 버그를 수정했습니다
- **[no_tags]**

  지연 로드(lazy load)와 지연된 로드(deferred load) 작업을 수행하려면 상위 객체가 Session 안에 있어야 합니다. 이전에는 작업이 단순히 빈 리스트나 None을 반환했지만 이제는 예외를 발생시킵니다.
- **[no_tags]**

  주어진 객체가 이전에 연결되었던 세션이 가비지 컬렉션된 경우 Session.update()가 약간 더 관대합니다. 그렇지 않은 경우에는 여전히 이전 Session에서 인스턴스를 명시적으로 제거해야 합니다.
- **[no_tags]**

  매퍼 컴파일을 수정하여 더 많은 오류 조건을 검사합니다
- **[no_tags]**

  정렬/limit/offset과 결합된 즉시 로딩을 조금 수정했습니다
- **[no_tags]**

  정말 놀랍게도 ‘CREATE TABLE’과 ‘(<나머지 부분>’ 사이에 공백 하나를 추가했습니다. 왜냐하면 *그것이 MySQL이 예약어가 아닌 테이블 이름을 나타내는 방식이기 때문입니다…..*

  참고: [#206](https://www.sqlalchemy.org/trac/ticket/206)
- **[no_tags]**

  다대다 관계의 올바른 저장과 관련된 상속 추가 수정
- **[no_tags]**

  mysql 방언에 명시적인 모듈을 지정할 때의 버그를 수정했습니다
- **[no_tags]**

  QueuePool이 타임아웃되면 잘못하여 또 다른 연결을 만드는 대신 TimeoutError를 발생시킵니다
- **[no_tags]**

  풀에서 사용하던 Queue.Queue를, 뮤텍스로 threading.RLock을 사용하는 로컬 수정 버전(py2.3/2.4에서 동작!)으로 교체했습니다. 이는 ConnectionFairy의 __del__() 메서드가 Queue의 get() 메서드 안에서 호출되어 put() 메서드로 연결을 Queue에 반환함으로써, threading.RLock을 사용하지 않으면 재진입 멈춤이 발생하던 보고된 사례를 수정하기 위한 것입니다.
- **[no_tags]**

  기본 키 열에 외래 키 제약 조건이 있으면 postgres가 SERIAL 키워드를 넣지 않습니다
- **[no_tags]**

  ConnectionFairy의 cursor() 메서드가 db별 확장 인수를 전달할 수 있게 합니다

  참고: [#221](https://www.sqlalchemy.org/trac/ticket/221)
- **[no_tags]**

  지연 로드 바인드 매개변수가 열 타입을 올바르게 전파합니다

  참고: [#225](https://www.sqlalchemy.org/trac/ticket/225)
- **[no_tags]**

  새로운 MySQL 타입: MSEnum, MSTinyText, MSMediumText, MSLongText 등. 숫자 타입에서 MS 전용 길이/정밀도 매개변수를 더 많이 지원합니다. Mike Bernson님이 패치를 제공했습니다
- **[no_tags]**

  연결 풀 invalidate()에 대한 일부 수정

  참고: [#224](https://www.sqlalchemy.org/trac/ticket/224)

## 0.2.3

릴리스: Sat Jun 17 2006

- **[no_tags]**

  매퍼 컴파일이 지연되도록 전면 개편했습니다. 이를 통해 매퍼를 어떤 순서로든 생성할 수 있으며, 매퍼 간의 관계는 매퍼가 처음 사용될 때 컴파일됩니다.
- **[no_tags]**

  특히 backref를 사용할 때 캐스케이드 동작의 상당히 큰 속도 병목을 수정했습니다
- **[no_tags]**

  어트리뷰트 계측 모듈이 완전히 다시 작성되었습니다. 이제 훨씬 더 단순하고 명확하며 약간 더 빠릅니다. 어트리뷰트의 “이력”은 더 이상 변경마다 세세하게 관리되지 않으며, 대신 인스턴스가 처음 로드될 때 생성되는 “CommittedState” 객체의 일부입니다. HistoryArraySet이 없어졌으며, 리스트 어트리뷰트의 동작은 이제 더 개방적입니다(즉 더 이상 집합이 아닙니다).
- **[no_tags]**

  py2.4의 “set” 구성 요소를 내부적으로 사용하며, “set”을 사용할 수 없거나 순서가 필요한 경우 sets.Set으로 폴백합니다.
- **[no_tags]**

  rollback() 호출을 반복해도 실패하지 않도록 트랜잭션 제어를 수정합니다(더 큰 try/except 트랜잭션 블록 안에서 flush()가 예외를 발생시킬 때 꽤 심하게 실패하고 있었습니다)
- **[no_tags]**

  relation()의 “foreignkey” 인수는 리스트일 수도 있습니다. 외래 키 자동 감지를 수정했습니다

  참고: [#151](https://www.sqlalchemy.org/trac/ticket/151)
- **[no_tags]**

  스키마 이름이 있는 테이블이 MetaData 객체에 올바르게 인덱싱되지 않던 버그를 수정했습니다
- **[no_tags]**

  ”key” 프로퍼티가 재정의된 Column에 대해 ResultProxy에서 타입 변환이 일어나지 않던 버그를 수정했습니다

  참고: [#207](https://www.sqlalchemy.org/trac/ticket/207)
- **[no_tags]**

  URL의 ‘port’ 어트리뷰트가 존재하는 경우 정수가 되도록 수정했습니다
- **[no_tags]**

  ”secondary”로 매핑된 다대다 테이블에 추가 열이 있으면 삭제 작업이 동작하지 않던 오래된 버그를 수정했습니다
- **[no_tags]**

  UNION 쿼리에 대한 매핑의 버그 수정
- **[no_tags]**

  DB 드라이버가 없을 때 잘못된 예외 클래스가 발생하던 문제를 수정했습니다
- **[no_tags]**

  존재하지 않는 테이블을 리플렉션할 때 발생하는 NonExistentTable 예외를 추가했습니다

  참고: [#138](https://www.sqlalchemy.org/trac/ticket/138)
- **[no_tags]**

  일대일 backref와 관련하여 ActiveMapper를 조금 수정했으며, 그 밖의 리팩터링을 했습니다
- **[no_tags]**

  매핑된 클래스에서 재정의된 생성자가 원래 클래스의 __name__과 __doc__을 가져옵니다
- **[no_tags]**

  매퍼 확장과 관련된 selectresult.py의 작은 버그를 수정했습니다

  참고: [#200](https://www.sqlalchemy.org/trac/ticket/200)
- **[no_tags]**

  cascade_mappers를 조금 조정했습니다. 현재 그다지 강력하게 지원되는 함수는 아닙니다
- **[no_tags]**

  타이핑 정보를 더 잘 전파하도록 between(), column.between()을 일부 수정했습니다

  참고: [#202](https://www.sqlalchemy.org/trac/ticket/202)
- **[no_tags]**

  객체 생성에 실패하면 세션에 추가되지 않습니다

  참고: [#203](https://www.sqlalchemy.org/trac/ticket/203)
- **[no_tags]**

  CAST 함수를 ansicompiler에 자체 컴파일 함수를 가진 독립적인 절 객체로 만들었습니다. MySQL은 Date 타입에 대해서만 표준 CAST 구문을 지원하는 것으로 보이므로, 이를 통해 MySQL이 대부분의 CAST 호출을 조용히 무시할 수 있습니다. 문자열, 정수 등에 대한 MySQL 호환 CAST 지원은 TODO입니다

## 0.2.2

릴리스: Mon Jun 05 2006

- **[no_tags]**

  다형적 상속 동작을 크게 개선하여 인접 리스트 테이블 구조와 함께 동작할 수 있게 했습니다

  참고: [#190](https://www.sqlalchemy.org/trac/ticket/190)
- **[no_tags]**

  상속 관계 전반에 대한 주요 수정과 리팩터링, 더 많은 단위 테스트
- **[no_tags]**

  create_engine()의 “echo_pool” 플래그를 수정했습니다
- **[no_tags]**

  문서를 수정하여, threadlocal 전략에서 close()를 사용하는 것이 안전하지 않다는 잘못된 정보를 제거했습니다(완전히 안전합니다!)
- **[no_tags]**

  create_engine()이 URL을 문자열 또는 유니코드로 받을 수 있습니다

  참고: [#188](https://www.sqlalchemy.org/trac/ticket/188)
- **[no_tags]**

  firebird 지원이 부분적으로 완료되었습니다. 노력해 주신 James Ralston님과 Brad Clements님께 감사드립니다.
- **[no_tags]**

  깨져 있던 Oracle url 변환을 수정했습니다. ‘database’ 필드가 있으면 호스트/포트/sid를 cx_oracle makedsn()에 전달하고, 그렇지 않으면 ‘host’ 필드의 TNS 이름을 그대로 사용합니다
- **[no_tags]**

  query.get()/query.load()에 유니코드 기준을 사용하는 것을 수정합니다
- **[no_tags]**

  이제 셀렉터블의 count() 함수가 기준으로 “1” 대신 테이블 기본 키 또는 첫 번째 열을 사용하며, 레이블도 “count” 대신 “rowcount”를 사용합니다.
- **[no_tags]**

  기초적인 “여러 테이블에 매핑” 기능을 정리하고 더 정확하게 문서화했습니다
- **[no_tags]**

  ”default_metadata”라는 DynamicMetaData 인스턴스에 연결하는 global_connect() 함수를 복원했습니다. Table에 MetaData 인수를 생략하면 기본 메타데이터를 사용합니다.
- **[no_tags]**

  세션 캐스케이드 동작과 entity_name 전파를 수정합니다
- **[no_tags]**

  단위 테스트를 하위 디렉터리로 재구성했습니다
- **[no_tags]**

  threadlocal 연결 중첩 패턴에 대한 추가 수정

## 0.2.1

릴리스: Mon May 29 2006

- **[no_tags]**

  create_engine()의 “pool” 인수가 올바르게 전파됩니다
- **[no_tags]**

  URL을 수정하여, 파싱되지 않으면 예외를 발생시키고 빈 필드를 DB 연결 문자열에 전달하지 않습니다(user:host@/db와 같은 문자열이 postgres에서 깨지고 있었습니다)
- **[no_tags]**

  Mapper가 삽입하고 새 기본 키 값을 다시 얻으려 할 때의 작은 수정
- **[no_tags]**

  ’strategy=”threadlocal“‘과 함께 사용되는 ComposedSQLEngine인 TLEngine의 절반을 다시 작성했습니다. 이제 engine.begin()/engine.commit()을 올바르게 구현하며, 이들은 connection.begin()/trans.commit()과 완전히 중첩됩니다. 약 여섯 개의 단위 테스트를 추가했습니다.
- **[no_tags]**

  pool.Pool의 큰 “아차” 실수로, WeakValueDictionary를 되돌려 놓는 것을 잊었습니다. 이를 검사해야 할 단위 테스트도 조용히 놓치고 있었습니다. ConnectionFairy가 올바르게 스코프를 벗어나는지 확인하도록 단위 테스트를 수정했습니다.
- **[no_tags]**

  SingletonThreadPool에 자리 표시자 dispose() 메서드를 추가했으며, 아직 아무 일도 하지 않습니다
- **[no_tags]**

  예외가 발생하면 rollback()이 자동으로 호출되지만, 진행 중인 트랜잭션이 없는 경우에만 그렇습니다(즉 자동 커밋에 더 가깝게 동작합니다).
- **[no_tags]**

  sqlite 모듈이 없는 경우 sqlite의 예외 발생을 수정했습니다
- **[no_tags]**

  연관 객체 문서에 추가 예제 세부 사항을 넣었습니다
- **[no_tags]**

  Connection이 이미 닫혔는지에 대한 검사를 추가합니다

## 0.2.0

릴리스: Sat May 27 2006

- **[no_tags]**

  이전의 SQLEngine이 이제 Dialect, ConnectionProvider 등을 포함한 다양한 구성 요소로 이루어진 ComposedSQLEngine이 되도록 Engine 시스템을 전면 개편했습니다. 이는 Session과 Mapper뿐 아니라 모든 db 모듈에 영향을 주었습니다.
- **[no_tags]**

  이제 create_engine은 RFC-1738 방식의 문자열만 받습니다: `driver://user:password@host:port/database`

  **갱신** 이 형식은 대체로 RFC-1738이지만 정확히 일치하지는 않으며, “scheme” 부분에 대시나 마침표가 아니라 밑줄이 허용된다는 점이 그 예입니다.
- **[no_tags]**

  연결 범위 지정 방식을 완전히 다시 작성했습니다. 이제 Connection 객체가 절 요소를 직접 실행할 수 있으며, 명시적인 “close”와 함께 닫기를 올바르게 처리하는 지원을 Engine/ORM 전반에 추가했습니다. 연결을 풀에 반환하기 위해 더 이상 내부적으로 __del__에 의존하지 않습니다.

  참고: [#152](https://www.sqlalchemy.org/trac/ticket/152)
- **[no_tags]**

  Session 인터페이스와 범위 지정을 전면 개편했습니다. query(class), save(), save_or_update() 등을 포함한 hibernate 방식의 메서드를 사용합니다. 기본적으로 threadlocal 범위는 설치되지 않습니다. 기반 Schema 객체를 Engine에 바인딩할 필요가 없도록 특정 Engine 및/또는 Connection에 대한 바인딩 인터페이스를 제공합니다. 여러 엔진에 걸친 트랜잭션을 단순하게 집계할 수 있는 기본적인 SessionTransaction 객체를 추가했습니다.
- **[no_tags]**

  매퍼의 의존성과 “캐스케이드” 동작을 전면 개편했습니다. 의존성 로직을 properties.py에서 별도의 모듈 “dependency.py”로 분리했습니다. 이제 “캐스케이드” 동작을 명시적으로 제어할 수 있으며, “delete”, “delete-orphan” 등이 올바르게 구현되었습니다. 이제 의존성 시스템은 플러시 시점에 하위 객체에 상위가 있는지를 판단할 수 있으므로, 삭제와 관련하여 DB에서 그 하위 객체를 어떻게 갱신해야 하는지 더 잘 결정합니다.
- **[no_tags]**

  Engine 대신 MetaData 객체를 기반으로 하도록 Schema를 전면 개편했습니다. 전체 SQL/Schema 시스템을 Engine이 전혀 없이 사용할 수 있으며, 명시적인 Connection 객체만으로 실행할 수 있습니다. “바인딩된” 방식은 스키마 객체에 대한 BoundMetaData를 통해 존재합니다. ProxyEngine은 일반적으로 더 이상 필요하지 않으며 DynamicMetaData로 대체됩니다.
- **[no_tags]**

  진정한 다형적 동작을 구현했습니다. 다음을 수정합니다

  참고: [#167](https://www.sqlalchemy.org/trac/ticket/167)
- **[no_tags]**

  ”oid” 시스템이 완전히 컴파일 시점 동작으로 옮겨졌습니다. oid를 사용할 수 없는 order_by에 사용하면 order_by가 컴파일되지 않습니다. 다음을 수정합니다

  참고: [#147](https://www.sqlalchemy.org/trac/ticket/147)
- **[no_tags]**

  패키징을 전면 개편했습니다. “mapping”은 이제 “orm”이고 “objectstore”는 이제 “session”이며, 이전 “objectstore” 네임스페이스는 “threadlocal” mod를 사용하는 경우 이를 통해 로드됩니다
- **[no_tags]**

  이제 mod는 “import <modname>”을 통해 호출됩니다. mod는 전역적으로 몽키 패치하므로 mod보다 확장을 권장합니다
- **[no_tags]**

  상속하는 매퍼에 프로퍼티를 전파하도록 add_property를 수정합니다

  참고: [#154](https://www.sqlalchemy.org/trac/ticket/154)
- **[no_tags]**

  backref가 원래 프로퍼티의 기본 매퍼에 대해 스스로를 생성하며, 재정의하기 위해 기본/보조 조인 인수를 지정할 수 있습니다. 다형적 매퍼와 함께 사용하는 데 도움이 됩니다
- **[no_tags]**

  ”테이블 존재 여부” 함수가 구현되었습니다

  참고: [#31](https://www.sqlalchemy.org/trac/ticket/31)
- **[no_tags]**

  MetaData 객체에 “create_all/drop_all”이 추가되었습니다

  참고: [#98](https://www.sqlalchemy.org/trac/ticket/98)
- **[no_tags]**

  위상 정렬 알고리즘의 개선과 수정, 그리고 더 많은 단위 테스트
- **[no_tags]**

  문서에 튜토리얼 페이지를 추가했으며, 올바르게 동작하는지 확인하기 위해 사용자 지정 doctest 실행기로 실행할 수도 있습니다. 새로운 코드 패턴에 맞게 문서를 전반적으로 개편했습니다
- **[no_tags]**

  훨씬 더 많은 수정과 리팩터링.
- **[no_tags]**

  마이그레이션 안내는 위키의 <https://www.sqlalchemy.org/trac/wiki/02Migration> 에서 볼 수 있습니다
