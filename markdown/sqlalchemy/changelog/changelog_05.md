<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_05.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.5 변경 이력

## 0.5.9

릴리스 날짜 없음

### sql

- **[sql]**

  expression 패키지의 잘못된 self_group() 호출을 수정했습니다.

  참고: [#1661](https://www.sqlalchemy.org/trac/ticket/1661)

## 0.5.8

릴리스: Sat Jan 16 2010

### sql

- **[sql]**

  Column의 copy() 메서드가 이제 초기화되지 않고 이름이 없는 Column 객체를 지원합니다. 이로써 여러 서브클래스에 공통 열을 배치하는 선언적 도우미를 쉽게 만들 수 있습니다.
- **[sql]**

  Sequence() 같은 기본값 생성기가 copy() 작업을 거쳐도 올바르게 변환됩니다.
- **[sql]**

  Sequence()와 그 밖의 DefaultGenerator 객체를 위치 인수로 받을 뿐 아니라, Column의 “default” 및 “onupdate” 키워드 인수 값으로도 받습니다.
- **[sql]**

  독립적인 열 표현식을 포함하는 복제된 selectable의 열 대응에 영향을 주던 열 산술 버그를 수정했습니다. 이 버그는 일반적으로 다음을 통해 0.6에서만 사용할 수 있는 최신 ORM 동작을 사용할 때만 눈에 띄지만, SQL 표현식 수준에서도 이제 더 올바릅니다.

  참고: [#1568](https://www.sqlalchemy.org/trac/ticket/1568), [#1617](https://www.sqlalchemy.org/trac/ticket/1617)

### postgresql

- **[postgresql]**

  0.5.7에서 약간 개선된 extract() 함수는 올바른 타입 캐스트를 생성하려면 훨씬 더 많은 작업이 필요했습니다(PG의 EXTRACT에서는 상당히 자주 타입 캐스트가 필요한 것으로 보입니다). 이제 날짜/시간/간격 연산에 관한 PG 문서를 바탕으로 한 규칙 딕셔너리를 사용하여 타입 캐스트를 생성합니다. 또한 0.5.7에서 깨졌던 text() 구성체도 다시 받습니다.

  참고: [#1647](https://www.sqlalchemy.org/trac/ticket/1647)

### misc

- **[firebird]**

  더 많은 오류를 연결 끊김으로 인식합니다.

  참고: [#1646](https://www.sqlalchemy.org/trac/ticket/1646)

## 0.5.7

릴리스: Sat Dec 26 2009

### orm

- **[orm]**

  contains_eager()가 이제 “query(Parent).join(Parent.somejoinedsubclass)”라고 할 때, 즉 Parent가 조인된 테이블 상속 서브클래스에 조인할 때 자동으로 생성되는 서브쿼리와 함께 동작합니다. 이전에는 contains_eager()가 서브클래스 테이블을 쿼리에 별도로 잘못 추가하여 카테시안 곱을 만들어 냈습니다. 예제는 티켓 설명에 있습니다.

  참고: [#1543](https://www.sqlalchemy.org/trac/ticket/1543)
- **[orm]**

  query.options()가 이제 해당 동작과 관련 있는 옵션에 대해서만, 이후에 있을 수 있는 추가 하위 로드를 위해 로드된 객체로 전파됩니다. 이로써 contains_eager()가 생성하는 것과 같은 직렬화할 수 없는 여러 옵션이 개별 인스턴스 상태에 들어가지 않습니다.

  참고: [#1553](https://www.sqlalchemy.org/trac/ticket/1553)
- **[orm]**

  Session.execute()가 이제 insert()/update()/delete() 구성체인 전달된 표현식을 기준으로 테이블별 및 매퍼별 바인드를 찾습니다.

  참고: [#1054](https://www.sqlalchemy.org/trac/ticket/1054)
- **[orm]**

  병합할 주어진 객체에서도 어트리뷰트가 None이면, Session.merge()가 이제 다대일 또는 uselist=False 어트리뷰트를 None으로 올바르게 덮어씁니다.
- **[orm]**

  null 기본 키 식별자를 포함하는 일시적 객체를 병합할 때 일어나던 불필요한 select를 수정했습니다.

  참고: [#1618](https://www.sqlalchemy.org/trac/ticket/1618)
- **[orm]**

  relation(), column_property() 등의 “extension” 어트리뷰트에 전달된 변경 가능한 컬렉션이 변경되거나 여러 계측 호출 사이에서 공유되지 않습니다. 이로써 backref 채우기 확장 같은 중복 확장이 리스트에 삽입되는 것을 막습니다.

  참고: [#1585](https://www.sqlalchemy.org/trac/ticket/1585)
- **[orm]**

  CompositeProperty의 get_committed_value() 호출을 수정했습니다.

  참고: [#1504](https://www.sqlalchemy.org/trac/ticket/1504)
- **[orm]**

  columns 목록에 매핑되지 않은 열 엔터티가 있을 때 명확한 “왼쪽”이 없는 join()을 호출하면 Query가 비정상 종료되던 버그를 수정했습니다.

  참고: [#1602](https://www.sqlalchemy.org/trac/ticket/1602)
- **[orm]**

  조인된 테이블 서브클래스에 설정된 복합 열이 제대로 로드되지 않던 버그를 수정했습니다. 이는 다음에 대한 수정의 결과로 버전 0.5.6에서 도입되었습니다. Scott Torborg님께 감사드립니다.

  참고: [#1480](https://www.sqlalchemy.org/trac/ticket/1480), [#1616](https://www.sqlalchemy.org/trac/ticket/1616)
- **[orm]**

  다대일 관계의 “use get” 동작, 즉 지연 로드가 캐시되어 있을 수 있는 query.get() 값으로 대체되는 동작이, 이제 비교되는 두 타입이 정확히 같은 클래스는 아니지만 같은 “친화성(affinity)”을 공유하는(즉 Integer와 SmallInteger) 조인 조건에서도 동작합니다. 또한 PGText/Text처럼 리플렉션된 타입과 리플렉션되지 않은 타입의 조합도 0.5 방식의 타입 리플렉션에서 동작하게 합니다(0.6은 타입을 일반 버전으로 리플렉션합니다).

  참고: [#1556](https://www.sqlalchemy.org/trac/ticket/1556)
- **[orm]**

  값 딕셔너리의 키로 Cls.attribute를 전달하고 synchronize_session=’expire’(0.6에서는 ‘fetch’)를 사용할 때의 query.update() 버그를 수정했습니다.

  참고: [#1436](https://www.sqlalchemy.org/trac/ticket/1436)

### sql

- **[sql]**

  commit() 메서드가 이후의 close() 호출이 성공할 수 있게 하는 전체 상태를 설정하지 않던 2단계 트랜잭션의 버그를 수정했습니다.

  참고: [#1603](https://www.sqlalchemy.org/trac/ticket/1603)
- **[sql]**

  Informixdb가 사용하는 기본 paramstyle로 보이는 “numeric” paramstyle을 수정했습니다.
- **[sql]**

  select의 columns 절에서 반복되는 표현식의 중복을 실제 문자열이 아니라 각 절 요소의 동일성을 기준으로 제거합니다. 이로써 “qmark” 방식의 바인드 매개변수처럼 모두 똑같이 렌더링되더라도 위치 기반 요소가 올바르게 렌더링됩니다.

  참고: [#1574](https://www.sqlalchemy.org/trac/ticket/1574)
- **[sql]**

  연결 풀 연결과 연관된 커서(즉 _CursorFairy)가 이제 __iter__()를 기반 커서로 올바르게 프록시합니다.

  참고: [#1632](https://www.sqlalchemy.org/trac/ticket/1632)
- **[sql]**

  타입이 이제 “친화성 비교” 연산을 지원합니다. 즉, Integer/SmallInteger가 “호환”되며 Text/String, PickleType/Binary 등도 마찬가지입니다. 다음의 일부입니다.

  참고: [#1556](https://www.sqlalchemy.org/trac/ticket/1556)
- **[sql]**

  alias()의 alias()를 복제하거나 변환할 수 없던 버그를 수정했습니다(ORM 작업에서 자주 발생합니다).

  참고: [#1641](https://www.sqlalchemy.org/trac/ticket/1641)

### postgresql

- **[postgresql]**

  새로운 postgres.PGDoublePrecision 객체를 통해 DOUBLE PRECISION 타입의 리플렉션에 대한 지원을 추가했습니다. 이는 0.6에서 postgresql.DOUBLE_PRECISION입니다.

  참고: [#1085](https://www.sqlalchemy.org/trac/ticket/1085)
- **[postgresql]**

  INTERVAL 타입의 INTERVAL YEAR TO MONTH 및 INTERVAL DAY TO SECOND 구문의 리플렉션에 대한 지원을 추가했습니다.

  참고: [#460](https://www.sqlalchemy.org/trac/ticket/460)
- **[postgresql]**

  현재 스키마 또는 시퀀스에 명시적으로 지정된 스키마를 고려하도록 “has_sequence” 쿼리를 바로잡았습니다.

  참고: [#1576](https://www.sqlalchemy.org/trac/ticket/1576)
- **[postgresql]**

  ”timestamp” 캐스트를 적용할 때 “::” 연산자에 연산자 우선순위 규칙을 적용하도록 extract()의 동작을 수정했습니다. 이로써 올바른 괄호 처리가 보장됩니다.

  참고: [#1611](https://www.sqlalchemy.org/trac/ticket/1611)

### sqlite

- **[sqlite]**

  sqlite 방언이 다른 스키마에 있는 테이블에 대한 CREATE INDEX를 올바르게 생성합니다.

  참고: [#1439](https://www.sqlalchemy.org/trac/ticket/1439)

### mssql

- **[mssql]**

  pyodbc 연결 인수를 구성할 때 TrustedConnection의 이름을 Trusted_Connection으로 변경했습니다

  참고: [#1561](https://www.sqlalchemy.org/trac/ticket/1561)

### oracle

- **[oracle]**

  MetaData .reflect()가 사용하는 “table_names” 방언 함수가, 오버플로가 있는 “인덱스 전용 테이블”을 사용할 때 Oracle이 생성하는 시스템 테이블인 “인덱스 오버플로 테이블”을 제외합니다. 이 테이블들은 SQL로 접근할 수 없으며 리플렉션할 수도 없습니다.

  참고: [#1637](https://www.sqlalchemy.org/trac/ticket/1637)

### misc

- **[ext]**

  클래스가 생성된 뒤에 조인된 테이블 선언적 슈퍼클래스에 열을 추가할 수 있으며(즉 클래스 수준의 어트리뷰트 할당을 통해), 그 열은 서브클래스로 전파됩니다. 이는 0.5.6에서 수정된 다음의 상황과 반대되는 경우입니다.

  참고: [#1523](https://www.sqlalchemy.org/trac/ticket/1523), [#1570](https://www.sqlalchemy.org/trac/ticket/1570)
- **[ext]**

  샤딩 예제의 약간 부정확한 부분을 수정했습니다. ORM에서 열의 동등성 비교는 col1.shares_lineage(col2)를 사용하는 것이 가장 좋습니다.

  참고: [#1491](https://www.sqlalchemy.org/trac/ticket/1491)
- **[ext]**

  ShardedQuery에서 사용하지 않는 load() 메서드를 제거했습니다.

  참고: [#1606](https://www.sqlalchemy.org/trac/ticket/1606)

## 0.5.6

릴리스: Sat Sep 12 2009

### orm

- **[orm]**

  복합 기본 키의 상속 판별자 부분이 업데이트 시 실패하던 버그를 수정했습니다. 다음의 후속 작업입니다.

  참고: [#1300](https://www.sqlalchemy.org/trac/ticket/1300)
- **[orm]**

  다대다 양방향 참조의 한쪽이 자신을 “viewonly”로 선언하는 것을 허용하지 않던 버그를 수정했습니다

  참고: [#1507](https://www.sqlalchemy.org/trac/ticket/1507)
- **[orm]**

  @validates 함수나 다른 AttributeExtension이 로드되지 않은 컬렉션을 로드하여 내부 상태가 손상될 수 있는 상황을 막는 단언문을 추가했습니다.

  참고: [#1526](https://www.sqlalchemy.org/trac/ticket/1526)
- **[orm]**

  일부 작업 순서에서 두 엔터티가 단일 flush() 안에서 서로의 기본 키 값을 맞바꾸지 못하던 버그를 수정했습니다.

  참고: [#1519](https://www.sqlalchemy.org/trac/ticket/1519)
- **[orm]**

  기본 클래스에 자기 참조 즉시 로드가 있는 조인된 테이블 서브클래스가, 관련 객체의 “서브클래스” 테이블을 부모의 “서브클래스” 테이블 데이터로 채우던 드문 문제를 수정했습니다.

  참고: [#1485](https://www.sqlalchemy.org/trac/ticket/1485)
- **[orm]**

  relation()을 이제 더 폭넓게 “재정의”할 수 있습니다. 즉, 부모 클래스의 relation()을 재정의하는 relation()을 명시적으로 지정한 서브클래스가 플러시 중에 반영됩니다. 이는 현재 구체적(concrete) 상속 구성에서 다대다 관계를 지원하기 위한 것입니다. 그 사용 사례를 벗어나면 결과가 다를 수 있습니다.

  참고: [#1477](https://www.sqlalchemy.org/trac/ticket/1477)
- **[orm]**

  relation()에서 불필요한 “지연 로드”를 몇 가지 더 줄였습니다. 컬렉션이 변경될 때 “single_parent=True”가 설정되어 있지 않으면, 반대쪽의 다대일 backref가 “이전” 값을 로드하려고 작동하지 않습니다. 다대일에 직접 할당하면 세션에 이미 있을 수 있는 그 값의 backref 컬렉션을 업데이트하기 위해 여전히 “이전” 값을 로드하므로, 0.5의 동작 규약이 유지됩니다.

  참고: [#1483](https://www.sqlalchemy.org/trac/ticket/1483)
- **[orm]**

  column_property() 등에 기반한 조인된 테이블 상속 어트리뷰트의 로드/새로 고침이 평가에 실패하던 버그를 수정했습니다.

  참고: [#1480](https://www.sqlalchemy.org/trac/ticket/1480)
- **[orm]**

  구체적이지 않은(non-concrete) 상속 구성에서 상속된 매퍼의 MapperProperty를 재정의하는 MapperProperty 객체에 대한 지원을 개선했습니다. 어트리뷰트 확장이 더 이상 서로 무작위로 충돌하지 않습니다.

  참고: [#1488](https://www.sqlalchemy.org/trac/ticket/1488)
- **[orm]**

  표준 SQL에서 UPDATE와 DELETE는 ORDER BY, LIMIT, OFFSET 등을 지원하지 않습니다. 이제 Query.update()와 Query.delete()는 limit(), offset(), order_by(), group_by(), distinct() 중 하나라도 호출된 상태이면 예외를 발생시킵니다.

  참고: [#1487](https://www.sqlalchemy.org/trac/ticket/1487)
- **[orm]**

  AttributeExtension을 sqlalchemy.orm.__all__에 추가했습니다
- **[orm]**

  SQL이나 엔티티가 아닌 표현식으로 query()를 호출했을 때의 오류 메시지를 개선했습니다.

  참고: [#1476](https://www.sqlalchemy.org/trac/ticket/1476)
- **[orm]**

  이제 False나 0을 다형성 판별자로 사용하는 것이 서브클래스뿐 아니라 기본 클래스에서도 동작합니다.

  참고: [#1440](https://www.sqlalchemy.org/trac/ticket/1440)
- **[orm]**

  예상 상태에 대한 일반적인 단언을 비활성화하는 enable_assertions(False)를 Query에 추가했습니다. 사용자 정의 상태를 만들어 내려는 Query 서브클래스에서 사용합니다. 예제는 <https://www.sqlalchemy.org/trac/wiki/UsageRecipes/PreFilteredQuery> 를 참고하세요.

  참고: [#1424](https://www.sqlalchemy.org/trac/ticket/1424)
- **[orm]**

  매핑된 객체의 __len__() 또는 __nonzero__() 메서드가 상태 변경을 일으키면 발생하던 재귀 문제를 수정했습니다.

  참고: [#1501](https://www.sqlalchemy.org/trac/ticket/1501)
- **[orm]**

  Weak/StrongIdentityMap.add()에서 잘못된 예외를 발생시키던 문제를 수정했습니다

  참고: [#1506](https://www.sqlalchemy.org/trac/ticket/1506)
- **[orm]**

  query.join()의 “could not find a FROM clause” 오류 메시지를 수정했습니다. 쿼리가 순수 SQL 구성 요소를 대상으로 할 때 이 메시지가 올바르게 나오지 않았습니다.

  참고: [#1522](https://www.sqlalchemy.org/trac/ticket/1522)
- **[orm]**

  이전의 polymorphic_union 함수를 사용하는 매퍼에 대해 잘못된 기본 키가 계산되는 다소 가상적인 문제를 수정했습니다. 다만 이것은 오래된 기능입니다.

  참고: [#1486](https://www.sqlalchemy.org/trac/ticket/1486)

### sql

- **[sql]**

  column.copy()가 defaults와 onupdates를 복사하도록 수정했습니다.

  참고: [#1373](https://www.sqlalchemy.org/trac/ticket/1373)
- **[sql]**

  0.5.4에서 생긴 extract()의 버그를 수정했습니다. 문자열 “field” 인수가 ClauseElement로 취급되어 더 복잡한 SQL 변환에서 여러 오류를 일으켰습니다.
- **[sql]**

  DISTINCT 같은 단항 표현식이 자신의 타입 처리를 결과 집합에 전파하므로 유니코드 등의 변환이 이루어질 수 있습니다.

  참고: [#1420](https://www.sqlalchemy.org/trac/ticket/1420)
- **[sql]**

  ”info” 인수로 빈 딕셔너리를 전달하면 예외가 발생하던 Table과 Column의 버그를 수정했습니다.

  참고: [#1482](https://www.sqlalchemy.org/trac/ticket/1482)

### oracle

- **[oracle]**

  Oracle 별칭 이름이 잘리지 않던 문제에 대한 0.6의 수정 사항을 백포트했습니다.

  참고: [#1309](https://www.sqlalchemy.org/trac/ticket/1309)

### misc

- **[ext]**

  associationproxy가 생성하는 컬렉션 프록시를 이제 피클할 수 있습니다. 다만 사용자 정의 proxy_factory는 __getstate__와 __setstate__를 정의하지 않는 한 여전히 피클할 수 없습니다.

  참고: [#1446](https://www.sqlalchemy.org/trac/ticket/1446)
- **[ext]**

  __table_args__가 딕셔너리 인수 없이 튜플로 전달되면 Declarative가 유용한 정보를 담은 예외를 발생시킵니다. 문서를 개선했습니다.

  참고: [#1468](https://www.sqlalchemy.org/trac/ticket/1468)
- **[ext]**

  이제 MetaData에 선언된 Table 객체를 primaryjoin/secondaryjoin/ secondary에 전달하는 문자열 표현식에서 사용할 수 있습니다. 이름은 선언적 베이스의 MetaData에서 가져옵니다.

  참고: [#1527](https://www.sqlalchemy.org/trac/ticket/1527)
- **[ext]**

  클래스가 생성된 후에도 (즉 클래스 수준 어트리뷰트 할당으로) 조인 테이블 서브클래스에 열을 추가할 수 있습니다. 열은 이전과 같이 기반 Table에 추가되지만, 이제 매퍼는 “no such column, use column_property() instead” 오류를 발생시키는 대신 새 열을 포함하도록 “조인”을 다시 구성합니다.

  참고: [#1523](https://www.sqlalchemy.org/trac/ticket/1523)
- **[test]**

  예제가 정기적으로 실행되도록 테스트 스위트에 추가했고 사용 중단 경고 몇 가지를 정리했습니다.

## 0.5.5

릴리스: Mon Jul 13 2009

### general

- **[general]**

  단위 테스트를 unittest에서 nose로 마이그레이션했습니다. 테스트를 실행하는 방법은 README.unittests를 참고하세요.

  참고: [#970](https://www.sqlalchemy.org/trac/ticket/970)

### orm

- **[orm]**

  이제 relation()의 “foreign_keys” 인수는 primaryjoin 및 secondaryjoin과 같은 방식으로 backref에 자동으로 전파됩니다. relation()의 backref에 의도적으로 다른 “foreign_keys”를 구성한 극히 드문 사용 사례에서는 이제 양쪽을 모두 명시적으로 구성해야 합니다(실제로 이 설정이 필요한 경우이며, 다음 항목을 참고하세요…).
- **[orm]**

  …정방향/역방향에 서로 다른 foreign_keys 설정을 사용한, 유일하게 알려진 (그리고 정말로 아주 드문) 사용 사례는 부분적으로 자기 자신의 열을 가리키는 복합 외래 키였는데, 관계 방향을 결정할 때 관계의 fk->자기 자신 측면을 사용하지 않도록 개선했습니다.
- **[orm]**

  Session.mapper는 이제 *사용 중단*되었습니다.

  독립적인 객체를 세션의 일부로 만들고 싶다면 session.add()를 호출하세요. 그렇지 않으면 직접 만들어 쓰는 Session.mapper가 이제 <https://www.sqlalchemy.org/trac/wiki/UsageRecipes/SessionAwareMapper> 에 문서화되어 있습니다. 이 메서드는 0.6 전체에 걸쳐 사용 중단 상태로 유지됩니다.
- **[orm]**

  Query가 조인 테이블 서브클래스 엔티티의 개별 열에서 join()할 수 있도록 수정했습니다. 즉 query(SubClass.foo, SubClass.bar).join(<anything>)입니다. 대부분의 경우 “Could not find a FROM clause to join from” 오류가 발생했습니다. 그 밖의 몇몇 경우에는 결과가 서브클래스가 아닌 기본 클래스를 기준으로 반환되었으므로, 이 잘못된 결과에 의존하던 애플리케이션은 조정해야 합니다.

  참고: [#1431](https://www.sqlalchemy.org/trac/ticket/1431)
- **[orm]**

  contains_eager()와 관련된 버그를 수정했습니다. 특정한 드문 경우에 보조 (즉 지연) 로드에 자신을 적용하여 카테시안 곱을 만들어 냈습니다. 보조 로드에 대한 query.options()의 대상 지정을 전반적으로 개선했습니다.

  참고: [#1461](https://www.sqlalchemy.org/trac/ticket/1461)
- **[orm]**

  기본값을 가진 열이 플러시될 때 Composite 타입이 실패하던, 0.5.4에서 생긴 버그를 수정했습니다.
- **[orm]**

  객체 전체가 직렬화되었을 때 변경 가능한 어트리뷰트(즉 PickleType)가 올바르게 역직렬화되지 않던 또 다른 0.5.4 버그를 수정했습니다.

  참고: [#1426](https://www.sqlalchemy.org/trac/ticket/1426)
- **[orm]**

  동의어(synonym)를 사용 중이면 session.is_modified()가 예외를 발생시키던 버그를 수정했습니다.
- **[orm]**

  이전에 피클된 객체를 다시 세션에 넣으면 Session을 명시적으로 닫지 않는 한 완전히 가비지 컬렉션되지 않던 잠재적 메모리 누수를 수정했습니다.
- **[orm]**

  pickletype과 PGArray 같은 리스트 기반 어트리뷰트가 올바르게 merge()되지 않던 버그를 수정했습니다.
- **[orm]**

  동작하지 않던 attributes.set_committed_value 함수를 고쳤습니다.
- **[orm]**

  InstanceState의 피클 형식을 줄여 피클된 인스턴스의 메모리 사용량이 더욱 줄어들 것입니다. 이 형식은 0.5.4 및 이전 버전의 형식과 하위 호환될 것입니다.
- **[orm]**

  이제 sqlalchemy.orm.join과 sqlalchemy.orm.outerjoin이 sqlalchemy.orm.*의 __all__에 추가되었습니다.

  참고: [#1463](https://www.sqlalchemy.org/trac/ticket/1463)
- **[orm]**

  너무 짧은 복합 기본 키 값이 get()에 전달되면 Query의 예외 발생이 실패하던 버그를 수정했습니다.

  참고: [#1458](https://www.sqlalchemy.org/trac/ticket/1458)

### sql

- **[sql]**

  bindparam() 구성 요소를 params 딕셔너리의 키로 보낼 수 있던 execute()(connection, engine, Session 포함)의 잘 알려지지 않은 기능을 제거했습니다. 이 사용법은 문서화되어 있지 않으며, text() 구성 요소가 암시적으로 생성한 bindparam() 객체가 params 딕셔너리에 놓인 문자열과 같은 해시 값을 가질 수 있어 최종 바인드 매개변수를 계산할 때 부적절하게 일치할 수 있는 문제의 핵심입니다. 이 조건을 내부적으로 검사하면 매개변수 렌더링이라는 중요한 작업에 상당한 지연이 추가되므로 이 동작을 제거했습니다. 이 기능을 사용해 왔을 수 있는 애플리케이션에는 하위 호환되지 않는 변경이지만, 이 기능은 문서화된 적이 없습니다.

### misc

- **[engine/pool]**

  StaticPool에 recreate()를 구현했습니다.

## 0.5.4p2

릴리스: Tue May 26 2009

### sql

- **[sql]**

  매개변수에 기반하지 않거나 executemany() 방식이 아닌 SQL 예외의 출력을 고쳤습니다.

### postgresql

- **[postgresql]**

  하드코딩된 TIMESTAMP 함수를 사용 중단했습니다. func.TIMESTAMP(value)로 사용하면 “TIMESTAMP value”를 렌더링했습니다. PostgreSQL은 이 문맥에서 바인드 매개변수를 허용하지 않으므로 일부 플랫폼에서 깨집니다. 하드코딩된 대문자도 부적절하며, 지원해야 할 다른 PG 캐스트도 많습니다. 따라서 대신 텍스트 구성 요소를 사용하세요. 즉 select([“timestamp ‘12/05/09’”])입니다.

## 0.5.4p1

릴리스: Mon May 18 2009

### orm

- **[orm]**

  불완전한 객체에 merge()를 사용하면 발생하던, 0.5.4에서 생긴 어트리뷰트 오류를 수정했습니다.

## 0.5.4

릴리스: Sun May 17 2009

### orm

- **[orm]**

  큰 매퍼 그래프, 많은 수의 객체와 함께 사용하는 Session/flush()의 성능이 크게 향상되었습니다:

  - flush() 과정에서 O(N) 스캔 동작, 즉 세션 전체를 스캔하던 연산을 모두* 제거했습니다. 여기에는 실제로는 그렇지 않은데도 기본 키 값이 변경되고 있다고 잘못 가정하던 극도로 비용이 큰 연산도 포함됩니다.

    - 기존 기본 키 어트리뷰트가 새 값으로 수정되는 경우 전체 스캔을 일으킬 수 있는 예외 사례가 하나 남아 있습니다.
  - 이제 Session의 “약한 참조” 동작이 *완전*해졌습니다. 매핑된 객체나 그 __dict__에 있는 관련 항목/컬렉션에 대해 어떠한 강한 참조도 만들지 않습니다. 객체의 backref와 그 밖의 순환은 더 이상 수정되지 않은 객체에 대한 모든 참조를 놓을 수 있는 Session의 능력에 영향을 주지 않습니다. 대기 중인 변경 사항이 있는 객체는 여전히 플러시될 때까지 강하게 유지됩니다.

    이 구현은 또한 가비지 컬렉션된 항목의 “부활” 과정을 “변경 가능한” 어트리뷰트(즉 PickleType, 복합 어트리뷰트)를 매핑하는 매핑에만 해당하도록 옮겨 성능을 개선합니다. 이로써 gc 과정의 오버헤드가 제거되고 내부 동작이 단순해집니다.

    ”변경 가능한” 어트리뷰트 변경이 객체의 유일한 변경이고 그 객체에 대한 참조가 해제되면, UPDATE를 실행할 때 매퍼는 다른 어트리뷰트 상태에 접근할 수 없습니다. 이는 일부 MapperExtension에 다르게 나타날 수 있습니다.

    이 변경은 내부 어트리뷰트 API에도 영향을 주지만, AttributeExtension 인터페이스나 공개적으로 문서화된 어트리뷰트 함수에는 영향을 주지 않습니다.
  - 작업 단위(unit of work)는 더 이상 flush() 중에 매퍼 전체 그래프에 대한 “의존성” 처리기의 그래프를 생성하지 않고, 대신 대기 중인 변경 사항이 있는 객체를 나타내는 매퍼에 대해서만 그런 처리기를 생성합니다. 서로 연결된 큰 매퍼 그래프에서 엄청난 수의 메서드 호출이 절약됩니다.
  - 이전에 플러시마다 여러 번 일어나던 낭비적인 “테이블 정렬” 연산을 캐시하여 flush()에서 상당한 메서드 호출 횟수도 제거했습니다.
  - mapper._save_obj()의 다른 중복 동작을 단순화했습니다.

  참고: [#1398](https://www.sqlalchemy.org/trac/ticket/1398)
- **[orm]**

  DynamicAttributeImpl의 query_cls가 AppenderQuery의 완전한 믹스인 버전을 받도록 수정하여 AppenderMixin을 서브클래싱할 수 있게 했습니다.
- **[orm]**

  ”다형성 판별자” 열은 기본 키의 일부가 될 수 있으며 올바른 판별자 값으로 채워집니다.

  참고: [#1300](https://www.sqlalchemy.org/trac/ticket/1300)
- **[orm]**

  평가기가 IS NULL 절을 평가할 수 없던 문제를 수정했습니다.
- **[orm]**

  ”dynamic” 관계의 “컬렉션 설정” 함수가 이벤트를 올바르게 시작하도록 수정했습니다. 이전에는 대기 중인 부모 인스턴스에만 컬렉션을 할당할 수 있었고, 그렇지 않으면 수정 이벤트가 올바르게 발생하지 않았습니다. 이제 컬렉션 설정은 merge()와 호환되며, 다음을 수정합니다.

  참고: [#1352](https://www.sqlalchemy.org/trac/ticket/1352)
- **[orm]**

  계측된 디스크립터로 생성한 PropertyOption 객체를 피클할 수 있게 했습니다. 이전에는 query.options(eagerload(MyClass.foo))처럼 디스크립터 기반 옵션으로 로드한 객체를 피클하면 피클 오류가 발생했습니다.
- **[orm]**

  ”지연 로드” SQL 절이 get()이 사용하는 절과 일치하더라도 일부 매개변수가 하드코딩되어 있으면 지연 로더가 get()을 사용하지 않습니다. 이전에는 지연 전략이 get()에서 실패했습니다. 이상적으로는 하드코딩된 매개변수로 get()을 사용해야 하지만 이를 위해서는 추가 개발이 필요합니다.

  참고: [#1357](https://www.sqlalchemy.org/trac/ticket/1357)
- **[orm]**

  query.options()와 연관된 MapperOption 및 그 밖의 상태가 더 이상 로드 중에 각 지연/지연된 로딩 어트리뷰트와 연관된 콜러블 안에 묶이지 않습니다. 이제 옵션은 인스턴스가 채워질 때 인스턴스의 상태 객체에 단 한 번 연관됩니다. 이로써 대부분의 경우 인스턴스/어트리뷰트별 로더 객체가 필요 없어져 개별 인스턴스의 로드 속도와 메모리 오버헤드가 개선됩니다.

  참고: [#1391](https://www.sqlalchemy.org/trac/ticket/1391)
- **[orm]**

  autoflush가 session.merge()를 방해하던 또 다른 위치를 수정했습니다. 이제 autoflush는 merge()가 진행되는 동안 완전히 비활성화됩니다.

  참고: [#1360](https://www.sqlalchemy.org/trac/ticket/1360)
- **[orm]**

  일대일 relation()에서 “변경 가능한 기본 키” 의존성 로직이 제대로 동작하지 못하게 하던 버그를 수정했습니다.

  참고: [#1406](https://www.sqlalchemy.org/trac/ticket/1406)
- **[orm]**

  기본 클래스에서 조인 테이블 서브클래스로의 자기 참조 관계가 올바르게 구성되지 않던, 0.5.3에서 생긴 relation()의 버그를 수정했습니다.
- **[orm]**

  상속 매퍼를 사용할 때 어트리뷰트가 초기화되지 않던 잘 드러나지 않는 매퍼 컴파일 문제를 수정했습니다.
- **[orm]**

  세션 weak_identity_map에 대한 문서를 수정했습니다. 기본값은 True이며, 약한 참조 맵이 사용 중임을 나타냅니다.
- **[orm]**

  relation()이 자기 참조인 경우, 삭제되는 객체가 소유한 컬렉션에 포함된 항목의 외래 키 어트리뷰트가 None으로 설정되지 않던 작업 단위 문제를 수정했습니다.

  참고: [#1376](https://www.sqlalchemy.org/trac/ticket/1376)
- **[orm]**

  즉시 로딩된 관계가 있을 때 Query.update()와 Query.delete()가 실패하던 문제를 수정했습니다.

  참고: [#1378](https://www.sqlalchemy.org/trac/ticket/1378)
- **[orm]**

  이제 이항 primaryjoin 조건의 두 열을 모두 foreign_keys나 remote_side 컬렉션에 지정하면 오류입니다. 이전에는 단지 무의미할 뿐이었지만 비결정적인 방식으로 성공했습니다.

### sql

- **[sql]**

  SQLA 0.6의 “compiler” 확장을 백포트했습니다. 이것은 사용자 정의 ClauseElement 서브클래스와 컴파일러를 생성할 수 있게 하는 표준화된 인터페이스입니다. 특히 데이터베이스별 컴파일을 가진 구성 요소를 만들고 싶을 때 text()의 대안으로 편리합니다. 자세한 내용은 확장 문서를 참고하세요.
- **[sql]**

  바인드 매개변수 목록이 10개보다 크면 예외 메시지를 잘라, 큰 executemany() 문에서 여러 페이지에 달하는 거대한 예외가 화면과 로그 파일을 채우지 않게 합니다.

  참고: [#1413](https://www.sqlalchemy.org/trac/ticket/1413)
- **[sql]**

  `sqlalchemy.extract()`는 이제 방언을 인식하며 SQLite를 포함한 지원 데이터베이스 전반에서 관용적인 방식으로 타임스탬프의 구성 요소를 추출할 수 있습니다.
- **[sql]**

  __clause_element__() 방식의 구성 요소(즉 선언적 열)로 생성한 ForeignKey의 __repr__()과 그 밖의 _get_colspec() 메서드를 수정했습니다.

  참고: [#1353](https://www.sqlalchemy.org/trac/ticket/1353)

### schema

- **[schema] [1341] [ticket: 594]**

  방언이 스키마 처리 방식을 재정의할 수 있도록 IdentifierPreparer 클래스에 quote_schema() 메서드를 추가했습니다. 이로써 MSSQL 방언이 스키마를 ‘database.owner’ 같은 여러 부분으로 된 식별자로 취급할 수 있습니다.

### extensions

- **[extensions]**

  선언적 클래스에 지연된 열 프로퍼티나 그 밖의 열 프로퍼티를 추가하는 동작을 수정했습니다.

  참고: [#1379](https://www.sqlalchemy.org/trac/ticket/1379)

### mysql

- **[mysql]**

  외래 키가 원격 스키마의 테이블을 참조하는 경우, FOREIGN KEY 구성 요소의 리플렉션이 점으로 구분된 schema.tablename 조합을 고려합니다.

  참고: [#1405](https://www.sqlalchemy.org/trac/ticket/1405)

### sqlite

- **[sqlite]**

  SLBoolean 타입이 1만 True로 올바르게 취급하도록 바로잡았습니다.

  참고: [#1402](https://www.sqlalchemy.org/trac/ticket/1402)
- **[sqlite]**

  float 타입이 리플렉션될 때 SLFloat 타입으로 올바르게 매핑되도록 바로잡았습니다.

  참고: [#1273](https://www.sqlalchemy.org/trac/ticket/1273)

### mssql

- **[mssql]**

  세이브포인트 로직이 세이브포인트와 관련 없는 루틴을 침범하지 않도록 동작 방식을 수정했습니다. 세이브포인트 지원은 아직 매우 실험적입니다.
- **[mssql]**

  버전 2008과 그 이전의 모든 버전을 포괄하는 MSSQL 예약어를 추가했습니다.

  참고: [#1310](https://www.sqlalchemy.org/trac/ticket/1310)
- **[mssql]**

  바이너리 콜레이션 기반 데이터베이스에서 정보 스키마가 동작하지 않던 문제를 바로잡았습니다. 정보 스키마는 이제 mssql에서만 사용하므로 정리했습니다.

  참고: [#1343](https://www.sqlalchemy.org/trac/ticket/1343)

## 0.5.3

릴리스: Tue Mar 24 2009

### orm

- **[orm]**

  session.flush()의 “objects” 인수가 사용 중단되었습니다. 부모와 자식 객체 간의 연결을 나타내는 상태는 연결의 한쪽만 “플러시됨” 상태이고 다른 쪽은 아닌 상황을 지원하지 않으므로, 이 연산을 지원하면 오해를 부르는 결과가 나옵니다.

  참고: [#1315](https://www.sqlalchemy.org/trac/ticket/1315)
- **[orm]**

  이제 Query는 자신의 selectable을 생성하는 __clause_element__()를 구현합니다. 따라서 col.in_(query), union(query1, query2), select([foo]).select_from(query) 등 많은 SQL 표현식에서 Query 인스턴스를 받을 수 있습니다.
- **[orm]**

  이제 Query.join()은 필요한 경우 여러 FROM 절을 구성할 수 있습니다. 예를 들어 query(A, B).join(A.x).join(B.y)는 SELECT A.*, B.* FROM A JOIN X, B JOIN Y가 될 수 있습니다. 즉시 로딩도 자신의 조인을 이 여러 FROM 절에 덧붙일 수 있습니다.

  참고: [#1337](https://www.sqlalchemy.org/trac/ticket/1337)
- **[orm]**

  dynamic_loader()에서 생성 시점 이후의 추가/제거 이벤트가 UOW로 전파되지 않아 flush() 때 반영되지 않던 버그를 수정했습니다.

  참고: [#1347](https://www.sqlalchemy.org/trac/ticket/1347)
- **[orm]**

  클래스 수준 이름이 이미 존재하는 어트리뷰트를 매핑하지 않기로 하기 전에 column_prefix를 확인하지 않던 버그를 수정했습니다.
- **[orm]**

  특정 컬렉션 어트리뷰트에 대한 session.expire()는 대기 중인 backref 추가도 모두 지우므로, 다음 접근은 데이터베이스에 있던 것만 올바르게 반환합니다. 다음 문제에 대한 어느 정도의 우회 방법이 되지만, flush([objects]) 기능을 아예 제거하는 것을 고려하고 있습니다.

  참고: [#1315](https://www.sqlalchemy.org/trac/ticket/1315)
- **[orm]**

  이제 Session.scalar()는 Session.execute()와 같은 방식으로 원시 SQL 문자열을 text()로 변환하며, 같은 대체 **kw 인수를 받습니다.
- **[orm]**

  relation()의 “방향 결정” 로직을 개선하여 mapper(A.join(B)) -> relation-> mapper(B) 같은 까다로운 상황의 방향도 결정할 수 있습니다.
- **[orm]**

  session.flush([somelist])로 객체의 일부 집합을 플러시할 때, 연산 후에도 대기 상태로 남는 객체가 의도치 않게 영속 상태로 추가되지 않습니다.

  참고: [#1306](https://www.sqlalchemy.org/trac/ticket/1306)
- **[orm]**

  ”listen_for_events.py” 예제가 다시 동작하도록 InstrumentationManager에 “post_configure_attribute” 메서드를 추가했습니다.

  참고: [#1314](https://www.sqlalchemy.org/trac/ticket/1314)
- **[orm]**

  이제 정방향 참조와 이를 보완하는 역방향 참조가 둘 다 같은 방향, 즉 ONETOMANY 또는 MANYTOONE인 경우를 감지하여 오류 메시지를 발생시킵니다. 나중에 정신없는 CircularDependencyError가 발생하는 것을 막아 줍니다.
- **[orm]**

  공통 기본 클래스를 가진 여러 조인 테이블 상속 엔티티를 동시에 선택하는 것과 관련된 Query의 버그를 수정했습니다:

  - 이전에는 “A JOIN B”의 “B”에 적용된 변환이 “A”에 잘못 부분 적용되었습니다.
  - 관계에 대한 비교(즉 A.related==someb)가 변환되어야 할 때 변환되지 않았습니다.
  - query(A).join(A.bs).filter(B.foo==’bar’) 같은 다른 필터링이 “B.foo”를 마치 “A”인 것처럼 잘못 변환했습니다.
- **[orm]**

  왼쪽에 별칭이 지정된 객체, 오른쪽에 of_type()이 있을 때 any(), has() 등을 통한 EXISTS 절의 변환을 수정했습니다.

  참고: [#1325](https://www.sqlalchemy.org/trac/ticket/1325)
- **[orm]**

  sqlalchemy.orm.attributes에 어트리뷰트 도우미 메서드 `set_committed_value`를 추가했습니다. 객체, 어트리뷰트 이름, 값을 주면 객체의 “커밋된” 상태, 즉 데이터베이스에서 로드된 것으로 간주되는 상태의 일부로 값을 설정합니다. 직접 만든 컬렉션 로더 등을 작성하는 데 도움이 됩니다.
- **[orm]**

  매퍼/클래스가 아닌 계측된 디스크립터가 전달되어도 Query가 weakref 오류로 실패하지 않고 “Invalid column expression”을 발생시킵니다.
- **[orm]**

  Query.group_by()가 select_from(), with_polymorphic(), from_self()를 사용할 때처럼 FROM 절에 적용된 별칭 지정을 올바르게 고려합니다.

### sql

- **[sql]**

  select()의 alias()는 명백한 스칼라 문맥, 즉 비교 연산에서 사용되면 “스칼라 서브쿼리”로 변환됩니다. 이는 ORM에서 query.subquery()를 사용할 때도 적용됩니다.
- **[sql]**

  Function 객체에 _label 어트리뷰트가 빠져 있던 문제와, select()에서 use_labels와 함께 사용할 때(ORM column_property()에서 사용할 때 등)의 다른 문제를 수정했습니다.

  참고: [#1302](https://www.sqlalchemy.org/trac/ticket/1302)
- **[sql]**

  이제 익명 별칭 이름은 방언이 허용하는 최대 길이까지 잘립니다. 문자 수 제한이 매우 작은 Oracle 같은 DB에서 더 의미가 있습니다.

  참고: [#1309](https://www.sqlalchemy.org/trac/ticket/1309)
- **[sql]**

  __selectable__() 인터페이스가 __clause_element__()로 완전히 대체되었습니다.
- **[sql]**

  TypeEngine이 방언별 타입을 캐시하는 데 사용하는 방언별 캐시가 이제 WeakKeyDictionary입니다. 임의로 많은 수의 엔진이나 방언을 생성하는 애플리케이션에서 방언 객체가 영원히 참조되는 것을 막기 위함입니다. 약간의 성능 저하가 있으며 이는 0.6에서 해결될 것입니다.

  참고: [#1299](https://www.sqlalchemy.org/trac/ticket/1299)

### extensions

- **[extensions]**

  EXISTS나 그 밖의 내장된 FROM 구성 요소로 인해 발생하던 serializer의 재귀 피클 문제를 수정했습니다.
- **[extensions]**

  Declarative는 서브클래스에 국한된 믹스인을 건너뛰기 위해 __bases__를 검색하여 “inherits” 클래스를 찾습니다.
- **[extensions]**

  Declarative는 “inherits” 매퍼 인수가 명시적으로 주어져도 조인 테이블 상속의 기본 조인 조건을 알아냅니다.
- **[extensions]**

  Declarative는 backref()의 “foreign_keys” 인수가 문자열이면 올바르게 해석합니다.
- **[extensions]**

  Declarative는 __table__과 함께 사용할 때, 테이블에 바인딩된 열이 이미 __table__에 있으면 이를 프로퍼티로 받습니다. 이 열은 mapper() properties 딕셔너리에 추가할 때와 같은 방식으로 주어진 키에 다시 매핑됩니다.

### postgresql

- **[postgresql]**

  여러 표현식을 가진 인덱스를 만나도 인덱스 리플렉션이 실패하지 않습니다.
- **[postgresql]**

  sqlalchemy.databases.postgres에 PGUuid와 PGBit 타입을 추가했습니다.

  참고: [#1327](https://www.sqlalchemy.org/trac/ticket/1327)
- **[postgresql]**

  알 수 없는 PG 타입이 도메인 안에 지정되어 있어도 그 타입의 리플렉션이 비정상 종료되지 않습니다.

  참고: [#1327](https://www.sqlalchemy.org/trac/ticket/1327)

### sqlite

- **[sqlite]**

  자동 커서 닫기를 일으키는 cursor.description의 부재를 감지하도록 SQLite 리플렉션 메서드를 수정했습니다. 따라서 존재하는 행이 없는 상태에서 fetchone()을 호출하면 오류를 발생시키는 최근 버전의 pysqlite에서 결과가 없어도 실패하지 않습니다.

### mssql

- **[mssql]**

  pymssql 1.0.1에 대한 예비 지원
- **[mssql]**

  max_identifier_length가 지켜지지 않던 mssql의 문제를 바로잡았습니다.

## 0.5.2

릴리스: Sat Jan 24 2009

### orm

- **[orm]**

  다대다 관계에 지정된 delete-orphan 캐스케이드에 대한 0.5.1의 경고를 더욱 다듬었습니다. 먼저 나쁜 소식은, 이 경고가 다대다와 다대일 관계 모두에 적용된다는 것입니다. 두 경우 모두 SQLA는 “고아(orphan)” 상태를 결정할 때 잠재적 부모의 전체 집합을 스캔하지 않으므로 이는 필요합니다. 영속 객체의 경우 객체를 “고아”로 확정하기 위해 파이썬 내부의 연관 해제 이벤트만 감지합니다. 다음으로 좋은 소식은, 외래 키나 연관 테이블을 통한 일대일 또는 연관 테이블을 통한 일대다를 지원하기 위해, 관계에 연결된 객체가 단일 부모만 갖도록 의도되었음을 나타내는 새 플래그 single_parent=True를 설정할 수 있다는 것입니다. 파이썬 안에서 여러 부모 연관 이벤트가 발생하면 관계가 오류를 발생시킵니다.
- **[orm]**

  슈퍼클래스가 이미 완전히 계측된 후에 매퍼가 생성된 서브클래스에 대해서도 계측을 완전히 설정하도록 0.5.1의 어트리뷰트 계측 변경을 조정했습니다.

  참고: [#1292](https://www.sqlalchemy.org/trac/ticket/1292)
- **[orm]**

  서로 다른 두 부모 클래스에서 같은 대상 클래스로 향하는 두 일대일 관계가 인스턴스를 너무 일찍 제거(expunge)하던 delete-orphan 캐스케이드의 버그를 수정했습니다.
- **[orm]**

  자기 참조 즉시 로딩이, 자기 참조 여부와 관계없이 다른 즉시 로드가 부모 JOIN에 올바르게 조인하지 못하게 하던 즉시 로딩 버그를 수정했습니다. 훌륭한 테스트 케이스를 만들어 준 Alex K님께 감사드립니다.
- **[orm]**

  session.expire()와 관련 메서드는 로드되지 않은 지연 어트리뷰트를 expire()하지 않습니다. 이로써 인스턴스가 새로 고쳐질 때 이들이 불필요하게 로드되지 않습니다.
- **[orm]**

  이제 query.join()/outerjoin()은 query.from_self()나 query.select_from(someselectable)이 호출되었더라도 aliased() 구성 요소를 기존 왼쪽에 올바르게 조인합니다.

  참고: [#1293](https://www.sqlalchemy.org/trac/ticket/1293)

### sql

- **[sql]**

  **”열/테이블 이름의 퍼센트 기호와 공백**
    ” 기능에 대한 추가 수정.

  참고: [#1284](https://www.sqlalchemy.org/trac/ticket/1284)

### mssql

- **[mssql]**

  convert_unicode 처리를 복원했습니다. 결과가 변환 없이 그대로 전달되고 있었습니다.

  참고: [#1291](https://www.sqlalchemy.org/trac/ticket/1291)
- **[mssql]**

  이번에는 정말로 decimal 처리를 수정합니다..

  참고: [#1282](https://www.sqlalchemy.org/trac/ticket/1282)
- **[mssql] [Ticket:1289]**

  테이블을 생성할 때 kwargs만 사용하도록 테이블 리플렉션 코드를 수정했습니다.

## 0.5.1

릴리스: Sat Jan 17 2009

### orm

- **[orm]**

  임시 selectable에 query.join()을 반복해서 실행할 때 메모리가 누수될 수 있던 내부 조인 캐시를 제거했습니다.
- **[orm]**

  Session의 “clear()”, “save()”, “update()”, “save_or_update()” 메서드를 사용 중단하고 “expunge_all()”과 “add()”로 대체했습니다. “expunge_all()”은 ScopedSession에도 추가했습니다.
- **[orm]**

  ”no mapped table” 예외를 현대화하고, declarative에 더 명시적인 __table__/__tablename__ 예외를 추가했습니다.
- **[orm]**

  이제 구체 상속 매퍼는 슈퍼클래스에서 상속되었지만 구체 매퍼 자체에는 정의되지 않은 어트리뷰트를, 접근할 때 설명이 담긴 오류를 발생시키는 InstrumentedAttribute로 계측합니다.

  참고: [#1237](https://www.sqlalchemy.org/trac/ticket/1237)
- **[orm]**

  새로운 relation() 키워드 back_populates를 추가했습니다. 명시적 관계를 사용하여 역참조를 구성할 수 있게 합니다. 구체 매퍼 계층과 다른 클래스 사이에 양방향 관계를 만들 때 필요합니다.

  참고: [#1237](https://www.sqlalchemy.org/trac/ticket/1237), [#781](https://www.sqlalchemy.org/trac/ticket/781)
- **[orm]**

  구체 매퍼에 지정된 relation() 객체에 대한 테스트 커버리지를 추가했습니다.

  참고: [#1237](https://www.sqlalchemy.org/trac/ticket/1237)
- **[orm]**

  Query.from_self()와 query.subquery()는 둘 다 생성된 서브쿼리 안에서 즉시 조인을 렌더링하지 않도록 합니다. “모든 즉시 조인 비활성화” 기능은 새로운 생성형 메서드 query.enable_eagerloads()를 통해 공개적으로 사용할 수 있습니다.

  참고: [#1276](https://www.sqlalchemy.org/trac/ticket/1276)
- **[orm]**

  Query 객체를 인수로 받는 기초적인 집합 연산을 Query에 추가했습니다. union(), union_all(), intersect(), except_(), intersect_all(), except_all()이 포함됩니다. 예제는 Query.union()의 API 문서를 참고하세요.
- **[orm]**

  union이나 별칭이 지정된 union에서 선택하는 쿼리에 Query.join()과 즉시 로드가 연결되지 못하게 하던 버그를 수정했습니다.
- **[orm]**

  구체 매퍼에 지정된 양방향 관계에 대한 짧은 문서 예제를 추가했습니다.

  참고: [#1237](https://www.sqlalchemy.org/trac/ticket/1237)
- **[orm]**

  이제 매퍼는 생성 시점에 클래스 어트리뷰트를 계속 유지되는 최종 InstrumentedAttribute 객체로 계측합니다. _CompileOnAttr/__getattribute__() 방식은 제거되었습니다. 최종적인 효과로, Column 기반의 매핑된 클래스 어트리뷰트를 이제 매퍼 컴파일 연산을 호출하지 않고 클래스 수준에서 완전히 사용할 수 있어 declarative의 일반적인 사용 패턴이 크게 단순해집니다.

  참고: [#1269](https://www.sqlalchemy.org/trac/ticket/1269)
- **[orm]**

  ColumnProperty(및 `deferred` 같은 프런트엔드 도우미)가 더 이상 알 수 없는 **keyword 인수를 무시하지 않습니다.
- **[orm]**

  조인 테이블 상속 및 자식 테이블에 정의된 값이 없는 객체와 함께 사용될 때 unitofwork의 “행 전환” 메커니즘, 즉 INSERT/DELETE를 UPDATE로 변환하는 동작에서 SET 절이 없는 UPDATE가 렌더링되던 버그를 수정했습니다.
- **[orm]**

  다대다 관계에 delete-orphan을 사용하는 것이 사용 중단되었습니다. SQLA는 m2m의 “부모” 전체 목록을 가져오지 않으므로 오해를 부르거나 잘못된 결과가 나옵니다. m2m 테이블에서 delete-orphan 동작을 얻으려면 개별 연관 행이 부모로 취급되도록 명시적 연관 클래스를 사용하세요.

  참고: [#1281](https://www.sqlalchemy.org/trac/ticket/1281)
- **[orm]**

  delete-orphan 캐스케이드에는 항상 delete 캐스케이드가 필요합니다. 이제 delete 없이 delete-orphan을 지정하면 사용 중단 경고가 발생합니다.

  참고: [#1281](https://www.sqlalchemy.org/trac/ticket/1281)

### sql

- **[sql]**

  열 이름의 퍼센트 기호를 처리하는 방법론을 개선했습니다. 테스트를 더 추가했습니다. MySQL과 PostgreSQL 방언은 퍼센트 기호가 있는 식별자에 대해 여전히 올바른 CREATE TABLE 문을 실행하지 않습니다.

  참고: [#1256](https://www.sqlalchemy.org/trac/ticket/1256)

### schema

- **[schema]**

  이제 Index는 열 지향 InstrumentedAttribute(즉 열 기반의 매핑된 클래스 어트리뷰트)를 열 인수로 받습니다.

  참고: [#1214](https://www.sqlalchemy.org/trac/ticket/1214)
- **[schema]**

  (declarative에서처럼) 이름이 없는 Column의 문자열 출력이 (스택 트레이스 등에서) 요청되어도 NoneType 오류가 발생하지 않습니다.
- **[schema]**

  리플렉션된 테이블에서 ForeignKey가 있는 Column을 재정의할 때, 파생 열(즉 select 등의 “가상” 열)이 원래 열만을 대상으로 한 스키마 수준 정리 로직을 의도치 않게 호출하던 버그를 수정했습니다.

  참고: [#1278](https://www.sqlalchemy.org/trac/ticket/1278)

### mysql

- **[mysql]**

  올바르게 이스케이프되도록 MySQL 4.1에서 빠져 있던 키워드를 추가했습니다.

### mssql

- **[mssql]**

  더 견고한 테스트와 함께 큰 decimal 값의 처리를 바로잡았습니다. float에 대한 문자열 조작을 제거했습니다.

  참고: [#1280](https://www.sqlalchemy.org/trac/ticket/1280)
- **[mssql]**

  DBAPI와 호환되도록 mssql의 do_begin 처리가 Connection이 아닌 Cursor를 사용하게 수정했습니다.
- **[mssql]**

  mssql에서 지원되지 않는 savepoint_release의 처리를 변경하여 adodbapi의 SAVEPOINT 지원을 바로잡았습니다.

### misc

- **[declarative]**

  이제 자체 테이블이 없는(즉 단일 테이블 상속을 사용하는) 서브클래스에 Column 객체를 지정할 수 있습니다. 이 열은 기본 테이블에 추가되지만 서브클래스에서만 매핑됩니다.
- **[declarative]**

  조인 상속과 단일 상속 서브클래스 모두, 서브클래스는 슈퍼클래스에 이미 매핑된 열과 서브클래스에 명시된 열만 매핑합니다. Table에 있는 다른 열은 기본적으로 매핑에서 제외되며, __mapper_args__에 빈 exclude_properties 컬렉션을 전달하여 이를 비활성화할 수 있습니다. 자체 열을 정의하는 단일 상속 클래스만 그 열을 매핑하도록 하기 위한 것입니다. 실제로는 exclude_properties 인수를 명시적으로 설정하지 않는 한, 명시적 mapper() 호출로 일반적으로 얻는 것보다 더 정돈된 매핑이 됩니다.
- **[declarative]**

  __table__을 사용하여 기존 테이블을 지정한 선언적 클래스에 새 Column 객체를 추가하면 오류입니다.

## 0.5.0

릴리스: Tue Jan 06 2009

### general

- **[general]**

  문서를 Sphinx로 변환했습니다. 특히 생성된 API 문서는, 편집 문서와 생성된 독스트링을 결합하여 구성하는 본격적인 “API Reference” 섹션으로 만들어졌습니다. 섹션과 API 문서 간의 상호 링크가 크게 개선되었고, 자바스크립트 기반 검색 기능과 모든 클래스, 함수, 멤버의 전체 색인이 제공됩니다.
- **[general]**

  이제 setup.py는 setuptools를 선택적으로만 임포트합니다. 없으면 distutils를 사용합니다. 더 단순한 방식으로 설치하는 새로운 “pip” 설치 프로그램을 easy_install보다 권장합니다.
- **[general]**

  examples 폴더에 PostGIS 통합에 대한 극히 기본적인 예시를 추가했습니다.

### orm

- **[orm]**

  이제 Query.with_polymorphic()은 해당 쿼리에서 mapper.polymorphic_on의 값을 대체하는 세 번째 인수 “discriminator”를 받습니다. 매퍼 자체는 polymorphic_identity가 있더라도 더 이상 polymorphic_on을 설정할 필요가 없습니다. 설정하지 않으면 매퍼는 기본적으로 비다형성으로 로드합니다. 구체 구성은 모든 경우에 다형적으로 사용하면 많은 문제가 생기기 쉬우므로, 이 두 기능을 함께 사용하면 비다형성 구체 상속 구성이 쿼리별로 다형성 로딩을 사용할 수 있습니다.
- **[orm]**

  dynamic_loader는 동적 컬렉션과 그로부터 만들어지는 쿼리 모두에 사용되는 Query 클래스를 사용자 정의하기 위한 query_class=를 받습니다.
- **[orm]**

  query.order_by()는 None을 받으며, 이는 쿼리에서 대기 중인 order_by 상태를 제거하고 매퍼/관계에 구성된 정렬도 취소합니다. 주로 dynamic_loader()에 지정된 정렬을 재정의할 때 유용합니다.

  참고: [#1079](https://www.sqlalchemy.org/trac/ticket/1079)
- **[orm]**

  이제 compile_mappers() 중에 발생한 예외가 보존되어 “고정(sticky) 동작”을 제공합니다. 컴파일되기 전의 매핑된 어트리뷰트에 대한 hasattr() 호출이 실패하는 컴파일을 일으키고 예외를 억제하면, 이후의 컴파일은 차단되고 다음 compile() 호출에서 예외가 다시 발생합니다. 이 문제는 declarative를 사용할 때 자주 발생합니다.
- **[orm]**

  이제 property.of_type()은 prop.of_type(..).any()/has() 및 query.join(prop.of_type(…))의 문맥에서 사용될 때 단일 테이블 상속 대상에서도 인식됩니다.
- **[orm]**

  조인 대상이 프로퍼티 기반 어트리뷰트와 일치하지 않으면 query.join()이 오류를 발생시킵니다. 그렇게 하는 사람은 아마 없겠지만, SQLAlchemy 작성자가 바로 이 엉성한 동작을 한 장본인이었습니다.
- **[orm]**

  weak_instance_map=False를 사용할 때 수정 이벤트가 flush()를 위해 가로채지지 않던 버그를 수정했습니다.

  참고: [#1272](https://www.sqlalchemy.org/trac/ticket/1272)
- **[orm]**

  같은 테이블의 여러 버전을 포함하는 selectable에 대한 Query와, 같은 테이블 열이 여러 수준에서 서로 다른 열 위치에 있는 union 등에 영향을 줄 수 있던 깊은 “열 대응” 문제 몇 가지를 수정했습니다.

  참고: [#1268](https://www.sqlalchemy.org/trac/ticket/1268)
- **[orm]**

  column_property(), relation() 등과 함께 사용하는 사용자 정의 비교자 클래스는 Comparator에 새로운 비교 메서드를 정의할 수 있으며, 이 메서드는 InstrumentedAttribute의 __getattr__()을 통해 사용할 수 있게 됩니다. synonym()이나 comparable_property()의 경우 어트리뷰트는 먼저 사용자 정의 디스크립터에서, 그다음 사용자 정의 비교자에서 해석됩니다.
- **[orm]**

  ScopedSession.is_active 접근자를 추가했습니다.

  참고: [#976](https://www.sqlalchemy.org/trac/ticket/976)
- **[orm]**

  매핑된 어트리뷰트와 열 객체를 query.update({})의 키로 전달할 수 있습니다.

  참고: [#1262](https://www.sqlalchemy.org/trac/ticket/1262)
- **[orm]**

  표현식 수준 insert()나 update()의 values()에 전달된 매핑된 어트리뷰트는 매핑된 어트리뷰트의 키가 아니라 매핑된 열의 키를 사용합니다.
- **[orm]**

  Query.delete()와 Query.update()가 바인드 매개변수와 함께 제대로 동작하지 않던 문제를 바로잡았습니다.

  참고: [#1242](https://www.sqlalchemy.org/trac/ticket/1242)
- **[orm]**

  Query.select_from()과 from_statement()는 주어진 인수가 각각 FromClause 또는 Text/Select/Union인지 확인합니다.
- **[orm]**

  Query()에 “복합” 어트리뷰트를 열 표현식으로 전달할 수 있으며 이는 확장됩니다. 다음과 어느 정도 관련됩니다.

  참고: [#1253](https://www.sqlalchemy.org/trac/ticket/1253)
- **[orm]**

  문자열, clauselist, text() 구성 요소 같은 다양한 열 표현식을 전달했을 때 Query()가 조금 더 견고해졌습니다(단지 오류를 더 친절하게 발생시킨다는 뜻일 수도 있습니다).
- **[orm]**

  first()가 Query.from_statement()와 함께 예상대로 동작합니다.
- **[orm]**

  add_property()나 그에 준하는 방법으로 컴파일 이후 매퍼에 추가된 프로퍼티에서 즉시 로딩이 동작하지 않던, 0.5rc4에서 생긴 버그를 수정했습니다.
- **[orm]**

  viewonly=True인 다대다 relation()이 secondary->remote 사이의 연결을 올바르게 참조하지 않던 버그를 수정했습니다.
- **[orm]**

  다대다 관계의 “secondary” 테이블에 INSERT를 실행할 때 리스트 기반 컬렉션의 중복 항목이 유지됩니다. m2m 테이블에 고유 제약 조건이나 기본 키 제약 조건이 있다고 가정하면, 중복 항목을 조용히 버리는 대신 예상되는 제약 조건 위반이 발생합니다. 일대다 관계에서는 컬렉션 항목이 INSERT 문으로 이어지지 않고 SQLA가 컬렉션을 직접 감시하지도 않으므로 이전 동작이 그대로 유지됩니다.

  참고: [#1232](https://www.sqlalchemy.org/trac/ticket/1232)
- **[orm]**

  Query.add_column()은 session.query()와 같은 방식으로 FromClause 객체를 받을 수 있습니다.
- **[orm]**

  다대일 관계와 NULL의 비교가 not_()에 따라 IS NOT NULL로 올바르게 변환됩니다.
- **[orm]**

  나중에 더 혼란스러운 오류가 발생하지 않도록, 명시적 primaryjoin/secondaryjoin이 ClauseElement 인스턴스인지 확인하는 추가 검사를 넣었습니다.

  참고: [#1087](https://www.sqlalchemy.org/trac/ticket/1087)
- **[orm]**

  클래스가 아닌 클래스에 대한 mapper() 검사를 개선했습니다.

  참고: [#1236](https://www.sqlalchemy.org/trac/ticket/1236)
- **[orm]**

  이제 comparator_factory 인수가 문서화되었으며 column_property(), relation(), backref(), synonym()을 포함한 모든 MapperProperty 타입에서 지원됩니다.

  참고: [#5051](https://www.sqlalchemy.org/trac/ticket/5051)
- **[orm]**

  다른 모든 이름과 일관되도록 PropertyLoader의 이름을 RelationProperty로 변경했습니다. PropertyLoader는 동의어로 여전히 존재합니다.
- **[orm]**

  샤드 API에서 버스 오류를 일으키던 “이중 iter()” 호출을 수정했고, 0.4 버전에서 남아 있던 잘못된 result.close()를 제거했습니다.

  참고: [#1099](https://www.sqlalchemy.org/trac/ticket/1099), [#1228](https://www.sqlalchemy.org/trac/ticket/1228)
- **[orm]**

  Session.merge 캐스케이드가 autoflush를 일으키지 않게 했습니다. 병합된 인스턴스가 값이 빠진 채 너무 일찍 삽입되던 문제를 수정합니다.
- **[orm]**

  polymorphic_union 상속 시나리오에서 범위를 벗어난 열이 렌더링되는 것(그 결과 FROM 절에 추가 테이블이 렌더링되어 카테시안 곱을 일으킴)을 막는 데 도움이 되는 두 가지 수정:

  > - a->b->c 상속 상황에 대한 “열 변환”을 개선하여, 변환되지 않은 열을 렌더링하는 대신 여러 단계의 간접 참조를 통해 서로 관련된 열을 더 잘 찾습니다.
  > - ”다형성 판별자” 열은 실제로 쿼리 대상이 되는 매퍼에 대해서만 렌더링됩니다. 필요하지 않으므로 서브클래스나 슈퍼클래스 매퍼에서 이 열을 “끌어오지” 않습니다.
- **[orm]**

  ShardedSession.execute()의 shard_id 인수를 수정했습니다.

  참고: [#1072](https://www.sqlalchemy.org/trac/ticket/1072)

### sql

- **[sql]**

  connection.execute() 등에 보내는 딕셔너리 인수 대신 RowProxy 객체를 사용할 수 있습니다.

  참고: [#935](https://www.sqlalchemy.org/trac/ticket/935)
- **[sql]**

  열 이름에 다시 퍼센트 기호를 포함할 수 있습니다.

  참고: [#1256](https://www.sqlalchemy.org/trac/ticket/1256)
- **[sql]**

  sqlalchemy.sql.expression.Function은 이제 공개 클래스입니다. 이를 서브클래싱하여 미리 설정된 동작을 포함한 사용자 정의 SQL 함수를 명령형 방식으로 제공할 수 있습니다. postgis.py 예제가 한 가지 사용법을 보여 줍니다.
- **[sql]**

  들어오는 객체(딕셔너리 등)가 __eq__()를 구현하면 이제 PickleType은 기본적으로 == 비교를 우선합니다. 객체가 __eq__()를 구현하지 않고 mutable=True이면 사용 중단 경고가 발생합니다.
- **[sql]**

  sqlalchemy.sql이 __names__를 내보내지 않도록 이상한 임포트 동작을 수정했습니다.

  참고: [#1215](https://www.sqlalchemy.org/trac/ticket/1215)
- **[sql]**

  같은 ForeignKey 객체를 반복해서 사용하면 나중에 조용히 실패하는 대신 오류가 발생합니다.

  참고: [#1238](https://www.sqlalchemy.org/trac/ticket/1238)
- **[sql]**

  Insert/Update/Delete 구성 요소의 params() 메서드에 NotImplementedError를 추가했습니다. 이들은 현재 이 기능을 지원하지 않으며, values()와 비교하면 다소 오해를 부를 수도 있습니다.
- **[sql]**

  열에 리플렉션된 이름과 다른 “key” 어트리뷰트가 주어졌더라도 리플렉션된 외래 키가 참조된 열을 올바르게 찾습니다. 이는 ForeignKey/ForeignKeyConstraint의 새 플래그 “link_to_name”으로 구현되며, True이면 주어진 이름이 할당된 key가 아니라 참조된 열의 이름임을 의미합니다.

  참고: [#650](https://www.sqlalchemy.org/trac/ticket/650)
- **[sql]**

  select()는 Table이나 다른 selectable과 같은 방식으로 ClauseList를 열로 받을 수 있으며, 내부 표현식이 열 요소로 사용됩니다.

  참고: [#1253](https://www.sqlalchemy.org/trac/ticket/1253)
- **[sql]**

  session.is_modified()의 “passive” 플래그가 어트리뷰트 관리자에 올바르게 전파됩니다.
- **[sql]**

  union()과 union_all()은 내부의 select()에 적용된 order_by()를 없애지 않습니다. (아마도 LIMIT/OFFSET을 지원하기 위해) order_by()가 있는 select()를 union()하는 경우, 괄호를 적용하도록 self_group()도 호출해야 합니다.

### mysql

- **[mysql]**

  text() 구성 요소의 “%” 기호가 자동으로 “%%”로 이스케이프됩니다. 이 변경은 하위 호환되지 않으므로 문자열에서 ‘%%’가 감지되면 경고가 발생합니다.
- **[mysql]**

  리플렉션 중에 FK 열이 없을 때 예외를 발생시키는 동작의 버그를 수정했습니다.

  참고: [#1241](https://www.sqlalchemy.org/trac/ticket/1241)
- **[mysql]**

  같은 스키마의 다른 테이블을 참조하는 외래 키가 있는 원격 스키마 테이블의 리플렉션과 관련된 버그를 수정했습니다.

### sqlite

- **[sqlite]**

  이제 테이블 리플렉션은 열의 실제 DefaultClause 값을 저장합니다.

  참고: [#1266](https://www.sqlalchemy.org/trac/ticket/1266)
- **[sqlite]**

  버그 수정, 동작 변경

### mssql

- **[mssql]**

  새로운 MSGenericBinary 타입을 추가했습니다. 이 타입은 Binary 타입에 매핑되므로, 길이가 지정된 타입은 고정 폭 Binary 타입으로, 길이가 없는 타입은 제한 없는 가변 길이 Binary 타입으로 취급하는 특수한 동작을 구현할 수 있습니다.
- **[mssql]**

  새로운 타입 MSVarBinary와 MSImage를 추가했습니다.

  참고: [#1249](https://www.sqlalchemy.org/trac/ticket/1249)
- **[mssql]**

  MSReal, MSNText, MSSmallDateTime, MSTime, MSDateTimeOffset, MSDateTime2 타입을 추가했습니다
- **[mssql]**

  Date/Time 타입을 리팩터링했습니다. `smalldatetime` 데이터 타입은 더 이상 날짜만 남기고 잘리지 않으며, 이제 MSSmallDateTime 타입에 매핑됩니다.

  참고: [#1254](https://www.sqlalchemy.org/trac/ticket/1254)
- **[mssql]**

  Numeric이 int를 받지 못하던 문제를 바로잡았습니다.
- **[mssql]**

  `char_length`를 `LEN()` 함수에 매핑했습니다.
- **[mssql]**

  `INSERT`에 서브셀렉트가 포함되어 있으면 `INSERT`가 `INSERT INTO VALUES` 구성 요소에서 `INSERT INTO SELECT` 구성 요소로 변환됩니다.
- **[mssql]**

  MSSQL은 primary_key 열에 `NULL`을 허용하지 않으므로, 열이 `primary_key`의 일부이면 `NOT NULL`이 됩니다.
- **[mssql]**

  이제 `MSBinary`는 `IMAGE` 대신 `BINARY`를 반환합니다. `BINARY`는 고정 길이 데이터 타입인 반면 `IMAGE`는 가변 길이 데이터 타입이므로 이는 하위 호환되지 않는 변경입니다.

  참고: [#1249](https://www.sqlalchemy.org/trac/ticket/1249)
- **[mssql]**

  이제 `get_default_schema_name`은 사용자의 기본 스키마를 바탕으로 데이터베이스에서 리플렉션됩니다. MSSQL 2005 이상에서만 동작합니다.

  참고: [#1258](https://www.sqlalchemy.org/trac/ticket/1258)
- **[mssql]**

  새로운 collation 인수를 통해 콜레이션 지원을 추가했습니다. 다음 타입에서 지원됩니다: char, nchar, varchar, nvarchar, text, ntext.

  참고: [#1248](https://www.sqlalchemy.org/trac/ticket/1248)
- **[mssql]**

  연결 문자열 매개변수가 변경되어 pyodbc의 기본 지정 방식으로 DSN을 선호합니다. 자세한 사용 방법은 mssql.py 독스트링을 참고하세요.
- **[mssql]**

  세이브포인트에 대한 실험적 지원을 추가했습니다. 현재는 세션과 완전히 함께 동작하지는 않습니다.
- **[mssql]**

  열의 null 허용 여부에 대해 NULL, NOT NULL, 데이터베이스에 구성된 기본값의 세 가지 수준을 지원합니다. 이제 기본 Column 구성(nullable=True)은 DDL에 NULL을 생성합니다. 이전에는 아무 지정도 내보내지 않아 데이터베이스 기본값이 적용되었습니다(보통 NULL이지만 항상 그렇지는 않음). 데이터베이스 기본값을 명시적으로 요청하려면 열을 nullable=None으로 구성하세요. 그러면 DDL에 아무 지정도 내보내지 않습니다. 이는 하위 호환되지 않는 동작입니다.

  참고: [#1243](https://www.sqlalchemy.org/trac/ticket/1243)

### oracle

- **[oracle]**

  2단계 커밋을 고치기 위해 create_xid()의 형식을 조정했습니다. 이 변경으로 Oracle 2단계 커밋이 제대로 동작한다는 현장 보고가 있습니다.
- **[oracle]**

  OracleNVarchar 타입을 추가했습니다. NVARCHAR2를 생성하며, Unicode를 서브클래싱하므로 기본적으로 convert_unicode=True입니다. NVARCHAR2는 자동으로 이 타입으로 리플렉션되므로, 이런 열은 명시적인 convert_unicode=True 플래그가 없는 리플렉션된 테이블에서도 유니코드를 전달합니다.

  참고: [#1233](https://www.sqlalchemy.org/trac/ticket/1233)
- **[oracle]**

  특정 타입의 out 매개변수를 받지 못하게 하던 버그를 수정했습니다. wwu.edu의 huddlej님께 대단히 감사드립니다!

  참고: [#1265](https://www.sqlalchemy.org/trac/ticket/1265)

### misc

- **[dialect]**

  메타데이터를 처리할 때 열 이름을 인코딩하는 데 사용하는 새로운 description_encoding 어트리뷰트를 방언에 추가했습니다. 보통 기본값은 utf-8입니다.
- **[engine/pool]**

  Connection.invalidate()가 어트리뷰트 오류를 피하기 위해 닫힘 상태를 확인합니다.

  참고: [#1246](https://www.sqlalchemy.org/trac/ticket/1246)
- **[engine/pool]**

  NullPool이 실패 시 재연결 동작을 지원합니다.

  참고: [#1094](https://www.sqlalchemy.org/trac/ticket/1094)
- **[engine/pool]**

  pool.manage(dbapi)를 사용할 때 초기 풀 생성에 대한 뮤텍스를 추가했습니다. 부하가 큰 시작 시점에 발생할 수 있는 사소한 “dogpile” 동작을 막습니다.

  참고: [#799](https://www.sqlalchemy.org/trac/ticket/799)
- **[engine/pool]**

  _execute_clauseelement()가 다시 비공개 메서드로 돌아갑니다. ConnectionProxy를 사용할 수 있으므로 이제 Connection을 서브클래싱할 필요가 없습니다.
- **[documentation]**

  티켓.

  참고: [#1149](https://www.sqlalchemy.org/trac/ticket/1149), [#1200](https://www.sqlalchemy.org/trac/ticket/1200)
- **[documentation]**

  create_session() 기본값에 관한 참고 사항을 추가했습니다.
- **[documentation]**

  metadata.reflect()에 관한 섹션을 추가했습니다.
- **[documentation]**

  TypeDecorator 섹션을 업데이트했습니다.
- **[documentation]**

  이 기능에 대한 최근의 혼란 때문에 문서의 “threadlocal” 전략 섹션을 다시 작성했습니다.
- **[documentation]**

  상속 문서에서 심하게 오래된 ‘polymorphic_fetch’와 ‘select_table’ 문서를 제거하고, “조인 테이블 상속”의 후반부를 다시 작업했습니다.
- **[documentation]**

  comparator_factory 키워드 인수를 문서화하고, 새 문서 섹션 “사용자 정의 비교자(Custom Comparators)”를 추가했습니다.
- **[postgres]**

  text() 구성 요소의 “%” 기호가 자동으로 “%%”로 이스케이프됩니다. 이 변경은 하위 호환되지 않으므로 문자열에서 ‘%%’가 감지되면 경고가 발생합니다.

  참고: [#1267](https://www.sqlalchemy.org/trac/ticket/1267)
- **[postgres]**

  server_side_cursors와 함께 alias.execute()를 호출해도 AttributeError가 발생하지 않습니다.
- **[postgres]**

  Ken Kuhlman님이 제출했으나 오랫동안 방치했던 훌륭한 패치를 사용하여 PostgreSQL에 인덱스 리플렉션 지원을 추가했습니다.

  참고: [#714](https://www.sqlalchemy.org/trac/ticket/714)
- **[associationproxy]**

  연관 프록시 프로퍼티를 클래스 수준에서 사용할 수 있습니다. 예: MyClass.aproxy. 이전에는 None으로 평가되었습니다.
- **[declarative]**

  backref()가 문자열로 받는 인수의 전체 목록에는 ‘primaryjoin’, ‘secondaryjoin’, ‘secondary’, ‘foreign_keys’, ‘remote_side’, ‘order_by’가 포함됩니다.

## 0.5.0rc4

릴리스: Fri Nov 14 2008

### general

- **[general]**

  전역적인 “propagate”->”propagate” 변경.

### orm

- **[orm]**

  더 다양한 경우에 “올바른 일”을 하도록 Query.count()를 개선했습니다. 이제 열 기반 쿼리뿐 아니라 여러 엔티티 쿼리도 셀 수 있습니다. 이는 조인 기준 없이 query(A, B).count()라고 하면 A*B의 카테시안 곱을 센다는 뜻입니다. 열 기반 엔티티에 대한 모든 쿼리는 실제 행 수가 반환되도록 자동으로 “SELECT count(1) FROM (SELECT…)”를 실행합니다. 즉 query(func.count(A.name)).count() 같은 쿼리는 그 쿼리가 한 행을 반환하므로 1이라는 값을 반환합니다.
- **[orm]**

  많은 성능 튜닝. 다양한 ORM 연산에 대한 대략적인 추정으로는 0.5.0rc3보다 10%, 0.4.8보다 25-30% 빠릅니다.
- **[orm]**

  버그 수정 및 동작 변경
- **[orm]**

  상태 손실로 인한 오류를 더 잘 막도록 InstanceState의 향상된 가비지 컬렉션을 조정했습니다.
- **[orm]**

  Query.get()을 여러 엔티티에 대해 실행하면 더 유용한 정보를 담은 오류 메시지를 반환합니다.

  참고: [#1220](https://www.sqlalchemy.org/trac/ticket/1220)
- **[orm]**

  Cls.relation.in_()에 NotImplementedError를 복원했습니다

  참고: [#1140](https://www.sqlalchemy.org/trac/ticket/1140), [#1221](https://www.sqlalchemy.org/trac/ticket/1221)
- **[orm]**

  relation()의 order_by 매개변수와 관련된 PendingDeprecationWarning을 수정했습니다.

  참고: [#1226](https://www.sqlalchemy.org/trac/ticket/1226)

### sql

- **[sql]**

  Connection 객체의 ‘properties’ 어트리뷰트를 제거했습니다. Connection.info를 사용해야 합니다.
- **[sql]**

  ResultProxy가 커서를 자동으로 닫기 전에 “활성 rowcount”를 가져오는 동작을 복원했습니다. 이는 0.5rc3에서 제거되었습니다.
- **[sql]**

  사용자 정의 TypeDecorator가 다른 TypeDecorator를 impl로 사용하더라도 효과가 있도록 TypeDecorator의 load_dialect_impl() 메서드를 재배치했습니다.

### mssql

- **[mssql]**

  limit과 offset의 문제를 바로잡기 위한 많은 정리와 수정.
- **[mssql]**

  이항 표현식의 일부인 서브쿼리를 IN 및 NOT IN 문법으로 변환해야 하는 상황을 바로잡았습니다.
- **[mssql]**

  1E-6보다 작은 decimal 값을 삽입할 수 없게 하던 E 표기법 문제를 수정했습니다.

  참고: [#1216](https://www.sqlalchemy.org/trac/ticket/1216)
- **[mssql]**

  스키마를 다룰 때, 특히 그 스키마가 기본 스키마일 때 발생하던 리플렉션 문제를 바로잡았습니다.

  참고: [#1217](https://www.sqlalchemy.org/trac/ticket/1217)
- **[mssql]**

  길이가 0인 항목을 varchar로 캐스트할 때의 문제를 바로잡았습니다. 이제 CAST를 올바르게 조정합니다.

### misc

- **[access]**

  Currency 타입에 대한 지원을 추가했습니다.
- **[access]**

  함수가 결과를 반환하지 않던 문제.

  참고: [#1017](https://www.sqlalchemy.org/trac/ticket/1017)
- **[access]**

  조인의 문제를 바로잡았습니다. Access는 LEFT OUTER 또는 INNER만 지원하며 JOIN 단독은 지원하지 않습니다.

  참고: [#1017](https://www.sqlalchemy.org/trac/ticket/1017)
- **[ext]**

  이제 declarative를 사용할 때 __mapper_args__에서 사용자 정의 “inherit_condition”을 사용할 수 있습니다.
- **[ext]**

  backref()에서 사용할 때 문자열 기반 “remote_side”, “order_by” 등이 올바르게 전파되지 않던 문제를 수정했습니다.

## 0.5.0rc3

릴리스: Fri Nov 07 2008

### orm

- **[orm]**

  SessionExtension에 두 개의 새 훅 after_bulk_delete()와 after_bulk_update()를 추가했습니다. after_bulk_delete()는 쿼리에 대한 대량 delete() 연산 후에 호출됩니다. after_bulk_update()는 쿼리에 대한 대량 update() 연산 후에 호출됩니다.
- **[orm]**

  단순한 다대일 관계를 인스턴스와 “같지 않음”으로 비교하면 EXISTS 절로 들어가지 않고 대신 외래 키 열을 비교합니다.
- **[orm]**

  제대로 동작하지 않던, 컬렉션을 이터러블과 비교하는 사용 사례를 제거했습니다. 컬렉션 멤버십을 검사하려면 contains()를 사용하세요.
- **[orm]**

  생성된 표현식을 더 정확하게 변환하도록 aliased() 객체의 동작을 개선했습니다. 특히 자기 참조 비교에 도움이 됩니다.

  참고: [#1171](https://www.sqlalchemy.org/trac/ticket/1171)
- **[orm]**

  클래스에 바인딩된 어트리뷰트로 구성한 primaryjoin/secondaryjoin 조건(declarative를 사용할 때 자주 발생)이 나중에 Query에 의해, 특히 여러 EXISTS 기반 비교자와 함께 부적절하게 별칭이 지정되던 버그를 수정했습니다.
- **[orm]**

  별칭에 바인딩된 디스크립터와 함께 여러 query.join()을 사용하면 왼쪽 별칭을 잃어버리던 버그를 수정했습니다.
- **[orm]**

  약한 참조 아이덴티티 맵의 메모리 관리를 개선하여 더 이상 뮤텍스가 필요 없으며, 대기 중인 변경 사항이 있는 InstanceState에 대해 가비지 컬렉션된 인스턴스를 지연 방식으로 부활시킵니다.
- **[orm]**

  이제 InstanceState 객체는 순환 가비지 컬렉션의 대상이 되지 않도록 폐기될 때 자신에 대한 순환 참조를 제거합니다.
- **[orm]**

  relation()이 조인 조건을 결정할 때 관련 없는 ForeignKey 오류를 “please specify primaryjoin” 메시지 안에 숨기지 않습니다.
- **[orm]**

  같은 클래스의 여러 별칭과 함께 order_by()를 사용할 때의 Query 버그를 수정했습니다 (테스트를 추가할 예정)

  참고: [#1218](https://www.sqlalchemy.org/trac/ticket/1218)
- **[orm]**

  ON 절에 명시적 절을 지정하여 Query.join()을 사용하면 그 절은 조인의 왼쪽을 기준으로 별칭이 지정되므로 query(Source). from_self().join((Dest, Source.id==Dest.source_id)) 같은 시나리오가 제대로 동작합니다.
- **[orm]**

  polymorphic_union() 함수는 각 Column의 “key”가 열 이름과 다르면 이를 존중합니다.
- **[orm]**

  ”delete” 캐스케이드가 있는 다대일 relation()에서 “passive-deletes” 지원을 고쳤습니다.

  참고: [#1183](https://www.sqlalchemy.org/trac/ticket/1183)
- **[orm]**

  기본 키 복합 타입의 변경을 막던 복합 타입의 버그를 수정했습니다.

  참고: [#1213](https://www.sqlalchemy.org/trac/ticket/1213)
- **[orm]**

  내부 어트리뷰트 접근에 더 세밀한 구분을 추가하여, 캐스케이드와 플러시 연산이 로드되지 않은 어트리뷰트와 컬렉션을 초기화하지 않고 나중의 지연 로드를 위해 그대로 둡니다. backref 이벤트는 여전히 대기 중인 인스턴스의 어트리뷰트와 컬렉션을 초기화합니다.

  참고: [#1202](https://www.sqlalchemy.org/trac/ticket/1202)

### sql

- **[sql]**

  SQL 컴파일러 최적화 및 복잡도 감소. 일반적인 select() 구성 요소를 컴파일하는 호출 횟수가 0.5.0rc2보다 20% 적습니다.
- **[sql]**

  이제 방언이 길이를 조정할 수 있는 레이블 이름을 생성할 수 있습니다. create_engine()에 “label_length=<value>” 인수를 전달하여 동적으로 생성되는 열 레이블, 즉 “somecolumn AS somelabel”의 최대 문자 수를 조정하세요. 6보다 작은 값은 밑줄과 숫자 카운터로 이루어진 최소 크기의 레이블이 됩니다. 컴파일러는 dialect.max_identifier_length의 값을 기본값으로 사용합니다.

  참고: [#1211](https://www.sqlalchemy.org/trac/ticket/1211)
- **[sql]**

  ResultProxy의 “결과 없는 자동 닫기” 검사를 단순화하여 오직 cursor.description의 존재 여부에만 기반하도록 했습니다. 행을 반환하는 문에 대한 정규식 기반 추측은 모두 제거했습니다.

  참고: [#1212](https://www.sqlalchemy.org/trac/ticket/1212)
- **[sql]**

  union() 구성 요소를 직접 실행하면 결과 행 처리가 올바르게 설정됩니다.

  참고: [#1194](https://www.sqlalchemy.org/trac/ticket/1194)
- **[sql]**

  ”OID” 또는 “ROWID” 열이라는 내부 개념을 제거했습니다. 사실상 어떤 방언도 사용하지 않으며, 이제 INSERT..RETURNING을 사용할 수 있으므로 psycopg2의 cursor.lastrowid와 함께 사용될 가능성도 사실상 없어졌습니다.
- **[sql]**

  모든 FromClause 객체의 “default_order_by()” 메서드를 제거했습니다.
- **[sql]**

  전달된 schema 인수가 ForeignKey 구성 요소로 전파되도록 table.tometadata() 메서드를 고쳤습니다.
- **[sql]**

  빈 컬렉션과 비교하는 IN 연산자의 동작을 약간 변경했습니다. 이제 자기 자신에 대한 부등 비교가 됩니다. 이식성은 더 좋지만 순수 함수가 아닌 저장 프로시저에서는 깨집니다.

### mysql

- **[mysql]**

  Table의 명시적 schema=가 연결이 붙어 있는 스키마(데이터베이스)와 같은 예외 사례에서 외래 키 리플렉션을 수정했습니다.
- **[mysql]**

  더 이상 테이블 리플렉션의 include_columns가 소문자라고 예상하지 않습니다.

### oracle

- **[oracle]**

  Oracle 방언의 독스트링을 작성했습니다. Ohloh의 “소스 코드 주석이 적음” 딱지가 신경 쓰이기 시작한 모양입니다 :).
- **[oracle]**

  LIMIT/OFFSET을 사용할 때의 FIRST_ROWS() 최적화 플래그를 제거했습니다. create_engine() 플래그 optimize_limits=True로 다시 활성화할 수 있습니다.

  참고: [#536](https://www.sqlalchemy.org/trac/ticket/536)
- **[oracle]**

  버그 수정 및 동작 변경
- **[oracle]**

  create_engine()에서 auto_convert_lobs를 False로 설정하면 OracleBinary 타입도 cx_oracle LOB 객체를 변경하지 않고 반환하게 됩니다.

### misc

- **[ext]**

  새 확장 sqlalchemy.ext.serializer를 추가했습니다. Pickle/Unpickle에 대응하는 Serializer/Deserializer “클래스”와 dumps() 및 loads()를 제공합니다. 이 직렬화기는 엔진, 세션, 메타데이터, Table/Column, 매퍼를 포함한 핵심적인 컨텍스트 민감 객체를 피클 스트림 밖에 두는 “외부 객체” 피클러를 구현하며, 나중에 임의의 엔진/메타데이터/세션 제공자를 사용하여 피클을 복원할 수 있습니다. 이는 특별한 로직 없이도 피클할 수 있는 일반 객체 인스턴스를 피클하기 위한 것이 아니라, 표현식 객체와 완전한 Query 객체를 피클하기 위한 것으로, 언피클 시점에 매퍼/엔진/세션 의존성을 모두 복원할 수 있습니다.
- **[ext]**

  선언적으로 바인딩된 “column” 객체를 column_mapped_collection()에서 사용하지 못하게 하던 버그를 수정했습니다.

  참고: [#1174](https://www.sqlalchemy.org/trac/ticket/1174)
- **[misc]**

  util.flatten_iterator() 함수가 (pypy에서처럼) __iter__() 메서드가 있는 문자열을 이터레이터로 해석하지 않습니다.

  참고: [#1077](https://www.sqlalchemy.org/trac/ticket/1077)

## 0.5.0rc2

릴리스: Sun Oct 12 2008

### orm

- **[orm]**

  primaryjoin 조건 안에 외래 키 열과 같다고 놓인 리터럴이나 그 밖의 열이 아닌 표현식을 포함하는 읽기/쓰기 relation()과 관련된 버그를 수정했습니다.
- **[orm]**

  각 인스턴스가 업데이트/삽입될 때 매퍼 확장 메서드가 호출되도록 하는 기능인 mapper()의 “비배치(non-batch)” 모드가 이제 주어진 객체의 삽입 순서를 지킵니다.
- **[orm]**

  재진입하는 매퍼 compile() 호출에서 교착 상태에 빠질 수 있던 매퍼의 RLock 관련 버그를 수정했습니다. ForeignKey 객체 안에서 선언적 구성 요소를 사용할 때 발생하는 상황입니다.
- **[orm]**

  이제 ScopedSession.query_property는 세션에 구성된 query_cls를 재정의하는 query_cls 팩토리를 받습니다.
- **[orm]**

  ScopedSession.mapper가 객체 서브클래스에 기본 __init__ 구현을 적용하는 능력을 방해하던 공유 상태 버그를 수정했습니다.
- **[orm]**

  길이가 0인 슬라이스와 어느 한쪽 끝이 None인 슬라이스에서 제대로 동작하도록 Query의 슬라이스(즉 query[x:y])를 수정했습니다.

  참고: [#1177](https://www.sqlalchemy.org/trac/ticket/1177)
- **[orm]**

  Celko의 “중첩 집합”을 SQLA 매핑으로 보여 주는 예제를 추가했습니다.
- **[orm]**

  alias 인수가 있는 contains_eager()는 별칭이 SELECT 안에 내장되어 있더라도, 예를 들어 query.select_from()을 통해 Query에 보냈을 때도 동작합니다.
- **[orm]**

  이제 contains_eager()의 사용이 일반적인 즉시 로드와 limit/offset도 포함하는 Query와 호환됩니다. 열이 Query가 생성한 서브쿼리에 추가됩니다.

  참고: [#1180](https://www.sqlalchemy.org/trac/ticket/1180)
- **[orm]**

  session.execute()가 전달된 Sequence 객체를 실행합니다 (0.4로부터의 회귀).
- **[orm]**

  object_mapper()와 class_mapper()에서 “raiseerror” 키워드 인수를 제거했습니다. 이 함수들은 주어진 클래스/인스턴스가 매핑되지 않았으면 모든 경우에 예외를 발생시킵니다.
- **[orm]**

  autocommit=False 세션에서 session.transaction.commit()이 새 트랜잭션을 시작하지 않던 문제를 수정했습니다.
- **[orm]**

  비동기 GC 부작용을 줄이기 위해 Session.identity_map의 약한 참조 동작을 일부 조정했습니다.
- **[orm]**

  비동기적으로 gc되는 객체에 대해 동작하는 것을 더 잘 막도록, 플러시 후 새로 “깨끗해진” 객체에 대한 Session의 상태 정리를 조정했습니다.

  참고: [#1182](https://www.sqlalchemy.org/trac/ticket/1182)

### sql

- **[sql]**

  이제 서브쿼리가 FROM 절로 새어 나가지 않고 column.in_(someselect)를 열 절 표현식으로 사용할 수 있습니다

  참고: [#1074](https://www.sqlalchemy.org/trac/ticket/1074)

### mysql

- **[mysql]**

  이제 임시 테이블을 리플렉션할 수 있습니다.

### sqlite

- **[sqlite]**

  1900년 이전 날짜와 마이크로초가 있는 날짜를 범용적으로 지원하기 위해, strptime/strftime 대신 정규식과 형식 문자열을 사용하도록 SQLite 날짜/시간 바인드/결과 처리를 전면 개편했습니다.

  참고: [#968](https://www.sqlalchemy.org/trac/ticket/968)
- **[sqlite]**

  파이썬 유니코드 객체만 받는다는 pysqlite 2.5.0의 새로운 요구 사항에 맞추기 위해 sqlite 방언에서 String(및 Unicode, UnicodeText 등)의 convert_unicode 로직을 비활성화했습니다. <http://web.archive.org/web/20090614054912/https://itsystementwicklung.de/pipermail/list-pysqlite/2008-March/000018.html>

### oracle

- **[oracle]**

  Oracle이 SELECT 앞쪽에 주석이 있는 문자열 기반 문을 SELECT 문으로 감지합니다.

  참고: [#1187](https://www.sqlalchemy.org/trac/ticket/1187)

## 0.5.0rc1

릴리스: Thu Sep 11 2008

### orm

- **[orm]**

  이제 Query에 delete()와 update(values) 메서드가 있습니다. Query 객체로 대량 삭제/업데이트를 수행할 수 있습니다.
- **[orm]**

  Query(*cols)가 반환하는 RowTuple 객체는 이제 열 키보다 매핑된 어트리뷰트 이름을, 열 이름보다 열 키를 우선하는 키 이름을 제공합니다. 즉 Query(Class.foo, Class.bar)는 기반 Column 객체의 이름이 아니더라도 “foo”와 “bar”라는 이름을 갖습니다. Query(table.c.col) 같은 직접적인 Column 객체는 Column의 “key” 어트리뷰트를 반환합니다.
- **[orm]**

  Query에 scalar()와 value() 메서드를 추가했습니다. 각각 단일 스칼라 값을 반환합니다. scalar()는 인수를 받지 않으며 대략 first()[0]과 같고, value()는 단일 열 표현식을 받으며 대략 values(expr).next()[0]과 같습니다.
- **[orm]**

  query()의 엔티티 목록에 SQL 표현식을 넣을 때 FROM 절을 결정하는 방식을 개선했습니다. 특히 스칼라 서브쿼리는 내부 FROM 객체를 바깥쪽 쿼리로 “유출”하지 않아야 합니다.
- **[orm]**

  매핑된 클래스에서 단일 테이블 상속으로 구성된 매핑된 서브클래스로 relation()을 따라 조인하면, 조인된 클래스의 하위 타입을 요청된 것으로 제한하는 IN 절이 조인의 ON 절 안에 포함됩니다. 이는 query.join()뿐 아니라 즉시 로드 조인에도 적용됩니다. 이 구별은 여러 지점에서 적용되므로 일부 시나리오에서는 IN 절이 쿼리의 WHERE 절에도 나타납니다.
- **[orm]**

  변경이 실제로 일어나기 전에 이벤트가 발생하도록 AttributeExtension을 다듬었습니다. 또한 이제 append()와 set() 메서드는 주어진 값을 반환해야 하며, 이 값이 변경 연산에서 사용됩니다. 이로써 동작이 실제로 일어나기 전에 예외를 발생시키고, 주어진 값이 사용되기 전에 다른 것으로 바꿀 수 있는 유효성 검사용 AttributeListener를 만들 수 있습니다.
- **[orm]**

  이제 column_property(), composite_property(), relation()은 “extension” 키워드 인수로 단일 AttributeExtension 또는 그 리스트를 받습니다.
- **[orm]**

  query.order_by().get()은 GET이 실행하는 쿼리에서 “ORDER BY”를 조용히 제거하며 예외를 발생시키지 않습니다.
- **[orm]**

  Validator AttributeExtension과 @validates 데코레이터를 추가했습니다. 이 데코레이터는 @reconstructor와 비슷한 방식으로 사용되며, 메서드가 하나 이상의 매핑된 어트리뷰트의 유효성을 검사하는 것으로 표시합니다.
- **[orm]**

  관계에 대한 “in_”이 구현될 때까지 class.someprop.in_()은 NotImplementedError를 발생시킵니다

  참고: [#1140](https://www.sqlalchemy.org/trac/ticket/1140)
- **[orm]**

  컬렉션이 아직 로드되지 않은 다대다 컬렉션의 기본 키 업데이트를 수정했습니다

  참고: [#1127](https://www.sqlalchemy.org/trac/ticket/1127)
- **[orm]**

  그룹이 있는 deferred() 열이 다른 점에서는 관련 없는 synonym()과 함께 있으면 지연된 로드 중에 AttributeError가 발생하던 버그를 수정했습니다.
- **[orm]**

  SessionExtension의 before_flush() 훅은 new/dirty/deleted 목록이 최종적으로 계산되기 전에 일어나므로, before_flush() 안의 루틴이 플러시가 진행되기 전에 Session의 상태를 추가로 변경할 수 있습니다.

  참고: [#1128](https://www.sqlalchemy.org/trac/ticket/1128)
- **[orm]**

  이제 Session 등의 “extension” 인수로 리스트를 선택적으로 지정하여 여러 SessionExtension 인스턴스로 이벤트를 보낼 수 있습니다. Session은 SessionExtension을 Session.extensions에 둡니다.
- **[orm]**

  flush()에 대한 재진입 호출은 오류를 발생시킵니다. 이는 Session.flush()의 동시 호출에 대한 기초적인 검사 역할도 하지만 완벽하지는 않습니다.
- **[orm]**

  명시적 조인 기준(즉 관계가 아닌 것)을 사용하여 조인 테이블 상속 서브클래스에 조인할 때의 query.join() 동작을 개선했습니다.
- **[orm]**

  @orm.attributes.reconstitute와 MapperExtension.reconstitute의 이름이 @orm.reconstructor와 MapperExtension.reconstruct_instance로 변경되었습니다
- **[orm]**

  기본 클래스에서 상속하는 서브클래스의 @reconstructor 훅을 수정했습니다.

  참고: [#1129](https://www.sqlalchemy.org/trac/ticket/1129)
- **[orm]**

  이제 composite() 프로퍼티 타입은 복합 클래스의 __set_composite_values__() 메서드를 지원합니다. 클래스가 열의 키 이름이 아닌 다른 어트리뷰트 이름으로 상태를 나타내는 경우 이 메서드가 필요합니다. 이제 기본값으로 생성된 값이 플러시 시 올바르게 채워집니다. 또한 어트리뷰트가 None으로 설정된 복합 객체가 올바르게 비교됩니다.

  참고: [#1132](https://www.sqlalchemy.org/trac/ticket/1132)
- **[orm]**

  이제 attributes.get_history()가 반환하는 이터러블의 3-튜플은 리스트와 튜플이 섞여 있을 수 있습니다. (이전에는 멤버가 항상 리스트였습니다.)
- **[orm]**

  엔티티의 기본 키 어트리뷰트를 변경할 때 그 어트리뷰트의 이전 값이 만료되어 있었으면 flush() 시 오류가 발생하던 버그를 수정했습니다.

  참고: [#1151](https://www.sqlalchemy.org/trac/ticket/1151)
- **[orm]**

  ORM이 로드하지 않은 새로 생성된 인스턴스에 대해 get_instance_dict()가 호출되지 않던 사용자 정의 계측 버그를 수정했습니다.
- **[orm]**

  Session.delete()는 주어진 객체가 아직 세션에 없으면 추가합니다. 이는 0.4로부터의 회귀 버그였습니다.

  참고: [#1150](https://www.sqlalchemy.org/trac/ticket/1150)
- **[orm]**

  Session의 echo_uow 플래그가 사용 중단되었으며, 작업 단위 로깅은 이제 세션별 수준이 아닌 애플리케이션 수준으로만 이루어집니다.
- **[orm]**

  escape 키워드 인수를 받지 않던 충돌하는 contains() 연산자를 InstrumentedAttribute에서 제거했습니다.

  참고: [#1153](https://www.sqlalchemy.org/trac/ticket/1153)

### sql

- **[sql]**

  다음의 “ORDER BY” 개선을 일시적으로 되돌렸습니다. 이 기능은 추가 개발이 있을 때까지 보류됩니다.

  참고: [#1068](https://www.sqlalchemy.org/trac/ticket/1068)
- **[sql]**

  exists() 구성 요소가 포함된 요소 목록을 FROM 절로 “내보내지” 않으므로, SELECT의 열 절에서 더 효과적으로 사용할 수 있습니다.
- **[sql]**

  이제 and_()와 or_()가 ColumnElement를 생성하므로 불리언 표현식을 결과 열로 사용할 수 있습니다. 즉 select([and_(1, 0)])입니다.

  참고: [#798](https://www.sqlalchemy.org/trac/ticket/798)
- **[sql]**

  이제 바인드 매개변수가 ColumnElement를 서브클래싱하므로 orm.query에서 선택할 수 있습니다(이미 ColumnElement 의미 체계의 대부분을 갖추고 있었습니다).
- **[sql]**

  exists() 구성 요소에 select_from() 메서드를 추가하여 일반 select()와 점점 더 호환됩니다.
- **[sql]**

  func.min(), func.max(), func.sum()을 “제네릭 함수”로 추가했습니다. 기본적으로 반환 타입이 자동으로 결정되게 합니다. SQLite의 날짜, decimal 타입 등에 도움이 됩니다.

  참고: [#1160](https://www.sqlalchemy.org/trac/ticket/1160)
- **[sql]**

  decimal.Decimal을 “자동 감지” 타입으로 추가했습니다. Decimal이 사용되면 바인드 매개변수와 제네릭 함수가 자신의 타입을 Numeric으로 설정합니다.

### schema

- **[schema]**

  MetaData에 “sorted_tables” 접근자를 추가했습니다. 의존성 순서로 정렬된 Table 객체를 리스트로 반환합니다. 이에 따라 MetaData.table_iterator() 메서드는 사용 중단됩니다. util.sort_tables()의 “reverse=False” 키워드 인수도 제거했습니다. 결과를 뒤집으려면 파이썬의 ‘reversed’ 함수를 사용하세요.

  참고: [#1033](https://www.sqlalchemy.org/trac/ticket/1033)
- **[schema]**

  모든 Numeric 타입의 ‘length’ 인수 이름이 ‘scale’로 변경되었습니다. ‘length’는 사용 중단되었으며 경고와 함께 여전히 받습니다.
- **[schema]**

  사용자 정의 타입에 대한 0.3 호환성(convert_result_value, convert_bind_param)을 제거했습니다.

### mysql

- **[mysql]**

  MSInteger, MSBigInteger, MSTinyInteger, MSSmallInteger, MSYear의 ‘length’ 인수 이름이 ‘display_width’로 변경되었습니다.
- **[mysql]**

  MSMediumInteger 타입을 추가했습니다.

  참고: [#1146](https://www.sqlalchemy.org/trac/ticket/1146)
- **[mysql]**

  func.utc_timestamp() 함수는 괄호 없이 UTC_TIMESTAMP로 컴파일됩니다. 괄호는 executemany()와 함께 사용할 때 방해가 되는 것으로 보입니다.

### oracle

- **[oracle]**

  limit/offset은 더 이상 행을 제한하는 데 ROW NUMBER OVER를 사용하지 않으며, 대신 특별한 Oracle 최적화 주석과 함께 서브쿼리를 사용합니다. LIMIT/OFFSET이 DISTINCT와 함께 동작할 수 있습니다.

  참고: [#536](https://www.sqlalchemy.org/trac/ticket/536)
- **[oracle]**

  has_sequence()는 이제 현재 “schema” 인수를 고려합니다

  참고: [#1155](https://www.sqlalchemy.org/trac/ticket/1155)
- **[oracle]**

  리플렉션되는 타입 이름에 BFILE을 추가했습니다

  참고: [#1121](https://www.sqlalchemy.org/trac/ticket/1121)

### misc

- **[declarative]**

  복합 기본 키가 아직 정의되지 않은 다른 테이블을 참조하면 매퍼가 초기화되지 못하던 버그를 수정했습니다.

  참고: [#1161](https://www.sqlalchemy.org/trac/ticket/1161)
- **[declarative]**

  문자열 기반 primaryjoin 조건을 backref와 함께 사용하면 발생하던 예외를 수정했습니다.

## 0.5.0beta3

릴리스: Mon Aug 04 2008

### orm

- **[orm]**

  SQLAlchemy 매퍼의 “entity_name” 기능이 제거되었습니다. 근거는 <https://tinyurl.com/6nm2ne> 를 참고하세요
- **[orm]**

  Session, sessionmaker(), scoped_session()의 “autoexpire” 플래그 이름이 “expire_on_commit”으로 변경되었습니다. rollback()의 만료 동작에는 영향을 주지 않습니다.
- **[orm]**

  매퍼의 상속된 어트리뷰트에 대한 지연된 로드 안에서 발생할 수 있던 무한 루프 버그를 수정했습니다.
- **[orm]**

  레거시 지원 플래그 “_enable_transaction_accounting”을 Session에 추가했습니다. False이면 롤백 시 만료, 커밋 시 만료, new/deleted 목록 유지, begin 시 autoflush를 포함한 모든 트랜잭션 수준의 객체 상태 관리를 비활성화합니다.
- **[orm]**

  relation()의 ‘cascade’ 매개변수는 값으로 None을 받으며, 이는 캐스케이드가 없는 것과 같습니다.
- **[orm]**

  동적 관계에 대한 중요한 수정으로, flush() 후에 “modified” 이력이 올바르게 지워집니다.
- **[orm]**

  클래스의 사용자 정의 @property를 감지하여 매퍼 초기화 중에 그대로 둡니다. 이는 @property가 자리를 차지하고 있으면(그리고 열이 다른 이름으로 다시 매핑되지 않으면) 같은 이름의 테이블에 바인딩된 열은 전혀 매핑되지 않고, 상속된 클래스의 계측된 어트리뷰트도 적용되지 않는다는 뜻입니다. include_properties/exclude_properties 컬렉션으로 제외된 이름에도 같은 규칙이 적용됩니다.
- **[orm]**

  after_attach()라는 새 SessionExtension 훅을 추가했습니다. add(), add_all(), delete(), merge()를 통해 객체가 연결되는 시점에 호출됩니다.
- **[orm]**

  다른 매퍼를 상속하는 매퍼는 상속된 매퍼의 열을 상속할 때 그 상속하는 매퍼에 지정된 재할당된 프로퍼티 이름을 사용합니다. 이전에는 “Base”가 “base_id”를 “id”라는 이름으로 재할당했더라도 “SubBase(Base)”는 여전히 “base_id”라는 어트리뷰트를 얻었습니다. 각 하위 매퍼에도 열을 명시적으로 지정하여 우회할 수 있었지만, 이는 상당히 비실용적이고 declarative를 사용할 때는 불가능하기도 합니다.

  참고: [#1111](https://www.sqlalchemy.org/trac/ticket/1111)
- **[orm]**

  수정되지 않고 더 이상 참조되지 않는 항목이 처리 대상 목록에 있는 동안 비동기 GC가 이를 세션에서 제거할 수 있던 Session의 일련의 잠재적 경쟁 상태를 수정했습니다. 일반적으로 session.expunge_all()과 이에 의존하는 메서드 중에 발생했습니다.
- **[orm]**

  _CompileOnAttr 메커니즘을 일부 개선하여 “Attribute x was not replaced during compile” 경고가 발생할 확률이 줄어들 것입니다. (일반적으로 Elixir 개발자 같은 SQLA 해커에게 해당합니다).
- **[orm]**

  대기 중인 고아에 대해 발생하는 “unsaved, pending instance” FlushError가 오류의 원인이 된 관계 목록을 생성할 때 슈퍼클래스 매퍼를 고려하지 않던 버그를 수정했습니다.

### sql

- **[sql]**

  인수 없는 func.count()는 func.count(text(‘*’))와 동등한 COUNT(*)로 렌더링됩니다.
- **[sql]**

  ORDER BY 표현식의 단순 레이블 이름은 해당 표현식을 다시 서술하지 않고 레이블 이름 자체로 렌더링됩니다. 이 기능은 현재 SQLite, MySQL, PostgreSQL에서만 활성화되어 있습니다. 다른 방언도 이 동작을 지원하는 것으로 확인되면 활성화할 수 있습니다.

  참고: [#1068](https://www.sqlalchemy.org/trac/ticket/1068)

### mysql

- **[mysql]**

  CREATE TABLE에서 사용하는 MSEnum 값의 따옴표 처리가 이제 선택 사항이며, 필요할 때 따옴표로 감쌉니다. (기존 테이블에 사용할 때의 따옴표 처리는 항상 선택 사항이었습니다.)

  참고: [#1110](https://www.sqlalchemy.org/trac/ticket/1110)

### misc

- **[ext]**

  이제 relation()의 remote_side와 foreign_keys 매개변수에 인수로 보낸 클래스에 바인딩된 어트리뷰트를 받으므로 declarative와 함께 사용할 수 있습니다. 또한 즉시 로딩과 함께 order_by를 클래스에 바인딩된 어트리뷰트로 지정하는 것과 관련된 버그를 수정했습니다.
- **[ext]**

  이름이 변경되지 않은 열이 비선언적 매퍼와 같은 방식으로 초기화되도록 Column의 선언적 초기화를 조정했습니다. 이로써 상속하는 매퍼는 특히 이름이 같은 “id” 열을, 자식 열보다 부모 “id” 열이 우선하도록 설정할 수 있어 이 값을 요청할 때 데이터베이스 왕복이 줄어듭니다.

## 0.5.0beta2

릴리스: Mon Jul 14 2008

### orm

- **[orm]**

  만료된 어트리뷰트에 더해, 지연된 어트리뷰트도 결과 집합에 데이터가 있으면 로드됩니다.

  참고: [#870](https://www.sqlalchemy.org/trac/ticket/870)
- **[orm]**

  어트리뷰트 목록에 열 기반 어트리뷰트가 하나도 없으면 session.refresh()가 유용한 정보를 담은 오류 메시지를 발생시킵니다.
- **[orm]**

  열이나 매퍼가 지정되지 않으면 query()가 유용한 정보를 담은 오류 메시지를 발생시킵니다.
- **[orm]**

  이제 지연 로더는 진행하기 전에 autoflush를 일으킵니다. 이로써 autoflush 문맥에서 컬렉션이나 스칼라 관계의 expire()가 제대로 동작합니다.
- **[orm]**

  SQL 표현식이나 매핑된 테이블에 없는 열(뷰에서 온 열 등)을 나타내는 column_property() 어트리뷰트는 로컬에서 수정되지 않았다면 INSERT나 UPDATE 후 자동으로 만료되므로, 접근할 때 최신 데이터로 새로 고쳐집니다.

  참고: [#887](https://www.sqlalchemy.org/trac/ticket/887)
- **[orm]**

  query.join(cls, aliased=True)를 사용할 때 두 조인 테이블 상속 매퍼 간의 명시적 자기 참조 조인을 수정했습니다.

  참고: [#1082](https://www.sqlalchemy.org/trac/ticket/1082)
- **[orm]**

  열만 있는 절 및 조인의 SQL 표현식 ON 절과 함께 사용할 때의 query.join()을 수정했습니다.
- **[orm]**

  mapper()의 “allow_column_override” 플래그가 제거되었습니다. 이 플래그는 거의 항상 잘못 이해됩니다. 그 구체적인 기능은 include_properties/exclude_properties 매퍼 인수로 사용할 수 있습니다.
- **[orm]**

  Query의 __str__() 메서드를 고쳤습니다.

  참고: [#1066](https://www.sqlalchemy.org/trac/ticket/1066)
- **[orm]**

  테이블/매퍼별 바인드가 정의되어 있어도 Session.bind가 기본값으로 사용됩니다.

### sql

- **[sql]**

  전문 검색을 수행하는 새로운 match() 연산자를 추가했습니다. PostgreSQL, SQLite, MySQL, MS-SQL, Oracle 백엔드에서 지원됩니다.

### schema

- **[schema]**

  CREATE TABLE 문에서 CREATE 뒤에 삽입할 문자열 리스트를 받는 prefixes 옵션을 Table에 추가했습니다.

  참고: [#1075](https://www.sqlalchemy.org/trac/ticket/1075)
- **[schema]**

  Unicode, UnicodeText 타입은 이제 기본적으로 “assert_unicode”와 “convert_unicode”를 설정하지만, 이 값을 재정의하는 **kwargs를 받습니다.

### extensions

- **[extensions]**

  Declarative는 __table_args__ 클래스 변수를 지원합니다. 이는 딕셔너리이거나 (arg1, arg2, …, {kwarg1:value, …}) 형태의 튜플로, Table 생성자에 전달할 위치 인수와 키워드 인수를 담습니다.

  참고: [#1096](https://www.sqlalchemy.org/trac/ticket/1096)

### sqlite

- **[sqlite]**

  str(somedatetime)의 출력과 일치하도록 SQLite의 “마이크로초” 표현을 수정했습니다. 즉 마이크로초가 문자열 형식에서 소수 초로 표현됩니다. 이로써 SQLA의 SQLite 날짜 타입이 Pysqlite(단지 str()을 호출함)를 직접 사용하여 저장한 datetime과 호환됩니다. 이는 SQLA 0.4가 생성한 SQLite 데이터베이스 파일의 기존 마이크로초 값과는 호환되지 않습니다.

  이전 동작을 전역으로 사용하려면:

  > from sqlalchemy.databases.sqlite import DateTimeMixin
  > DateTimeMixin.__legacy_microseconds__ = True

  개별 DateTime 타입에서 이 동작을 사용하려면:

  > t = sqlite.SLDateTime()
  > t.__legacy_microseconds__ = True

  그런 다음 “t”를 Column의 타입으로 사용하세요.

  참고: [#1090](https://www.sqlalchemy.org/trac/ticket/1090)
- **[sqlite]**

  이제 SQLite Date, DateTime, Time 타입은 문자열이 아닌 파이썬 datetime 객체만 받습니다. SQLite에서 날짜를 직접 문자열로 형식화하려면 String 타입을 사용하세요. 입력으로 문자열을 받으면서도 datetime 객체를 반환하게 하려면 String을 감싸는 TypeDecorator를 만드세요. SQLA는 이 패턴을 권장하지 않습니다.

## 0.5.0beta1

릴리스: Thu Jun 12 2008

### general

- **[general]**

  전역적인 “propagate”->”propagate” 변경.

### orm

- **[orm]**

  polymorphic_union() 함수는 각 Column의 “key”가 열 이름과 다르면 이를 존중합니다.
- **[orm]**

  복합 열이 상속 매퍼와 제대로 동작하지 못하게 하던 0.4 전용 버그를 수정했습니다

  참고: [#1199](https://www.sqlalchemy.org/trac/ticket/1199)
- **[orm]**

  재진입하는 매퍼 compile() 호출에서 교착 상태에 빠질 수 있던 매퍼의 RLock 관련 버그를 수정했습니다. ForeignKey 객체 안에서 선언적 구성 요소를 사용할 때 발생하는 상황입니다. 0.5에서 이식했습니다.
- **[orm]**

  기본 키 복합 타입의 변경을 막던 복합 타입의 버그를 수정했습니다.

  참고: [#1213](https://www.sqlalchemy.org/trac/ticket/1213)
- **[orm]**

  ScopedSession.is_active 접근자를 추가했습니다.

  참고: [#976](https://www.sqlalchemy.org/trac/ticket/976)
- **[orm]**

  클래스에 바인딩된 접근자를 relation() order_by의 인수로 사용할 수 있습니다.

  참고: [#939](https://www.sqlalchemy.org/trac/ticket/939)
- **[orm]**

  ShardedSession.execute()의 shard_id 인수를 수정했습니다.

  참고: [#1072](https://www.sqlalchemy.org/trac/ticket/1072)

### sql

- **[sql]**

  Connection.invalidate()가 어트리뷰트 오류를 피하기 위해 닫힘 상태를 확인합니다.

  참고: [#1246](https://www.sqlalchemy.org/trac/ticket/1246)
- **[sql]**

  NullPool이 실패 시 재연결 동작을 지원합니다.

  참고: [#1094](https://www.sqlalchemy.org/trac/ticket/1094)
- **[sql]**

  TypeEngine이 방언별 타입을 캐시하는 데 사용하는 방언별 캐시가 이제 WeakKeyDictionary입니다. 임의로 많은 수의 엔진이나 방언을 생성하는 애플리케이션에서 방언 객체가 영원히 참조되는 것을 막기 위함입니다. 약간의 성능 저하가 있으며 이는 0.6에서 해결될 것입니다.

  참고: [#1299](https://www.sqlalchemy.org/trac/ticket/1299)
- **[sql]**

  자동 커서 닫기를 일으키는 cursor.description의 부재를 감지하도록 SQLite 리플렉션 메서드를 수정했습니다. 따라서 존재하는 행이 없는 상태에서 fetchone()을 호출하면 오류를 발생시키는 최근 버전의 pysqlite에서 결과가 없어도 실패하지 않습니다.

### mysql

- **[mysql]**

  리플렉션 중에 FK 열이 없을 때 예외를 발생시키는 동작의 버그를 수정했습니다.

  참고: [#1241](https://www.sqlalchemy.org/trac/ticket/1241)

### oracle

- **[oracle]**

  특정 타입의 out 매개변수를 받지 못하게 하던 버그를 수정했습니다. wwu.edu의 huddlej님께 대단히 감사드립니다!

  참고: [#1265](https://www.sqlalchemy.org/trac/ticket/1265)

### misc

- **[no_tags]**

  매퍼가 추가하는 “__init__” 트리거/데코레이터가 이제 원래 __init__의 인수 시그니처를 정확히 반영하려고 합니다. ‘_sa_session’의 전달은 더 이상 암시적이지 않으므로, 생성자에서 이 키워드 인수를 허용해야 합니다.
- **[no_tags]**

  ClassState의 이름이 ClassManager로 변경되었습니다.
- **[no_tags]**

  클래스는 __sa_instrumentation_manager__ 프로퍼티를 제공하여 자체 InstrumentationManager를 공급할 수 있습니다.
- **[no_tags]**

  사용자 정의 계측은 임의의 메커니즘을 사용하여 ClassManager를 클래스와, InstanceState를 인스턴스와 연관시킬 수 있습니다. 해당 객체의 어트리뷰트는 여전히 SQLAlchemy의 네이티브 계측이 사용하는 기본 연관 메커니즘입니다.
- **[no_tags]**

  entity_name, _sa_session_id, _instance_key를 인스턴스 객체에서 인스턴스 상태로 옮겼습니다. 이 값들은 클래스에 연결된 디스크립터를 통해 이전 방식으로도 여전히 사용할 수 있으나, 이 방식은 이제 사용 중단되었습니다. 접근하면 사용 중단 경고가 발생합니다.
- **[no_tags]**

  prepare_instrumentation에 대한 _prepare_instrumentation 별칭이 제거되었습니다.
- **[no_tags]**

  sqlalchemy.exceptions의 이름이 sqlalchemy.exc로 변경되었습니다. 이 모듈은 어느 이름으로든 임포트할 수 있습니다.
- **[no_tags]**

  이제 ORM 관련 예외가 sqlalchemy.orm.exc에 정의됩니다. sqlalchemy.orm을 임포트하는 동안 ConcurrentModificationError, FlushError, UnmappedColumnError 호환성 별칭이 sqlalchemy.exc에 설치됩니다.
- **[no_tags]**

  sqlalchemy.logging의 이름이 sqlalchemy.log로 변경되었습니다.
- **[no_tags]**

  sqlalchemy.exc에 있는 경고 정의에 대한 과도기적 별칭 sqlalchemy.log.SADeprecationWarning이 제거되었습니다.
- **[no_tags]**

  exc.AssertionError가 제거되었으며 사용하던 곳은 파이썬의 내장 AssertionError로 대체되었습니다.
- **[no_tags]**

  단일 클래스에 대한 여러 entity_name= 기본 매퍼에 연결된 MapperExtension의 동작이 변경되었습니다. 클래스에 대해 처음 정의된 mapper()만이 MapperExtension ‘instrument_class’, ‘init_instance’, ‘init_failed’ 이벤트의 대상이 됩니다. 이는 하위 호환되지 않습니다. 이전에는 마지막으로 정의된 매퍼의 확장이 이 이벤트를 받았습니다.
- **[firebird]**

  삽입(2.0 이상만), 업데이트와 삭제(2.1 이상만)에서 값을 반환하는 기능을 추가했습니다.
- **[postgres]**

  Ken Kuhlman님이 제출했으나 오랫동안 방치했던 훌륭한 패치를 사용하여 Postgres에 인덱스 리플렉션 지원을 추가했습니다.

  참고: [#714](https://www.sqlalchemy.org/trac/ticket/714)
