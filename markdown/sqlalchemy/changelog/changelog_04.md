<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_04.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 0.4 변경 이력

## 0.4.8

릴리스: Sun Oct 12 2008

### orm

- **[orm]**

  inherit_condition을 “A=B”로 전달하는지 “B=A”로 전달하는지에 따라 오류가 발생하던 버그를 수정했습니다

  참고: [#1039](https://www.sqlalchemy.org/trac/ticket/1039)
- **[orm]**

  SessionExtension.before_flush()에서 new, dirty, deleted 컬렉션에 가한 변경이 해당 플러시에 적용됩니다.
- **[orm]**

  0.5와의 상위 호환성을 확립하기 위해 InstrumentedAttribute에 label() 메서드를 추가했습니다.

### sql

- **[sql]**

  이제 서브쿼리가 FROM 절로 새어 나가지 않고 column.in_(someselect)를 열 절 표현식으로 사용할 수 있습니다

  참고: [#1074](https://www.sqlalchemy.org/trac/ticket/1074)

### mysql

- **[mysql]**

  MSMediumInteger 타입을 추가했습니다.

  참고: [#1146](https://www.sqlalchemy.org/trac/ticket/1146)

### sqlite

- **[sqlite]**

  1900년 이전 날짜를 처리하는 사용자 정의 strftime() 함수를 제공했습니다.

  참고: [#968](https://www.sqlalchemy.org/trac/ticket/968)
- **[sqlite]**

  파이썬 유니코드 객체만 받는다는 pysqlite 2.5.0의 새로운 요구 사항에 맞추기 위해 sqlite 방언에서 String(및 Unicode, UnicodeText 등)의 convert_unicode 로직을 비활성화했습니다. <https://web.archive.org/web/20090614054912/https://itsystementwicklung.de/pipermail/list-pysqlite/2008-March/000018.html>

### oracle

- **[oracle]**

  has_sequence()가 이제 스키마 이름을 고려합니다

  참고: [#1155](https://www.sqlalchemy.org/trac/ticket/1155)
- **[oracle]**

  리플렉션되는 타입 목록에 BFILE을 추가했습니다

  참고: [#1121](https://www.sqlalchemy.org/trac/ticket/1121)

## 0.4.7p1

릴리스: Thu Jul 31 2008

### orm

- **[orm]**

  scoped_session 메서드에 “add()”와 “add_all()”을 추가했습니다. 0.4.7에서의 우회 방법:

  ```python
  from sqlalchemy.orm.scoping import ScopedSession, instrument

  setattr(ScopedSession, "add", instrument("add"))
  setattr(ScopedSession, "add_all", instrument("add_all"))
  ```
- **[orm]**

  relation() 안에서 2.3과 호환되지 않는 set() 및 제너레이터 표현식 사용을 수정했습니다.

## 0.4.7

릴리스: Sat Jul 26 2008

### orm

- **[orm]**

  다대다와 함께 contains() 연산자를 사용하면 보조(연관) 테이블에 alias()를 적용하여 여러 contains() 호출이 서로 충돌하지 않습니다

  참고: [#1058](https://www.sqlalchemy.org/trac/ticket/1058)
- **[orm]**

  merge()가 comparable_property()와 함께 동작하지 못하게 하던 버그를 수정했습니다
- **[orm]**

  이제 relation()의 enable_typechecks=False 설정은 상속 매퍼가 있는 하위 타입만 허용합니다. 전혀 관련 없는 타입이나 대상 매퍼에 대해 매퍼 상속이 설정되지 않은 하위 타입은 여전히 허용되지 않습니다.
- **[orm]**

  트랜잭션이 진행 중인지 감지하는 is_active 플래그를 Session에 추가했습니다. 이 플래그는 “transactional”(0.5에서는 “autocommit”이 아닌) Session에서 항상 True입니다.

  참고: [#976](https://www.sqlalchemy.org/trac/ticket/976)

### sql

- **[sql]**

  select([literal(‘foo’)])나 select([bindparam(‘foo’)])를 호출할 때의 버그를 수정했습니다.

### schema

- **[schema]**

  테이블 이름이나 스키마 이름이 해당 방언에 구성된 문자 수 제한보다 많은 문자를 포함하면 create_all(), drop_all(), create(), drop()이 모두 오류를 발생시킵니다. 일부 DB는 사용 중에 너무 긴 테이블 이름을 처리할 수 있으며 SQLA도 이를 처리할 수 있습니다. 그러나 DB의 카탈로그 테이블에서 이름을 찾으므로 다양한 리플렉션/ 생성 시 checkfirst 시나리오가 실패합니다.

  참고: [#571](https://www.sqlalchemy.org/trac/ticket/571)
- **[schema]**

  Column에 “index=True”를 지정하면 생성되는 인덱스 이름이 방언에 맞는 길이로 잘립니다. 또한 이름이 너무 긴 Index는 Index.drop()으로 명시적으로 삭제할 수 없으며, 이는 다음과 비슷합니다.

  참고: [#571](https://www.sqlalchemy.org/trac/ticket/571), [#820](https://www.sqlalchemy.org/trac/ticket/820)

### mysql

- **[mysql]**

  결과 행을 반환하는 SQL 키워드 목록에 ‘CALL’을 추가했습니다.

### oracle

- **[oracle]**

  Oracle get_default_schema_name()은 반환하기 전에 이름을 “정규화”합니다. 즉 식별자가 대소문자를 구분하지 않는 것으로 감지되면 소문자 이름을 반환합니다.
- **[oracle]**

  테이블을 생성/삭제할 때 기존 테이블을 검색하면서 스키마 이름을 고려하므로, 다른 소유자 네임스페이스에 있는 같은 이름의 테이블과 충돌하지 않습니다

  참고: [#709](https://www.sqlalchemy.org/trac/ticket/709)
- **[oracle]**

  이제 커서에는 기본적으로 “arraysize”가 50으로 설정되며, 이 값은 Oracle 방언에서 create_engine()의 “arraysize” 인수로 구성할 수 있습니다. 이는 Oracle로 많은 왕복이 전송되게 하는 cx_oracle의 기본 설정 “1”을 고려한 것입니다. 이는 실제로 BLOB/CLOB에 바인딩된 커서와 함께 잘 동작합니다. 그런 커서는 몇 개든 사용할 수 있지만 해당 행 요청의 수명 동안만 유효합니다(따라서 BufferedColumnRow가 여전히 필요하지만 덜 필요합니다).

  참고: [#1062](https://www.sqlalchemy.org/trac/ticket/1062)
- **[oracle]**

  **sqlite**
    - SQLite REAL 타입 친화성(affinity)과 일치하는 SLFloat 타입을 추가합니다. 이전에는 NUMERIC 친화성을 충족하는 SLNumeric만 제공되었지만 이는 REAL과 같지 않습니다.

### misc

- **[postgres]**

  text() 절을 올바르게 감지하도록 server_side_cursors를 고쳤습니다.
- **[postgres]**

  PGCidr 타입을 추가했습니다.

  참고: [#1092](https://www.sqlalchemy.org/trac/ticket/1092)

## 0.4.6

릴리스: Sat May 10 2008

### orm

- **[orm]**

  로컬 테이블과 원격 테이블 간에 여러 번 조인하면서 조인 간에 공통 열을 공유하는 특이한 viewonly 관계를 고치는, 최근 relation() 리팩터링에 대한 수정.
- **[orm]**

  또한 여러 테이블에 걸쳐 조인하는 viewonly relation() 구성을 다시 확립했습니다.
- **[orm]**

  함수 등에 걸친 primaryjoin을 돕기 위해 실험적인 relation() 플래그 _local_remote_pairs=[tuples]를 추가했습니다. 이는 관계의 로컬 쪽과 원격 쪽을 이루는 개별 열 쌍을 제공할 수 있게 하여 복잡한 primaryjoin 조건을 보완합니다. 또한 함수와 그 밖의 표현식 안에 바인드 매개변수를 배치할 수 있도록 지연 로드 SQL 생성을 개선했습니다. (다음을 향한 부분적 진전)

  참고: [#610](https://www.sqlalchemy.org/trac/ticket/610)
- **[orm]**

  조인 테이블 상속 매퍼로부터 문제없이 단일 테이블 상속을 할 수 있도록 단일 테이블 상속을 고쳤습니다.

  참고: [#1036](https://www.sqlalchemy.org/trac/ticket/1036)
- **[orm]**

  절 변환이 이루어진 경우 Query.order_by()에서 발생할 수 있던 “concatenate tuple” 버그를 수정했습니다.

  참고: [#1027](https://www.sqlalchemy.org/trac/ticket/1027)
- **[orm]**

  매핑된 selectable에 “별칭 이름”이 필요하다는 아주 오래된 단언을 제거했습니다. 이제 별칭이 없으면 매퍼가 직접 별칭을 생성합니다. 다만 이 경우 열 어트리뷰트의 출처로 매핑된 selectable이 아니라 클래스를 사용해야 하므로 경고는 여전히 발생합니다.
- **[orm]**

  상속과 관련된 “exists” 함수(any(), has(), ~contains())를 수정했습니다. 서브클래스에 연결되는 관계의 경우 전체 대상 조인이 EXISTS 절 안에 렌더링됩니다.
- **[orm]**

  확장이 있고 단일 엔티티 결과만 반환되는 경우, 기본 쿼리 행에 대한 append_result() 확장 메서드 사용을 복원했습니다.
- **[orm]**

  또한 여러 테이블에 걸쳐 조인하는 viewonly relation() 구성을 다시 확립했습니다.
- **[orm]**

  매핑된 selectable에 “별칭 이름”이 필요하다는 아주 오래된 단언을 제거했습니다. 이제 별칭이 없으면 매퍼가 직접 별칭을 생성합니다. 다만 이 경우 열 어트리뷰트의 출처로 매핑된 selectable이 아니라 클래스를 사용해야 하므로 경고는 여전히 발생합니다.
- **[orm]**

  플러시 중에 스칼라 값에 대해 불필요하게 __ne__()를 호출하던 mapper._save_obj()를 다듬었습니다

  참고: [#1015](https://www.sqlalchemy.org/trac/ticket/1015)
- **[orm]**

  명시적 레이블 이름이 있는 column_property()로 설정된 서브쿼리(참고로 레이블은 필요하지 않음)의 경우, 인스턴스가 즉시 조인의 일부일 때 레이블을 익명화하는 기능을 즉시 로딩에 추가했습니다. 부모 객체에 있는 같은 이름의 서브쿼리나 열과의 충돌을 막기 위함입니다.

  참고: [#1019](https://www.sqlalchemy.org/trac/ticket/1019)
- **[orm]**

  집합 기반 컬렉션의 |=, -=, ^=, &=가 피연산자에 대해 더 엄격해졌으며 set, frozenset, 컬렉션 타입의 서브클래스에 대해서만 동작합니다. 이전에는 덕 타이핑된 집합이면 무엇이든 받았습니다.
- **[orm]**

  dynamic_loader 위에 딕셔너리 동작을 얹는 간단한 방법을 보여 주는 예제 dynamic_dict/dynamic_dict.py를 추가했습니다.

### sql

- **[sql]**

  .collate(<collation>) 표현식 연산자와 collate(<expr>, <collation>) SQL 함수를 통해 COLLATE 지원을 추가했습니다.
- **[sql]**

  Table에 연결되지 않은 select 문에 적용할 때의 union() 버그를 수정했습니다
- **[sql]**

  select().select_from(text(“sometext”))처럼 FROM 절로 사용할 때의 text() 표현식 동작을 개선했습니다

  참고: [#1014](https://www.sqlalchemy.org/trac/ticket/1014)
- **[sql]**

  Column.copy()가 “autoincrement”의 값을 존중합니다. Migrate와 함께 사용할 때의 문제를 수정합니다

  참고: [#1021](https://www.sqlalchemy.org/trac/ticket/1021)

### mssql

- **[mssql]**

  엔진 / dburi 매개변수에 “odbc_autotranslate” 매개변수를 추가했습니다. 주어진 문자열은 ODBC 연결 문자열에 다음과 같이 그대로 전달됩니다:

  > ”AutoTranslate=%s” % odbc_autotranslate

  참고: [#1005](https://www.sqlalchemy.org/trac/ticket/1005)
- **[mssql]**

  엔진 / dburi 매개변수에 “odbc_options” 매개변수를 추가했습니다. 주어진 문자열은 SQLAlchemy가 생성한 odbc 연결 문자열에 단순히 덧붙여집니다.

  앞으로 수많은 ODBC 옵션을 추가할 필요가 없어질 것입니다.

### misc

- **[declarative] [extension]**

  조인 테이블 상속 매퍼가 부모 테이블에 대한 “상속 조건”을 만들 때 약간 완화된 함수를 사용하므로, 아직 선언되지 않은 Table 객체에 대한 다른 외래 키가 오류를 일으키지 않습니다.
- **[declarative] [extension]**

  선언된 어트리뷰트를 ForeignKey 안에서, 즉 ForeignKey(MyOtherClass.someattribute)로 사용할 때 재진입하는 매퍼 컴파일이 멈추던 문제를 수정했습니다
- **[engines]**

  이제 풀 리스너를 콜러블 딕셔너리나 (부분적일 수도 있는) PoolListener의 덕 타입 중 원하는 것으로 제공할 수 있습니다.
- **[engines]**

  연결이 반환될 때 실행되는 rollback()을 비활성화하는 “rollback_returned” 옵션을 Pool에 추가했습니다. 이 플래그는 트랜잭션을 지원하지 않는 데이터베이스(즉 MySQL/MyISAM)에서만 안전하게 사용할 수 있습니다.
- **[ext]**

  집합 기반 연관 프록시의 |=, -=, ^=, &=가 피연산자에 대해 더 엄격해졌으며 set, frozenset, 다른 연관 프록시에 대해서만 동작합니다. 이전에는 덕 타이핑된 집합이면 무엇이든 받았습니다.
- **[firebird]**

  내장 함수 “SUBSTRING(:string FROM :start FOR :length)”를 처리합니다.

## 0.4.5

릴리스: Fri Apr 04 2008

### orm

- **[orm]**

  session.merge() 동작의 작은 변경으로, 기존 객체를 반드시 _instance_key가 아니라 기본 키 어트리뷰트를 기준으로 확인합니다. 따라서 널리 요청되어 온 다음 기능, 즉:

  > x = MyObject(id=1)
  > x = sess.merge(x)

  데이터베이스에 id #1인 MyObject가 있으면 실제로 로드하는 기능을 이제 사용할 수 있습니다. merge()는 여전히 주어진 객체의 상태를 영속 객체로 복사하므로, 위와 같은 예제에서는 일반적으로 “x”의 모든 어트리뷰트에서 “None”이 영속 사본으로 복사됩니다. 이는 session.expire(x)로 되돌릴 수 있습니다.
- **[orm]**

  또한 병합된 컬렉션에는 없고 대상에는 있는 컬렉션 요소가 대상에서 제거되지 않던 merge()의 동작을 수정했습니다.
- **[orm]**

  ”컴파일되지 않은 매퍼”에 대한 더 적극적인 검사를 추가했습니다. 특히 선언적 계층에 도움이 됩니다

  참고: [#995](https://www.sqlalchemy.org/trac/ticket/995)
- **[orm]**

  ”primaryjoin”/”secondaryjoin”의 기반이 되는 방법론을 리팩터링했습니다. 동작이 약간 더 지능적이어야 하며, 주로 더 읽기 쉽도록 줄인 오류 메시지 측면에서 그렇습니다. 소수의 시나리오에서는 이전보다 올바른 외래 키를 더 잘 해석할 수 있습니다.
- **[orm]**

  일반적인 관리되지 않는 파이썬 프로퍼티에 쿼리 Comparator 동작을 추가하는 comparable_property()를 추가했습니다
- **[orm] [‘machines’] [Company.employees.of_type(Engineer)]**

  query.with_polymorphic()의 기능을 mapper()의 구성 옵션으로 추가했습니다.

  **다음과 같은 여러 형태로 설정합니다:**
    with_polymorphic=’*’
    with_polymorphic=[mappers]
    with_polymorphic=(‘*’, selectable)
    with_polymorphic=([mappers], selectable)

  이는 상속된 매퍼의 기본 다형성 로딩 전략을 제어합니다. selectable이 주어지지 않으면 요청된 모든 조인 테이블 상속 매퍼에 대해 외부 조인이 생성됩니다. 조인의 자동 생성은 구체 테이블 상속과 호환되지 않습니다.

  mapper()의 기존 select_table 플래그는 이제 사용 중단되었으며 with_polymorphic(‘*’, select_table)과 동의어입니다. select_table의 기반이 되는 “내부”는 완전히 제거되고 더 새롭고 유연한 접근 방식으로 대체되었습니다.

  새 접근 방식은 서브클래스가 있으면 그에 대한 즉시 로드도 자동으로 동작하게 합니다. 예:

  ```python
  sess.query(Company).options(eagerload_all())
  ```

  Company 객체, 그 직원들, 그리고 Engineer인 직원의 ‘machines’ 컬렉션을 로드하려면 이와 같이 합니다. 관계에 대한 with_polymorphic()을 Query별로 제어할 수 있는 “with_polymorphic” Query 옵션도 곧 도입될 것입니다.
- **[orm]**

  Query에 두 가지 “실험적” 기능 _values()와 _from_self()를 추가했습니다. 구체적인 이름/동작이 아직 확정되지 않았다는 의미에서 “실험적”입니다. 이에 대한 피드백을 바랍니다.

  - _values(*columns)는 열 표현식 목록을 받아 해당 열만 반환하는 새 Query를 반환합니다. 평가하면 반환값은 add_column()이나 add_entity()를 사용할 때와 똑같은 튜플의 리스트이며, 유일한 차이는 “0번 엔티티”, 즉 매핑된 클래스가 결과에 포함되지 않는다는 점입니다. 이는 지금까지 쓸모없이 방치되어 있던 Query의 group_by()와 having()을 사용하는 것이 마침내 의미를 갖게 되었다는 뜻입니다.

    이 메서드의 향후 변경에는 조인, 필터 및 “결과 집합”과 관련 없는 다른 옵션을 허용하는 기능의 제거가 포함될 수 있습니다. 따라서 저희가 바라는 피드백은 사람들이 _values()를 어떻게 사용하고 싶어 하는지, 즉 맨 끝에서 사용하는지 아니면 호출한 후에도 계속 생성하는 것을 선호하는지입니다.
  - _from_self()는 Query의 SELECT 문을(즉시 로더는 제외하고) 컴파일하고, 그 SELECT에서 선택하는 새 Query를 반환합니다. 따라서 기본적으로 SELECT 문을 수동으로 추출할 필요 없이 Query로부터 쿼리할 수 있습니다. 이는 query[3:5]._from_self().filter(some criterion) 같은 연산에 의미를 부여합니다. 효율이 떨어지는 고도로 중첩된 쿼리를 금방 만들 수 있다는 점 외에는 여기에 논란의 여지가 별로 없으며, 이름 선택에 대한 피드백을 바랍니다.
- **[orm]**

  query.order_by()와 query.group_by()는 (select()가 이미 그러하듯이) *args를 사용하여 여러 인수를 받습니다.
- **[orm]**

  Query에 몇 가지 편의용 디스크립터를 추가했습니다. query.statement는 전체 SELECT 구성 요소를 반환하고, query.whereclause는 SELECT 구성 요소의 WHERE 부분만 반환합니다.
- **[orm]**

  False/0 값을 다형성 판별자로 사용하는 경우를 수정하고 처리했습니다.
- **[orm]**

  synonym() 어트리뷰트를 상속과 함께 사용하지 못하게 하던 버그를 수정했습니다
- **[orm]**

  SQL 함수에서 끝의 밑줄이 잘리던 문제를 수정했습니다

  참고: [#996](https://www.sqlalchemy.org/trac/ticket/996)
- **[orm]**

  대기 중인 인스턴스에서 어트리뷰트가 만료되었을 때, “새로 고침” 동작이 일어나고 결과를 찾지 못해도 오류가 발생하지 않습니다.
- **[orm]**

  이제 Session.execute가 메타데이터에서 바인드를 찾을 수 있습니다
- **[orm]**

  ”자기 참조”의 정의를 공통 부모를 가진 임의의 두 매퍼로 조정했습니다(Query로 조인할 때 aliased=True가 필요한지 여부에 영향을 줍니다).
- **[orm]**

  이전 조인에는 별칭이 지정되었고 이번 조인에는 지정되지 않은 경우에도 조인이 성공하도록 query.join()의 “from_joinpoint” 인수를 일부 수정했습니다.
- **[orm]**

  **여러 가지 “연쇄 삭제(cascade deletes)” 수정:**
    - 동적 관계의 “연쇄 삭제” 연산을 수정했습니다. 0.4.2에서는 외래 키를 null로 만드는 동작만 구현되었고 실제 연쇄 삭제는 구현되지 않았습니다
    - 다대일에서 delete-orphan 캐스케이드가 없는 delete 캐스케이드는, 부모에 session.delete()가 호출되기 전에 부모와 연결이 끊긴 고아를 삭제하지 않습니다(일대다는 이미 그러했습니다).
    - delete-orphan이 있는 delete 캐스케이드는 고아가 함께 삭제된 부모에 연결된 채로 남아 있는지와 관계없이 고아를 삭제합니다.
    - 상속을 사용할 때 슈퍼클래스에 있는 관계의 delete-orphan 캐스케이드가 올바르게 감지됩니다.

  참고: [#895](https://www.sqlalchemy.org/trac/ticket/895)
- **[orm]**

  select_from()을 사용할 때 매퍼에 구성된 order_by에 별칭이 올바르게 지정되도록 Query의 order_by 계산을 수정했습니다
- **[orm]**

  한 컬렉션을 다른 컬렉션으로 교체할 때 작동하는 차이 비교 로직을 collections.bulk_replace로 리팩터링했습니다. 다단계 컬렉션을 만드는 모든 사람에게 유용합니다.
- **[orm]**

  깊은 객체 그래프를 지원하기 위해 캐스케이드 순회 알고리즘을 재귀에서 반복으로 변환했습니다.

### sql

- **[sql]**

  이제 스키마로 한정된 테이블은 모든 열 표현식과 열 레이블 생성 시 테이블 이름 앞에 스키마 이름을 둡니다. 모든 경우에 스키마 간 이름 충돌을 막습니다

  참고: [#999](https://www.sqlalchemy.org/trac/ticket/999)
- **[sql]**

  이제 모든 FROM 절을 상관시키고 자체 FROM이 없는 select를 허용할 수 있습니다. 이는 일반적으로 스칼라 문맥, 즉 SELECT x, (SELECT x WHERE y) FROM table에서 사용됩니다. 명시적인 correlate() 호출이 필요합니다.
- **[sql]**

  ’name’은 더 이상 Column()의 필수 생성자 인수가 아닙니다. 이제 name(및 .key)은 열이 Table에 추가될 때까지 미룰 수 있습니다.
- **[sql]**

  like(), ilike(), contains(), startswith(), endswith()는 선택적 키워드 인수 “escape=<somestring>”을 받으며, 이는 “x LIKE y ESCAPE ‘<somestring>’” 문법을 사용하여 이스케이프 문자로 설정됩니다.

  참고: [#791](https://www.sqlalchemy.org/trac/ticket/791), [#993](https://www.sqlalchemy.org/trac/ticket/993)
- **[sql]**

  random()은 이제 제네릭 SQL 함수이며, 데이터베이스에 random 구현이 있으면 그것으로 컴파일됩니다.
- **[sql]**

  update().values()와 insert().values()가 키워드 인수를 받습니다.
- **[sql]**

  FROM 절 생성과 관련된 select()의 문제를 수정했습니다. 드물게 한 절이 다른 절을 상쇄해야 하는데 두 절이 모두 생성될 수 있었습니다. 즉시 로드가 많은 일부 ORM 쿼리에서 이 증상이 나타났을 수 있습니다.
- **[sql]**

  이제 case() 함수는 whens 매개변수로 딕셔너리도 받습니다. 또한 기본적으로 “THEN” 표현식을 값으로 해석합니다. 즉 case([(x==y, “foo”)])는 “foo”를 SQL 표현식이 아니라 바인딩된 값으로 해석합니다. 이 경우 리터럴 SQL 표현식에는 text(expr)를 사용하세요. 기준 자체는 “value” 키워드가 있는 경우에만 리터럴 문자열이 될 수 있으며, 그렇지 않으면 SA가 text()나 literal()의 명시적 사용을 강제합니다.

### mysql

- **[mysql]**

  방언이 서버 설정을 캐시하는 데 사용하는 connection.info 키가 변경되었으며 이제 네임스페이스로 구분됩니다.

### mssql

- **[mssql]**

  이제 리플렉션된 테이블은 자동 로드된 테이블의 외래 키가 참조하는 다른 테이블을 자동으로 로드합니다.

  참고: [#979](https://www.sqlalchemy.org/trac/ticket/979)
- **[mssql]**

  아이덴티티 가져오기를 건너뛰도록 executemany 검사를 추가했습니다.

  참고: [#916](https://www.sqlalchemy.org/trac/ticket/916)
- **[mssql]**

  작은 날짜 타입에 대한 스텁을 추가했습니다.

  참고: [#884](https://www.sqlalchemy.org/trac/ticket/884)
- **[mssql]**

  pyodbc 방언에 새로운 ‘driver’ 키워드 매개변수를 추가했습니다. 주어지면 ODBC 연결 문자열에 치환되며, 기본값은 ‘SQL Server’입니다.
- **[mssql]**

  pyodbc 방언에 새로운 ‘max_identifier_length’ 키워드 매개변수를 추가했습니다.
- **[mssql]**

  pyodbc + Unix를 개선했습니다. 이전에 이 조합이 동작하지 않았다면 다시 시도해 보세요.

### oracle

- **[oracle]**

  Table의 “owner” 키워드는 이제 사용 중단되었으며 “schema” 키워드와 정확히 동의어입니다. 이제 Table 객체에 명시적으로 지정하든 그렇지 않든 “schema”를 사용하여 다른 “owner” 어트리뷰트를 가진 테이블을 리플렉션할 수 있습니다.
- **[oracle]**

  테이블 리플렉션 중에 동의어, DBLINK 등을 찾는 모든 “마법 같은” 검색은 Table 객체에 “oracle_resolve_synonyms=True”를 지정하지 않는 한 기본적으로 비활성화됩니다. 동의어를 해석하려면 어쩔 수 없이 지저분한 추측이 필요하므로 기본적으로 꺼 두려고 합니다. 이 플래그를 설정하면 테이블과 관련 테이블이 모든 경우에 동의어를 기준으로 해석됩니다. 즉 특정 테이블에 대한 동의어가 있으면 관련 테이블을 리플렉션할 때 리플렉션이 그 동의어를 사용합니다. 이는 이전보다 더 고착된 동작이므로 기본적으로 꺼져 있습니다.

### misc

- **[declarative] [extension]**

  이제 “synonym” 함수를 “declarative”와 함께 직접 사용할 수 있습니다. “descriptor” 키워드 인수로 데코레이트된 프로퍼티를 전달하세요. 예: somekey = synonym(‘_somekey’, descriptor=property(g, s))
- **[declarative] [extension]**

  ”deferred” 함수를 “declarative”와 함께 사용할 수 있습니다. 가장 간단한 사용법은 deferred와 Column을 함께 선언하는 것입니다. 예: data = deferred(Column(Text))
- **[declarative] [extension]**

  Declarative에 synonym과 comparable_property의 프런트엔드인 @synonym_for(…)와 @comparable_using(…)도 추가되었습니다.
- **[declarative] [extension]**

  declarative를 사용할 때의 매퍼 컴파일을 개선했습니다. 이미 컴파일된 매퍼도 사용될 때 여전히 컴파일되지 않은 다른 매퍼의 컴파일을 일으킵니다

  참고: [#995](https://www.sqlalchemy.org/trac/ticket/995)
- **[declarative] [extension]**

  Declarative가 이름이 없는 Column의 설정을 완료하므로 더 DRY한 문법을 사용할 수 있습니다.

  > **class Foo(Base):**
  >   __tablename__ = ‘foos’
  >   id = Column(Integer, primary_key=True)
- **[declarative] [extension]**

  __mapper_args__에 “inherits=None”을 보내면 declarative에서 상속을 비활성화할 수 있습니다.
- **[declarative] [extension]**

  declarative_base()는 선택적 키워드 인수 “mapper”를 받습니다. 이는 declarative_base(mapper=scopedsession.mapper)처럼 매퍼를 생성하는 임의의 콜러블/클래스/메서드입니다. 이 프로퍼티는 “__mapper_cls__” 프로퍼티를 사용하여 개별 선언적 클래스에 설정할 수도 있습니다.
- **[postgres]**

  PG 서버 측 커서를 다시 정비했고, 기본 테스트 스위트의 일부로 고정된 단위 테스트를 추가했습니다. 커서 ID의 고유성을 개선했습니다

  참고: [#1001](https://www.sqlalchemy.org/trac/ticket/1001)

## 0.4.4

릴리스: Wed Mar 12 2008

### orm

- **[orm]**

  이제 any(), has(), contains(), ~contains(), 어트리뷰트 수준 ==와 !=가 자기 참조 관계에서 제대로 동작합니다. EXISTS 안의 절은 부모 테이블과 구별하기 위해 “원격” 쪽에 별칭이 지정됩니다. 이는 단일 테이블 자기 참조와 상속 기반 자기 참조에 모두 적용됩니다.
- **[orm]**

  일대일 관계에서 NULL과 비교할 때 relation() 수준의 == 및 != 연산자 동작을 고쳤습니다

  참고: [#985](https://www.sqlalchemy.org/trac/ticket/985)
- **[orm]**

  select_table 매퍼로 매핑된 다형적으로 매핑된 인스턴스에서 session.expire() 어트리뷰트가 로드되지 않던 버그를 수정했습니다.
- **[orm]**

  query.with_polymorphic()을 추가했습니다. 기본 클래스에서 파생되어 쿼리의 FROM 절에 추가될 클래스 목록을 지정합니다. filter() 기준 안에서 서브클래스를 사용할 수 있게 하고, 그 서브클래스의 어트리뷰트를 즉시 로드합니다.
- **[orm]**

  여러분의 외침이 전해졌습니다. delete-orphan이 있는 어트리뷰트나 컬렉션에서 대기 중인 항목을 제거하면 그 항목이 세션에서 제거되며 FlushError는 발생하지 않습니다. 대기 중인 항목을 명시적으로 session.save()했더라도 어트리뷰트/컬렉션에서 제거하면 여전히 세션에서 제거됩니다.
- **[orm]**

  세션 안에서 영속 상태가 아닌 인스턴스에 session.refresh()와 session.expire()를 호출하면 오류가 발생합니다
- **[orm]**

  같은 Query로 join()을 사용하여 여러 Query 객체를 생성할 때의 잠재적인 생성형 버그를 수정했습니다.
- **[orm]**

  기본 “select” polymorphic_fetch를 사용할 때 조인 테이블 상속으로 매핑된 이미 영속 상태인 인스턴스를 로드하면 조인된 테이블에서 쓸모없는 “보조” 로드가 일어나던, 0.4.3에서 생긴 버그를 수정했습니다. 첫 로드 중에 어트리뷰트가 만료된 것으로 표시되고 이전 “보조” 로드에서 표시가 해제되지 않았기 때문입니다. 이제 로드나 커밋 연산이 성공한 후 __dict__에 있는지를 바탕으로 어트리뷰트의 만료가 해제됩니다.
- **[orm]**

  Query 메서드 apply_sum(), apply_max(), apply_min(), apply_avg()를 사용 중단했습니다. 더 나은 방법론이 곧 나옵니다….
- **[orm]**

  relation()은 첫 번째 인수로 관계를 맺을 클래스를 반환하는 콜러블을 받을 수 있습니다. 클래스가 아직 준비되지 않은 상태에서 관계를 정의하는 선언적 패키지를 돕기 위한 것입니다.
- **[orm]**

  ”of_type()”이라는 새로운 “상위 수준” 연산자를 추가했습니다. any() 및 has()와 함께, 그리고 join()에서 사용하며 필터 기준에 사용할 서브클래스를 한정합니다. 예:

  > **query.filter(Company.employees.of_type(Engineer).**
  >   any(Engineer.name==’foo’))
  >
  > 또는
  >
  > **query.join(Company.employees.of_type(Engineer)).**
  >   filter(Engineer.name==’foo’)
- **[orm]**

  flush()에서 참조가 유실될 수 있는 잠재적 버그에 대한 예방 코드.
- **[orm]**

  filter(), filter_by() 등에서 사용하는 표현식은, 자식 객체의 아이덴티티를 사용하여 관계로부터 생성된 절(예: filter(Parent.child==<somechild>))을 사용할 때 <somechild>의 실제 기본 키 값을 실행 시점에 평가합니다. 이로써 Query의 autoflush 단계가 완료될 수 있고, <somechild>가 대기 중이었다면 <somechild>의 PK 값이 채워집니다.
- **[orm]**

  이제 relation() 수준의 order by를 다대다 “secondary” 테이블의 열로 설정하는 것이 즉시 로딩에서 동작합니다. 이전에는 “order by”에 보조 테이블의 별칭이 적용되지 않았습니다.
- **[orm]**

  기존 디스크립터 위에 얹힌 동의어는 이제 그 디스크립터에 대한 완전한 프록시입니다.

### sql

- **[sql]**

  텍스트 FROM 절에 대한 select의 별칭을 다시 생성할 수 있습니다.

  참고: [#975](https://www.sqlalchemy.org/trac/ticket/975)
- **[sql]**

  bindparam()의 값으로 콜러블을 사용할 수 있으며, 이 경우 값을 얻기 위해 문 실행 시점에 평가됩니다.
- **[sql]**

  결과 집합 가져오기에 예외 래핑/재연결 지원을 추가했습니다. 재연결은 결과를 가져오는 중에 잡을 수 있는 데이터 오류를 발생시키는 데이터베이스에서 동작합니다(즉 MySQL에서는 동작하지 않음)

  참고: [#978](https://www.sqlalchemy.org/trac/ticket/978)
- **[sql]**

  engine.begin_twophase()와 engine.prepare()를 통해 “threadlocal” 엔진에 2단계 API를 구현했습니다

  참고: [#936](https://www.sqlalchemy.org/trac/ticket/936)
- **[sql]**

  UNION을 복제할 수 없게 하던 버그를 수정했습니다.

  참고: [#986](https://www.sqlalchemy.org/trac/ticket/986)
- **[sql]**

  insert(), update(), delete(), DDL()에 “bind” 키워드 인수를 추가했습니다. 이제 이 문들과 select()에서 .bind 프로퍼티에 값을 할당할 수 있습니다.
- **[sql]**

  이제 MySQL의 INSERT IGNORE INTO table 같은 벤더 확장을 위해, INSERT와 INTO 사이에 추가 “접두사” 단어를 넣어 insert 문을 컴파일할 수 있습니다.

### extensions

- **[extensions]**

  Table과 mapper() 구성을 클래스 선언 바로 아래에 인라인으로 작성할 수 있게 하는, 아주 작은 새 “declarative” 확장을 추가했습니다. 이 확장은 SQLAlchemy의 의미 체계를 전혀 다시 정의하지 않는다는 점에서 ActiveMapper 및 Elixir와 다릅니다. 클래스 동작과 테이블 정의를 정의하는 데 Column, Table, relation() 구성 요소를 그대로 사용합니다.

### misc

- **[dialects]**

  이제 유효하지 않은 SQLite 연결 URL은 오류를 발생시킵니다.
- **[dialects]**

  postgres TIMESTAMP가 올바르게 렌더링됩니다

  참고: [#981](https://www.sqlalchemy.org/trac/ticket/981)
- **[dialects]**

  postgres PGArray는 기본적으로 “변경 가능한” 타입입니다. ORM과 함께 사용하면 변경 가능한 타입 방식의 동등성/ 쓰기 시 복사 기법으로 변경 여부를 검사합니다.

## 0.4.3

릴리스: Thu Feb 14 2008

### general

- **[general]**

  2.3에서 전체 테스트 스위트를 실행하는 새로운 지원 덕분에, 숨겨져 있던 것과 그다지 숨겨져 있지 않던 다양한 Python 2.3 호환성 문제를 수정했습니다.
- **[general]**

  이제 경고가 exceptions.SAWarning 타입으로 발생합니다.

### orm

- **[orm]**

  이제 모든 Session.begin()은 세션을 Session.close()로 닫지 않는 한 대응하는 commit() 또는 rollback()과 짝을 이루어야 합니다. 여기에는 transactional=True로 생성된 세션에 암시적인 begin()도 포함됩니다. 여기서 도입된 가장 큰 변경은, transactional=True로 생성된 Session이 flush() 중에 예외를 발생시키면 예외 이후에도 그 Session을 계속 사용하기 위해 Session.rollback()이나 Session.close()를 호출해야 한다는 것입니다.
- **[orm]**

  backref가 있는 컬렉션을 가진 일시적(transient) 엔티티를 병합할 때 컬렉션이 두 배가 되던 merge() 버그를 수정했습니다.

  참고: [#961](https://www.sqlalchemy.org/trac/ticket/961)
- **[orm]**

  merge(dont_load=True)는 일시적 엔티티를 받지 않습니다. 이는 merge(dont_load=True)가 “더티(dirty)” 객체도 받지 않는다는 사실의 연장선입니다.
- **[orm]**

  scoped_session이 생성하는 독립적인 “query” 클래스 어트리뷰트를 추가했습니다. Session.mapper를 사용하지 않고 MyClass.query를 제공합니다. 다음과 같이 사용합니다:

  > MyClass.query = Session.query_property()
- **[orm]**

  세션이 없는 상태에서 만료된 인스턴스 어트리뷰트에 접근하려고 하면 적절한 오류 메시지가 발생합니다
- **[orm]**

  이제 dynamic_loader() / lazy=”dynamic”은 relation()에서와 같은 방식으로 order_by 매개변수를 받고 사용합니다.
- **[orm]**

  Session에 expire_all() 메서드를 추가했습니다. 모든 영속 인스턴스에 대해 expire()를 호출합니다. 다음과 함께 사용하면 편리합니다…
- **[orm]**

  부분적으로 또는 완전히 만료된 인스턴스는 해당 객체에 영향을 주는 일반 Query 연산 중에 만료된 어트리뷰트가 채워지므로, 인스턴스마다 불필요한 두 번째 SQL 문이 실행되지 않습니다.
- **[orm]**

  동적 관계는 참조될 때 부모 객체에 대한 강한 참조를 생성합니다. 따라서 부모가 단일 표현식의 범위 안에서만 생성되고 (그 밖에는 참조가 해제되더라도) 쿼리가 여전히 호출 대상 부모를 갖습니다.

  참고: [#938](https://www.sqlalchemy.org/trac/ticket/938)
- **[orm]**

  mapper() 플래그 “eager_defaults”를 추가했습니다. True로 설정하면 INSERT나 UPDATE 연산 중에 생성된 기본값을 나중으로 미루지 않고 즉시 사후에 가져옵니다. 이는 이전 0.3 동작을 모방합니다.
- **[orm]**

  이제 query.join()은 클래스에 매핑된 어트리뷰트를 인수로 받을 수 있습니다. 이는 문자열 대신, 또는 문자열과 자유롭게 조합하여 사용할 수 있습니다. 특히 다형성 관계에서 서브클래스로의 조인을 구성할 수 있습니다. 즉:

  > query(Company).join([‘employees’, Engineer.name])
- **[orm] [(‘employees’] [Engineer.name] [people.join(engineer))]**

  query.join()은 어트리뷰트 이름/임의의 selectable로 된 튜플도 인수로 받을 수 있습니다. 이로써 다형성 관계의 서브클래스*로부터의* 조인을 구성할 수 있습니다. 즉:

  > query(Company). join(
  >
  > )
- **[orm]**

  다형성 매퍼와 함께 사용하는 join()의 동작, 즉 다형성 매퍼에서/로 조인하고 별칭을 올바르게 적용하는 동작의 전반적인 개선.
- **[orm]**

  매퍼가 매핑된 조인의 자연스러운 “기본 키”를 결정할 때의 동작을 수정/개선했습니다. 외래 키 관계를 통해 동등한 열을 더 효과적으로 줄입니다. 이는 무엇보다도 query.get()에 보내야 하는 인수의 수에 영향을 줍니다.

  참고: [#933](https://www.sqlalchemy.org/trac/ticket/933)
- **[orm]**

  이제 지연 로더는 “바인딩된” 열(즉 부모 id가 바인드 매개변수로 전송되는 열)이 조인 조건에 두 번 이상 나타나는 조인 조건을 처리할 수 있습니다. 구체적으로 “가장 최근의 자식 항목만 선택”처럼 부모와 상관된 서브쿼리를 포함하는 relation()이라는 흔한 작업이 가능해집니다.

  참고: [#946](https://www.sqlalchemy.org/trac/ticket/946)
- **[orm]**

  한 단계보다 깊은 상속 매퍼에서 기본 polymorphic_on 열이 그 매퍼의 로컬 selectable에 있는 어떤 열과도 대응하지 않을 때 잘못된 예외가 발생하던 다형성 상속의 버그를 수정했습니다
- **[orm]**

  다형성 매퍼에 동작하는 “order_by”를 설정하기 어렵게 하던 다형성 상속의 버그를 수정했습니다.
- **[orm]**

  다형성 쿼리를 느리게 하던 Query의 비용이 꽤 큰 호출을 수정했습니다.
- **[orm]**

  이제 “수동 기본값(passive defaults)”과 그 밖의 “인라인” 기본값을 필요하면 flush() 호출 중에 로드할 수 있습니다. 특히 외래 키 열이 서버 측에서 생성된 기본 키가 아닌 열을 참조하는 relation()을 구성할 수 있습니다.

  참고: [#954](https://www.sqlalchemy.org/trac/ticket/954)
- **[orm]**

  **추가적인 Session 트랜잭션 수정/변경:**
    - 세션 트랜잭션 관리의 버그를 수정했습니다. 중첩 트랜잭션에 연결을 추가할 때 그 연결에서 부모 트랜잭션이 시작되지 않았습니다.
    - 이제 세션 트랜잭션 객체에 commit/rollback을 직접 호출하더라도 session.transaction은 항상 가장 안쪽의 활성 트랜잭션을 참조합니다.
    - 이제 2단계 트랜잭션을 준비(prepare)할 수 있습니다.
    - 한 연결에서 2단계 트랜잭션의 준비가 실패하면 모든 연결이 롤백됩니다.
    - 중첩 트랜잭션을 사용할 때 session.close()가 모든 트랜잭션을 닫지 않았습니다.
    - 이전에는 rollback()이 현재 트랜잭션을, 롤백할 수 있는 트랜잭션의 부모로 직접 잘못 설정했습니다. 이제는 롤백을 처리할 수 있는 바로 위의 트랜잭션을 롤백하지만, 현재 트랜잭션을 그 부모로 설정하고 그 사이의 트랜잭션을 비활성화합니다. 비활성 트랜잭션은 롤백하거나 닫을 수만 있으며, 그 밖의 호출은 오류가 됩니다.
    - 단순한 하위 트랜잭션에서 commit()의 autoflush가 플러시하지 않았습니다.
    - 세션이 트랜잭션 안에 있지 않고 트랜잭션 커밋이 실패했을 때 unitofwork 플러시가 실패한 트랜잭션을 닫지 않았습니다.
- **[orm]**

  기타 티켓:

  참고: [#940](https://www.sqlalchemy.org/trac/ticket/940), [#964](https://www.sqlalchemy.org/trac/ticket/964)

### sql

- **[sql]**

  실행 가능한 자유 형식 DDL 문인 “schema.DDL”을 추가했습니다. DDL은 단독으로 실행하거나, Table 또는 MetaData 인스턴스에 연결하여 해당 객체가 생성 및/또는 삭제될 때 자동으로 실행할 수 있습니다.
- **[sql]**

  기존 테이블(이미 리플렉션된 테이블 등)에서 ‘useexisting=True’ 플래그를 사용하여 테이블 열과 제약 조건을 재정의할 수 있습니다. 이제 이 플래그는 함께 전달된 인수를 고려합니다.
- **[sql]**

  콜러블 기반 DDL 이벤트 인터페이스를 추가했습니다. Table과 MetaData의 생성 및 삭제 전후에 훅을 추가합니다.
- **[sql]**

  delete()와 update() 구성 요소에 생성형 where(<criterion>) 메서드를 추가했습니다. select().where()와 똑같이 기준을 기존 기준에 AND로 결합한 새 객체를 반환합니다.
- **[sql]**

  열 연산에 “ilike()” 연산자를 추가했습니다. postgres에서는 ILIKE로, 다른 모든 곳에서는 lower(x) LIKE lower(y)로 컴파일됩니다.

  참고: [#727](https://www.sqlalchemy.org/trac/ticket/727)
- **[sql]**

  ”now()”를 제네릭 함수로 추가했습니다. SQLite, Oracle, MSSQL에서는 “CURRENT_TIMESTAMP”로, 다른 모든 곳에서는 “now()”로 컴파일됩니다.

  참고: [#943](https://www.sqlalchemy.org/trac/ticket/943)
- **[sql]**

  이제 startswith(), endswith(), contains() 연산자는 모든 경우에 와일드카드 연산자를 주어진 피연산자와 SQL에서 연결합니다. 즉 “’%’ || <bindparam>”이며, text(‘something’) 피연산자를 올바르게 받습니다

  참고: [#962](https://www.sqlalchemy.org/trac/ticket/962)
- **[sql]**

  cast()가 text(‘something’)과 그 밖의 리터럴이 아닌 피연산자를 올바르게 받습니다

  참고: [#962](https://www.sqlalchemy.org/trac/ticket/962)
- **[sql]**

  익명으로 생성된 열 레이블을 단순 문자열 이름으로 접근할 수 없던 결과 프록시의 버그를 수정했습니다
- **[sql]**

  이제 지연 가능한(deferrable) 제약 조건을 정의할 수 있습니다.
- **[sql]**

  select()와 text()에 “autocommit=True” 키워드 인수를, select()에 생성형 autocommit() 메서드를 추가했습니다. 일반적인 INSERT/UPDATE/ DELETE 등이 아닌 사용자 정의 수단으로 데이터베이스를 수정하는 문을 위한 것입니다. 진행 중인 트랜잭션이 없으면 이 플래그가 실행 중에 “autocommit” 동작을 활성화합니다.

  참고: [#915](https://www.sqlalchemy.org/trac/ticket/915)
- **[sql]**

  이제 selectable의 ‘.c.’ 어트리뷰트에 열 절의 모든 열 표현식에 대한 항목이 들어갑니다. 이전에는 함수와 CASE 문 같은 “이름 없는” 열이 들어가지 않았습니다. 이제는 들어가며, 사용할 수 있는 ‘name’이 없으면 전체 문자열 표현을 사용합니다.
- **[sql]**

  이제 CompositeSelect, 즉 union(), union_all(), intersect() 등은 각 selectable이 같은 수의 열을 포함하는지 단언합니다. 이는 해당 SQL 요구 사항에 부합합니다.
- **[sql]**

  이제 레이블이 없는 함수와 표현식에 대해 생성된 익명 ‘레이블’이 select([select([func.foo()])]) 같은 표현식에서 컴파일 시점에 바깥쪽으로 전파됩니다.
- **[sql]**

  위 아이디어를 바탕으로, 이제 CompositeSelect는 첫 번째 selectable에 있는 이름만으로 “.c.” 컬렉션을 구성합니다. 이제 corresponding_column()이 모든 내장 selectable에서 완전히 동작합니다.
- **[sql]**

  식별자 준비기가 캐시된 유니코드 식별자를 반환할 수 있으므로, Oracle 등은 유니코드 식별자를 사용하지 않더라도 시퀀스 같은 기본값에 사용되는 SQL을 올바르게 인코딩합니다.
- **[sql]**

  이제 표현식의 왼쪽에 datetime 객체가 있는 열 및 절 비교가 동작합니다(d < table.c.col). (오른쪽에 있는 datetime은 항상 동작했으며, 왼쪽의 예외는 datetime 구현의 특이점입니다.)

### misc

- **[dialects]**

  SQLite의 스키마(ATTACH DATABASE … AS name으로 연결됨)를 더 잘 지원합니다. 과거에는 일부 경우 SQLite용으로 생성된 SQL에서 스키마 이름이 누락되었습니다. 이제는 그렇지 않습니다.
- **[dialects]**

  이제 SQLite의 table_names가 임시 테이블도 가져옵니다.
- **[dialects]**

  리플렉션 연산 중에 지정되지 않은 MySQL ANSI_QUOTES 모드를 자동으로 감지하고, 도중에 모드를 변경하는 것을 지원합니다. 리플렉션을 사용하지 않으면 여전히 모드를 수동으로 설정해야 합니다.
- **[dialects]**

  SQLite에서 TIME 열의 리플렉션을 수정했습니다.
- **[dialects]**

  마침내 postgres에 PGMacAddr 타입을 추가했습니다

  참고: [#580](https://www.sqlalchemy.org/trac/ticket/580)
- **[dialects]**

  Firebird에서 PK 필드와 연관된 시퀀스(일반적으로 BEFORE INSERT 트리거와 함께)를 리플렉션합니다
- **[dialects]**

  Oracle이 LIMIT/OFFSET 서브쿼리를 생성할 때 결과 집합 열 매핑에 올바른 열을 구성하므로, 긴 이름의 잘림이 일어나더라도 열이 결과 집합에 올바르게 매핑됩니다

  참고: [#941](https://www.sqlalchemy.org/trac/ticket/941)
- **[dialects]**

  이제 MSSQL의 _is_select 정규식에 EXEC가 포함되므로, 행을 반환하는 저장 프로시저를 사용할 수 있을 것입니다.
- **[dialects]**

  이제 MSSQL에 ANSI SQL row_number() 함수를 사용하는 LIMIT/OFFSET의 실험적 구현이 포함되므로 MSSQL-2005 이상이 필요합니다. 이 기능을 활성화하려면 connect의 키워드 인수에 “has_window_funcs”를 추가하거나 dburi 쿼리 인수에 “?has_window_funcs=1”을 추가하세요.
- **[ext]**

  objectstore에 비트랜잭션 세션을 사용하도록 ext.activemapper를 변경했습니다.
- **[ext]**

  연관 프록시된 리스트에 대한 “[‘a’] + obj.proxied” 이항 연산의 출력 순서를 수정했습니다.

## 0.4.2p3

릴리스: Wed Jan 09 2008

### general

- **[general]**

  setuptools 버전 번호 규칙에 맞도록 하위 버전 번호 체계를 변경했습니다. 이제 easy_install -u는 0.4.2 대신 이 버전을 가져올 것입니다.

### orm

- **[orm]**

  ”변경 가능한 스칼라”(PickleType 등)를 사용할 때 session.dirty의 버그를 수정했습니다
- **[orm]**

  기본 또는 보조 조인 조건에 로컬로 매핑되지 않은 열이 있는 relation()을 플러시할 때 설명이 더 자세한 오류 메시지를 추가했습니다
- **[orm]**

  이제 InstanceState.__cleanup()의 *모든* 오류를 억제합니다.
- **[orm]**

  이미 대기 중인 변경 사항이 있는 컬렉션 기반 어트리뷰트에 새 컬렉션을 할당하면 잘못된 이력이 생성되던 어트리뷰트 이력 버그를 수정했습니다

  참고: [#922](https://www.sqlalchemy.org/trac/ticket/922)
- **[orm]**

  스칼라 어트리뷰트에 같은 객체를 두 번 설정하면 고아로 기록될 수 있던 delete-orphan 캐스케이드 버그를 수정했습니다

  참고: [#925](https://www.sqlalchemy.org/trac/ticket/925)
- **[orm]**

  리스트 기반 관계에 대한 += 할당의 캐스케이드를 수정했습니다.
- **[orm]**

  이제 아직 존재하지 않고 나중에 add_property()로 추가되는 프로퍼티에 대해 동의어를 생성할 수 있습니다. 일반적으로 backref가 여기에 포함됩니다. (즉 작업 순서를 걱정하지 않고 backref에 대한 동의어를 만들 수 있습니다)

  참고: [#919](https://www.sqlalchemy.org/trac/ticket/919)
- **[orm]**

  상속 테이블의 “지연된” 로딩으로 대체되는 다형성 “union” 매퍼에서 발생할 수 있던 버그를 수정했습니다
- **[orm]**

  매퍼/매핑된 클래스의 “columns” 컬렉션(즉 ‘c’)은 다형성 “union” 로딩의 경우 select_table이 아니라 매핑된 테이블을 기준으로 합니다(눈에 띄지 않을 것입니다).
- **[orm]**

  같은 인스턴스가 unitofwork.new 컬렉션에 두 번 이상 나열될 수 있던 상당히 심각한 버그를 수정했습니다. 상속 매퍼와 ScopedSession.mapper를 조합하여 사용할 때 가장 흔히 재현되었는데, 인스턴스당 여러 번의 __init__ 호출이 서로 다른 _state 객체로 그 객체를 save()할 수 있었기 때문입니다
- **[orm]**

  Query에 아주 기초적인 yield 방식의 이터레이터 동작을 추가했습니다. query.yield_per(<number of rows>)를 호출하고 반복 문맥에서 Query를 평가하세요. N개의 행으로 이루어진 묶음마다 패키징되어 yield됩니다. 이 메서드는 결과 배치 경계를 넘어 즉시 로딩된 컬렉션을 조정하려고 하지 않으며 같은 인스턴스가 둘 이상의 배치에 나타나면 제대로 동작하지도 않으므로 극히 주의하여 사용하세요. 이는 즉시 로딩된 컬렉션이 둘 이상의 배치에서 참조되면 비워지고, 모든 경우에 둘 이상의 배치에 나타나는 인스턴스의 어트리뷰트가 덮어쓰인다는 뜻입니다.
- **[orm]**

  집합 컬렉션과 연관 프록시된 집합에 대한 제자리(in-place) 집합 변경 연산자를 수정했습니다.

  참고: [#920](https://www.sqlalchemy.org/trac/ticket/920)

### sql

- **[sql]**

  이제 Text 타입이 올바르게 내보내지며 DDL 생성 시 경고를 발생시키지 않습니다. 길이가 없는 String 타입은 CREATE TABLE 중에만 경고를 발생시킵니다

  참고: [#912](https://www.sqlalchemy.org/trac/ticket/912)
- **[sql]**

  인코딩되고 길이가 지정되지 않은 Text 타입을 지정하기 위해 새 UnicodeText 타입을 추가했습니다
- **[sql]**

  FromClause 객체에서 파생되지 않은 select() 문을 union할 수 있도록 union()의 버그를 수정했습니다
- **[sql]**

  ”제네릭” 타입이므로 TEXT의 이름을 Text로 변경했습니다. TEXT 이름은 0.5까지 사용 중단 상태로 유지됩니다. 길이가 없을 때 String을 Text로 “업그레이드”하는 동작도 0.5까지 사용 중단 상태로 유지되며, CREATE TABLE 문에 사용하면 경고를 발생시킵니다(SQL 표현식 용도로 길이가 없는 String을 사용하는 것은 여전히 괜찮습니다)

  참고: [#912](https://www.sqlalchemy.org/trac/ticket/912)
- **[sql]**

  생성형 select.order_by(None) / group_by(None)이 order by/group by 기준을 재설정하지 못하던 문제를 수정했습니다

  참고: [#924](https://www.sqlalchemy.org/trac/ticket/924)

### misc

- **[dialects]**

  mysql의 빈 문자열 열 기본값 리플렉션을 수정했습니다.
- **[ext]**

  연관 프록시된 리스트에 대한 ‘+’, ‘*’, ‘+=’, ‘*=’ 지원.
- **[dialects]**

  mssql - 들어오는 “datetime” 객체가 “date” 객체로, 또는 그 반대로 잘못 해석되지 않도록 MSDate/ MSDateTime 서브클래스에서 “date”/”datetime” 검사의 범위를 좁혔습니다.

  참고: [#923](https://www.sqlalchemy.org/trac/ticket/923)
- **[dialects]**

  PGArray 타입에서 하위 타입 결과 처리기 호출이 빠져 있던 문제를 수정했습니다.

  참고: [#913](https://www.sqlalchemy.org/trac/ticket/913)

## 0.4.2

릴리스: Wed Jan 02 2008

### orm

- **[orm]**

  컬렉션 기반 backref의 주요 동작 변경: 더 이상 지연 로드를 일으키지 않습니다! “역방향” 추가와 제거는 대기열에 쌓이며, 컬렉션이 실제로 읽히고 로드될 때 컬렉션과 병합됩니다. 그 전에 로드를 일으키지는 않습니다. 이 동작을 알아차린 사용자에게는 일부 경우 동적 관계를 사용하는 것보다 훨씬 편리할 것입니다. 알아차리지 못한 사용자는 일부 상황에서 앱이 이전보다 훨씬 적은 쿼리를 사용하는 것을 볼 수 있을 것입니다.

  참고: [#871](https://www.sqlalchemy.org/trac/ticket/871)
- **[orm]**

  변경 가능한 기본 키 지원을 추가했습니다. 기본 키 열을 자유롭게 변경할 수 있으며 인스턴스의 아이덴티티는 플러시 시 변경됩니다. 또한 관계를 따라 외래 키 참조 대상(기본 키 여부와 무관)의 업데이트 캐스케이드를 지원합니다. 데이터베이스의 ON UPDATE CASCADE와 함께 사용하거나(Postgres 같은 DB에 필요), “passive_cascades=False” 플래그를 설정하여 ORM이 UPDATE 문 형태로 직접 실행하게 할 수 있습니다.
- **[orm]**

  이제 상속 매퍼는 부모 매퍼의 MapperExtension을 직접 상속하므로, 특정 MapperExtension의 모든 메서드가 서브클래스에 대해서도 호출됩니다. 항상 그렇듯이 MapperExtension은 확장 처리를 계속하려면 EXT_CONTINUE를, 처리를 중지하려면 EXT_STOP을 반환할 수 있습니다. 매퍼 해석 순서는 다음과 같습니다: <클래스의 매퍼에 선언된 확장> <클래스의 부모 매퍼에 선언된 확장> <전역으로 선언된 확장>.

  같은 확장 클래스를 따로 인스턴스화한 다음 같은 상속 체인에 있는 두 매퍼에 개별적으로 적용하면, 확장이 상속하는 클래스에 두 번 적용되고 각 메서드가 두 번 호출됩니다.

  매퍼 확장을 상속하는 각 클래스에 명시적으로 적용하면서 각 메서드가 연산당 한 번만 호출되게 하려면 두 매퍼에 같은 확장 인스턴스를 사용하세요.

  참고: [#490](https://www.sqlalchemy.org/trac/ticket/490)
- **[orm]**

  이제 MapperExtension.before_update()와 after_update()가 대칭적으로 호출됩니다. 이전에는 수정된 열 어트리뷰트가 없지만 (relation() 수정이 있는) 인스턴스에 대해 before_update()는 호출되고 after_update()는 호출되지 않을 수 있었습니다

  참고: [#907](https://www.sqlalchemy.org/trac/ticket/907)
- **[orm]**

  이제 Query의 select 문에 없는 열은 로드 중에 자동으로 지연됩니다.
- **[orm]**

  이제 “object”를 확장하고 __init__() 메서드를 제공하지 않는 매핑된 클래스는, 인스턴스 생성 시점에 비어 있지 않은 *args나 **kwargs가 있으면(그리고 scoped_session 매퍼 같은 확장이 소비하지 않으면) TypeError를 발생시킵니다. 이는 일반 파이썬 클래스의 동작과 일치합니다

  참고: [#908](https://www.sqlalchemy.org/trac/ticket/908)
- **[orm]**

  filter_by()가 관계를 None과 비교할 때의 Query 버그를 수정했습니다

  참고: [#899](https://www.sqlalchemy.org/trac/ticket/899)
- **[orm]**

  매핑된 엔티티의 피클 지원을 개선했습니다. 이제 인스턴스별 지연/지연된/만료된 콜러블을 직렬화할 수 있으므로 _state와 함께 직렬화 및 역직렬화됩니다.
- **[orm]**

  새로운 synonym() 동작: 어트리뷰트가 아직 없으면 모든 경우에 매핑된 클래스에 어트리뷰트가 배치됩니다. 클래스에 프로퍼티가 이미 있으면 동의어가 적절한 비교 연산자로 그 프로퍼티를 데코레이트하므로, 다른 매핑된 어트리뷰트처럼 열 표현식에서 사용할 수 있습니다(즉 filter() 등에서 사용 가능). “proxy=True” 플래그는 사용 중단되었으며 더 이상 아무 의미가 없습니다. 또한 “map_column=True” 플래그는 동의어 이름에 대응하는 ColumnProperty를 자동으로 생성합니다. 즉 ‘somename’:synonym(‘_somename’, map_column=True)는 ‘somename’이라는 열을 ‘_somename’ 어트리뷰트에 매핑합니다. 매퍼 문서의 예제를 참고하세요.

  참고: [#801](https://www.sqlalchemy.org/trac/ticket/801)
- **[orm]**

  이제 Query.select_from()은 기존의 모든 FROM 기준을 주어진 인수로 대체합니다. FROM 절 목록을 구성하던 이전 동작은 조인 기준을 만들기 위해 filter() 호출이 필요했고, filter() 안에서 도입된 새 테이블은 이미 스스로 FROM 절에 추가되므로 일반적으로 유용하지 않았습니다. 새 동작은 기본 테이블로부터의 조인뿐 아니라 select 문도 허용합니다. 필터 기준, order by, 즉시 로드 절은 주어진 문을 기준으로 “별칭이 지정”됩니다.
- **[orm]**

  이번 달의 어트리뷰트 계측 리팩터링은 0.3 중반부터 있던 “로드 시 복사” 동작을 대부분의 경우 “수정 시 복사”로 변경합니다. 실제로 수정된 어트리뷰트만 “커밋된 상태”가 복사되므로, 로드 연산에서 상당한 지연을 덜어 내고 전반적으로 더 적은 작업을 합니다. 애초에 로드 시 복사로 변경한 이유였던 “변경 가능한 스칼라” 어트리뷰트(즉 피클된 객체나 그 밖의 변경 가능한 항목)만 이전 동작을 유지합니다.
- **[orm] [attrname]**

  어트리뷰트의 약간의 동작 변경으로, 어트리뷰트를 del해도 그 어트리뷰트의 지연 로더가 다시 작동하지 *않습니다*. “del”은 어트리뷰트의 실질적인 값을 “None”으로 만듭니다. 어트리뷰트의 “로더”를 다시 일으키려면 session.expire(instance,)를 사용하세요.
- **[orm]**

  query.filter(SomeClass.somechild == None)은 다대일 프로퍼티를 None과 비교할 때 NULL이 오른쪽에 오는 것을 포함하여 “id IS NULL”을 올바르게 생성합니다.
- **[orm]**

  query.order_by()가 별칭이 지정된 조인을 고려합니다. 즉 query.join(‘orders’, aliased=True).order_by(Order.id)입니다
- **[orm]**

  eagerload(), lazyload(), eagerload_all()은 선택적인 두 번째 클래스 또는 매퍼 인수를 받으며, 이는 옵션을 적용할 매퍼를 선택합니다. add_entity()로 추가된 다른 매퍼 중에서 선택할 수 있습니다.
- **[orm]**

  즉시 로딩이 add_entity()로 추가된 매퍼와 함께 동작합니다.
- **[orm]**

  일반 관계와 똑같은 “연쇄 삭제” 동작을 “dynamic” 관계에 추가했습니다. (역시 방금 추가된) passive_deletes 플래그가 설정되지 않으면, 부모 항목을 삭제할 때 자식 항목이 그에 맞게 삭제되거나 업데이트될 수 있도록 자식 항목 전체가 로드됩니다.
- **[orm]**

  또한 dynamic에 올바른 count() 동작과 그 밖의 도우미 메서드를 구현했습니다.
- **[orm]**

  다형성 관계의 캐스케이드를 수정하여, 객체에서 다형성 컬렉션으로 향하는 캐스케이드가 컬렉션의 각 요소에 고유한 어트리뷰트 집합을 따라 계속 이어지게 했습니다.
- **[orm]**

  query.get()과 query.load()는 기존 필터나 다른 기준을 고려하지 않습니다. 이 메서드들은 구성되어 있는 기존 필터, 조인, group_by 또는 다른 기준을 무시하고 *항상* 데이터베이스에서 주어진 id를 조회하거나 아이덴티티 맵에서 현재 인스턴스를 반환합니다.

  참고: [#893](https://www.sqlalchemy.org/trac/ticket/893)
- **[orm]**

  상속 매퍼와 함께 version_id_col을 사용하는 것에 대한 지원을 추가했습니다. version_id_col은 일반적으로 상속 관계의 기본 매퍼에 설정하며, 모든 상속 매퍼에 적용됩니다.

  참고: [#883](https://www.sqlalchemy.org/trac/ticket/883)
- **[orm]**

  column_property() 표현식에 레이블이 있어야 한다는 규칙을 완화했습니다. 이제 컴파일러가 레이블이 없는 ColumnElement에 자동으로 레이블을 지정하므로 모든 ColumnElement를 받습니다. select() 문 같은 selectable은 여전히 as_scalar()나 label()을 통해 ColumnElement로 변환해야 합니다.
- **[orm]**

  attr이 None이면 del instance.attr을 할 수 없던 backref 버그를 수정했습니다
- **[orm]**

  여러 ORM 어트리뷰트를 제거하거나 비공개로 만들었습니다: mapper.get_attr_by_column(), mapper.set_attr_by_column(), mapper.pks_by_table, mapper.cascade_callable(), MapperProperty.cascade_callable(), mapper.canload(), mapper.save_obj(), mapper.delete_obj(), mapper._mapper_registry, attributes.AttributeManager
- **[orm]**

  이제 호환되지 않는 컬렉션 타입을 관계 어트리뷰트에 할당하면 sqlalchemy의 ArgumentError 대신 TypeError가 발생합니다.
- **[orm]**

  이제 MappedCollection을 대량 할당할 때, 들어오는 딕셔너리의 키가 컬렉션의 keyfunc이 그 값에 사용할 키와 일치하지 않으면 오류가 발생합니다.

  참고: [#886](https://www.sqlalchemy.org/trac/ticket/886)
- **[orm] [newval1] [newval2]**

  이제 사용자 정의 컬렉션은 “대량” 할당에 사용되는 객체를 값의 스트림으로 변환하는 @converter 메서드를 지정할 수 있습니다. 다음과 같습니다:

  ```text
  obj.col =
  # or
  obj.dictcol = {'foo': newval1, 'bar': newval2}
  ```

  MappedCollection은 이 훅을 사용하여 들어오는 키/값 쌍이 컬렉션의 관점에서 타당한지 확인합니다.
- **[orm]**

  양방향 관계의 양쪽에 lazy=”dynamic”을 사용할 때의 무한 루프 문제를 수정했습니다

  참고: [#872](https://www.sqlalchemy.org/trac/ticket/872)
- **[orm]**

  Query + 즉시 로드에 적용되는 LIMIT/OFFSET 별칭 지정에 대한 추가 수정. 이번에는 select 문에 대해 매핑된 경우입니다

  참고: [#904](https://www.sqlalchemy.org/trac/ticket/904)
- **[orm]**

  같은 매핑된 인스턴스가 같은 결과 집합에서 둘 이상의 서로 다른 열 집합에 나타나는 경우, 모든 행이 해당 컬렉션에 대한 “즉시” 열 집합을 포함하는지와 관계없이 즉시 로딩된 컬렉션이 채워지도록 자기 참조 즉시 로딩을 수정했습니다. 이 문제는 join_depth를 켠 상태로 결과를 가져올 때 KeyError로 나타나기도 했습니다.
- **[orm]**

  즉시 로더가 부모 매퍼에만 있는 상속 매퍼와 함께 LIMIT을 사용할 때 Query가 SQL에 서브쿼리를 적용하지 않던 버그를 수정했습니다.
- **[orm]**

  세션에 이미 있는 인스턴스와 같은 아이덴티티 키를 가진 인스턴스를 update()하려고 할 때 발생하는 오류 메시지를 명확히 했습니다.
- **[orm]**

  merge(instance, dont_load=True)에 대한 몇 가지 명확화와 수정. 반환된 인스턴스에서 지연 로더가 비활성화되던 버그를 수정했습니다. 또한 현재 dont_load=True를 사용하는 경우 커밋되지 않은 변경 사항이 있는 인스턴스의 병합을 지원하지 않습니다….이제 이 경우 오류가 발생합니다. 이는 주어진 인스턴스의 “커밋된 상태”와 그 밖의 수정된 상태를 새로 복사된 인스턴스에 올바르게 대응하도록 병합하는 것이 복잡하기 때문입니다. dont_load=True의 사용 사례는 캐싱이므로 어차피 주어진 인스턴스에 커밋되지 않은 변경 사항이 있어서는 안 됩니다. 또한 이제 이벤트를 사용하지 않고 인스턴스를 복사하므로 새 세션의 ‘dirty’ 목록은 영향을 받지 않습니다.
- **[orm]**

  바깥쪽을 둘러싼 session.begin() 문이 한 단계보다 깊을 때 session.begin_nested()를 함께 사용하면 발생할 수 있던 버그를 수정했습니다
- **[orm]**

  사용자 정의 entity_name이 있는 인스턴스에 대한 session.refresh()를 수정했습니다

  참고: [#914](https://www.sqlalchemy.org/trac/ticket/914)

### sql

- **[sql]**

  제네릭 함수! current_timestamp, coalesce처럼 알려진 SQL 함수의 데이터베이스를 도입하고, 이를 나타내는 명시적 함수 객체를 생성합니다. 이 객체들은 인수 목록이 제한되고, 타입을 인식하며, 방언별 방식으로 컴파일할 수 있습니다. 따라서 func.char_length(“foo”, “bar”)라고 하면 오류가 발생하고(인수가 너무 많음), func.coalesce(datetime.date(2007, 10, 5), datetime.date(2005, 10, 15))는 반환 타입이 Date임을 압니다. 지금까지는 몇 가지 함수만 표현되어 있지만 시스템에 계속 추가할 것입니다

  참고: [#615](https://www.sqlalchemy.org/trac/ticket/615)
- **[sql]**

  자동 재연결 지원을 개선했습니다. 이제 Connection은 기반 연결이 무효화된 후 엔진에서 다시 connect()할 필요 없이 자동으로 재연결할 수 있습니다. 이로써 단일 Connection에 바인딩된 ORM 세션은 재연결할 필요가 없습니다. 기반 연결이 무효화된 후에는 Connection의 열린 트랜잭션을 롤백해야 하며, 그렇지 않으면 오류가 발생합니다. 또한 cursor(), rollback(), commit()에 대해 연결 끊김 감지가 호출되지 않던 버그를 수정했습니다.
- **[sql]**

  String과 create_engine()에 새 플래그 assert_unicode=(True[|False|](#id1)’warn’|None)을 추가했습니다. create_engine()과 String에서는 기본값이 False 또는 None이고, Unicode 타입에서는 ‘warn’입니다. True이면 모든 유니코드 변환 연산에서 유니코드가 아닌 바이트 문자열이 바인드 매개변수로 전달될 때 예외가 발생합니다. ‘warn’이면 경고가 발생합니다. 데이터가 정확하게 왕복하도록, 유니코드를 인식하는 모든 애플리케이션이 파이썬 유니코드 객체(즉 ‘hello’가 아닌 u’hello’)를 올바르게 사용할 것을 강력히 권합니다.
- **[sql]**

  ”고유” 바인드 매개변수의 생성을 단순화하여 다른 모든 것과 같은 “고유 식별자” 메커니즘을 사용합니다. 생성된 이름에 맞춰 하드코딩했을 수 있는 코드를 제외하면 사용자 코드에 영향을 주지 않습니다. 이제 생성된 바인드 매개변수는 “<paramname>_<num>” 형태입니다. 이전에는 같은 이름의 두 번째 바인드만 이 형태였습니다.
- **[sql]**

  select의 열 절에 표현식이 정확히 하나가 아니면 select().as_scalar()가 예외를 발생시킵니다.
- **[sql]**

  bindparam() 객체 자체를 execute()의 키로 사용할 수 있습니다. 즉 statement.execute({bind1:’foo’, bind2:’bar’})입니다
- **[sql]**

  TypeDecorator에 새 메서드 process_bind_param()과 process_result_value()를 추가했습니다. 기반 타입의 처리를 자동으로 활용합니다. Unicode나 Pickletype과 함께 사용하기에 이상적입니다. 이제 TypeDecorator는 PickleType 같은 다른 TypeDecorator 서브클래스를 포함하여 기존 타입의 동작을 보강하는 기본적인 방법이 되어야 합니다.
- **[sql]**

  내보낸 열 컬렉션의 두 열이 이름으로 충돌하면 selectable(및 그 밖의 객체)이 경고를 발생시킵니다.
- **[sql]**

  스키마가 있는 테이블도 sqlite, firebird에서 여전히 사용할 수 있으며, 스키마 이름은 그냥 제거됩니다

  참고: [#890](https://www.sqlalchemy.org/trac/ticket/890)
- **[sql]**

  익명 바인드 매개변수를 사용하도록 여러 “리터럴” 생성 함수를 변경했습니다. 이제 레이블이 “:literal” 대신 “:param_1”, “:param_2”처럼 보인다는 점 외에는 여기서 변경된 것이 많지 않습니다
- **[sql]**

  이제 “tablename.columname” 형태, 즉 점이 있는 열 레이블을 지원합니다.
- **[sql]**

  select()의 from_obj 키워드 인수로 스칼라나 리스트를 사용할 수 있습니다.

### misc

- **[dialects]**

  sqlite SLDate 타입이 datetime이나 time 객체의 “마이크로초” 부분을 잘못 렌더링하지 않습니다.
- **[dialects]**

  **oracle**
    - Oracle에 연결 끊김 감지 지원을 추가했습니다
    - cx_oracle.LOB가 그때그때 감지되도록 binary/raw 타입을 일부 정리했습니다

  참고: [#902](https://www.sqlalchemy.org/trac/ticket/902)
- **[dialects]**

  **MSSQL**
    - PyODBC에 더 이상 전역 “set nocount on”이 없습니다.
    - 자동 로드 시 아이덴티티가 아닌 정수 PK 수정
    - convert_unicode 지원 개선
    - pyodbc/adodbapi에서 덜 엄격한 날짜 변환
    - 스키마로 한정된 테이블 / 자동 로드

  참고: [#824](https://www.sqlalchemy.org/trac/ticket/824), [#839](https://www.sqlalchemy.org/trac/ticket/839), [#842](https://www.sqlalchemy.org/trac/ticket/842), [#901](https://www.sqlalchemy.org/trac/ticket/901)
- **[backend] [firebird]**

  도메인(다음을 부분적으로 수정)과 PassiveDefault를 올바르게 리플렉션합니다

  참고: [#410](https://www.sqlalchemy.org/trac/ticket/410)
- **[3562] [backend] [firebird]**

  기본 poolclass를 사용하도록 되돌렸습니다 (테스트 목적으로 0.4.0에서 SingletonThreadPool로 설정되어 있었음)
- **[backend] [firebird]**

  func.length()를 ‘char_length’에 매핑합니다 (이전 버전의 Firebird에서는 UDF ‘strlen’으로 쉽게 재정의 가능)

## 0.4.1

릴리스: Sun Nov 18 2007

### orm

- **[orm]**

  LIMIT/OFFSET이 적용된 즉시 로딩은 더 이상 기본 테이블을 자신에 대한 제한된 서브쿼리와 조인하여 추가하지 않습니다. 이제 즉시 로드는 서브쿼리에 직접 조인하며, 이 서브쿼리는 기본 테이블의 열도 결과 집합에 제공합니다. 이로써 LIMIT/OFFSET이 있는 모든 즉시 로드에서 JOIN 하나가 제거됩니다.

  참고: [#843](https://www.sqlalchemy.org/trac/ticket/843)
- **[orm]**

  이제 session.refresh()와 session.expire()는 추가 인수 “attribute_names”를 지원합니다. 이는 새로 고치거나 만료시킬 개별 어트리뷰트 키 이름의 리스트로, 이미 로드된 인스턴스의 어트리뷰트를 부분적으로 다시 로드할 수 있게 합니다.

  참고: [#802](https://www.sqlalchemy.org/trac/ticket/802)
- **[orm]**

  계측된 어트리뷰트에 op() 연산자를 추가했습니다. 즉 User.name.op(‘ilike’)(‘%somename%’)입니다

  참고: [#767](https://www.sqlalchemy.org/trac/ticket/767)
- **[orm]**

  이제 매핑된 클래스는 임의의 의미 체계를 가진 __eq__, __hash__, __nonzero__ 메서드를 정의할 수 있습니다. 이제 orm은 매핑된 모든 인스턴스를 아이덴티티만으로 처리합니다. (예: ‘is’와 ‘==’)

  참고: [#676](https://www.sqlalchemy.org/trac/ticket/676)
- **[orm]**

  Mapper의 “properties” 접근자가 제거되었습니다. 이제 mapper.get_property()와 mapper.iterate_properties의 사용법을 설명하는 유용한 정보를 담은 예외를 발생시킵니다
- **[orm]**

  Query에 having() 메서드를 추가했습니다. filter()가 WHERE 절에 추가하는 것과 같은 방식으로 생성된 문에 HAVING을 적용합니다.
- **[orm]**

  이제 query.options()의 동작은 완전히 경로에 기반합니다. 즉 eagerload_all(‘x.y.z.y.x’) 같은 옵션은 그 경로에만 즉시 로딩을 적용하며 ‘x.y.x’에는 적용하지 않습니다. eagerload(‘children.children’)은 정확히 두 단계 깊이에만 적용됩니다.

  참고: [#777](https://www.sqlalchemy.org/trac/ticket/777)
- **[orm]**

  PickleType은 mutable=False로 설정하면 is 연산자가 아닌 ==를 사용하여 비교합니다. is나 다른 비교자를 사용하려면 PickleType(comparator=my_custom_comparator)로 사용자 정의 비교 함수를 보내세요.
- **[orm]**

  distinct()와 UnaryExpression(또는 그 밖의 것)을 포함하는 order_by()를 함께 사용해도 쿼리가 오류를 발생시키지 않습니다

  참고: [#848](https://www.sqlalchemy.org/trac/ticket/848)
- **[orm]**

  distinct()를 사용할 때 조인된 테이블의 order_by() 표현식이 열 절에 올바르게 추가됩니다

  참고: [#786](https://www.sqlalchemy.org/trac/ticket/786)
- **[orm]**

  Query.add_column()이 클래스에 바인딩된 어트리뷰트를 인수로 받지 않던 오류를 수정했습니다. 유효하지 않은 인수가 add_column()에 전달되면 Query도 (instances() 시점에) 오류를 발생시킵니다

  참고: [#858](https://www.sqlalchemy.org/trac/ticket/858)
- **[orm]**

  앱 종료 시 “gc ignored” 오류를 줄이기 위해 InstanceState.__cleanup()에 가비지 컬렉션으로 인한 참조 해제 검사를 조금 더 추가했습니다
- **[orm]**

  세션 API를 견고하게 다졌습니다:
- **[orm]**

  이미 영속 상태인 객체를 session.save()하면 오류입니다

  참고: [#840](https://www.sqlalchemy.org/trac/ticket/840)
- **[orm]**

  영속 상태가 *아닌* 객체를 session.delete()하면 오류입니다.
- **[orm]**

  이미 다른 아이덴티티로 세션에 있는 인스턴스를 업데이트하거나 삭제하면 session.update()와 session.delete()가 오류를 발생시킵니다.
- **[orm]**

  세션이 “객체 X가 이미 다른 세션에 있음”을 판단할 때 더 신중하게 검사합니다. 예를 들어 일련의 객체를 피클했다가 언피클하면(즉 Pylons HTTP 세션 등에서처럼) 충돌 없이 새 세션에 들어갈 수 있습니다
- **[orm]**

  merge()에 키워드 인수 “dont_load=True”가 포함됩니다. 이 플래그를 설정하면 병합 연산이 들어오는 분리된 객체에 대해 데이터베이스에서 데이터를 로드하지 않고, 들어오는 분리된 객체를 이미 그 세션에 있던 것처럼 받아들입니다. 외부 캐싱 시스템의 분리된 객체를 세션에 병합할 때 사용하세요.
- **[orm]**

  지연된 열 어트리뷰트에 값을 할당해도 더 이상 로드 연산이 일어나지 않습니다. 그 경우 새로 할당된 값은 플러시의 UPDATE 문에 무조건 포함됩니다.
- **[orm]**

  컬렉션의 부분 집합을 다시 할당할 때(obj.relation = obj.relation[1:])의 잘림 오류를 수정했습니다

  참고: [#834](https://www.sqlalchemy.org/trac/ticket/834)
- **[orm]**

  backref 구성 코드에서 군더더기를 정리했습니다. 이제 기존 프로퍼티를 침범하는 backref는 오류를 발생시킵니다

  참고: [#832](https://www.sqlalchemy.org/trac/ticket/832)
- **[orm]**

  add_property() 등의 동작을 개선하고, synonym/deferred와 관련된 문제를 수정했습니다.

  참고: [#831](https://www.sqlalchemy.org/trac/ticket/831)
- **[orm]**

  뒷정리를 더 잘하도록 clear_mappers() 동작을 수정했습니다.
- **[orm]**

  ”행 전환” 동작, 즉 INSERT/DELETE가 단일 UPDATE로 결합되는 경우를 수정했습니다. 부모 객체의 다대다 관계가 올바르게 업데이트됩니다.

  참고: [#841](https://www.sqlalchemy.org/trac/ticket/841)
- **[orm]**

  연관 프록시의 __hash__를 수정했습니다. 이 컬렉션은 대응하는 변경 가능한 파이썬 객체와 마찬가지로 해시할 수 없습니다.
- **[orm]**

  범위 지정 세션(scoped session)에 save_or_update, __contains__, __iter__ 메서드의 프록시를 추가했습니다.
- **[orm]**

  특정 생성형 호출로 Query의 FROM 절이 오염될 수 있던, 재현하기 매우 어려운 문제를 수정했습니다

  참고: [#852](https://www.sqlalchemy.org/trac/ticket/852)

### sql

- **[sql]**

  bindparam()의 “shortname” 키워드 매개변수가 사용 중단되었습니다.
- **[sql]**

  contains 연산자를 추가했습니다(“LIKE %<other>%” 절을 생성합니다).
- **[sql]**

  익명 열 표현식에 레이블이 자동으로 지정됩니다. 예: select([x* 5])는 “SELECT x * 5 AS anon_1”을 생성합니다. 이로써 레이블 이름이 cursor.description에 존재하게 되어 결과 열 처리 규칙과 적절히 일치시킬 수 있습니다. (text() 표현식이 여러 열을 나타낼 수 있으므로 결과 열 일치에 위치 추적을 신뢰성 있게 사용할 수 없습니다).
- **[sql]**

  이제 연산자 오버로딩은 TypeEngine 객체가 제어합니다. 지금까지 유일한 내장 연산자 오버로드는 ‘+’를 문자열 연결 연산자로 오버로드하는 String 타입입니다. 사용자 정의 타입도 adapt_operator(self, op) 메서드를 재정의하여 자체 연산자 오버로딩을 정의할 수 있습니다.
- **[sql]**

  이항 표현식 오른쪽에 있는 타입이 지정되지 않은 바인드 매개변수에 연산 왼쪽의 타입이 할당되어, 적절한 바인드 매개변수 처리가 더 잘 적용됩니다

  참고: [#819](https://www.sqlalchemy.org/trac/ticket/819)
- **[sql]**

  대부분의 문 컴파일에서 정규식 단계를 제거했습니다. 다음도 수정합니다

  참고: [#833](https://www.sqlalchemy.org/trac/ticket/833)
- **[sql]**

  빈(열이 0개인) sqlite 삽입을 수정하여 자동 증가하는 단일 열 테이블에 삽입할 수 있게 했습니다.
- **[sql]**

  text() 절의 표현식 변환을 수정했습니다. SQL 표현식에 리터럴 텍스트를 사용하는 다양한 ORM 시나리오를 고칩니다
- **[sql]**

  ClauseParameters 객체를 제거했습니다. 이제 compiled.params는 일반 딕셔너리를 반환하며, result.last_inserted_params() / last_updated_params()도 마찬가지입니다.
- **[sql]**

  SQL 표현식 기반 기본값 생성기가 있는 기본 키 열과 관련된 INSERT 문을 수정했습니다. SQL 표현식은 평소처럼 인라인으로 실행되지만, cursor.lastrowid로 값을 제공하는 DB에서는 그 열에 대한 “사후 가져오기(postfetch)” 조건을 일으키지 않습니다
- **[sql]**

  func. 객체를 피클/언피클할 수 있습니다

  참고: [#844](https://www.sqlalchemy.org/trac/ticket/844)
- **[sql]**

  selectable 표현식 전반에서 열을 “대상으로 지정”하는 데 사용하는 시스템을 다시 작성하고 단순화했습니다. SQL 쪽에서는 “corresponding_column()” 메서드로 나타납니다. 이 메서드는 ORM에서 표현식의 요소를 별칭이 지정된 비슷한 표현식으로 “변환”하고, 원래 테이블이나 selectable에 바인딩된 결과 집합 열을 별칭이 지정된 “대응하는” 표현식으로 연결하는 데 많이 사용됩니다. 새로 작성한 버전은 완전히 일관되고 정확하게 동작합니다.
- **[sql]**

  스키마 항목에 임의의 데이터를 저장하기 위한 필드(“info”)를 추가했습니다

  참고: [#573](https://www.sqlalchemy.org/trac/ticket/573)
- **[sql]**

  스키마의 쓰기 가능한 컬렉션과 일치하도록 Connection의 “properties” 컬렉션 이름을 “info”로 변경했습니다. 0.5까지는 “properties” 이름으로도 여전히 접근할 수 있습니다.
- **[sql]**

  strategy=’threadlocal’을 사용할 때 Transaction의 close() 메서드를 수정했습니다
- **[sql]**

  컴파일된 바인드 매개변수가 실수로 None을 채우지 않도록 수정했습니다

  참고: [#853](https://www.sqlalchemy.org/trac/ticket/853)
- **[sql]**

  <Engine|Connection>._execute_clauseelement가 공개 메서드 Connectable.execute_clauseelement가 됩니다

### misc

- **[dialects]**

  MaxDB에 대한 실험적 지원을 추가했습니다(7.6.03.007 이상 버전만).
- **[dialects]**

  이제 oracle은 “DATE”를 OracleDate가 아닌 OracleDateTime 열로 리플렉션합니다
- **[dialects]**

  oracle table_names() 함수가 스키마 이름을 인식하게 하여 metadata.reflect(schema=’someschema’)를 수정합니다

  참고: [#847](https://www.sqlalchemy.org/trac/ticket/847)
- **[dialects]**

  함수 선택에 대한 MSSQL 익명 레이블을 결정적으로 만들었습니다
- **[dialects]**

  sqlite가 “DECIMAL”을 숫자 열로 리플렉션합니다.
- **[dialects]**

  access dao 감지의 신뢰성을 높였습니다

  참고: [#828](https://www.sqlalchemy.org/trac/ticket/828)
- **[dialects]**

  Dialect 어트리뷰트 ‘preexecute_sequences’의 이름을 ‘preexecute_pk_sequences’로 변경했습니다. 이전 이름을 사용하는 외부 방언을 위해 어트리뷰트 프록시를 마련해 두었습니다.
- **[dialects]**

  알 수 없는 타입의 리플렉션에 대한 테스트 커버리지를 추가했습니다. 알 수 없는 타입의 타입 리플렉션에 대한 sqlite/mysql 처리를 수정했습니다.
- **[dialects]**

  mysql 방언에 REAL을 추가했습니다(REAL_AS_FLOAT SQL 모드를 활용하는 사용자를 위해).
- **[dialects]**

  이제 인수 없이 생성된 mysql Float, MSFloat, MSDouble은 인수 없는 DDL을 생성합니다. 예: ‘FLOAT’.
- **[misc]**

  사용하지 않는 util.hash()를 제거했습니다.

## 0.4.0

릴리스: Wed Oct 17 2007

- **[no_tags]**

  (0.3 대비 주요 변경 사항의 시작은 0.4.0beta1을 참고하고, <https://www.sqlalchemy.org/trac/wiki/WhatsNewIn04> 도 참고하세요 )
- **[no_tags]**

  초기 Sybase 지원을 추가했습니다(지금까지는 mxODBC)

  참고: [#785](https://www.sqlalchemy.org/trac/ticket/785)
- **[no_tags]**

  PostgreSQL에 부분 인덱스 지원을 추가했습니다. Index에서 postgres_where 키워드를 사용하세요.
- **[no_tags]**

  문자열 기반 쿼리 매개변수 구문 분석/구성 파일 파서가 불리언에 대해 더 넓은 범위의 문자열 값을 이해합니다

  참고: [#817](https://www.sqlalchemy.org/trac/ticket/817)
- **[no_tags]**

  반대편 컬렉션에 항목이 없어도 backref 객체 제거 작업이 실패하지 않으며, noload 컬렉션을 지원합니다

  참고: [#813](https://www.sqlalchemy.org/trac/ticket/813)
- **[no_tags]**

  ”dynamic” 컬렉션에서 __len__을 제거했습니다. SQL “count()” 연산을 실행해야 하므로 모든 리스트 평가가 중복 SQL을 실행하게 되기 때문입니다

  참고: [#818](https://www.sqlalchemy.org/trac/ticket/818)
- **[no_tags]**

  locate_dirty()에 인라인 최적화를 추가했습니다. autoflush=True일 때처럼 flush()를 반복해서 호출하는 경우 속도를 크게 높일 수 있습니다

  참고: [#816](https://www.sqlalchemy.org/trac/ticket/816)
- **[no_tags]**

  이제 IdentifierPreprarer의 _requires_quotes 테스트가 정규식 기반입니다. 사용자 정의 legal_characters나 illegal_initial_characters 집합을 제공하는 외부 방언은 정규식으로 옮기거나 _requires_quotes를 재정의해야 합니다.
- **[no_tags]**

  티켓 #370 때문에 Firebird의 supports_sane_rowcount와 supports_sane_multi_rowcount가 False로 설정됩니다(올바른 방식).
- **[no_tags]**

  **Firebird 리플렉션에 대한 개선과 수정:**
    - 이제 FBDialect는 TABLE과 COLUMN 이름의 대소문자 구분과 관련하여 OracleDialect를 모방합니다(이 파일의 ‘case_sensitive remotion’ 주제 참고).
    - FBDialect.table_names()가 시스템 테이블을 가져오지 않습니다(ticket:796).
    - 이제 FB가 Column의 nullable 프로퍼티를 올바르게 리플렉션합니다.
- **[no_tags]**

  결과 집합 처리에 사용되는 최상위 열 레이블에 대한 SQL 컴파일러의 인식을 수정했습니다. 같은 열 이름을 포함하는 중첩 select가 결과에 영향을 주거나 결과 열 메타데이터와 충돌하지 않습니다.
- **[no_tags]**

  매핑된 selectable에 이미 있는 바인드 매개변수와의 이름 충돌을 막기 위해, query.get()과 관련 함수(다대일 지연 로딩 등)가 컴파일 시점에 별칭이 지정되는 바인드 매개변수 이름을 사용합니다.
- **[no_tags]**

  3단계 및 다단계 select와 지연된 상속 로딩(즉 select_table이 없는 abc 상속)을 수정했습니다.

  참고: [#795](https://www.sqlalchemy.org/trac/ticket/795)
- **[no_tags]**

  shard.py의 id_chooser에 전달되는 ident가 항상 리스트입니다.
- **[no_tags]**

  인수 없는 ResultProxy._row_processor()가 이제 클래스 어트리뷰트 _process_row입니다.
- **[no_tags]**

  PostgreSQL 8.2 이상에서 삽입과 업데이트에서 값을 반환하는 기능을 추가했습니다.

  참고: [#797](https://www.sqlalchemy.org/trac/ticket/797)
- **[no_tags]**

  PG 리플렉션은 Table에서 기본 스키마 이름이 “schema” 인수로 명시적으로 사용되는 것을 보면, 이것이 사용자가 원하는 규칙이라고 가정하고 외래 키와 관련되어 리플렉션된 테이블에 “schema” 인수를 명시적으로 설정합니다. 따라서 이 테이블은 (기본 스키마이더라도) 명시적인 “schema” 인수를 사용하는 Table 생성자하고만 일치합니다. 다시 말해 SA는 사용자가 이 사용법을 일관되게 적용한다고 가정합니다.
- **[no_tags]**

  BOOL/BOOLEAN의 sqlite 리플렉션을 수정했습니다

  참고: [#808](https://www.sqlalchemy.org/trac/ticket/808)
- **[no_tags]**

  mysql에서 LIMIT이 있는 UPDATE에 대한 지원을 추가했습니다.
- **[no_tags]**

  m2o의 null 외래 키가 지연 로드를 일으키지 않습니다

  참고: [#803](https://www.sqlalchemy.org/trac/ticket/803)
- **[no_tags]**

  oracle은 타입이 지정되지 않은 결과 집합(즉 TypeEngine/String/Unicode 타입이 전혀 사용되지 않는 경우. 이전에는 DBAPI 타입을 감지하여 무조건 변환했음)을 암시적으로 유니코드로 변환하지 않습니다. 다음을 수정할 것입니다

  참고: [#800](https://www.sqlalchemy.org/trac/ticket/800)
- **[no_tags]**

  긴 테이블/열 이름의 익명 레이블 생성을 수정했습니다

  참고: [#806](https://www.sqlalchemy.org/trac/ticket/806)
- **[no_tags]**

  이제 Firebird 방언은 poolclass로 SingletonThreadPool을 사용합니다.
- **[no_tags]**

  이제 Firebird는 시퀀스 이름을 형식화하는 데 dialect.preparer를 사용합니다
- **[no_tags]**

  postgres와 여러 2단계 트랜잭션에서 깨지던 문제를 수정했습니다. 일반적인 dbapi 커밋/롤백과 달리 2단계 커밋과 롤백은 자동으로 새 트랜잭션으로 이어지지 않았습니다.

  참고: [#810](https://www.sqlalchemy.org/trac/ticket/810)
- **[no_tags]**

  객체 초기화 시 새 객체를 세션에 자동으로 저장하지 않는 옵션을 _ScopedExt 매퍼 확장에 추가했습니다.
- **[no_tags]**

  Oracle의 비 ANSI 조인 문법을 수정했습니다
- **[no_tags]**

  이제 PickleType과 (이를 네이티브로 지원하지 않는 DB의) Interval 타입이 약간 더 빠릅니다.
- **[no_tags]**

  Firebird에 Float와 Time 타입(FBFloat와 FBTime)을 추가했습니다. TEXT와 Binary 타입의 BLOB SUB_TYPE을 수정했습니다.
- **[no_tags]**

  in_ 연산자의 API를 변경했습니다. 이제 in_()은 값의 시퀀스 또는 selectable인 단일 인수를 받습니다. 값을 가변 인수로 전달하는 이전 API도 여전히 동작하지만 사용 중단되었습니다.

## 0.4.0beta6

릴리스: Thu Sep 27 2007

- **[no_tags]**

  이제 Session 아이덴티티 맵은 기본적으로 *약한 참조*를 사용합니다. 일반 딕셔너리를 사용하려면 weak_identity_map=False를 사용하세요. 사용하는 약한 딕셔너리는 “더티” 인스턴스를 감지하여 변경 사항이 플러시될 때까지 그 인스턴스에 대한 임시 강한 참조를 유지하도록 사용자 정의되어 있습니다.
- **[no_tags]**

  대부분의 컴파일이 매퍼 생성 시점에 일어나도록 매퍼 컴파일을 재구성했습니다. 이로써 mapper.compile() 호출을 줄이고 클래스 기반 프로퍼티가 컴파일을 강제할 수 있습니다(즉 User.addresses == 7은 모든 매퍼를 컴파일합니다. 다음 항목입니다). 여기서 유일한 주의 사항은, 이제 상속하는 매퍼가 생성 시점에 상속된 매퍼를 찾는다는 것입니다. 따라서 상속 관계에 있는 매퍼는 상속 순서대로 생성해야 합니다(어차피 이것이 일반적인 경우입니다).

  참고: [#758](https://www.sqlalchemy.org/trac/ticket/758)
- **[no_tags]**

  결과 행을 가진 문을 나타내기 위해 Postgres가 감지하는 키워드에 “FETCH”를 추가했습니다(즉 “SELECT”에 추가로).
- **[no_tags]**

  올바르게 이스케이프되도록 SQLite 예약 키워드의 전체 목록을 추가했습니다.
- **[no_tags]**

  Query의 “즉시 로드” 별칭 생성과, 즉시 로딩된 행을 실제로 가져오는 Query.instances() 사이의 관계를 더 엄격하게 했습니다. 별칭이 EagerLoader에 의해 그 문을 위해 특별히 생성된 것이 아니면, 행을 가져올 때 EagerLoader가 적용되지 않습니다. 이로써 즉시 로드용이 아닌 열이 실수로 즉시 로드의 일부로 취급되는 것을 막습니다. 이런 일은 텍스트 SQL과 일부 상속 상황에서 발생할 수 있습니다. 이제 열의 “익명 별칭 지정”이 단순한 정수 카운트로 레이블을 생성하므로 특히 중요합니다.
- **[no_tags]**

  clauseelement.compile()에서 “parameters” 인수를 제거하고 “column_keys”로 대체했습니다. execute()에 보낸 매개변수는 insert/update 문 컴파일 과정과 관련하여 존재하는 열 이름만 영향을 주고 그 열의 값은 영향을 주지 않습니다. execute/executemany 동작이 더 일관되고 내부가 조금 단순해집니다.
- **[no_tags]**

  PickleType에 ‘comparator’ 키워드 인수를 추가했습니다. 기본적으로 “변경 가능한” PickleType은 dumps() 표현을 사용하여 객체를 “깊은 비교”합니다. 그러나 이는 딕셔너리에서는 동작하지 않습니다. 적절한 __eq__() 구현을 제공하는 피클된 객체는 “PickleType(comparator=operator.eq)”로 설정할 수 있습니다

  참고: [#560](https://www.sqlalchemy.org/trac/ticket/560)
- **[no_tags]**

  session.is_modified(obj) 메서드를 추가했습니다. 플러시 연산 안에서 일어나는 것과 같은 “이력” 비교 연산을 수행합니다. include_collections=False로 설정하면 플러시가 인스턴스의 행에 대해 UPDATE를 실행할지 결정할 때 사용하는 것과 같은 결과를 제공합니다.
- **[no_tags]**

  Sequence에 “schema” 인수를 추가했습니다. 시퀀스가 다른 스키마에 있을 때 Postgres /Oracle과 함께 사용하세요. 다음의 일부를 구현하며, 다음을 수정할 것입니다.

  참고: [#584](https://www.sqlalchemy.org/trac/ticket/584), [#761](https://www.sqlalchemy.org/trac/ticket/761)
- **[no_tags]**

  mysql enum의 빈 문자열 리플렉션을 수정했습니다.
- **[no_tags]**

  3.23을 사용하는 사용자를 위해 LIMIT <l> OFFSET <o> 대신 이전의 LIMIT <offset>, <limit> 문법을 사용하도록 MySQL 방언을 변경했습니다.

  참고: [#794](https://www.sqlalchemy.org/trac/ticket/794)
- **[no_tags]**

  relation()에 ‘passive_deletes=”all”’ 플래그를 추가했습니다. 부모 객체가 삭제되는 플러시 중에 외래 키 어트리뷰트를 null로 만드는 모든 동작을 비활성화합니다.
- **[no_tags]**

  인라인으로 실행되는 열 기본값과 onupdate가 서브쿼리와 그 밖에 괄호가 필요한 표현식에 괄호를 추가합니다
- **[no_tags]**

  길이가 없으면 TEXT/CLOB로 자동 변환되는 String/Unicode 타입의 동작이 이제 인수 없는 정확한 String 또는 Unicode 타입에서*만* 일어납니다. 길이 없이 VARCHAR나 NCHAR(String/Unicode의 서브클래스)를 사용하면 방언이 VARCHAR/NCHAR로 해석하며, “마법 같은” 변환은 일어나지 않습니다. 이는 덜 놀라운 동작이며, 특히 Oracle이 문자열 기반 바인드 매개변수를 CLOB가 아닌 VARCHAR로 유지하는 데 도움이 됩니다.

  참고: [#793](https://www.sqlalchemy.org/trac/ticket/793)
- **[no_tags]**

  지연된 열과 함께 동작하도록 ShardedSession을 수정했습니다.

  참고: [#771](https://www.sqlalchemy.org/trac/ticket/771)
- **[no_tags]**

  사용자 정의 shard_chooser() 함수는 “clause=None” 인수를 받아야 합니다. 이는 session.execute(statement)에 전달된 ClauseElement이며 올바른 샤드 id를 결정하는 데 사용할 수 있습니다(execute()는 인스턴스를 받지 않으므로).
- **[no_tags]**

  ’==’ 등과 일치하도록 NOT의 연산자 우선순위를 조정했습니다. 따라서 ~(x <operator> y)는 이전 MySQL 버전과 더 잘 호환되는 NOT (x <op> y)를 생성합니다. ~(x==y)는 “x != y”로 컴파일되므로 0.3에서처럼 “~(x==y)”에는 적용되지 않지만, BETWEEN 같은 연산자에는 여전히 적용됩니다.

  참고: [#764](https://www.sqlalchemy.org/trac/ticket/764)
- **[no_tags]**

  다른 티켓:,,.

  참고: [#728](https://www.sqlalchemy.org/trac/ticket/728), [#757](https://www.sqlalchemy.org/trac/ticket/757), [#768](https://www.sqlalchemy.org/trac/ticket/768), [#779](https://www.sqlalchemy.org/trac/ticket/779)

## 0.4.0beta5

릴리스 날짜 없음

- **[no_tags]**

  연결 풀 수정. beta4의 향상된 성능은 유지하면서 “연결 오버플로”와 기존에 있던 그 밖의 버그를 수정합니다(다음과 같은 것).

  참고: [#754](https://www.sqlalchemy.org/trac/ticket/754)
- **[no_tags]**

  사용자 정의 상속 조건에서 올바른 동기화 절을 결정하는 동작의 버그를 수정했습니다.

  참고: [#769](https://www.sqlalchemy.org/trac/ticket/769)
- **[no_tags]**

  QueuePool 크기 / 오버플로에 대한 ‘engine_from_config’ 강제 변환을 확장했습니다.

  참고: [#763](https://www.sqlalchemy.org/trac/ticket/763)
- **[no_tags]**

  mysql 뷰를 다시 리플렉션할 수 있습니다.

  참고: [#748](https://www.sqlalchemy.org/trac/ticket/748)
- **[no_tags]**

  이제 AssociationProxy는 사용자 정의 게터와 세터를 받을 수 있습니다.
- **[no_tags]**

  orm 쿼리에서 오작동하던 BETWEEN을 수정했습니다.
- **[no_tags]**

  OrderedProperties 피클을 수정했습니다

  참고: [#762](https://www.sqlalchemy.org/trac/ticket/762)
- **[no_tags]**

  이제 SQL 표현식 기본값과 시퀀스가 INSERT나 UPDATE 중에는 기본 키가 아닌 모든 열에 대해, executemany() 방식 호출 중에는 모든 열에 대해 “인라인”으로 실행됩니다. insert/update 문의 inline=True 플래그도 단일 execute()에서 같은 동작을 강제합니다. result.postfetch_cols()는 직전의 단일 insert나 update 문이 SQL 측 기본값 표현식을 포함한 열의 컬렉션입니다.
- **[no_tags]**

  PG executemany() 동작을 수정했습니다.

  참고: [#759](https://www.sqlalchemy.org/trac/ticket/759)
- **[no_tags]**

  postgres는 기본값이 없는 기본 키 열에 대해 autoincrement=False로 테이블을 리플렉션합니다.
- **[no_tags]**

  postgres는 성능을 우선하여 더 이상 executemany()를 개별 execute() 호출로 감싸지 않습니다. psycopg2가 executemany()에 대해 올바른 rowcount를 보고하지 않으므로, PG에서는 (executemany를 사용하는) 삭제된 항목에 대한 “rowcount”/”동시성” 검사가 비활성화됩니다.
- **[fixed] [tickets]**

  참고: [#742](https://www.sqlalchemy.org/trac/ticket/742)
- **[fixed] [tickets]**

  참고: [#748](https://www.sqlalchemy.org/trac/ticket/748)
- **[fixed] [tickets]**

  참고: [#760](https://www.sqlalchemy.org/trac/ticket/760)
- **[fixed] [tickets]**

  참고: [#762](https://www.sqlalchemy.org/trac/ticket/762)
- **[fixed] [tickets]**

  참고: [#763](https://www.sqlalchemy.org/trac/ticket/763)

## 0.4.0beta4

릴리스: Wed Aug 22 2007

- **[no_tags]**

  ’from sqlalchemy import *’를 할 때 네임스페이스에 들어오는 것을 정리했습니다:
- **[no_tags]**

  ’table’과 ‘column’은 더 이상 임포트되지 않습니다. 직접 참조(‘sql.table’과 ‘sql.column’처럼)하거나 sql 패키지에서 전체 임포트하여 계속 사용할 수 있습니다. SQLAlchemy를 처음 시작할 때 schema.Table 대신 sql.expressions.table을 실수로 사용하기가 너무 쉬웠으며, column도 마찬가지였습니다.
- **[no_tags]**

  ClauseElement, FromClause, NullTypeEngine 등 내부용에 가까운 클래스도 더 이상 네임스페이스로 임포트되지 않습니다
- **[no_tags]**

  ’Smallinteger’ 호환성 이름(소문자 i!)은 더 이상 임포트되지 않지만 당분간 schema.py에 남아 있습니다. SmallInteger(대문자 I!)는 여전히 임포트됩니다.
- **[no_tags]**

  연결 풀은 “컨텍스트” 연결에 대해, 이미 스레드에 바인딩된 같은 연결을 반환하도록 내부적으로 “threadlocal” 전략을 사용합니다. 이는 insert().execute() 같은 “연결 없는” 실행을 할 때 사용되는 연결입니다. 이는 “threadlocal” 엔진 전략의 “부분적인” 버전과 비슷하지만 스레드 로컬 트랜잭션 부분은 없습니다. 연결 풀 오버헤드와 데이터베이스 사용량을 줄여 주기를 기대합니다. 그러나 안정성에 부정적인 영향을 주는 것으로 드러나면 바로 되돌릴 것입니다.
- **[no_tags]**

  ”거짓” 값(빈 문자열 등)도 처리/인코딩되도록 바인드 매개변수 처리를 수정했습니다.
- **[no_tags]**

  column(), select_from(), correlate(), with_prefix()를 호출해도 원래 select 객체가 수정되지 않도록 select()의 “생성형” 동작을 수정했습니다

  참고: [#752](https://www.sqlalchemy.org/trac/ticket/752)
- **[no_tags]**

  convert_bind_param() 및/또는 convert_result_value()를 정의하는 사용자 정의 TypeEngine과 TypeDecorator 클래스가 계속 동작하도록 타입에 “레거시” 어댑터를 추가했습니다. 해당 메서드의 super() 버전을 호출하는 것도 지원합니다.
- **[no_tags]**

  다른 곳에서 더 이상 참조되지 않는, 세션에 캐시된 인스턴스를 정리하는 session.prune()을 추가했습니다. (강한 참조 아이덴티티 맵을 위한 유틸리티).
- **[no_tags]**

  Transaction에 close() 메서드를 추가했습니다. 가장 바깥쪽 트랜잭션이면 롤백을 사용하여 트랜잭션을 닫고, 그렇지 않으면 바깥쪽 트랜잭션에 영향을 주지 않고 그냥 끝냅니다.
- **[no_tags]**

  트랜잭션 Session과 비트랜잭션 Session이 바인딩된 연결과 더 잘 통합됩니다. close()는 연결의 트랜잭션 상태가 Session에 바인딩되기 전의 상태와 같도록 보장합니다.
- **[no_tags]**

  SQL 연산자 함수를 모듈 수준 연산자로 수정하여 SQL 표현식을 피클할 수 있게 했습니다.

  참고: [#735](https://www.sqlalchemy.org/trac/ticket/735)
- **[no_tags]**

  Py2.6 object.__init__() 동작을 허용하도록 매퍼 class.__init__을 약간 조정했습니다.
- **[no_tags]**

  select()의 ‘prefix’ 인수를 수정했습니다
- **[no_tags]**

  Connection.begin()은 더 이상 nested=True를 받지 않습니다. 이 로직은 이제 모두 begin_nested()에 있습니다.
- **[no_tags]**

  캐스케이드와 관련된 새로운 “dynamic” 관계 로더 수정
- **[fixed] [tickets]**

  참고: [#735](https://www.sqlalchemy.org/trac/ticket/735)
- **[fixed] [tickets]**

  참고: [#752](https://www.sqlalchemy.org/trac/ticket/752)

## 0.4.0beta3

릴리스: Thu Aug 16 2007

- **[no_tags]**

  SQL 타입 최적화:
- **[no_tags]**

  새로운 성능 테스트에서 대량 삽입/대량 선택을 결합한 테스트의 함수 호출이 0.3에서 실행한 같은 테스트보다 68% 적은 것으로 나타납니다.
- **[no_tags]**

  결과 집합 반복의 일반적인 성능 향상은 약 10-20%입니다.
- **[no_tags]**

  types.AbstractType에서 convert_bind_param()과 convert_result_value()가 콜러블을 반환하는 bind_processor()와 result_processor() 메서드로 이전되었습니다. 콜러블이 반환되지 않으면 사전/사후 처리 함수가 호출되지 않습니다.
- **[no_tags]**

  메서드 호출 오버헤드가 최소화되도록 바인드 매개변수/결과 처리기의 호출을 최적화하는 훅을 base/sql/defaults 전반에 추가했습니다.
- **[no_tags]**

  불필요한 “마지막 행 id” 로직이 작동하지 않고 매개변수를 과도하게 순회하지 않도록 executemany() 시나리오에 대한 지원을 추가했습니다.
- **[no_tags]**

  mapper()에 ‘inherit_foreign_keys’ 인수를 추가했습니다.
- **[no_tags]**

  sqlite에서 문자열 날짜를 그대로 전달하는 기능에 대한 지원을 추가했습니다.
- **[fixed] [tickets]**

  참고: [#738](https://www.sqlalchemy.org/trac/ticket/738)
- **[fixed] [tickets]**

  참고: [#739](https://www.sqlalchemy.org/trac/ticket/739)
- **[fixed] [tickets]**

  참고: [#743](https://www.sqlalchemy.org/trac/ticket/743)
- **[fixed] [tickets]**

  참고: [#744](https://www.sqlalchemy.org/trac/ticket/744)

## 0.4.0beta2

릴리스: Tue Aug 14 2007

### oracle

- **[oracle] [improvements.]**

  mysql에서 LOAD DATA INFILE 후 자동 커밋.
- **[oracle] [improvements.]**

  기초적인 SessionExtension 클래스를 추가하여 flush(), commit(), rollback() 경계에서 사용자 정의 기능을 수행할 수 있게 했습니다.
- **[oracle] [improvements.]**

  .ini 방식의 구성에서 create_engine()하는 것을 돕는 engine_from_config() 함수를 추가했습니다.
- **[oracle] [improvements.]**

  base_mapper()가 일반 어트리뷰트가 됩니다.
- **[oracle] [improvements.]**

  session.execute()와 scalar()가 주어진 ClauseElement를 사용하여 바인딩의 출처가 될 Table을 검색할 수 있습니다.
- **[oracle] [improvements.]**

  Session은 바인드가 있는 매퍼로부터 테이블을 자동으로 추론하며, 상속 계층이 자동으로 바인딩되도록 base_mapper도 사용합니다.
- **[oracle] [improvements.]**

  ClauseVisitor 순회를 다시 인라인 비재귀 방식으로 옮겼습니다.

### misc

- **[fixed] [tickets]**

  참고: [#730](https://www.sqlalchemy.org/trac/ticket/730)
- **[fixed] [tickets]**

  참고: [#732](https://www.sqlalchemy.org/trac/ticket/732)
- **[fixed] [tickets]**

  참고: [#733](https://www.sqlalchemy.org/trac/ticket/733)
- **[fixed] [tickets]**

  참고: [#734](https://www.sqlalchemy.org/trac/ticket/734)

## 0.4.0beta1

릴리스: Sun Aug 12 2007

### orm

- **[orm]**

  속도! ResultProxy의 최근 속도 향상과 함께 대량 로드의 총 함수 호출 횟수가 크게 줄었습니다.
- **[orm]**

  test/perf/masseagerload.py는 0.4가 모든 SA 버전(0.1, 0.2, 0.3) 중 함수 호출 횟수가 가장 적다고 보고합니다.
- **[orm]**

  새로운 collection_class API와 구현. 이제 컬렉션은 프록시 대신 데코레이션을 통해 계측됩니다. 이제 자신의 멤버십을 직접 관리하는 컬렉션을 사용할 수 있으며, 클래스 인스턴스가 관계 프로퍼티에 직접 노출됩니다. 대부분의 사용자에게 이 변경은 드러나지 않습니다.

  참고: [#213](https://www.sqlalchemy.org/trac/ticket/213)
- **[orm]**

  (기존의) InstrumentedList가 제거되었으며, 관계 프로퍼티에는 더 이상 ‘clear()’, ‘.data’ 또는 컬렉션 타입이 제공하는 것 이외의 추가 메서드가 없습니다. 물론 사용자 정의 클래스에 자유롭게 추가할 수 있습니다.
- **[orm]**

  이제 __setitem__과 비슷한 할당은 기존 값이 있으면 그에 대해 제거 이벤트를 발생시킵니다.
- **[orm]**

  컬렉션 클래스로 사용되는 딕셔너리 유사 객체는 더 이상 __iter__의 의미 체계를 변경할 필요가 없습니다. 대신 기본적으로 itervalues()를 사용합니다. 이는 하위 호환되지 않는 변경입니다.
- **[orm]**

  대부분의 경우 매핑된 컬렉션을 위해 dict를 서브클래싱할 필요가 더 이상 없습니다. orm.collections는 지정한 열이나 원하는 사용자 정의 함수로 객체의 키를 지정하는 미리 준비된 구현을 제공합니다.
- **[orm]**

  이제 컬렉션 할당에는 호환되는 타입이 필요합니다. 컬렉션을 비우기 위해 None을 할당하거나 딕셔너리 컬렉션에 리스트를 할당하면 이제 인수 오류가 발생합니다.
- **[orm]**

  AttributeExtension이 interfaces로 이동했고 .delete는 이제 .remove입니다. 이벤트 메서드 시그니처도 뒤바뀌었습니다.
- **[orm]**

  Query의 대대적인 개편:
- **[orm]**

  모든 selectXXX 메서드가 사용 중단되었습니다. 이제 생성형 메서드, 즉 filter(), filter_by(), all(), one() 등이 표준 방식입니다. 사용 중단된 메서드의 독스트링에는 새로운 대체 방법이 적혀 있습니다.
- **[orm]**

  이제 클래스 수준 프로퍼티를 쿼리 요소로 사용할 수 있습니다… 더 이상 ‘.c.’는 없습니다! “Class.c.propname”은 이제 “Class.propname”으로 대체됩니다. 모든 절 연산자가 지원되며, 스칼라 어트리뷰트를 위한 Class.prop==<some instance>, 컬렉션 기반 어트리뷰트를 위한 Class.prop.contains(<some instance>)와 Class.prop.any(<some expression>) 같은 상위 수준 연산자도 지원됩니다(모두 부정도 가능합니다). 테이블 기반 열 표현식과 ‘c’를 통해 매핑된 클래스에 장착된 열도 물론 완전히 사용할 수 있으며 새 어트리뷰트와 자유롭게 섞어 쓸 수 있습니다.

  참고: [#643](https://www.sqlalchemy.org/trac/ticket/643)
- **[orm]**

  아주 오래된 query.select_by_attributename() 기능을 제거했습니다.
- **[orm]**

  즉시 로딩이 사용하는 별칭 지정 로직을 일반화하여 Query에도 완전한 자동 별칭 지정 지원을 추가했습니다. 같은 테이블에 여러 번 조인하기 위해 더 이상 명시적인 Alias를 만들 필요가 없습니다. *자기 참조 관계에서도 마찬가지입니다*.

  - join()과 outerjoin()은 “aliased=True” 인수를 받습니다. 이 인수는 조인이 별칭이 지정된 테이블을 기반으로 만들어지게 합니다. 이후의 filter()와 filter_by() 호출은 그 join()이 유효한 동안(즉 reset_joinpoint()나 다른 join()이 호출될 때까지) 모든 테이블 표현식(네, 원래의 매핑된 Table을 사용하는 실제 표현식)을 Alias의 표현식으로 변환합니다.
  - join()과 outerjoin()은 “id=<somestring>” 인수를 받습니다. “aliased=True”와 함께 사용하면 add_entity(cls, id=<somestring>)에서 그 id를 참조할 수 있으므로, 별칭에서 온 것이더라도 조인된 인스턴스를 선택할 수 있습니다.
  - 이제 join()과 outerjoin()이 자기 참조 관계에서 동작합니다! “aliased=True”를 사용하면 원하는 만큼 여러 단계 깊이로 조인할 수 있습니다. 즉 query.join([‘children’, ‘children’], aliased=True)이며, 필터 기준은 가장 오른쪽에 조인된 테이블을 대상으로 합니다
- **[orm]**

  query.populate_existing()을 추가했습니다. 즉시 로딩된 엔티티를 포함하여 쿼리에서 다루는 모든 인스턴스의 모든 어트리뷰트와 컬렉션을 다시 로드하도록 쿼리를 표시합니다.

  참고: [#660](https://www.sqlalchemy.org/trac/ticket/660)
- **[orm]**

  eagerload_all()을 추가했습니다. eagerload_all(‘x.y.z’)로 주어진 경로에 있는 모든 프로퍼티의 즉시 로딩을 지정할 수 있습니다.
- **[orm]**

  Session의 대대적인 개편:
- **[orm]**

  세션을 “구성”하는 “sessionmaker()”라는 새 함수. 이 함수에 여러 키워드 인수를 한 번 전달하면, 그 전형에 따라 Session을 생성하는 새 클래스를 반환합니다.
- **[orm]**

  SessionTransaction이 “공개” API에서 제거되었습니다. 이제 Session 자체에서 begin()/ commit()/rollback()을 호출할 수 있습니다.
- **[orm]**

  Session은 SAVEPOINT 트랜잭션도 지원합니다. begin_nested()를 호출하세요.
- **[orm]**

  Session은 수직 또는 수평으로 분할할 때(즉 둘 이상의 엔진을 사용할 때) 2단계 커밋 동작을 지원합니다. twophase=True를 사용하세요.
- **[orm]**

  Session 플래그 “transactional=True”는 처음 사용될 때 항상 자신을 트랜잭션 안에 두는 세션을 생성합니다. commit(), rollback(), close() 시 트랜잭션이 끝나지만, 다음에 사용할 때 다시 시작됩니다.
- **[orm]**

  Session은 “autoflush=True”를 지원합니다. 각 쿼리 전에 flush()를 실행합니다. transactional과 함께 사용하면 save()/update()한 다음 바로 쿼리할 수 있고, 새 객체가 결과에 있습니다. 남은 변경 사항을 플러시하려면 마지막에 commit()을(비트랜잭션이면 flush()를) 사용하세요.
- **[orm]**

  새로운 scoped_session() 함수가 SessionContext와 assignmapper를 대체합니다. “sessionmaker()” 개념을 기반으로, Session()을 생성하면 스레드 로컬 세션을 반환하는 클래스를 생성합니다. 또는 모든 Session 메서드를 클래스 메서드로 호출할 수 있습니다. 즉 Session.save(foo); Session.commit()입니다. 이전 “objectstore” 시절과 똑같습니다.
- **[orm]**

  sessionmaker() 함수로 여러 바인드를 구성할 수 있도록 Session에 새로운 “binds” 인수를 추가했습니다.
- **[orm]**

  기초적인 SessionExtension 클래스를 추가하여 flush(), commit(), rollback() 경계에서 사용자 정의 기능을 수행할 수 있게 했습니다.
- **[orm]**

  dynamic_loader()로 Query 기반 relation()을 사용할 수 있습니다. 이는 (append()와 remove()를 지원하는) *쓰기 가능한* 컬렉션이면서, 읽기 위해 접근할 때는 살아 있는 Query 객체이기도 합니다. 부분적인 로딩만 필요한 매우 큰 컬렉션을 다루기에 이상적입니다.
- **[orm]**

  flush()에 내장된 인라인 INSERT/UPDATE 표현식. “sometable.c.column + 1” 같은 임의의 SQL 표현식을 인스턴스의 어트리뷰트에 할당하세요. flush() 시 매퍼가 표현식을 감지하여 INSERT나 UPDATE 문에 직접 내장합니다. 어트리뷰트는 인스턴스에서 지연되므로 다음에 접근할 때 새 값을 로드합니다.
- **[orm]**

  기초적인 샤딩(수평 확장) 시스템이 도입되었습니다. 이 시스템은 “샤딩 전략”을 정의하는 사용자 정의 함수를 바탕으로 읽기와 쓰기 연산을 여러 데이터베이스에 분산할 수 있는 수정된 Session을 사용합니다. 인스턴스와 그 종속 객체를 어트리뷰트 값, 라운드 로빈 방식 또는 그 밖의 사용자 정의 시스템에 따라 여러 데이터베이스에 분산하고 쿼리할 수 있습니다.

  참고: [#618](https://www.sqlalchemy.org/trac/ticket/618)
- **[orm]**

  더 많은 곳에서 더 많은 조인을 허용하도록 즉시 로딩을 향상했습니다. 이제 자기 참조 및 순환 구조를 따라 임의의 깊이에서 동작합니다. 순환 구조를 로드할 때는 relation()에 “join_depth”를 지정하여 테이블이 자신에게 몇 번 조인할지 나타내세요. 각 단계는 서로 다른 테이블 별칭을 갖습니다. 이제 별칭 이름 자체는 단순한 카운팅 방식으로 컴파일 시점에 생성되어 훨씬 보기 편하고, 물론 완전히 결정적입니다.

  참고: [#659](https://www.sqlalchemy.org/trac/ticket/659)
- **[orm]**

  복합 열 프로퍼티를 추가했습니다. ORM을 사용할 때 둘 이상의 열로 표현되는 타입을 만들 수 있게 합니다. 새 타입의 객체는 쿼리 표현식, 비교, query.get() 절 등에서 완전히 동작하며 일반적인 단일 열 스칼라인 것처럼 동작합니다… 실제로는 그렇지 않지만요! 매퍼의 “properties” 딕셔너리 안에서 composite(cls, *columns) 함수를 사용하면 cls의 인스턴스가 생성되어 단일 어트리뷰트에 매핑되며, 이는 *columns에 대응하는 값으로 이루어집니다.

  참고: [#211](https://www.sqlalchemy.org/trac/ticket/211)
- **[orm]**

  상관된 서브쿼리를 사용하는 사용자 정의 column_property() 어트리뷰트에 대한 지원을 개선했으며, 이제 즉시 로딩과 더 잘 동작합니다.
- **[orm]**

  기본 키 “축약(collapse)” 동작. 매퍼는 주어진 selectable의 모든 열에서 기본 키 “동등성”, 즉 외래 키 관계나 명시적 inherit_condition을 통해 동등한 열을 분석합니다. 주로 상속 테이블의 이름이 다른 PK 열이 단일 값(또는 더 적은 값)의 기본 키로 “축약”되어야 하는 조인 테이블 상속 시나리오를 위한 것입니다. 다음과 같은 것을 수정합니다.

  참고: [#611](https://www.sqlalchemy.org/trac/ticket/611)
- **[orm]**

  이제 조인 테이블 상속은 조인의 루트 테이블만을 기준으로 모든 상속된 클래스의 기본 키 열을 생성합니다. 이는 루트 테이블의 각 행이 단일 인스턴스에 고유하다는 것을 의미합니다. 드문 이유로 이것이 바람직하지 않다면 개별 매퍼의 명시적 primary_key 설정으로 재정의할 수 있습니다.
- **[orm]**

  조인 테이블 또는 단일 테이블 상속에서 “polymorphic” 플래그를 사용하면 모든 아이덴티티 키가 상속 계층의 루트 클래스를 기준으로 생성됩니다. 이로써 query.get()이 비다형성 get과 같은 캐싱 의미 체계를 사용하여 다형적으로 동작할 수 있습니다. 현재 구체 상속에서는 동작하지 않습니다.
- **[orm]**

  보조 상속 로딩: 다형성 매퍼를 select_table 인수 *없이* 생성할 수 있습니다. 초기 로드에 테이블이 나타나지 않은 상속 매퍼는 나머지 열을 로드하기 위해 인스턴스당 한 번씩 두 번째 SQL 쿼리를 즉시 실행합니다(즉 큰 목록에는 그다지 효율적이지 않습니다).
- **[orm]**

  보조 상속 로딩은 “polymorphic_fetch” 인수를 통해 두 번째 쿼리를 열 수준의 “지연된” 로드로 옮길 수도 있으며, 이 인수는 ‘select’ 또는 ‘deferred’로 설정할 수 있습니다
- **[orm]**

  이제 include_columns/exclude_columns를 사용하여 사용 가능한 selectable 열의 일부만 매퍼 프로퍼티에 매핑할 수 있습니다.

  참고: [#696](https://www.sqlalchemy.org/trac/ticket/696)
- **[orm]**

  undefer_group() MapperOption을 추가했습니다. “group”으로 묶인 “지연된” 열 집합을 “지연되지 않은” 것으로 로드하도록 설정합니다.
- **[orm]**

  ”결정적 별칭 이름” 로직을 SQL 계층의 일부가 되도록 다시 작성하여, Hibernate 방식에 더 가까운 훨씬 단순한 별칭과 레이블 이름을 생성합니다

### sql

- **[sql]**

  속도! 절 컴파일과 SQL 구성 요소의 메커니즘을 상당한 수준으로 간소화하고 단순화하여, 0.3의 문 구성/컴파일 오버헤드를 20-30% 개선했습니다.
- **[sql]**

  bindparam(), column(), Column(), func.<something>()의 인수처럼 모든 “type” 키워드 인수의 이름이 “type_”으로 변경되었습니다. 이 객체들의 “type” 어트리뷰트 이름은 여전히 “type”입니다.
- **[sql]**

  스키마 항목에서 case_sensitive=(True|False) 설정을 제거했습니다. 이 상태를 검사하면 많은 메서드 호출 오버헤드가 추가되고, 이를 False로 설정할 만한 이유가 전혀 없었기 때문입니다. 모두 소문자인 테이블과 열 이름은 대소문자를 구분하지 않는 것으로 취급됩니다(네, Oracle의 대문자 방식에도 맞춰 조정합니다).

### extensions

- **[extensions]**

  실제로 동작하는 대체품이 나올 때까지 proxyengine을 일시적으로 제거했습니다.
- **[extensions]**

  SelectResults가 Query로 대체되었습니다. SelectResults / SelectResultsExt는 여전히 존재하지만 하위 호환성을 위해 약간 수정된 Query 객체를 반환할 뿐입니다. SelectResults의 join_to() 메서드는 더 이상 없으므로 join()을 사용해야 합니다.

### mysql

- **[mysql]**

  이제 리플렉션으로 로드된 테이블과 열 이름이 유니코드입니다.
- **[mysql]**

  이제 SET을 포함한 모든 표준 열 타입을 지원합니다.
- **[mysql]**

  이제 테이블 리플렉션을 최소 한 번의 왕복으로 수행할 수 있습니다.
- **[mysql]**

  이제 ANSI와 ANSI_QUOTES SQL 모드를 지원합니다.
- **[mysql]**

  이제 인덱스가 리플렉션됩니다.

### oracle

- **[oracle]**

  OUT 매개변수에 대한 매우 기초적인 지원을 추가했습니다. bindparam()과 똑같이 sql.outparam(name, type)을 사용하여 OUT 매개변수를 설정하세요. 실행 후 result.out_parameters 딕셔너리로 값을 사용할 수 있습니다.

  참고: [#507](https://www.sqlalchemy.org/trac/ticket/507)

### misc

- **[transactions]**

  트랜잭션에 컨텍스트 관리자(with 문) 지원을 추가했습니다.
- **[transactions]**

  2단계 커밋에 대한 지원을 추가했습니다. 지금까지는 mysql과 postgres에서 동작합니다.
- **[transactions]**

  세이브포인트를 사용하는 하위 트랜잭션 구현을 추가했습니다.
- **[transactions]**

  세이브포인트에 대한 지원을 추가했습니다.
- **[metadata]**

  테이블을 미리 선언하지 않고 데이터베이스에서 한꺼번에 리플렉션할 수 있습니다. MetaData(engine, reflect=True)는 데이터베이스에 있는 모든 테이블을 로드하며, 더 세밀하게 제어하려면 metadata.reflect()를 사용하세요.
- **[metadata]**

  DynamicMetaData의 이름이 ThreadLocalMetaData로 변경되었습니다
- **[metadata]**

  이제 ThreadLocalMetaData 생성자는 인수를 받지 않습니다.
- **[metadata]**

  BoundMetaData가 제거되었습니다. 일반 MetaData가 동등합니다
- **[metadata]**

  이제 Numeric과 Float 타입에 “asdecimal” 플래그가 있습니다. 기본값은 Numeric에서 True, Float에서 False입니다. True이면 값이 decimal.Decimal 객체로 반환되고, False이면 float()로 반환됩니다. True/False라는 기본값은 PG와 MySQL의 DBAPI 모듈에서 이미 적용되던 동작입니다.

  참고: [#646](https://www.sqlalchemy.org/trac/ticket/646)
- **[metadata]**

  표현식 구조에서 하드코딩된 연산자를 모두 제거하고 컴파일 단계로 옮기는 새로운 SQL 연산자 구현. 연산자 컴파일이 더 유연해집니다. 예를 들어 “+”는 문자열 문맥에서 사용하면 “||”로, MySQL에서는 “concat(a,b)”로 컴파일되고, 숫자 문맥에서는 “+”로 컴파일됩니다. 다음을 수정합니다.

  참고: [#475](https://www.sqlalchemy.org/trac/ticket/475)
- **[metadata]**

  이제 “익명” 별칭과 레이블 이름이 SQL 컴파일 시점에 완전히 결정적인 방식으로 생성됩니다… 더 이상 무작위 16진수 ID는 없습니다
- **[metadata]**

  SQL 요소(ClauseElement)의 상당한 아키텍처 개편. 모든 요소가 공통의 “변경 가능성” 프레임워크를 공유하므로, 요소의 제자리 수정과 생성형 동작에 일관된 방식으로 접근할 수 있습니다. SQL 표현식의 변경을 많이 사용하는 ORM의 안정성을 개선합니다.
- **[metadata]**

  이제 select()와 union()에 “생성형” 동작이 있습니다. order_by()와 group_by() 같은 메서드는 *새* 인스턴스를 반환하며 원래 인스턴스는 변경되지 않습니다. 비생성형 메서드도 그대로 남아 있습니다.
- **[metadata]**

  select/union의 내부를 대폭 단순화했습니다. “서브쿼리인지”와 “상관 여부”에 관한 모든 결정을 SQL 생성 단계로 밀어 넣었습니다. 이제 select() 요소는 이를 둘러싼 컨테이너나 방언의 컴파일 과정에 의해 *절대* 변경되지 않습니다

  참고: [#52](https://www.sqlalchemy.org/trac/ticket/52), [#569](https://www.sqlalchemy.org/trac/ticket/569)
- **[metadata]**

  select(scalar=True) 인수가 사용 중단되었습니다. select(..).as_scalar()를 사용하세요. 결과 객체는 전체 “열” 인터페이스를 따르며 표현식 안에서 더 잘 동작합니다.
- **[metadata]**

  SELECT의 열 절 앞에 임의의 키워드 집합을 배치할 수 있게 하는 select().with_prefix(‘foo’)를 추가했습니다

  참고: [#504](https://www.sqlalchemy.org/trac/ticket/504)
- **[metadata]**

  row[<index>]에 배열 슬라이스 지원을 추가했습니다

  참고: [#686](https://www.sqlalchemy.org/trac/ticket/686)
- **[metadata]**

  결과 집합은 cursor.description에 있는 DBAPI 타입을 방언이 정의한 TypeEngine 객체와 더 잘 일치시키려고 하며, 이는 결과 처리에 사용됩니다. 이는 텍스트 SQL에만 적용됩니다. 구성된 SQL 문에는 항상 명시적 타입 맵이 있습니다.
- **[metadata]**

  CRUD 연산의 결과 집합은 기반 커서를 즉시 닫으며, 연산에 대해 정의되어 있으면 연결도 자동으로 닫습니다. 연속적인 CRUD 연산에서 연결을 더 효율적으로 사용할 수 있고 “매달린 연결”이 생길 가능성이 줄어듭니다.
- **[metadata]**

  열 기본값과 onupdate 파이썬 함수(즉 ColumnDefault에 전달된 것)는 0개 또는 1개의 인수를 받을 수 있습니다. 그 하나의 인수는 ExecutionContext이며, 여기서 “context.parameters[someparam]”을 호출하여 문에 붙은 다른 바인드 매개변수 값에 접근할 수 있습니다. 실행에 사용되는 연결도 사용할 수 있으므로 문을 미리 실행할 수 있습니다.

  참고: [#559](https://www.sqlalchemy.org/trac/ticket/559)
- **[metadata]**

  시퀀스에 대한 “명시적” 생성/삭제/실행 지원을 추가했습니다(즉 Sequence의 각 메서드에 “connectable”을 전달할 수 있습니다).
- **[metadata]**

  스키마를 조작할 때 식별자의 따옴표 처리를 개선했습니다.
- **[metadata]**

  타입을 찾을 수 없는 경우의 테이블 리플렉션 동작을 표준화했습니다. 대신 NullType으로 치환하고 경고를 발생시킵니다.
- **[metadata]**

  ColumnCollection(즉 테이블의 ‘c’ 어트리뷰트)은 “__contains__”에 대해 딕셔너리 의미 체계를 따릅니다

  참고: [#606](https://www.sqlalchemy.org/trac/ticket/606)
- **[engines]**

  속도! 가능한 한 적은 메서드 호출을 실행하도록 결과 처리와 바인드 매개변수 처리의 메커니즘을 개편하고 간소화하고 최적화했습니다. 대량 INSERT와 대량 행 집합 반복에 대한 벤치 테스트에서 모두 0.4가 68% 적은 함수 호출을 사용하여 0.3보다 두 배 이상 빠른 것으로 나타납니다.
- **[engines]**

  이제 풀 수명 주기에 훅을 걸어 새 DBAPI 연결마다, 풀에서 체크아웃하고 체크인할 때 SQL 문이나 다른 로직을 실행할 수 있습니다.
- **[engines]**

  연결에 .properties 컬렉션이 추가되며, 그 내용은 기반 DBAPI 연결의 수명으로 범위가 지정됩니다
- **[engines]**

  Pool에서 auto_close_cursors와 disallow_open_cursors 인수를 제거했습니다. 커서는 일반적으로 ResultProxy와 Connection이 닫으므로 오버헤드가 줄어듭니다.
- **[postgres]**

  postgres 배열 데이터 타입을 사용하기 위한 PGArray 데이터 타입을 추가했습니다.
