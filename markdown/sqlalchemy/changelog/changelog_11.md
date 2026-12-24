<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_11.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 1.1 변경 이력

## 1.1.18

릴리스: March 6, 2018

### postgresql

- **[postgresql] [bug] [py3k]**

  [#4006](https://www.sqlalchemy.org/trac/ticket/4006)에서 처음 도입된 PostgreSQL COLLATE / ARRAY 조정에서, Python 3.7 정규 표현식의 새 동작 때문에 수정이 실패하던 버그를 수정했습니다.

  참고: [#4208](https://www.sqlalchemy.org/trac/ticket/4208)

### mysql

- **[mysql] [bug]**

  MySQL 방언은 이제 올바른 버전 정보를 돌려받도록 서버에 명시적으로 `SELECT @@version`을 사용해 서버 버전을 쿼리합니다. MaxScale 같은 프록시 서버가 DBAPI의 connection.server_version 값에 전달되는 값을 방해하므로 이 방법은 더 이상 신뢰할 수 없습니다.

  참고: [#4205](https://www.sqlalchemy.org/trac/ticket/4205)

## 1.1.17

릴리스: February 22, 2018

- **[bug] [ext]**

  연관 프록시 객체와 관련해 1.2.3과 1.1.16에서 발생한 회귀를 바로잡았습니다. 연관 프록시의 “소유 클래스”를 계산할 때, 프록시 객체가 믹스인처럼 매핑된 클래스에 직접 연결되지 않은 경우 현재 클래스를 선택하는 것을 기본값으로 삼도록 [#4185](https://www.sqlalchemy.org/trac/ticket/4185)의 접근 방식을 수정했습니다.

  참고: [#4185](https://www.sqlalchemy.org/trac/ticket/4185)

## 1.1.16

릴리스: February 16, 2018

### orm

- **[orm] [bug]**

  부모 객체는 삭제되었지만 종속 객체는 삭제되지 않은 경우 UPDATE를 내보내던 post_update 기능의 문제를 수정했습니다. 이 문제는 오랫동안 존재했지만, 1.2부터 post_update에 대해 일치하는 행을 단언하므로 오류가 발생하고 있었습니다.

  참고: [#4187](https://www.sqlalchemy.org/trac/ticket/4187)
- **[orm] [bug]**

  버전 1.2.2와 1.1.15에 영향을 준 이슈 [#4116](https://www.sqlalchemy.org/trac/ticket/4116)의 수정으로 인한 회귀를 수정했습니다. 이 회귀는 일부 선언적 믹스인/상속 상황에서, 그리고 연관 프록시를 매핑되지 않은 클래스에서 접근하는 경우에 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")의 “소유 클래스”를 `NoneType` 클래스로 잘못 계산하는 영향이 있었습니다. “소유자 파악” 로직은 클래스나 서브클래스에 할당된 전체 매퍼 계층 구조를 탐색해 (올바르기를 바라는) 일치 항목을 판단하는 심층 루틴으로 대체되었으며, 일치 항목이 없으면 소유자를 할당하지 않습니다. 이제 매핑되지 않은 인스턴스에 대해 프록시를 사용하면 예외가 발생합니다.

  참고: [#4185](https://www.sqlalchemy.org/trac/ticket/4185)
- **[orm] [bug]**

  중첩 트랜잭션이나 하위 트랜잭션의 롤백 중에 제거되고 기본 키도 변경된 객체가 세션에서 올바르게 제거되지 않아 이후 세션을 사용할 때 문제를 일으키던 버그를 수정했습니다.

  참고: [#4151](https://www.sqlalchemy.org/trac/ticket/4151)

### sql

- **[sql] [bug]**

  `sqlalchemy.`와 `sqlalchemy.sql.` 네임스페이스에 [`nullsfirst()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullsfirst "sqlalchemy.sql.expression.nullsfirst")와 [`nullslast()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullslast "sqlalchemy.sql.expression.nullslast")를 최상위 임포트로 추가했습니다. Lele Gaifax님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  문자열이 아니라 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 키로 사용하면서 “다중 값” 형식을 사용하면 실패하던 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")의 버그를 수정했습니다. Aubrey Stark-Toller님이 풀 리퀘스트를 제공했습니다.

  참고: [#4162](https://www.sqlalchemy.org/trac/ticket/4162)

### postgresql

- **[postgresql] [bug]**

  psycopg2 드라이버에서 “연결 끊김” 시나리오를 트리거하는 메시지 목록에 “SSL SYSCALL error: Operation timed out”을 추가했습니다. André Cruz님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [bug]**

  PostgreSQL 방언이 “자동 커밋”을 트리거하는 키워드로 허용하는 키워드 목록에 “TRUNCATE”를 추가했습니다. Jacob Hayes님이 풀 리퀘스트를 제공했습니다.

### mysql

- **[mysql] [bug]**

  MySQL “concat”과 “match” 연산자가 왼쪽과 오른쪽 표현식에 kwargs를 전파하지 못해 “literal_binds” 같은 컴파일러 옵션이 실패하던 버그를 수정했습니다.

  참고: [#4136](https://www.sqlalchemy.org/trac/ticket/4136)

### misc

- **[bug] [pool]**

  사용자 정의 [`DisconnectionError`](../core/exceptions.md#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")나 1.2에서 출시된 “pre_ping” 기능의 결과로 새로 고친 뒤 획득한 연결이, weakref 정리로(예: 앞단 객체가 가비지 컬렉션되어) 풀에 반환되면 올바르게 재설정되지 않던 꽤 심각한 연결 풀 버그를 수정했습니다. weakref가 이전에 무효화된 DBAPI 연결을 여전히 참조하고 있어 재설정 작업이 그 연결에 잘못 호출되었습니다. 이로 인해 로그에 스택 트레이스가 남고 재설정되지 않은 연결이 풀에 체크인되어 잠금 문제를 일으킬 수 있었습니다.

  참고: [#4184](https://www.sqlalchemy.org/trac/ticket/4184)

## 1.1.15

릴리스: November 3, 2017

### orm

- **[orm] [bug] [ext]**

  연관 프록시를 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")를 부모로 하여 먼저 호출하면 의도치 않게 자신을 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체에 연결해 이후 사용 시 오류를 일으키던 버그를 수정했습니다.

  참고: [#4116](https://www.sqlalchemy.org/trac/ticket/4116)
- **[orm] [bug]**

  상속 계층 구조의 형제 클래스에 대해, 두 관계가 쓰기 중에 실제로 충돌할 일이 전혀 없는데도 ORM 관계가 충돌하는 동기화 대상(예: 두 관계가 모두 같은 열에 쓰는 경우)에 대해 경고하던 버그를 수정했습니다.

  참고: [#4078](https://www.sqlalchemy.org/trac/ticket/4078)
- **[orm] [bug]**

  단일 상속 식별자 조건에 대한 조정이 그 조건을 바깥 쿼리에 부적절하게 다시 적용해, 단일 테이블 상속 엔티티에 대해 사용한 상관 select가 바깥 쿼리에서 올바르게 렌더링되지 않던 버그를 수정했습니다.

  참고: [#4103](https://www.sqlalchemy.org/trac/ticket/4103)

### orm declarative

- **[orm] [declarative] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")를 기반으로 하는 계층 구조의 다른 곳에서 매핑된 열이나 관계인 디스크립터가 새로 고침 작업 중에 참조되어, 해당 어트리뷰트가 매퍼 프로퍼티로 매핑되지 않았으므로 오류로 이어지던 버그를 수정했습니다. 클래스가 매퍼에 “concrete=True”를 포함하지 않으면 [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase")가 추가하는 “type” 열 같은 다른 어트리뷰트에서도 비슷한 문제가 발생할 수 있지만, 여기의 검사는 그 시나리오가 문제를 일으키는 것도 방지합니다.

  참고: [#4124](https://www.sqlalchemy.org/trac/ticket/4124)

### sql

- **[sql] [bug]**

  인수가 튜플이면 [`ColumnDefault`](../core/defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault")의 `__repr__`이 실패하던 버그를 수정했습니다. Nicolas Caniart님이 풀 리퀘스트를 제공했습니다.

  참고: [#4126](https://www.sqlalchemy.org/trac/ticket/4126)
- **[sql] [bug]**

  최근 추가된 [`ColumnOperators.any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_")와 [`ColumnOperators.all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드가 독립 함수 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 및 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")을 사용할 때와 달리 메서드로 호출하면 동작하지 않던 버그를 수정했습니다. 또한 비교적 직관적이지 않은 이 SQL 연산자들에 대한 문서 예제를 추가했습니다.

  참고: [#4093](https://www.sqlalchemy.org/trac/ticket/4093)

### postgresql

- **[postgresql] [bug]**

  [#4006](https://www.sqlalchemy.org/trac/ticket/4006)에서 이루어진 수정이 다차원 배열을 처리하지 못했으므로 COLLATE와 관련해 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 클래스를 추가로 수정했습니다.

  참고: [#4006](https://www.sqlalchemy.org/trac/ticket/4006)
- **[postgresql] [bug]**

  PostgreSQL [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 구문처럼 이미 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입인 인수를 전달하면 함수가 배열을 중첩하려 하여 `ValueError`가 발생하던 [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg") 함수의 버그를 수정했습니다.

  참고: [#4107](https://www.sqlalchemy.org/trac/ticket/4107)
- **[postgresql] [bug]**

  insert 문을 다른 문 안에서 예를 들어 `Insert.cte()`를 통해 CTE로 사용할 수 없게 하던 PostgreSQL `Insert.on_conflict_do_update()`의 버그를 수정했습니다.

  참고: [#4074](https://www.sqlalchemy.org/trac/ticket/4074)

### mysql

- **[mysql] [bug]**

  10.2 시리즈의 MariaDB 10.2.8 이하 버전이 감지되면 경고를 내보냅니다. 이들 버전에는 10.2.9에서 해결된 CHECK 제약 조건 관련 주요 문제가 있기 때문입니다.

  이 변경 이력 메시지는 SQLAlchemy 1.2.0b3와 함께 릴리스되지 않았으며 소급하여 추가되었습니다.

  참고: [#4097](https://www.sqlalchemy.org/trac/ticket/4097)
- **[mysql] [bug]**

  MySQL 5.7.20은 이제 @tx_isolation 변수를 사용하면 경고합니다. 이 경고를 방지하기 위해 이제 버전 검사를 수행하고 대신 @transaction_isolation을 사용합니다.

  참고: [#4120](https://www.sqlalchemy.org/trac/ticket/4120)
- **[mysql] [bug]**

  함수가 이제 `current_timestamp()`로 표현되는 구문 변경 때문에 MariaDB 10.2 시리즈에서 CURRENT_TIMESTAMP가 올바르게 리플렉션되지 않던 문제를 수정했습니다.

  참고: [#4096](https://www.sqlalchemy.org/trac/ticket/4096)
- **[mysql] [bug]**

  MariaDB 10.2가 이제 CHECK 제약 조건을 지원합니다(경고: [#4097](https://www.sqlalchemy.org/trac/ticket/4097)에 언급된 업스트림 문제 때문에 버전 10.2.9 이상을 사용하세요). 리플렉션은 이제 `SHOW CREATE TABLE` 출력에 이러한 CHECK 제약 조건이 있으면 이를 고려합니다.

  참고: [#4098](https://www.sqlalchemy.org/trac/ticket/4098)

### sqlite

- **[sqlite] [bug]**

  참조된 테이블이 원격 스키마에 있으면, 예를 들어 SQLite에서 ATTACH로 참조되는 원격 데이터베이스에 있으면 SQLite CHECK 제약 조건 리플렉션이 실패하던 버그를 수정했습니다.

  참고: [#4099](https://www.sqlalchemy.org/trac/ticket/4099)

### mssql

- **[mssql] [bug]**

  SQL Server용 PyODBC 방언에 ‘08S01’, ‘01002’, ‘08003’, ‘08007’, ‘08S02’, ‘08001’, ‘HYT00’, ‘HY010’을 포함한 전체 범위의 “연결 닫힘” 예외 코드를 추가했습니다. 이전에는 ‘08S01’만 다루었습니다.

  참고: [#4095](https://www.sqlalchemy.org/trac/ticket/4095)

## 1.1.14

릴리스: September 5, 2017

### orm

- **[orm] [bug]**

  [#4030](https://www.sqlalchemy.org/trac/ticket/4030)과 비슷한 맥락에서, 병합 루틴이 실제로 객체를 가져오기 직전에 그 객체가 가비지 컬렉션되면 식별 맵에서 대상 객체를 찾는 내부 검사가 오류로 이어질 수 있던 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 버그를 수정했습니다.

  참고: [#4069](https://www.sqlalchemy.org/trac/ticket/4069)
- **[orm] [bug]**

  [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션이 조인 즉시 로딩으로 로드하는 관계에서 확장된 경우 인식되지 않던 버그를 수정했습니다. 또한 이 버그로 인해 불필요한 작업이 수행되었으므로, [#3915](https://www.sqlalchemy.org/trac/ticket/3915)의 조인 즉시 로딩 개선을 보완하여 결과 집합 열의 초기 계산에서 Python 함수 호출 횟수도 20% 개선되었습니다.

  참고: [#4048](https://www.sqlalchemy.org/trac/ticket/4048)
- **[orm] [bug]**

  로드 작업 중에 객체가 부적절하게 제거되어 중복 객체 식별이 생기던 ORM 식별 맵의 경쟁 상태를 수정했습니다. 특히 객체 중복 제거를 수반하는 조인 즉시 로딩에서 발생했습니다. 이 문제는 약한 참조의 가비지 컬렉션에 특정된 것으로 PyPy 인터프리터에서만 관찰됩니다.

  참고: [#4068](https://www.sqlalchemy.org/trac/ticket/4068)
- **[orm] [bug]**

  보통 자동 증가하는 키에 대해 기본 키 어트리뷰트가 `None`으로 설정된 컬렉션의 객체들이 내부 중복 제거 과정의 일부에서 데이터베이스에 영속화된 키로 간주되어 실제로 데이터베이스에 객체가 하나만 삽입되던 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")의 버그를 수정했습니다.

  참고: [#4056](https://www.sqlalchemy.org/trac/ticket/4056)
- **[orm] [bug]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")을 연관 프록시처럼 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")에 대한 것이 아닌 어트리뷰트에 대해 사용하면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이전에는 존재하지 않는 어트리뷰트를 찾으려다 재귀 오버플로가 발생했습니다.

  참고: [#4067](https://www.sqlalchemy.org/trac/ticket/4067)

### sql

- **[sql] [bug]**

  범위의 왼쪽을 양수로, 오른쪽을 음수로 허용하여 한 범위에 같은 PRECEDING 또는 FOLLOWING 키워드를 두 개 사용할 수 있도록 윈도 함수의 범위 지정을 변경했습니다. 예를 들어 (1, 3)은 “1 FOLLOWING AND 3 FOLLOWING”입니다.

  참고: [#4053](https://www.sqlalchemy.org/trac/ticket/4053)

## 1.1.13

릴리스: August 3, 2017

### oracle

- **[oracle] [bug] [performance] [py2k]**

  [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에 대한 수정으로 발생한 성능 회귀를 수정했습니다. cx_Oracle은 버전 5.3부터 네임스페이스에서 `.UNICODE` 심볼을 제거했는데, 이것이 cx_Oracle의 “WITH_UNICODE” 모드가 무조건 켜진 것으로 해석되어, SQLAlchemy 쪽에서 모든 문자열을 무조건 유니코드로 변환하는 함수가 호출되면서 성능에 영향을 주었습니다. 실제로 cx_Oracle 작성자에 따르면 “WITH_UNICODE” 모드는 5.1부터 완전히 제거되었으므로, 비용이 큰 유니코드 변환 함수는 더 이상 필요하지 않으며 Python 2에서 cx_Oracle 5.1 이상이 감지되면 비활성화됩니다. [#3937](https://www.sqlalchemy.org/trac/ticket/3937)에서 제거되었던 “WITH_UNICODE” 모드에 대한 경고도 복원되었습니다.

  This change is also **backported** to: 1.0.19

  참고: [#4035](https://www.sqlalchemy.org/trac/ticket/4035)

## 1.1.12

릴리스: July 24, 2017

### orm

- **[orm] [bug]**

  [#4011](https://www.sqlalchemy.org/trac/ticket/4011)의 결과로 1.1.11에 추가된 검사 때문에, subqueryload 관계가 있는 엔티티를 포함한 쿼리에 엔티티가 아닌 추가 열을 더하면 실패하던 1.1.11의 회귀를 수정했습니다.

  참고: [#4033](https://www.sqlalchemy.org/trac/ticket/4033)
- **[orm] [bug]**

  [#3514](https://www.sqlalchemy.org/trac/ticket/3514)의 일부로 1.1에 추가된 JSON NULL 평가 로직이, 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 이름이 다른 ORM 매핑 어트리뷰트를 처리하지 못하던 버그를 수정했습니다.

  참고: [#4031](https://www.sqlalchemy.org/trac/ticket/4031)
- **[orm] [bug]**

  부하 상태에서 코드가 키의 존재를 가정한 뒤 가비지 컬렉션이 딕셔너리에서 키를 제거해 매우 드물게 `KeyError`가 발생하는 경쟁 상태를 막기 위해, `key in dict` 검사 다음에 그 키에 인덱스로 접근하는 `WeakInstanceDict` 안의 모든 메서드에 `KeyError` 검사를 추가했습니다.

  참고: [#4030](https://www.sqlalchemy.org/trac/ticket/4030)

### oracle

- **[oracle] [feature] [postgresql]**

  Oracle과 PostgreSQL이 이해하는 CACHE 매개변수와 Oracle이 이해하는 ORDER 매개변수를 렌더링할 수 있도록 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 새 키워드 [`Sequence.cache`](../core/defaults.md#sqlalchemy.schema.Sequence.params.cache "sqlalchemy.schema.Sequence")와 [`Sequence.order`](../core/defaults.md#sqlalchemy.schema.Sequence.params.order "sqlalchemy.schema.Sequence")를 추가했습니다. David Moore님이 풀 리퀘스트를 제공했습니다.

### tests

- **[tests] [bug] [py3k]**

  Python 3.6.2부터 적용된 컨텍스트 관리자 관련 변경과 호환되지 않던 테스트 픽스처의 문제를 수정했습니다.

  This change is also **backported** to: 1.0.18

  참고: [#4034](https://www.sqlalchemy.org/trac/ticket/4034)

## 1.1.11

릴리스: Monday, June 19, 2017

### orm

- **[orm] [bug]**

  [#2699](https://www.sqlalchemy.org/trac/ticket/2699), [#3106](https://www.sqlalchemy.org/trac/ticket/3106), [#3893](https://www.sqlalchemy.org/trac/ticket/3893)에서 수정된 일련의 문제에 이어지는 서브쿼리 즉시 로딩의 문제를 수정했습니다. 이는 조인된 상속 서브클래스에서 시작해 기본 클래스의 관계로 서브쿼리 즉시 로딩을 하면서 쿼리에 서브클래스에 대한 조건도 포함될 때 “서브쿼리”가 올바른 FROM 절을 포함하도록 하는 것과 관련됩니다. 이전 티켓들의 수정은 첫 번째 수준보다 더 깊이 로드하는 추가 subqueryload 작업을 처리하지 못했으므로, 수정을 더 일반화했습니다.

  참고: [#4011](https://www.sqlalchemy.org/trac/ticket/4011)

### sql

- **[sql] [bug]**

  구조를 순회하는 동안 [`WithinGroup`](../core/sqlelement.md#sqlalchemy.sql.expression.WithinGroup "sqlalchemy.sql.expression.WithinGroup") 구문에서 발생하던 AttributeError를 수정했습니다.

  참고: [#4012](https://www.sqlalchemy.org/trac/ticket/4012)

### postgresql

- **[postgresql] [bug]**

  1.1.8에서 출시된 PostgreSQL 버전 문자열 “10devel”을 올바르게 처리하는 수정에 이어, “10beta1” 형식의 버전 문자열을 처리하도록 정규 표현식을 추가로 보강했습니다. PostgreSQL은 이제 이 정보를 얻는 더 나은 방법을 제공하지만, 오래된 PostgreSQL 데이터베이스나 대체 PostgreSQL 데이터베이스와의 호환성 위험을 최소화하기 위해 적어도 1.1.x까지는 정규 표현식을 유지합니다.

  참고: [#4005](https://www.sqlalchemy.org/trac/ticket/4005)
- **[postgresql] [bug]**

  콜레이션이 있는 문자열 타입과 함께 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 사용하면 CREATE TABLE 안에서 올바른 구문을 생성하지 못하던 버그를 수정했습니다.

  참고: [#4006](https://www.sqlalchemy.org/trac/ticket/4006)

### mysql

- **[mysql] [bug]**

  MySQL 5.7은 “SHOW VARIABLES” 명령에 대한 권한 제한을 도입했습니다. MySQL 방언은 이제 특히 SQL_MODE의 초기 조회에서 SHOW가 행을 반환하지 않는 경우를 처리하며, 행이 존재할 수 있도록 사용자 권한을 수정해야 한다는 경고를 내보냅니다.

  참고: [#4007](https://www.sqlalchemy.org/trac/ticket/4007)

### mssql

- **[mssql] [bug]**

  Azure 데이터 웨어하우스를 사용할 때 SQL Server 트랜잭션 격리 수준을 다른 뷰에서 가져와야 하던 버그를 수정했습니다. 이제 두 뷰 모두에 대해 쿼리를 시도하고, 그래도 계속 실패하면 새 SQL Server 버전에서 향후 임의의 API 변경에 대해 최선의 복원력을 제공하기 위해 무조건 NotImplemented를 발생시킵니다.

  참고: [#3994](https://www.sqlalchemy.org/trac/ticket/3994)
- **[mssql] [bug]**

  이 타입을 포함하는 리플렉션된 테이블을 CREATE TABLE로 다시 렌더링할 수 있도록 SQL Server 방언에 자리표시자 타입 [`XML`](../dialects/mssql.md#sqlalchemy.dialects.mssql.XML "sqlalchemy.dialects.mssql.XML")을 추가했습니다. 이 타입에는 특별한 왕복 동작이 없으며 현재 추가 한정 인수도 지원하지 않습니다.

  참고: [#3973](https://www.sqlalchemy.org/trac/ticket/3973)

### oracle

- **[oracle] [bug]**

  DBAPI 버전 6.0b1 이상을 사용하는 경우 cx_Oracle에 대한 2단계 트랜잭션 지원이 완전히 제거되었습니다. 역사적으로 2단계 기능은 cx_Oracle 5.x에서 어차피 사용할 수 있었던 적이 없으며, cx_Oracle 6.x는 이 기능이 의존하던 연결 수준 “twophase” 플래그를 제거했습니다.

  참고: [#3997](https://www.sqlalchemy.org/trac/ticket/3997)

## 1.1.10

릴리스: Friday, May 19, 2017

### orm

- **[orm] [bug]**

  ”delete-orphan”(다른 것도 마찬가지) 같은 캐스케이드가 상속 관계에서 서브클래스에 로컬인 관계에 연결된 객체를 찾지 못해 작업이 수행되지 않던 버그를 수정했습니다.

  참고: [#3986](https://www.sqlalchemy.org/trac/ticket/3986)

### schema

- **[schema] [bug]**

  ”로컬” 열과 “원격” 열의 수가 일치하지 않게 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체를 생성하면 이제 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 그렇지 않으면 제약 조건의 내부 상태가 잘못됩니다. 이는 방언의 리플렉션 과정이 외래 키 제약 조건에 대해 일치하지 않는 열 집합을 생성하는 조건에도 영향을 줍니다.

  참고: [#3949](https://www.sqlalchemy.org/trac/ticket/3949)

### postgresql

- **[postgresql] [bug]**

  GRANT, REVOKE 키워드에 대한 “자동 커밋” 지원을 추가했습니다. Jacob Hayes님이 풀 리퀘스트를 제공했습니다.

### mysql

- **[mysql] [bug]**

  매개변수와 함께 사용하는 데 방해가 되던, 오래되고 불필요한 MySQL 함수 UTC_TIMESTAMP의 가로채기를 제거했습니다.

  참고: [#3966](https://www.sqlalchemy.org/trac/ticket/3966)
- **[mysql] [bug]**

  CREATE TABLE을 렌더링할 때 PARTITION 옵션과 함께 테이블 옵션을 렌더링하는 것과 관련된 MySQL 방언의 버그를 수정했습니다. PARTITION 관련 옵션은 테이블 옵션 뒤에 와야 하는데 이전에는 이 순서가 강제되지 않았습니다.

  참고: [#3961](https://www.sqlalchemy.org/trac/ticket/3961)

### oracle

- **[oracle] [bug]**

  cx_Oracle 버전 6.0b1에서 “b” 문자 때문에 버전 문자열 파싱이 실패하던 cx_Oracle 방언의 버그를 수정했습니다. 버전 문자열 파싱은 이제 단순한 분할이 아니라 정규 표현식으로 이루어집니다.

  참고: [#3975](https://www.sqlalchemy.org/trac/ticket/3975)

### misc

- **[bug] [ext]**

  선언적 클래스가 가비지 컬렉션되는 동안 새로운 automap prepare() 작업이 동시에 일어나면서 매우 드물게 gc 이후 아직 완전히 처리되지 않은 weakref를 만나는 경우, “None”을 클래스로 테스트하지 않도록 보호했습니다.

  참고: [#3980](https://www.sqlalchemy.org/trac/ticket/3980)

## 1.1.9

릴리스: April 4, 2017

### sql

- **[sql] [bug]**

  [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")를 기반으로 하는 표현식의 “오른쪽 항” 평가를 기반 타입의 “오른쪽 항” 규칙을 따르도록 조정한 것 때문에, 바인드 수준 규칙을 표현식의 인수에 적용할 수 있도록 왼쪽 항의 타입을 오른쪽으로 직접 *전달해야 하는* 경우에 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 타입이 부적절하게 사라지던, [#3859](https://www.sqlalchemy.org/trac/ticket/3859)로 인한 1.1.5의 회귀를 수정했습니다.

  참고: [#3952](https://www.sqlalchemy.org/trac/ticket/3952)
- **[sql] [bug] [postgresql]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 객체 사용을 마칠 때까지 “자동 닫기” 단계를 무조건 지연하도록 `ResultProxy`의 동작 방식을 변경했습니다. RETURNING이 있는 PostgreSQL ON CONFLICT가 행을 반환하지 않는 경우, 이전에는 존재하지 않던 이 사용 사례에서 자동 닫기가 일어나, INSERT/UPDATE/DELETE 시 무조건 일어나는 일반적인 자동 커밋 동작이 실패하고 있었습니다.

  참고: [#3955](https://www.sqlalchemy.org/trac/ticket/3955)

### misc

- **[bug] [ext]**

  매핑에 [`column_property`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")도 포함되어 있으면 “스키마 타입”이나 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 경우 열 타입 정보를 더 깊이 탐색하는 과정에서 어트리뷰트 오류가 발생하던, [#3950](https://www.sqlalchemy.org/trac/ticket/3950)으로 인해 1.1.8에서 발생한 회귀를 수정했습니다.

  참고: [#3956](https://www.sqlalchemy.org/trac/ticket/3956)

## 1.1.8

릴리스: March 31, 2017

### postgresql

- **[postgresql] [bug]**

  ”PostgreSQL 10devel” 같은 개발 버전의 PostgreSQL 버전 문자열을 파싱하는 지원을 추가했습니다. Sean McCully님이 풀 리퀘스트를 제공했습니다.

### misc

- **[bug] [ext]**

  [`Mutable.as_mutable()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable") 메서드가 `TypeEngine.copy()`로 복사된 타입을 추적하지 않던 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable")의 버그를 수정했습니다. [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스가 이제 [`SchemaEventTarget`](../core/events.md#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")의 서브클래스이고, 이는 무엇보다 부모 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 복사될 때 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입도 복사해야 함을 나타내므로, 1.0과 비교해 1.1에서 회귀가 더 두드러졌습니다. 이러한 복사는 믹스인이나 추상 클래스와 함께 선언적 방식을 사용할 때 흔합니다.

  참고: [#3950](https://www.sqlalchemy.org/trac/ticket/3950)
- **[bug] [ext]**

  `Result.count()` 메서드에 바인드 매개변수(예: 보통 [`Query.params()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.params "sqlalchemy.orm.Query.params")로 설정하는 것)에 대한 지원을 추가했습니다. 이전에는 매개변수 지원이 누락되어 있었습니다. Pat Deegan님이 풀 리퀘스트를 제공했습니다.

## 1.1.7

릴리스: March 27, 2017

### orm

- **[orm] [feature]**

  이제 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문을 `Query.select_entity_from()` 메서드에 전달할 수 있습니다. 엔티티는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문이 나타내는 selectable에서 가져옵니다. 이로써 [`aliased.adapt_on_names`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.adapt_on_names "sqlalchemy.orm.aliased") 같은 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 특수 옵션을 `Query.select_entity_from()`과 함께 사용할 수 있습니다.

  참고: [#3933](https://www.sqlalchemy.org/trac/ticket/3933)
- **[orm] [bug]**

  [#3915](https://www.sqlalchemy.org/trac/ticket/3915)로 추가된 캐싱의 결과로 스레드 환경에서 발생할 수 있던 경쟁 상태를 수정했습니다. `Column` 객체의 내부 컬렉션이 별칭 객체에서 부적절하게 재생성되어, 조인 즉시 로더가 SQL을 렌더링하고 결과를 수집하려 할 때 혼란을 일으켜 어트리뷰트 오류를 발생시킬 수 있었습니다. 이제 별칭 객체를 캐시하고 스레드 간에 공유하기 전에 컬렉션을 미리 생성합니다.

  참고: [#3947](https://www.sqlalchemy.org/trac/ticket/3947)

### engine

- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 “자동 롤백” 기능 자체가 예외를 발생시킬 때 Py2K에서 “원인” 예외에 대해 경고하는 예외 핸들러를 추가했습니다. Py3K에서는 인터프리터가 두 예외를 하나가 다른 것을 처리하는 도중에 발생한 것으로 자연스럽게 보고합니다. 이는 1.0.12에서 [#2696](https://www.sqlalchemy.org/trac/ticket/2696)의 일부로 마지막으로 다루었던 롤백 실패 처리 변경 시리즈를 이어가는 것입니다.

  참고: [#3946](https://www.sqlalchemy.org/trac/ticket/3946)

### sql

- **[sql] [bug] [postgresql]**

  [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")와 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 객체가 서로 호환되도록 하는 지원을 추가했습니다. 즉, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 같은 타입에 대해 변형을 생성할 수 있으며, 제약 조건 및/또는 데이터베이스별 타입 객체를 생성하라는 지시가 변형의 방언 매핑에 따라 올바르게 전파됩니다.

  참고: [#2892](https://www.sqlalchemy.org/trac/ticket/2892)
- **[sql] [bug]**

  세이브포인트의 문자열 식별자가 식별자 따옴표 딕셔너리에 캐시되던 컴파일러의 버그를 수정했습니다. 이 식별자는 임의적이므로, 단일 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 세이브포인트를 무한정 사용하거나 세이브포인트 절 구문을 무한한 수의 세이브포인트 이름과 함께 직접 사용하면 작은 메모리 누수가 발생할 수 있었습니다. 일반적으로 “1”부터 시작하는 단순한 카운터로 세이브포인트 이름을 렌더링하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 폐기되기 전까지 트랜잭션 단위나 고정된 수의 트랜잭션 단위로 사용되므로, 이 메모리 누수는 대다수의 경우에 영향을 주지 **않습니다**.

  참고: [#3931](https://www.sqlalchemy.org/trac/ticket/3931)
- **[sql] [bug]**

  변환된 스키마 이름이 열 표현식과 함께 렌더링될 때 별칭 이름 기준으로 호출되던 새 “스키마 변환” 기능의 버그를 수정했습니다. 이는 원본 변환 이름이 “None”일 때만 발생했습니다. “스키마 변환” 기능은 이제 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 서브클래스, 즉 데이터베이스에서 DDL로 생성할 수 있는 구조에 해당하는 객체에만 적용됩니다.

  참고: [#3924](https://www.sqlalchemy.org/trac/ticket/3924)

### oracle

- **[oracle] [bug]**

  cx_Oracle의 WITH_UNICODE 모드에 대한 수정입니다. 이제 cx_Oracle 5.3이 빌드에서 이 플래그를 켜진 상태로 하드코딩하는 것으로 보여 드러난 문제로, 이 모드를 사용하는 내부 메서드가 올바른 시그니처를 사용하지 않고 있었습니다.

  This change is also **backported** to: 1.0.18

  참고: [#3937](https://www.sqlalchemy.org/trac/ticket/3937)

## 1.1.6

릴리스: February 28, 2017

### orm

- **[orm] [bug]**

  추상화 증가의 결과로 이전 버전부터 쌓여 온, 조인 즉시 로더 쿼리 구성 시스템의 오랫동안 방치된 일부 성능 문제를 다루었습니다. 매번 많은 열 조회 오버헤드를 일으키던 쿼리별 임시 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체의 사용은, 조인 즉시 로딩 호출 간에 재사용되는 작은 [`AliasedClass`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass") 객체 풀을 사용하는 캐시 방식으로 대체되었습니다. 즉시 조인 경로 구성과 관련된 일부 동작 방식도 최적화되었습니다. 최악의 조인 로더 시나리오에서 처음부터 끝까지의 쿼리 구성 + 단일 행 조회 테스트의 호출 횟수가 1.1.5 대비 약 60%, 0.8.6 대비 42% 줄었습니다.

  참고: [#3915](https://www.sqlalchemy.org/trac/ticket/3915)
- **[orm] [bug]**

  ”eager_defaults” 기능에서, 객체에 설정되지 않았지만 서버 기본값도 지정되지 않은 어트리뷰트에 해당하여 ORM이 명시적으로 NULL을 삽입한 열 값에 대해, 그리고 서버 onupdate가 설정되지 않은, 업데이트 시 만료된 어트리뷰트에 대해 불필요한 SELECT를 내보내던 큰 비효율을 수정했습니다. 이 열들은 eager_defaults가 사용하려는 RETURNING의 일부가 아니므로 사후 SELECT도 해서는 안 됩니다.

  참고: [#3909](https://www.sqlalchemy.org/trac/ticket/3909)
- **[orm] [bug]**

  단일 테이블 상속과 함께 사용하는 매퍼 eager_defaults 플래그와 관련된 밀접한 두 버그를 수정했습니다. 하나는 eager defaults 조회 중에 eager defaults 로직이 매퍼의 “exclude_properties” 목록(단일 테이블 상속에서 Declarative가 사용)에 있는 열에 의도치 않게 접근하려 하던 버그이고, 다른 하나는 기본값을 가져오기 위해 행 전체를 로드할 때 올바른 상속 매퍼를 사용하지 못하던 버그입니다.

  참고: [#3908](https://www.sqlalchemy.org/trac/ticket/3908)
- **[orm] [bug]**

  [#3106](https://www.sqlalchemy.org/trac/ticket/3106)의 결과로 0.9.7에서 처음 도입된, 별칭 엔티티에 대한 일부 형태의 다단계 subqueryload에서 가장 안쪽 서브쿼리에 불필요한 추가 FROM 엔티티가 있는 잘못된 쿼리를 일으키던 버그를 수정했습니다.

  참고: [#3893](https://www.sqlalchemy.org/trac/ticket/3893)

### orm declarative

- **[orm] [declarative] [bug]**

  단일 테이블 상속 서브클래스에 로컬인 열이 기본 클래스의 다른 파생 클래스에 어트리뷰트로 나타나지 않도록 하는 declarative의 “자동 제외” 기능이, 기본 클래스에서 여러 수준으로 서브클래싱한 경우에는 적용되지 않던 버그를 수정했습니다.

  참고: [#3895](https://www.sqlalchemy.org/trac/ticket/3895)

### sql

- **[sql] [bug]**

  [`DDLEvents.column_reflect()`](../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트가 새 열의 “default” 값으로, 일반적인 트리거 기본값을 나타내는 [`FetchedValue`](../core/defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue") 객체나 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문 같은 텍스트가 아닌 표현식을 전달하는 것을 허용하지 않던 버그를 수정했습니다. 이와 관련해 문서도 명확히 했습니다.

  참고: [#3905](https://www.sqlalchemy.org/trac/ticket/3905)

### postgresql

- **[postgresql] [bug]**

  명시적 트랜잭션 없이 연결이나 엔진을 통해 호출할 때 자동 커밋되도록 PostgreSQL 문 “IMPORT FOREIGN SCHEMA”, “REFRESH MATERIALIZED VIEW”에 대한 정규 표현식을 추가했습니다. Frazer McLean님과 Paweł Stiasny님이 풀 리퀘스트를 제공했습니다.

  참고: [#3804](https://www.sqlalchemy.org/trac/ticket/3804)
- **[postgresql] [bug]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 같은 작업 중에 “whereclause”와 “using” 매개변수가 복사되지 않던 PostgreSQL [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint")의 버그를 수정했습니다.

  참고: [#3900](https://www.sqlalchemy.org/trac/ticket/3900)

### mysql

- **[mysql] [bug]**

  올바르게 따옴표로 묶을 수 있도록 MySQL 방언에 새로운 MySQL 8.0 예약어를 추가했습니다. Hanno Schlichting님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  SQL Server 2005 이전에는 필요한 시스템 뷰를 사용할 수 없으므로, 첫 연결 시 호출되는 “get_isolation_level” 기능에 SQL Server 버전 2000에서는 건너뛰도록 하는 버전 검사를 추가했습니다.

  참고: [#3898](https://www.sqlalchemy.org/trac/ticket/3898)

### misc

- **[feature] [ext]**

  ”베이크된” 쿼리 시스템에 `Result.scalar()`와 `Result.count()`를 추가했습니다.

  참고: [#3896](https://www.sqlalchemy.org/trac/ticket/3896)
- **[bug] [ext]**

  그 자체가 다른 프로퍼티를 참조하는 프로퍼티를 설정하면 실패하던 새 [`sqlalchemy.ext.indexable`](../orm/extensions/indexable.md#module-sqlalchemy.ext.indexable "sqlalchemy.ext.indexable") 확장의 버그를 수정했습니다.

  참고: [#3901](https://www.sqlalchemy.org/trac/ticket/3901)

## 1.1.5

릴리스: January 17, 2017

### orm

- **[orm] [bug]**

  다형성 상속도 함께 사용 중일 때 여러 엔티티에 대한 조인 즉시 로딩에서 “‘NoneType’ object has no attribute ‘isa’” 오류가 발생하던 버그를 수정했습니다. 이 문제는 [#3611](https://www.sqlalchemy.org/trac/ticket/3611)에 대한 수정으로 생긴 것입니다.

  This change is also **backported** to: 1.0.17

  참고: [#3884](https://www.sqlalchemy.org/trac/ticket/3884)
- **[orm] [bug]**

  ”기존” 행으로 만난 객체, 예를 들어 같은 쿼리의 다른 경로에서 이미 로드된 객체가, 이 로딩을 지정한 로드되지 않은 어트리뷰트에 대해 서브쿼리 로더를 호출하지 않던 서브쿼리 로딩의 버그를 수정했습니다. 이 문제는 조인 로딩에서의 비슷한 문제를 다룬 [#3431](https://www.sqlalchemy.org/trac/ticket/3431), [#3811](https://www.sqlalchemy.org/trac/ticket/3811)과 같은 영역에 있습니다.

  참고: [#3854](https://www.sqlalchemy.org/trac/ticket/3854)
- **[orm] [bug]**

  이제 [`Session.no_autoflush`](../orm/session_api.md#sqlalchemy.orm.Session.no_autoflush "sqlalchemy.orm.Session.no_autoflush") 컨텍스트 관리자는 자동 플러시 플래그가 “finally” 블록 안에서 재설정되도록 하여, 블록 안에서 예외가 발생해도 상태가 적절히 재설정됩니다. Emin Arakelian님이 풀 리퀘스트를 제공했습니다.
- **[orm] [bug]**

  [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 구문을 선택 조건으로 사용한 경우 단일 테이블 상속 쿼리 조건이 쿼리에 삽입되지 않던 버그를 수정했습니다.

  참고: [#3874](https://www.sqlalchemy.org/trac/ticket/3874)
- **[orm] [bug]**

  [#3177](https://www.sqlalchemy.org/trac/ticket/3177)과 관련된 버그를 수정했습니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 내보내는 UNION이나 다른 집합 연산이, “단일 상속” 조건이 이제 안쪽 서브쿼리에 이미 있을 것으로 예상되는데도 이 조건을 union 바깥에 적용하던(그리고 잘못된 selectable을 참조하던) 문제입니다. 이제 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대해 union()이나 다른 집합 연산이 호출되면 `Query.from_self()`와 같은 방식으로 단일 상속 조건이 생략됩니다.

  참고: [#3856](https://www.sqlalchemy.org/trac/ticket/3856)

### examples

- **[examples] [bug]**

  versioned_history 예제의 두 가지 문제를 수정했습니다. 하나는 자동 증가가 있는 복합 기본 키에 관한 1.1의 새로운 오류를 피하기 위해 히스토리 테이블에 이제 autoincrement=False가 지정되는 것이고, 다른 하나는 SQLite에서 일부 행이 삭제되더라도 테이블의 수명 동안 고유 식별자가 사용되도록 이제 sqlite_autoincrement 플래그를 사용하는 것입니다. Carlos García Montoro님이 풀 리퀘스트를 제공했습니다.

  참고: [#3872](https://www.sqlalchemy.org/trac/ticket/3872)

### engine

- **[engine] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 리플렉션의 “extend_existing” 옵션을 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")와 함께 사용하면(automap 확장이 하는 것처럼), 테이블이 외래 키 경로와 직접 경로 모두에서 리플렉션되기 때문에 인덱스와 제약 조건이 중복되었습니다. 이런 방식의 이중 리플렉션을 방지하기 위해 이제 새 중복 제거 집합이 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 과정 안에서 전달됩니다.

  참고: [#3861](https://www.sqlalchemy.org/trac/ticket/3861)

### sql

- **[sql] [bug]**

  [#1068](https://www.sqlalchemy.org/trac/ticket/1068)을 통해 0.9에서 처음 도입된, order_by(<some Label()>)가 이름만을 기준으로 레이블 이름으로 정렬하던 버그를 수정했습니다. 즉, 레이블이 지정된 표현식이 selectable에 암시적으로든 명시적으로든 존재하는 표현식과 전혀 같지 않더라도 그렇게 정렬했습니다. 레이블로 정렬하는 로직은 이제 레이블 이름으로 정렬하기 전에 레이블이 지정된 표현식이 그 이름으로 해석되는 표현식과 관련되어 있는지 확인합니다. 또한 이름은 단순한 열 이름이 아니라, 표현식의 다른 곳에 명시적으로 있는 실제 레이블로 해석되어야 합니다. 이 로직은 목적이 약간 다른 order by(텍스트 이름) 기능과 신중하게 분리되어 있습니다.

  참고: [#3882](https://www.sqlalchemy.org/trac/ticket/3882)
- **[sql] [bug]**

  `any_`와 `all_` 함수의 철자 오류 때문에 sqlalchemy.sql.expression에서 `import *`가 동작하지 않던 1.1의 회귀를 수정했습니다.

  참고: [#3878](https://www.sqlalchemy.org/trac/ticket/3878)
- **[sql] [bug]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")의 “could not reflect” 예외에 포함된 엔진 URL이 이제 비밀번호를 숨깁니다. 또한 `TLEngine`의 `__repr__`도 이제 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")처럼 동작하여 URL 비밀번호를 숨깁니다. Valery Yundin님이 풀 리퀘스트를 제공했습니다.
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에서 상속된 “오른쪽 항 강제 변환” 로직이 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")의 기본 타입이 할 일 대신 오른쪽 항을 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 자체로 강제 변환하던 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")의 문제를 수정했습니다. [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant")의 경우 타입이 대부분 기본 타입처럼 동작하기를 원하므로, 이제 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 기본 로직을 재정의해 감싸인 기반 타입의 로직으로 대체합니다. 현재는 주로 JSON과 관련이 있습니다.

  참고: [#3859](https://www.sqlalchemy.org/trac/ticket/3859)
- **[sql] [bg]**

  ”다중 값” 기능에서 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구문이 literal_binds 컴파일러 플래그를 반영하지 않던 버그를 수정했습니다. 이제 이후 값들도 리터럴로 렌더링됩니다.

  참고: [#3880](https://www.sqlalchemy.org/trac/ticket/3880)

### postgresql

- **[postgresql] [bug]**

  UPDATE 절의 “set” 값이 타입 수준 처리를 거치지 않던 새 “ON CONFLICT DO UPDATE” 기능의 버그를 수정했습니다. 일반적으로 이 처리는 사용자 정의 타입 수준 변환과 JSON 데이터 타입에 필요한 변환 같은 방언 필수 변환을 모두 다루기 위해 적용됩니다. 또한 `set_` 딕셔너리의 키는 열 이름과 다르다면 열의 “key”와 일치해야 함을 명확히 했습니다. 열 키와 일치하지 않는 나머지 열 이름에 대해서는 경고가 발생하며, 호환성을 위해 이들은 이전과 같이 내보냅니다.

  참고: [#3888](https://www.sqlalchemy.org/trac/ticket/3888)
- **[postgresql] [bug]**

  [`TIME`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TIME "sqlalchemy.dialects.postgresql.TIME")과 [`TIMESTAMP`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TIMESTAMP "sqlalchemy.dialects.postgresql.TIMESTAMP") 데이터 타입은 이제 “precision”을 0으로 설정하는 것을 지원합니다. 이전에는 0이 무시되었습니다. Ionuț Ciocîrlan님이 풀 리퀘스트를 제공했습니다.

### mysql

- **[mysql] [feature]**

  ”FULLTEXT” 같은 MySQL 전용 접두사를 지정할 수 있게 하는, [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구문이 지원하는 새 매개변수 `mysql_prefix`를 추가했습니다. Joseph Schorr님이 풀 리퀘스트를 제공했습니다.
- **[mysql] [bug]**

  MySQL 방언은 이제 리플렉션된 열에 “COMMENT” 키워드가 있어도 경고하지 않습니다. 다만 주석은 아직 리플렉션되지 않으며, 이는 향후 릴리스의 로드맵에 있습니다. Lele Long님이 풀 리퀘스트를 제공했습니다.

  참고: [#3867](https://www.sqlalchemy.org/trac/ticket/3867)

### mssql

- **[mssql] [bug]**

  SQL Server 방언이 INSERT from SELECT에 대해 마지막 행 식별자를 선택하려 하여 SELECT에 행이 없는 경우 실패하던 버그를 수정했습니다. 이러한 문에서는 마지막 기본 키를 가져오지 않아야 함을 나타내도록 inline 플래그가 True로 설정됩니다.

  참고: [#3876](https://www.sqlalchemy.org/trac/ticket/3876)

### oracle

- **[oracle] [bug] [postgresql]**

  원본 테이블에 자동 증가하는 Sequence가 포함된 INSERT from SELECT가 올바르게 컴파일되지 않던 버그를 수정했습니다.

  참고: [#3877](https://www.sqlalchemy.org/trac/ticket/3877)
- **[oracle] [bug]**

  Oracle 9.2의 ALL_TABLES 쿼리에 “COMPRESSION” 키워드가 사용되던 버그를 수정했습니다. Oracle 문서에는 테이블 압축이 9i에서 도입되었다고 되어 있지만 실제 열은 10.1까지 존재하지 않습니다.

  참고: [#3875](https://www.sqlalchemy.org/trac/ticket/3875)

### misc

- **[bug] [py3k]**

  ’r’ 수정자가 없는 이스케이프 문자열과 관련된 Python 3.6 DeprecationWarning을 수정하고, Python 3.6에 대한 테스트 커버리지를 추가했습니다.

  This change is also **backported** to: 1.0.17

  참고: [#3886](https://www.sqlalchemy.org/trac/ticket/3886)
- **[bug] [firebird]**

  따옴표로 묶인 소문자 Oracle 이름에 대한 수정을 Firebird로 이식하여, 테이블 이름이 get_table_names() 검사 함수에서 온 경우를 포함해 소문자로 따옴표 처리된 테이블 이름을 제대로 리플렉션할 수 있습니다.

  참고: [#3548](https://www.sqlalchemy.org/trac/ticket/3548)

## 1.1.4

릴리스: November 15, 2016

### orm

- **[orm] [bug]**

  [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings")에서 다른 이름이 지정된 기본 키 어트리뷰트가 UPDATE 문에 제대로 추적되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3849](https://www.sqlalchemy.org/trac/ticket/3849)
- **[orm] [bug]**

  `Session.bulk_save()`에서 버전 id 카운터를 구현하는 매핑과 함께 사용할 때 UPDATE가 올바르게 동작하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3781](https://www.sqlalchemy.org/trac/ticket/3781)
- **[orm] [bug]**

  [`Mapper.attrs`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs"), [`Mapper.all_orm_descriptors`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors") 및 기타 파생 어트리뷰트가, 이 접근자가 처음 호출된 뒤에 매퍼 프로퍼티나 다른 ORM 구성 요소가 매퍼/클래스에 추가되었을 때 갱신되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3778](https://www.sqlalchemy.org/trac/ticket/3778)
- **[orm] [bug]**

  pickle이나 deepcopy 중 역직렬화가 ORM 컬렉션의 모든 어트리뷰트를 설정하지 못해 이후 변경 작업이 실패하던, [#3457](https://www.sqlalchemy.org/trac/ticket/3457)로 인한 컬렉션의 회귀를 수정했습니다.

  참고: [#3852](https://www.sqlalchemy.org/trac/ticket/3852)
- **[orm] [bug]**

  ”noload” 관계 로딩 전략이 backref 및/또는 back_populates 옵션을 무시하게 하던 오래된 버그를 수정했습니다.

  참고: [#3845](https://www.sqlalchemy.org/trac/ticket/3845)

### engine

- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 오래전부터 깨져 있던 “default_schema_name()” 메서드를 제거했습니다. 이 메서드는 매우 오래된 버전에서 남은 것으로 동작하지 않았습니다(예를 들어 예외를 발생시켰습니다). Benjamin Dopplinger님이 풀 리퀘스트를 제공했습니다.

### sql

- **[sql] [bug]**

  자동 증가 설정이 없는 삽입 시의 기본 키에 대해 새로 추가된 경고([#3216](https://www.sqlalchemy.org/trac/ticket/3216) 참고)가 소문자 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구문에 대해 호출될 때 올바르게 발생하지 않던 버그를 수정했습니다.

  참고: [#3842](https://www.sqlalchemy.org/trac/ticket/3842)

### postgresql

- **[postgresql] [bug]**

  [#3807](https://www.sqlalchemy.org/trac/ticket/3807)(버전 1.1.0)의 수정으로 인한 회귀를 수정했습니다. 이 수정에서는 PostgreSQL ON CONFLICT의 DO UPDATE 부분의 WHERE 절에서 테이블 이름이 한정되도록 했지만, 실제 ON CONFLICT 자체의 WHERE 절에는 테이블 이름을 넣을 수 *없습니다*. 이는 잘못된 가정이었으므로 [#3807](https://www.sqlalchemy.org/trac/ticket/3807) 변경의 해당 부분을 되돌렸습니다.

  참고: [#3807](https://www.sqlalchemy.org/trac/ticket/3807), [#3846](https://www.sqlalchemy.org/trac/ticket/3846)

### mysql

- **[mysql] [feature]**

  mysqlclient와 pymysql 방언에 서버 측 커서 지원을 추가했습니다. 이 기능은 PostgreSQL의 psycopg2에서와 같은 방식으로 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 플래그와 `server_side_cursors=True` 방언 인수를 통해 사용할 수 있습니다. Roman Podoliaka님이 풀 리퀘스트를 제공했습니다.
- **[mysql] [bug]**

  MySQL의 네이티브 ENUM 타입은 유효하지 않은 임의의 값을 보내는 것을 지원하며, 그에 대한 응답으로 빈 문자열을 반환합니다. 이 빈 문자열이 유효하지 않은 값으로 거부되지 않고 애플리케이션에 반환되도록, ENUM의 MySQL 구현에 “빈 문자열을 반환하는지” 확인하는 하드코딩된 규칙이 추가되었습니다. MySQL enum이 값을 객체에 연결하는 경우에도 여전히 빈 문자열을 돌려받습니다.

  참고: [#3841](https://www.sqlalchemy.org/trac/ticket/3841)

### sqlite

- **[sqlite] [bug]**

  추가 암호화 인수를 적절히 지원하도록 pysqlcipher 방언의 PRAGMA 지시문에 따옴표를 추가했습니다. Kevin Jurczyk님이 풀 리퀘스트를 제공했습니다.
- **[sqlite] [bug] [py3k]**

  pysqlcipher 방언을 사용할 때 pysqlcipher3 DBAPI에 대한 선택적 임포트를 추가했습니다. Python 2 전용 pysqlcipher DBAPI가 없으면 이 패키지를 임포트하려고 시도합니다. Kevin Jurczyk님이 풀 리퀘스트를 제공했습니다.

### mssql

- **[mssql] [bug]**

  pyodbc 방언(및 대부분 동작하지 않는 adodbapi 방언)에서 비밀번호나 사용자 이름 필드에 있는 세미콜론이 다른 토큰의 구분자로 해석될 수 있던 버그를 수정했습니다. 이제 세미콜론이 있으면 값이 따옴표로 묶입니다.

  This change is also **backported** to: 1.0.16

  참고: [#3762](https://www.sqlalchemy.org/trac/ticket/3762)

## 1.1.3

릴리스: October 27, 2016

### orm

- **[orm] [bug]**

  [#2677](https://www.sqlalchemy.org/trac/ticket/2677)로 인한 회귀를 수정했습니다. 해당 세션에서 이미 삭제된 것으로 플러시된 객체에 대해 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 호출하면 식별 맵에 객체를 설정하지 못하거나 객체를 거부하지 못해, 객체가 작업 단위가 수용하지 않는 상태에 있게 되어 플러시 오류가 발생했습니다. 이 경우 1.1 이전의 동작이 복원되었습니다. 즉, DELETE 문을 다시 시도하도록 객체를 식별 맵에 다시 넣으며, (행이 세션 밖에서 복원되지 않은 한) 예상 행 수가 일치하지 않았다는 경고가 발생합니다.

  참고: [#3839](https://www.sqlalchemy.org/trac/ticket/3839)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 매핑된 엔티티 전체가 아니라 일련의 매핑된 열에 대한 것이면 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 등 일부 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 메서드가 실패하던 회귀를 수정했습니다.

  참고: [#3836](https://www.sqlalchemy.org/trac/ticket/3836)

### sql

- **[sql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 새로운 값 변환 및 유효성 검사 기능과 관련해, 문자열 연결에서 enum 객체를 사용하면 전체 표현식의 타입으로 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입이 유지되어 조회가 누락되던 버그를 수정했습니다. [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입 열에 대한 문자열 연결은 이제 표현식 자체의 데이터 타입으로 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")을 사용합니다.

  참고: [#3833](https://www.sqlalchemy.org/trac/ticket/3833)
- **[sql] [bug]**

  [#2919](https://www.sqlalchemy.org/trac/ticket/2919)의 부작용으로 발생한 회귀를 수정했습니다. 사용자 정의 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 (그 구현이 아니라) 그 자체로 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")의 인스턴스이기도 한 덜 일반적인 경우에, 타입 자체에 대한 열 연결 이벤트가 건너뛰어졌습니다.

  참고: [#3832](https://www.sqlalchemy.org/trac/ticket/3832)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 테이블 리플렉션은 기본값이 정수를 생성하는 시퀀스와 관련되어 있더라도, [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 데이터 타입이 아닌 기본 키 열을 리플렉션할 때 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 플래그를 False로 설정합니다. 열을 SERIAL로 생성한 뒤 데이터 타입을 변경하면 이런 일이 발생할 수 있습니다. 1.1 시리즈에서 autoincrement 플래그는 데이터 타입이 정수 친화성인 경우에만 True가 될 수 있습니다.

  참고: [#3835](https://www.sqlalchemy.org/trac/ticket/3835)

## 1.1.2

릴리스: October 17, 2016

### orm

- **[orm] [bug]**

  [#1495](https://www.sqlalchemy.org/trac/ticket/1495)에서 처음 추가된, 다대일 지연 로더의 반대편에 있는 조인 컬렉션 즉시 로더를 비활성화하는 규칙과 관련해, 부모 객체에 다른 지연 로더에 묶인 쿼리 옵션이 연결되어 있으면 규칙이 실패하던 버그를 수정했습니다.

  참고: [#3824](https://www.sqlalchemy.org/trac/ticket/3824)
- **[orm] [bug]**

  자기 참조 즉시 로딩 때문에 엔티티가 행 안의 여러 위치에 존재하는, [#3431](https://www.sqlalchemy.org/trac/ticket/3431), [#3811](https://www.sqlalchemy.org/trac/ticket/3811)과 비슷한 유형의 자기 참조 엔티티 지연 열 로딩 문제를 수정했습니다. 지연 로더가 경로 중 하나에만 적용되는 경우, 이제 행 순서와 관계없이 해당 엔티티에 대해 “존재하는” 열 로더가 지연된 미로드를 재정의합니다.

  참고: [#3822](https://www.sqlalchemy.org/trac/ticket/3822)

### sql

- **[sql] [bug]**

  기본 콜러블이 `functools.partial`이나 `__module__` 어트리뷰트가 없는 다른 객체인 경우 `__module__`에 대해 어트리뷰트 오류가 발생하던, sql [`DefaultGenerator`](../core/defaults.md#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator") 객체의 “콜러블 감싸기” 기능을 수행하는 새로 추가된 함수로 인한 회귀를 수정했습니다.

  참고: [#3823](https://www.sqlalchemy.org/trac/ticket/3823)
- **[sql] [bug] [postgresql]**

  [#3250](https://www.sqlalchemy.org/trac/ticket/3250)의 일부로 추가된 충돌하는 copy() 메서드 때문에, 타입 객체가 복사되는 경우 이벤트 핸들러가 전달되지 않던 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입의 회귀를 수정했습니다. 이 복사는 tometadata()에서나 열이 있는 선언적 믹스인을 사용할 때처럼 열이 복사되는 상황에서 일반적으로 일어납니다. 이벤트 핸들러가 없으면 네이티브가 아닌 열거 타입에 대해 생성되는 제약 조건에 영향을 주지만, 더 중요하게는 PostgreSQL 백엔드의 ENUM 객체에 영향을 줍니다.

  참고: [#3827](https://www.sqlalchemy.org/trac/ticket/3827)

### postgresql

- **[postgresql] [bug] [sql]**

  번호가 매겨진 매개변수 이름이 WHERE 절의 익명화된 매개변수와 충돌하지 않도록, 다중 VALUES insert 문에 대한 바인드 매개변수를 생성할 때 사용하는 이름 규칙을 변경했습니다. 이러한 조합은 이제 PostgreSQL ON CONFLICT 구문에서 흔합니다.

  참고: [#3828](https://www.sqlalchemy.org/trac/ticket/3828)

## 1.1.1

릴리스: October 7, 2016

### mssql

- **[mssql] [bug]**

  [#3810](https://www.sqlalchemy.org/trac/ticket/3810)과 [#3814](https://www.sqlalchemy.org/trac/ticket/3814)에서 추가된 “SELECT SERVERPROPERTY” 쿼리가 알 수 없는 Pyodbc와 SQL Server 조합에서 실패하고 있습니다. 이 함수의 실패는 예상된 것이었지만 예외 처리의 범위가 충분히 넓지 않았으므로, 이제 모든 형태의 pyodbc.Error를 잡습니다.

  참고: [#3820](https://www.sqlalchemy.org/trac/ticket/3820)

### misc

- **[bug] [core]**

  여러 기본 키 누락 상황이 감지될 때 발생하던 CompileError를 경고로 변경했습니다. 문은 다시 데이터베이스로 전달되어 그곳에서 실패하며, 평소처럼 DBAPI 오류(보통 IntegrityError)가 발생합니다.

  더 보기

  [복합 기본 키 열에 대해 .autoincrement 지시문이 더 이상 암시적으로 활성화되지 않음](migration_11.md#change-3216)

  참고: [#3216](https://www.sqlalchemy.org/trac/ticket/3216)

## 1.1.0

릴리스: October 5, 2016

### orm

- **[orm] [feature]**

  새로운 “raise” 지연 로더 전략을 개선해 “raise_on_sql” 변형도 포함하도록 했습니다. 이는 [`relationship.lazy`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship")와 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 통해 모두 사용할 수 있습니다. 이 변형은 지연 로더 메커니즘이 호출되기만 하면 예외를 발생시키는 것과 달리, 지연 로딩이 실제로 SQL을 내보낼 경우에만 예외를 발생시킵니다.

  참고: [#3812](https://www.sqlalchemy.org/trac/ticket/3812)
- **[orm] [feature]**

  [`Query.group_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.group_by "sqlalchemy.orm.Query.group_by") 메서드는 이제 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")가 오래전부터 동작해 온 것과 같은 방식으로, `None` 인수를 전달하면 group by 컬렉션을 재설정합니다. Iuri Diniz님이 풀 리퀘스트를 제공했습니다.
- **[orm] [change]**

  모든 order by를 취소하기 위해 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")에 False를 전달하는 것은 사용 중단되었습니다. 이 메서드를 False로 호출하든 None으로 호출하든 더 이상 차이가 없습니다.
- **[orm] [bug]**

  polymorphic_on이 CASE 표현식처럼 매핑되지 않은 표현식으로 설정된, 다형적으로 로드되는 매퍼에 대해 조인 즉시 로딩이 실패하던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3800](https://www.sqlalchemy.org/trac/ticket/3800)
- **[orm] [bug]**

  [`Session.bind_mapper()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper"), [`Session.bind_table()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 또는 생성자를 통해 Session에 유효하지 않은 바인드를 전달했을 때 발생해야 하는 ArgumentError가 올바르게 발생하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3798](https://www.sqlalchemy.org/trac/ticket/3798)
- **[orm] [bug]**

  서브쿼리 즉시 로딩에서 “of_type()” 객체의 subqueryload가 일반 매핑된 클래스의 두 번째 subqueryload에 연결되거나, 여러 “of_type()” 어트리뷰트가 더 길게 연쇄될 때 조인을 올바르게 연결하지 못하던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.15

  참고: [#3773](https://www.sqlalchemy.org/trac/ticket/3773), [#3774](https://www.sqlalchemy.org/trac/ticket/3774)
- **[orm] [bug]**

  이제 ORM 어트리뷰트에 `__clause_element__()` 어트리뷰트가 있는 모든 객체를 할당할 수 있으며, 이는 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 클래스가 그러하듯 인라인 SQL이 됩니다. 이는 추가 표현식 구문으로 변환되지 않은 다른 매핑된 어트리뷰트를 포괄합니다.

  참고: [#3802](https://www.sqlalchemy.org/trac/ticket/3802)
- **[orm] [bug]**

  [ticket:3431]에서 처음 도입된, 단일 결과 집합 안에서 객체가 여러 컨텍스트에 나타나는 것과 관련된 버그 수정을 조정했습니다. 관련 객체 값을 None으로 설정하는 즉시 로더도 여전히 실행되어 해당 어트리뷰트의 로드를 충족하도록 했습니다. 이전에는 이 조정이 두 번째 행에서 즉시 로드된 어트리뷰트에 None이 아닌 값이 도착하는 경우만 반영했습니다.

  참고: [#3811](https://www.sqlalchemy.org/trac/ticket/3811)
- **[orm] [bug]**

  이벤트가 발생하기 전에 대상 객체가 가비지 컬렉션될 수 있던 새 [`SessionEvents.persistent_to_deleted()`](../orm/events.md#sqlalchemy.orm.SessionEvents.persistent_to_deleted "sqlalchemy.orm.SessionEvents.persistent_to_deleted") 이벤트의 버그를 수정했습니다.

  참고: [#3808](https://www.sqlalchemy.org/trac/ticket/3808)
- **[orm] [bug]**

  이제 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구문의 primaryjoin에 값을 생성하는 콜러블 함수를 포함하는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 객체를 포함할 수 있습니다. 이전에는 지연 로더 전략이 이 사용법과 호환되지 않았고, 또한 기본 키가 바인드 매개변수와 관련된 경우 “use_get” 조건을 사용해야 하는지 올바르게 감지하지 못했습니다.

  참고: [#3767](https://www.sqlalchemy.org/trac/ticket/3767)
- **[orm] [bug]**

  이제 ORM 플러시 과정에서 내보내는 UPDATE는, 대상 데이터베이스가 새 값을 제공하기 위해 RETURNING을 지원하거나, 열의 다른 트리거/onupdate를 일으킬 목적으로 PK 값을 “자기 자신으로” 설정하는 경우, 객체의 기본 키 안에 있는 열에 대한 SQL 표현식 요소를 수용할 수 있습니다.

  참고: [#3801](https://www.sqlalchemy.org/trac/ticket/3801)
- **[orm] [bug]**

  관계의 primaryjoin에 AND로 구분된 여러 절이 있고 각 절에서 비교되는 기본 키 열의 순서와 같지 않으면, 지연 로딩이 식별 맵의 get()을 사용할 수 있게 하는 “단순 다대일” 조건이 호출되지 않던 버그를 수정했습니다. 이 순서 차이는 참조하는 쪽의 테이블에 묶인 열이 .c 컬렉션에서 참조되는 쪽의 기본 키 열과 같은 순서가 아닌 복합 외래 키에서 발생합니다. 그리고 이는 선언적 믹스인 및/또는 declared_attr을 사용해 열을 설정하는 경우 자주 발생합니다.

  참고: [#3788](https://www.sqlalchemy.org/trac/ticket/3788)
- **[orm] [bug]**

  매핑에서 두 `@validates` 데코레이터가 같은 이름을 사용하면 예외가 발생합니다. 특정 이름에 대해서는 한 번에 하나의 유효성 검사기만 지원하며, 함수 데코레이터 수준에서 유효성 검사기의 순서를 결정적으로 정할 수 없으므로 이를 함께 연쇄시키는 메커니즘은 없습니다.

  더 보기

  [같은 이름의 @validates 데코레이터가 이제 예외를 발생시킴](migration_11.md#change-3776)

  참고: [#3776](https://www.sqlalchemy.org/trac/ticket/3776)
- **[orm] [bug]**

  [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 중에 발생하는 매퍼 오류는, 감싸인 예외 자체에 원본 매퍼가 포함되지 않은 상황에 도움이 되도록 이제 예외 메시지에 문제가 시작된 매퍼의 이름을 명시적으로 포함합니다. John Perkins님이 풀 리퀘스트를 제공했습니다.

### orm declarative

- **[orm] [declarative] [change]**

  다른 클래스를 상속하는 선언적 기본 클래스를 구성하면 그 클래스의 docstring도 상속합니다. 즉, `as_declarative()`가 일반 클래스 데코레이터에 더 가깝게 동작합니다.

### sql

- **[sql] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 내부 메서드 `_reset_exported()`가 객체의 상태를 손상시키던 버그를 수정했습니다. 이 메서드는 선택 가능한 객체를 위한 것이며 일부 경우 ORM이 호출합니다. 잘못된 매퍼 설정으로 인해 ORM이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해 이를 호출할 수 있었습니다.

  This change is also **backported** to: 1.0.15

  참고: [#3755](https://www.sqlalchemy.org/trac/ticket/3755)
- **[sql] [bug]**

  이제 실행 옵션을 컴파일 시점에 문 안에서 가장 바깥 문으로 전파할 수 있습니다. 따라서 예를 들어 내장된 요소가 “autocommit”을 True로 설정하려는 경우 이를 둘러싼 문에 전파할 수 있습니다. 현재 이 기능은 SELECT 문 안에 포함된 DML 지향 CTE, 예를 들어 SELECT 안의 INSERT/UPDATE/DELETE에 활성화되어 있습니다.

  참고: [#3805](https://www.sqlalchemy.org/trac/ticket/3805)
- **[sql] [bug]**

  [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수를 통해 열 기본값으로 전달된 문자열은 이제 따옴표가 이스케이프됩니다.

  더 보기

  [문자열 server_default가 이제 리터럴로 따옴표 처리됨](migration_11.md#change-3809)

  참고: [#3809](https://www.sqlalchemy.org/trac/ticket/3809)
- **[sql] [bug] [postgresql]**

  JSON, HSTORE 인덱싱 연산자를 수반하는 연산의 주위와 피연산자 안에 우선순위 규칙이 일반적으로 생성하는 것보다 추가로 괄호를 넣기 위해 PostgreSQL이 사용하는 컴파일러 수준 플래그를 추가했습니다. 적어도 HSTORE 인덱싱 연산자에 대한 PostgreSQL의 우선순위 규칙이 9.4와 9.5 사이에서 일관되지 않다는 것이 관찰되었기 때문입니다.

  참고: [#3806](https://www.sqlalchemy.org/trac/ticket/3806)
- **[sql] [bug] [mysql]**

  이제 `BaseException` 예외 클래스는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 예외 처리 루틴에서 가로채며, `ConnectionEvents.handle_error()` 이벤트에 의한 처리도 포함됩니다. [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 이제 `KeyboardInterrupt`와 greenlet `GreenletExit` 클래스를 포함해 `Exception`의 서브클래스가 아닌 시스템 수준 예외의 경우 기본적으로 **무효화**됩니다. 이는 알 수 없고 손상되었을 수도 있는 상태의 데이터베이스 연결에서 추가 작업이 일어나지 않도록 하기 위한 것입니다. 이 변경의 주된 대상은 MySQL 드라이버이지만 모든 DBAPI에 적용됩니다.

  더 보기

  [엔진이 이제 BaseException에 대해 연결을 무효화하고 오류 핸들러를 실행](migration_11.md#change-3803)

  참고: [#3803](https://www.sqlalchemy.org/trac/ticket/3803)
- **[sql] [bug]**

  ”eq”와 “ne” 연산자는 여전히 “교환 법칙” 연산자로 간주되지만 더 이상 “결합 법칙” 연산자 목록에는 속하지 않습니다. 이로써 `(x == y) == z` 같은 표현식이 SQL 수준에서 괄호와 함께 유지됩니다. John Passaro님이 풀 리퀘스트를 제공했습니다.

  참고: [#3799](https://www.sqlalchemy.org/trac/ticket/3799)
- **[sql] [bug]**

  ORM 오류 보고를 포함한 많은 상황에서 일어나는, 이름 없는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 있는 표현식의 문자열화는 이제 컴파일 오류를 발생시키지 않고 문자열 컨텍스트에서 이름을 “<name unknown>”으로 렌더링합니다.

  참고: [#3789](https://www.sqlalchemy.org/trac/ticket/3789)
- **[sql] [bug]**

  ”실행 가능”하지 않은 ClauseElement나 SQLAlchemy가 아닌 객체가 `.execute()`에 잘못 전달되면 더 설명적인 예외/메시지를 발생시킵니다. 모든 경우에 새 예외 ObjectNotExecutableError가 일관되게 발생합니다.

  참고: [#3786](https://www.sqlalchemy.org/trac/ticket/3786)
- **[sql] [bug] [mysql] [postgresql]**

  JSON 인덱스 값에 대한 “리터럴 처리기”가 호출되지 않던 JSON 데이터 타입의 회귀를 수정했습니다. 이제 JSONIndexType과 JSONPathType 안에서 네이티브 String과 Integer 데이터 타입을 호출합니다. 이는 일반, PostgreSQL, MySQL JSON 타입에 적용되며 [#3766](https://www.sqlalchemy.org/trac/ticket/3766)에도 의존합니다.

  참고: [#3765](https://www.sqlalchemy.org/trac/ticket/3765)
- **[sql] [bug]**

  복합 SQL 표현식이 ORM 스타일 `__clause_element__()` 구문 안에 감싸여 있으면 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 해당 SQL 표현식에서 열을 추출하지 못하던 버그를 수정했습니다. 이 버그는 1.0.x에도 존재하지만, 1.1에서는 hybrid_property @expression이 이제 감싸인 요소를 반환하므로 더 눈에 띕니다.

  참고: [#3763](https://www.sqlalchemy.org/trac/ticket/3763)

### postgresql

- **[postgresql] [bug]**

  INSERT나 UPDATE가 없고 실질적인 변경도 없는 경우를 “inserted_primary_key” 로직이 수용할 수 있도록 ON CONFLICT를 조정했습니다. 이 경우 예외로 실패하지 않고 값이 None으로 나옵니다.

  참고: [#3813](https://www.sqlalchemy.org/trac/ticket/3813)
- **[postgresql] [bug]**

  > ”excluded” 네임스페이스의 열을 포함한 열들이 문의 WHERE 절에서 테이블로 한정되지 않던 새 PG “on conflict” 구문의 문제를 수정했습니다.

  참고: [#3807](https://www.sqlalchemy.org/trac/ticket/3807)

### mysql

- **[mysql] [bug]**

  URL 쿼리 문자열에서 다음 MySQL/Connector 불리언 및 정수 인수를 파싱하는 지원을 추가했습니다: connection_timeout, connect_timeout, pool_size, get_warnings, raise_on_warnings, raw, consume_results, ssl_verify_cert, force_ipv6, pool_reset_session, compress, allow_local_infile, use_pure.

  This change is also **backported** to: 1.0.15

  참고: [#3787](https://www.sqlalchemy.org/trac/ticket/3787)
- **[mysql] [bug]**

  MySQL에서 “literal_binds” 플래그가 CAST 표현식으로 전파되지 않던 버그를 수정했습니다.

  참고: [#3766](https://www.sqlalchemy.org/trac/ticket/3766)

### mssql

- **[mssql] [bug]**

  ”기본 스키마 이름”을 얻는 데 사용하는 쿼리를 데이터베이스 보안 주체(principals) 테이블을 조회하는 것에서 “schema_name()” 함수를 사용하는 것으로 변경했습니다. 이전 방식을 Azure Data Warehouse 에디션에서 사용할 수 없다는 문제가 보고되었기 때문입니다. 마침내 이 방식이 모든 SQL Server 버전과 인증 방식에서 동작하기를 바랍니다.

  This change is also **backported** to: 1.0.16

  참고: [#3810](https://www.sqlalchemy.org/trac/ticket/3810)
- **[mssql] [bug]**

  pyodbc의 서버 버전 정보 방식을, 특히 FreeTDS에서 계속 신뢰할 수 없는 pyodbc.SQL_DBMS_VER에 의존하는 대신 SQL Server SERVERPROPERTY()를 사용하도록 업데이트했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3814](https://www.sqlalchemy.org/trac/ticket/3814)
- **[mssql] [bug]**

  연결 풀 재설정을 일으키는 연결 끊김 예외 목록에 오류 코드 20017 “unexpected EOF from the server”를 추가했습니다. Ken Robbins님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3791](https://www.sqlalchemy.org/trac/ticket/3791)

### misc

- **[bug] [orm.declarative]**

  추가 열을 포함하는 조인 테이블 서브클래스의 단일 테이블 상속 서브클래스를 설정하면 매핑된 테이블의 외래 키 컬렉션이 손상되어 관계의 초기화를 방해하던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.16

  참고: [#3797](https://www.sqlalchemy.org/trac/ticket/3797)

## 1.1.0b3

릴리스: July 26, 2016

### orm

- **[orm] [change]**

  조인 테이블 상속이나 단일 테이블 상속으로 상속하는 두 매퍼에 같은 이름의 관계를 배치하면 발생하던, 0.4 시절로 거슬러 올라가는 경고를 제거했습니다. 이 경고는 현재의 작업 단위 구현에는 해당하지 않습니다.

  더 보기

  [상속 매퍼에서 같은 이름의 관계가 더 이상 경고하지 않음](migration_11.md#change-3749)

  참고: [#3749](https://www.sqlalchemy.org/trac/ticket/3749)

### sql

- **[sql] [bug]**

  둘러싼 문(일반적으로 SELECT) 안에서 CTE로 명시된 update/insert/delete에 대한 새 CTE 기능에서, 내장된 문에 대해 oninsert와 onupdate 값이 호출되지 않던 버그를 수정했습니다.

  참고: [#3745](https://www.sqlalchemy.org/trac/ticket/3745)
- **[sql] [bug]**

  문을 둘러싼 익명(예: 이름이 전달되지 않은) [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구문이 실패하던, update/insert/delete에 대한 새 CTE 기능의 버그를 수정했습니다.

  참고: [#3744](https://www.sqlalchemy.org/trac/ticket/3744)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 방언이 SERIAL 대신 SMALLSERIAL 또는 BIGSERIAL을 렌더링해야 하는지 결정할 때 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 및 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 타입을 충분히 깊게 검사하지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.0.14

  참고: [#3739](https://www.sqlalchemy.org/trac/ticket/3739)

### oracle

- **[oracle] [bug]**

  [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update")에서 LIMIT/OFFSET에 대한 Oracle “rownum” 방식이 “OF” 절 안의 표현식을 처리하지 못하던 버그를 수정했습니다. 이 표현식은 서브쿼리 안의 표현식을 참조하면서 최상위 수준에 명시되어야 합니다. 이제 필요한 경우 표현식이 서브쿼리에 추가됩니다.

  This change is also **backported** to: 1.0.14

  참고: [#3741](https://www.sqlalchemy.org/trac/ticket/3741)

### misc

- **[feature] [ext]**

  새 sqlalchemy.ext.indexable 확장에 “default” 매개변수를 추가했습니다.
- **[bug] [ext]**

  `sqlalchemy.ext.baked`에서 여러 서브쿼리 로더가 관련될 때 변수 범위 문제로 인해 서브쿼리 즉시 로더 쿼리의 언베이킹(unbaking)이 실패하던 버그를 수정했습니다. Mark Hahnenberg님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.0.15

  참고: [#3743](https://www.sqlalchemy.org/trac/ticket/3743)
- **[bug] [ext]**

  sqlalchemy.ext.indexable은 AttributeError로 발생시킬 때 KeyError뿐 아니라 IndexError도 가로챕니다.

## 1.1.0b2

릴리스: July 1, 2016

### sql

- **[sql] [bug]**

  SQL 수학 부정 연산자에서 표현식의 타입이 더 이상 원래의 숫자 타입이 아니게 되던 문제를 수정했습니다. 이로 인해 타입이 결과 집합 동작을 결정하는 경우에 문제가 발생했습니다.

  This change is also **backported** to: 1.0.14

  참고: [#3735](https://www.sqlalchemy.org/trac/ticket/3735)
- **[sql] [bug]**

  1.0 시리즈에서 `__slots__`로 전환하면서 sqlalchemy.util.Properties의 `__getstate__` / `__setstate__` 메서드가 동작하지 않던 버그를 수정했습니다. 이 문제는 일부 서드파티 애플리케이션에 영향을 주었을 수 있습니다. Pieter Mulder님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.0.14

  참고: [#3728](https://www.sqlalchemy.org/trac/ticket/3728)
- **[sql] [bug]**

  정수 타입만 있는 백엔드에 대해 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입이 수행하는 처리를 순수 Python 버전과 C 확장 버전 사이에서 일관되게 했습니다. C 확장 버전은 데이터베이스의 0과 1뿐 아니라 모든 정수 값을 불리언으로 받아들입니다. 또한 데이터베이스로 전송되는 불리언이 아닌 정수 값은 원래 정수 값으로 전달되지 않고 정확히 0 또는 1로 강제 변환됩니다.

  더 보기

  [네이티브가 아닌 불리언 정수 값을 모든 경우에 0/1/None으로 강제 변환](migration_11.md#change-3730)

  참고: [#3730](https://www.sqlalchemy.org/trac/ticket/3730)
- **[sql] [bug]**

  `validate_string=True` 플래그를 Enum에 전달하지 않는 한 알 수 없는 문자열 값이 통과할 수 있도록 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 유효성 검사 규칙을 약간 되돌렸습니다. 다른 종류의 객체는 물론 여전히 거부됩니다. 당장의 용도는 LIKE로 enum과 비교할 수 있게 하는 것이지만, 이런 용도가 존재한다는 사실은 예상보다 알 수 없는 문자열 비교 사용 사례가 더 많을 수 있음을 나타내며, 알 수 없는 문자열 INSERT 사례도 있을지 모른다는 것을 시사합니다.

  참고: [#3725](https://www.sqlalchemy.org/trac/ticket/3725)

### postgresql

- **[postgresql] [bug] [ext]**

  `sqlalchemy.ext.compiler` 확장의 동작을 약간 변경했습니다. 기존 구문 자체에 전용 `__visit_name__`이 아직 없으면 해당 구문의 기존 컴파일 체계가 제거되던 동작입니다. 이는 1.0에서는 드물었지만, 1.1에서는 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")가 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 서브클래싱하며 이 동작을 보입니다. 그 결과 SQLite 같은 다른 방언에 대한 컴파일 핸들러를 설정하면 기본 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 객체를 더 이상 컴파일할 수 없게 되었습니다.

  참고: [#3732](https://www.sqlalchemy.org/trac/ticket/3732)

### mysql

- **[mysql] [bug]**

  [AUTO_INCREMENT가 있는 복합 기본 키에 대해 더 이상 암시적 KEY를 생성하지 않음](migration_11.md#change-mysql-3216)에서 설명한 “자동 증가에 따라 기본 키 열 순서 지정”을 약간 완화했습니다. [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")가 명시적으로 정의되어 있으면 열의 순서가 정확히 유지되어, 필요할 때 이 동작을 제어할 수 있습니다.

  참고: [#3726](https://www.sqlalchemy.org/trac/ticket/3726)

## 1.1.0b1

릴리스: June 16, 2016

### orm

- **[orm] [feature] [ext]**

  배열과 JSON 필드 같은 “인덱싱된” 구조의 특정 요소를 참조하는 Python 어트리뷰트를 구성할 수 있게 하는 새 ORM 확장 [Indexable](../orm/extensions/indexable.md#indexable-toplevel)이 추가되었습니다. Jeong YunWon님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [새로운 Indexable ORM 확장](migration_11.md#feature-indexable)
- **[orm] [feature]**

  NULL 값을 렌더링하면서 ORM 대량 INSERT를 수행할 수 있게 하는 새 플래그 [`Session.bulk_insert_mappings.render_nulls`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings.params.render_nulls "sqlalchemy.orm.Session.bulk_insert_mappings")를 추가했습니다. 이는 서버 측 기본값을 우회하지만, 모든 문을 같은 열 집합으로 구성할 수 있게 하여 배치로 처리할 수 있습니다. Tobias Sauerwein님이 풀 리퀘스트를 제공했습니다.
- **[orm] [feature]**

  새 이벤트 [`AttributeEvents.init_scalar()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.init_scalar "sqlalchemy.orm.AttributeEvents.init_scalar")와 그 사용법을 보여 주는 새 예제 모음을 추가했습니다. 이 이벤트를 사용하면 객체가 영속화되기 전에 Core가 생성한 기본값을 Python 측 어트리뷰트에 제공할 수 있습니다.

  더 보기

  [새로운 init_scalar() 이벤트가 ORM 수준에서 기본값을 가로챔](migration_11.md#change-1311)

  참고: [#1311](https://www.sqlalchemy.org/trac/ticket/1311)
- **[orm] [feature]**

  기본 스키마가 아닌 경우 어느 스키마에서 테이블을 리플렉션해야 하는지 나타내기 위해 [`AutomapBase.prepare()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드에 [`AutomapBase.prepare.schema`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.schema "sqlalchemy.ext.automap.AutomapBase.prepare")를 추가했습니다. Josh Marlow님이 풀 리퀘스트를 제공했습니다.
- **[orm] [feature]**

  사용 가능한 매퍼 옵션에 새 매개변수 `mapper.passive_deletes`를 추가했습니다. 이로써 조인 테이블 상속 매핑의 DELETE를 기본 테이블에 대해서만 진행하고, 서브클래스 테이블의 행 삭제는 ON DELETE CASCADE가 처리하게 할 수 있습니다.

  더 보기

  [조인 상속 매핑을 위한 passive_deletes 기능](migration_11.md#change-2349)

  참고: [#2349](https://www.sqlalchemy.org/trac/ticket/2349)
- **[orm] [feature]**

  RETURNING, 배열 인덱스 연산, 방언별 또는 사용자 정의 데이터 타입 같은 비표준 SQL 요소가 구문에 포함된 경우, 핵심 SQL 구문에 대한 str() 호출이 더 “친화적”으로 변경되었습니다. 이제 이런 경우 오류를 발생시키지 않고 구문의 근사치(일반적으로 PostgreSQL 스타일 버전)를 렌더링한 문자열을 반환합니다.

  더 보기

  [방언 없이 Core SQL 구문을 “친화적”으로 문자열화](migration_11.md#change-3631)

  참고: [#3631](https://www.sqlalchemy.org/trac/ticket/3631)
- **[orm] [feature]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 대한 `str()` 호출은 이제 SQL의 문자열 형식을 생성할 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 바인딩된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 고려하므로, 가능하면 데이터베이스로 실제로 내보낼 SQL이 표시됩니다. 이전에는 매핑이 연결된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에 연결된 엔진이 있는 경우에만 그 엔진을 사용했습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 매핑이 연결된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 바인드를 찾을 수 없으면, 이전과 마찬가지로 “기본” 방언을 사용해 SQL을 렌더링합니다.

  더 보기

  [Query의 문자열화가 올바른 방언을 위해 Session을 참조](migration_11.md#change-3081)

  참고: [#3081](https://www.sqlalchemy.org/trac/ticket/3081)
- **[orm] [feature]**

  [`SessionEvents`](../orm/events.md#sqlalchemy.orm.SessionEvents "sqlalchemy.orm.SessionEvents") 모음에 이제 pending, transient, persistent, detached 등 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 자체의 관점에서 모든 객체 수명 주기 상태 전환을 모호하지 않게 추적할 수 있는 이벤트가 포함됩니다. 각 이벤트 안에서 객체의 상태도 정의되어 있습니다.

  더 보기

  [새로운 Session 수명 주기 이벤트](migration_11.md#change-2677)

  참고: [#2677](https://www.sqlalchemy.org/trac/ticket/2677)
- **[orm] [feature]**

  새 세션 수명 주기 상태 [deleted](../glossary.md#term-deleted)를 추가했습니다. 이 새 상태는 [persistent](../glossary.md#term-persistent) 상태에서 삭제되었으며 트랜잭션이 커밋되면 [detached](../glossary.md#term-detached) 상태로 이동할 객체를 나타냅니다. 이로써 삭제된 객체가 persistent와 detached 사이의 회색 지대에 존재하던 오래된 문제가 해결됩니다. [`InstanceState.persistent`](../orm/internals.md#sqlalchemy.orm.InstanceState.persistent "sqlalchemy.orm.InstanceState.persistent") 접근자는 **더 이상** 삭제된 객체를 persistent로 보고하지 않습니다. 대신 이 객체들에 대해서는 detached가 될 때까지 [`InstanceState.deleted`](../orm/internals.md#sqlalchemy.orm.InstanceState.deleted "sqlalchemy.orm.InstanceState.deleted") 접근자가 True가 됩니다.

  더 보기

  [새로운 Session 수명 주기 이벤트](migration_11.md#change-2677)

  참고: [#2677](https://www.sqlalchemy.org/trac/ticket/2677)
- **[orm] [feature]**

  SQL 바인드 매개변수로 해석되는 컨텍스트에 매핑된 클래스나 매핑된 인스턴스를 전달하는 흔한 오류 사례에 대한 새 검사를 추가했습니다. 이 경우 새 예외가 발생합니다.

  더 보기

  [SQL 리터럴로 매핑된 클래스, 인스턴스를 전달하는 것에 대한 특정 검사 추가](migration_11.md#change-3321)

  참고: [#3321](https://www.sqlalchemy.org/trac/ticket/3321)
- **[orm] [feature]**

  새 관계 로딩 전략 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 추가했습니다(`lazy='raise'`로도 사용할 수 있습니다). 이 전략은 거의 [`noload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.noload "sqlalchemy.orm.noload")처럼 동작하지만, `None`을 반환하는 대신 InvalidRequestError를 발생시킵니다. Adrian Moennich님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [새로운 “raise” / “raise_on_sql” 로더 전략](migration_11.md#change-3512)

  참고: [#3512](https://www.sqlalchemy.org/trac/ticket/3512)
- **[orm] [change]**

  [`Mapper.order_by`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.order_by "sqlalchemy.orm.Mapper") 매개변수가 사용 중단되었습니다. 이는 Query 객체가 도입된 후로는 SQLAlchemy의 동작 방식과 더 이상 관련이 없는 오래된 매개변수입니다. 이를 사용 중단함으로써 동작하지 않는 사용 사례를 지원하지 않음을 명확히 하고, 애플리케이션이 이 매개변수의 사용에서 벗어나도록 권장합니다.

  더 보기

  [Mapper.order_by 사용 중단](migration_11.md#change-3394)

  참고: [#3394](https://www.sqlalchemy.org/trac/ticket/3394)
- **[orm] [change]**

  [`Session.weak_identity_map`](../orm/session_api.md#sqlalchemy.orm.Session.params.weak_identity_map "sqlalchemy.orm.Session") 매개변수가 사용 중단되었습니다. 강한 식별 맵 동작을 유지하는 이벤트 기반 접근 방식은 [Session의 참조 동작](../orm/session_state_management.md#session-referencing-behavior)의 새 레시피를 참고하세요.

  더 보기

  [새로운 Session 수명 주기 이벤트](migration_11.md#change-2677)

  참고: [#2677](https://www.sqlalchemy.org/trac/ticket/2677)
- **[orm] [bug]**

  객체를 한 부모에서 다른 부모로 옮기는 다대일 변경이, 외래 키 어트리뷰트의 플러시되지 않은 수정과 결합되면 일관되지 않게 동작할 수 있던 문제를 수정했습니다. 어트리뷰트 이동은 이제 이동되는 객체의 “이전” 부모를 찾기 위해 데이터베이스에 커밋된 외래 키 값을 고려합니다. 이로써 backref 이벤트를 포함해 이벤트가 올바르게 발생합니다. 이전에는 이러한 이벤트가 항상 발생하지는 않았습니다. 이전의 잘못된 동작에 의존했을 수 있는 애플리케이션은 영향을 받을 수 있습니다.

  더 보기

  [사용자가 시작한 외래 키 조작이 있는 다대일 객체 이동과 관련된 수정](migration_11.md#change-3708)

  참고: [#3708](https://www.sqlalchemy.org/trac/ticket/3708)
- **[orm] [bug]**

  `session.merge(obj, load=False)`로 객체를 세션에 병합하면, 지연된 열이 다음 객체 전체 만료 해제 시 데이터베이스에서 로드되도록 의도치 않게 설정되던 버그를 수정했습니다.

  참고: [#3488](https://www.sqlalchemy.org/trac/ticket/3488)
- **[orm] [bug] [mysql]**

  [#2696](https://www.sqlalchemy.org/trac/ticket/2696)에서 처음 다룬, 세이브포인트가 취소되는 흔한 MySQL 예외 사례를 이어서 다룹니다. 롤백 전에 SAVEPOINT가 사라질 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 놓이는 실패 모드를 개선하여, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 그 세이브포인트 밖에서 계속 기능할 수 있게 했습니다. 세이브포인트 작업이 실패해 취소된 것으로 간주합니다.

  더 보기

  [SAVEPOINT가 데이터베이스에 의해 취소될 때의 Session 상태 개선](migration_11.md#change-3680)

  참고: [#3680](https://www.sqlalchemy.org/trac/ticket/3680)
- **[orm] [bug]**

  롤백된 새로 삽입된 인스턴스가 만료되었는지 확인되지 않아 다음 트랜잭션에서 여전히 영속성 충돌을 일으킬 수 있던 버그를 수정했습니다. 이 수정은 “New instance with identity X conflicts with persistent instance Y” 오류를 잘못 일으키던 많은 사례를 해결합니다.

  더 보기

  [“new instance X conflicts with persistent instance Y”라는 잘못된 플러시 오류 수정](migration_11.md#change-3677)

  참고: [#3677](https://www.sqlalchemy.org/trac/ticket/3677)
- **[orm] [bug]**

  여러 테이블의 직선 조인을 나타내는 “다형성” 엔티티를 사용할 때, 조인 안의 모든 테이블이 상관 대상에 포함되도록 [`Query.correlate()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.correlate "sqlalchemy.orm.Query.correlate")의 동작을 개선했습니다.

  더 보기

  [다형성 엔티티에 대한 Query.correlate 메서드 개선](migration_11.md#change-3662)

  참고: [#3662](https://www.sqlalchemy.org/trac/ticket/3662)
- **[orm] [bug]**

  같은 엔티티가 여러 번 존재하는 행에서 일부는 어트리뷰트의 즉시 로딩을 요구하고 일부는 그렇지 않은 경우, 조인 즉시 로딩이 그런 행에서 이루어지면 즉시 로드되는 다대일 어트리뷰트가 로드되지 않던 버그를 수정했습니다. 다른 로더 경로가 부모 엔티티를 이미 처리했더라도 해당 어트리뷰트를 받아들이도록 로직을 수정했습니다.

  더 보기

  [같은 엔티티가 한 행에 여러 번 존재하는 경우의 조인 즉시 로딩](migration_11.md#change-3431)

  참고: [#3431](https://www.sqlalchemy.org/trac/ticket/3431)
- **[orm] [bug]**

  [`Query.distinct()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.distinct "sqlalchemy.orm.Query.distinct")가 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")와 결합될 때 결과 SQL에 열을 추가하는 로직을 다듬어, 이미 존재하는 열은 다른 이름으로 레이블이 지정되어 있더라도 두 번 추가되지 않습니다. 이 변경과 무관하게 SQL에 추가된 추가 열은 최종 결과로 반환된 적이 없으므로, 이 변경은 문의 문자열 형식과 Core 실행 컨텍스트에서 사용할 때의 동작에만 영향을 줍니다. 또한 조인 즉시 로딩 때문에 쿼리가 서브쿼리 안에 감싸이지 않는 한, DISTINCT ON 형식을 사용할 때 열이 더 이상 추가되지 않습니다.

  더 보기

  [DISTINCT + ORDER BY에서 열을 더 이상 중복해서 추가하지 않음](migration_11.md#change-3641)

  참고: [#3641](https://www.sqlalchemy.org/trac/ticket/3641)
- **[orm] [bug]**

  기본 클래스와 구체 상속 서브클래스를 참조하는 같은 이름의 두 관계를 “backref”로 설정하면 오류가 발생하는 반면, 충돌하는 이름으로 relationship()을 사용해 동일하게 구성하면 구체 매핑에서 허용되는 대로 성공하던 문제를 수정했습니다.

  더 보기

  [구체 상속 서브클래스에 적용할 때 같은 이름의 backref가 오류를 발생시키지 않음](migration_11.md#change-3630)

  참고: [#3630](https://www.sqlalchemy.org/trac/ticket/3630)
- **[orm] [bug]**

  [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 메서드는 이제 INSERT를 내보내기 전에 기본 키로 pending 객체를 추적하고, 기본 키가 중복된 서로 다른 객체를 만나는 대로 병합합니다. 이는 본질적으로 기껏해야 반쯤 결정적입니다. 이 동작은 persistent 객체에서 이미 일어나는 것과 일치합니다.

  더 보기

  [Session.merge가 pending 충돌을 persistent와 동일하게 해결](migration_11.md#change-3601)

  참고: [#3601](https://www.sqlalchemy.org/trac/ticket/3601)
- **[orm] [bug]**

  단일 상속 서브클래스의 exists()에서 쿼리하는 경우처럼 일부 부적절한 상황에서 “단일 테이블 상속” 조건이 쿼리 끝에 추가되던 버그를 수정했습니다.

  더 보기

  [단일 테이블 상속 쿼리에 대한 추가 수정](migration_11.md#change-3582)

  참고: [#3582](https://www.sqlalchemy.org/trac/ticket/3582)
- **[orm] [bug]**

  None을 명시적으로 설정한 경우 INSERT 문에서 열을 생략하지 않고 NULL 값으로 영속화해야 함을 ORM에 알리는 새 타입 수준 수정자 [`TypeEngine.evaluates_none()`](../core/type_api.md#sqlalchemy.types.TypeEngine.evaluates_none "sqlalchemy.types.TypeEngine.evaluates_none")을 추가했습니다. 이 기능은 [#3514](https://www.sqlalchemy.org/trac/ticket/3514) 구현의 일부로 사용될 뿐 아니라 모든 타입에서 사용할 수 있는 독립적인 기능으로도 쓰입니다.

  더 보기

  [기본값보다 NULL의 명시적 영속화를 허용하는 새 옵션](migration_11.md#change-3250)

  참고: [#3250](https://www.sqlalchemy.org/trac/ticket/3250)
- **[orm] [bug]**

  [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")와 관련 대량 메서드 안의 “부기” 함수에 대한 내부 호출을, INSERT나 UPDATE 문 이후 가져올 열 기본값 검사처럼 현재 사용되지 않는 기능인 범위에서 축소했습니다.

  참고: [#3526](https://www.sqlalchemy.org/trac/ticket/3526)
- **[orm] [bug] [postgresql]**

  PostgreSQL [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 타입과 함께 쓰이는 `None` 값에 관해 추가 수정이 이루어졌습니다. [`JSON.none_as_null`](../core/type_basics.md#sqlalchemy.types.JSON.params.none_as_null "sqlalchemy.types.JSON") 플래그를 기본값인 `False`로 두면, ORM 객체의 값이 `None`으로 설정되거나 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")에 `None` 값이 사용될 때마다 이제 ORM이 열에 JSON “‘null’” 문자열을 올바르게 삽입합니다. 이는 열에 기본값이나 서버 기본값이 있는 경우도 **포함**합니다.

  더 보기

  [JSON “null”이 ORM 작업에서 예상대로 삽입되고, 존재하지 않을 때는 생략됨](migration_11.md#change-3514)

  [기본값보다 NULL의 명시적 영속화를 허용하는 새 옵션](migration_11.md#change-3250)

  참고: [#3514](https://www.sqlalchemy.org/trac/ticket/3514)

### engine

- **[engine] [feature]**

  연결 풀 이벤트 `ConnectionEvents.close()`, `ConnectionEvents.detach()`, `ConnectionEvents.close_detached()`를 추가했습니다.
- **[engine] [feature]**

  로깅, 예외, `repr()` 목적의 바인드 매개변수 집합과 결과 행의 모든 문자열 서식화는 이제 각 컬렉션 안의 매우 큰 스칼라 값을 잘라내며, 큰 다중 매개변수 집합의 표시 자체가 잘리는 것과 비슷하게 “N characters truncated” 표기를 포함합니다.

  더 보기

  [로깅과 예외 표시에서 큰 매개변수 값과 행 값을 이제 잘라냄](migration_11.md#change-2837)

  참고: [#2837](https://www.sqlalchemy.org/trac/ticket/2837)
- **[engine] [feature]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대한 다중 테넌시 스키마 변환이 추가되었습니다. 이는 사용자별 스키마처럼 여러 스키마에서 같은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 집합을 사용하는 애플리케이션의 사용 사례를 지원합니다. 새 실행 옵션 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options")이 추가되었습니다.

  더 보기

  [Table 객체에 대한 다중 테넌시 스키마 변환](migration_11.md#change-2685)

  참고: [#2685](https://www.sqlalchemy.org/trac/ticket/2685)
- **[engine] [feature]**

  URL의 쿼리 문자열에 “플러그인”을 명시할 수 있도록 엔진에 새 진입점 시스템을 추가했습니다. 사용자 정의 플러그인을 작성할 수 있으며, 플러그인은 먼저 엔진의 URL과 키워드 인수를 변경 및/또는 소비할 기회를 얻고, 이후 엔진 생성 시점에 엔진 자체를 받아 추가 수정이나 이벤트 등록을 할 수 있습니다. 플러그인은 [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 서브클래스로 작성합니다. 자세한 내용은 해당 클래스를 참고하세요.

  참고: [#3536](https://www.sqlalchemy.org/trac/ticket/3536)

### sql

- **[sql] [feature]**

  새 [`FromClause.tablesample()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.tablesample "sqlalchemy.sql.expression.FromClause.tablesample") 메서드와 독립 함수를 통한 TABLESAMPLE 지원을 추가했습니다. Ilja Everilä님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [TABLESAMPLE 지원](migration_11.md#change-3718)

  참고: [#3718](https://www.sqlalchemy.org/trac/ticket/3718)
- **[sql] [feature]**

  [`over.range_`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over")와 [`over.rows`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over") 매개변수를 사용하는, 윈도 함수의 범위 지원을 추가했습니다.

  더 보기

  [윈도 함수 안의 RANGE와 ROWS 지정 지원](migration_11.md#change-3049)

  참고: [#3049](https://www.sqlalchemy.org/trac/ticket/3049)
- **[sql] [feature]**

  SQLite와 PostgreSQL에 대한 CHECK 제약 조건 리플렉션을 구현했습니다. 이는 새 인스펙터 메서드 [`Inspector.get_check_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_check_constraints "sqlalchemy.engine.reflection.Inspector.get_check_constraints")를 통해 사용할 수 있으며, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션할 때 제약 조건 컬렉션에 있는 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 객체의 형태로도 사용할 수 있습니다. Alex Grönholm님이 풀 리퀘스트를 제공했습니다.
- **[sql] [feature]**

  새 [`ColumnOperators.is_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from")과 [`ColumnOperators.isnot_distinct_from()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 연산자. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [IS DISTINCT FROM과 IS NOT DISTINCT FROM 지원](migration_11.md#change-is-distinct-from)
- **[sql] [feature]**

  사용자 정의 방언이 “CREATE TABLE” 절 뒤에 키워드를 추가할 수 있도록 `DDLCompiler.visit_create_table()`에 `DDLCompiler.create_table_suffix()`라는 훅을 추가했습니다. Mark Sandan님이 풀 리퀘스트를 제공했습니다.
- **[sql] [feature]**

  이제 `ResultProxy`에서 반환된 행이 음수 정수 인덱스를 수용합니다. Emanuele Gaifas님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Core 결과 행이 음수 정수 인덱스를 수용](migration_11.md#change-gh-231)
- **[sql] [feature]**

  현재 PostgreSQL에서만 지원되는 SQL 표준 LATERAL 키워드를 사용할 수 있도록 [`Select.lateral()`](../core/selectable.md#sqlalchemy.sql.expression.Select.lateral "sqlalchemy.sql.expression.Select.lateral")과 관련 구문을 추가했습니다.

  더 보기

  [SQL LATERAL 키워드 지원](migration_11.md#change-2857)

  참고: [#2857](https://www.sqlalchemy.org/trac/ticket/2857)
- **[sql] [feature]**

  Core와 ORM 모두에 “FULL OUTER JOIN” 렌더링 지원을 추가했습니다. Stefan Urbanek님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Core와 ORM의 FULL OUTER JOIN 지원](migration_11.md#change-1957)

  참고: [#1957](https://www.sqlalchemy.org/trac/ticket/1957)
- **[sql] [feature]**

  CTE 기능이 모든 DML을 지원하도록 확장되었습니다. INSERT, UPDATE, DELETE 문이 자체 WITH 절을 지정할 수 있고, RETURNING 절을 포함하면 이 문들 자체가 CTE 표현식이 될 수도 있습니다.

  더 보기

  [INSERT, UPDATE, DELETE에 대한 CTE 지원](migration_11.md#change-2551)

  참고: [#2551](https://www.sqlalchemy.org/trac/ticket/2551)
- **[sql] [feature]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입에 PEP-435 스타일 열거 클래스, 즉 Python 3의 `enum.Enum` 클래스와 호환 열거 라이브러리에 대한 지원을 추가했습니다. [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입은 이제 들어오는 값에 대해 Python 내 유효성 검사도 수행하며, CHECK 제약 조건 생성을 생략하는 옵션 [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum")를 추가합니다. Alex Grönholm님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Python의 네이티브 enum 타입과 호환 형식 지원](migration_11.md#change-3292)

  [Enum 타입이 이제 Python 내에서 값의 유효성 검사를 수행](migration_11.md#change-3095)

  참고: [#3095](https://www.sqlalchemy.org/trac/ticket/3095), [#3292](https://www.sqlalchemy.org/trac/ticket/3292)
- **[sql] [feature]**

  최근 추가된 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드와 결과 행 처리와의 상호작용을 깊이 있게 개선하여, 이제 메서드에 전달된 열을 이름만으로 일치시키지 않고 문의 결과 열과 위치 기준으로 일치시킬 수 있습니다. 이 방식의 장점은 텍스트 SQL 문을 ORM이나 Core 테이블 모델에 연결할 때 공통 열 이름에 레이블을 지정하거나 중복을 제거하는 체계가 필요 없다는 것이며, 따라서 레이블 이름이 ORM 열과 어떻게 일치하는지 등을 걱정할 필요도 없습니다. 또한 `ResultProxy`는 일부 경우 열 키와 문자열 키를 행에 더 정밀하게 매핑하도록 한층 개선되었습니다.

  더 보기

  [ResultSet 열 일치 개선, 텍스트 SQL에 대한 위치 기반 열 설정](migration_11.md#change-3501) - 기능 개요

  [위치 인수로 전달하면 TextClause.columns()가 열을 이름이 아니라 위치 기준으로 일치시킴](migration_11.md#behavior-change-3501) - 하위 호환성 관련 설명

  참고: [#3501](https://www.sqlalchemy.org/trac/ticket/3501)
- **[sql] [feature]**

  Core에 새 타입 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")을 추가했습니다. 이는 PostgreSQL [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 타입과 새 [`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON") 타입의 기반이므로, PG/MySQL에 독립적인 JSON 열을 사용할 수 있습니다. 이 타입은 기본적인 인덱스 및 경로 검색 지원을 제공합니다.

  더 보기

  [Core에 JSON 지원 추가](migration_11.md#change-3619)

  참고: [#3619](https://www.sqlalchemy.org/trac/ticket/3619)
- **[sql] [feature]**

  [`FunctionElement.within_group()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 메서드를 사용하는 `<function> WITHIN GROUP (ORDER BY <criteria>)` 형식의 “집합 집계(set-aggregate)” 함수에 대한 지원을 추가했습니다. 집합에서 파생된 반환 타입을 갖는 일련의 일반적인 집합 집계 함수가 추가되었습니다. 여기에는 [`percentile_cont`](../core/functions.md#sqlalchemy.sql.functions.percentile_cont "sqlalchemy.sql.functions.percentile_cont"), [`dense_rank`](../core/functions.md#sqlalchemy.sql.functions.dense_rank "sqlalchemy.sql.functions.dense_rank") 등의 함수가 포함됩니다.

  더 보기

  [새로운 함수 기능, “WITHIN GROUP”, array_agg와 집합 집계 함수](migration_11.md#change-3132)

  참고: [#1370](https://www.sqlalchemy.org/trac/ticket/1370)
- **[sql] [feature] [postgresql]**

  올바른 타입의 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")를 자동으로 반환하고 인덱스/슬라이스 연산을 지원하는 SQL 표준 함수 [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg")와, 추가 비교 기능이 있는 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")를 반환하는 [`array_agg()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array_agg "sqlalchemy.dialects.postgresql.array_agg")에 대한 지원을 추가했습니다. 배열은 현재 PostgreSQL에서만 지원되므로 실제로는 PostgreSQL에서만 동작합니다. 또한 PG의 “ORDER BY” 확장을 지원하는 새 구문 [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by")를 추가했습니다.

  더 보기

  [새로운 함수 기능, “WITHIN GROUP”, array_agg와 집합 집계 함수](migration_11.md#change-3132)

  참고: [#3132](https://www.sqlalchemy.org/trac/ticket/3132)
- **[sql] [feature]**

  Core에 새 타입 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")를 추가했습니다. 이는 PostgreSQL [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입의 기반이며, 일부 함수를 비롯해 배열을 지원하는 여러 SQL 표준 기능의 지원과, 궁극적으로 DB2나 Oracle처럼 “배열” 개념이 있는 다른 데이터베이스의 네이티브 배열 지원을 시작하기 위해 이제 Core의 일부가 되었습니다. 또한 새 연산자 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")와 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")이 추가되었습니다. 이들은 PostgreSQL의 배열 구문뿐 아니라 MySQL에서 사용할 수 있는(안타깝게도 PostgreSQL에서는 사용할 수 없는) 서브쿼리도 지원합니다.

  더 보기

  [Core에 배열 지원 추가, 새로운 ANY와 ALL 연산자](migration_11.md#change-3516)

  참고: [#3516](https://www.sqlalchemy.org/trac/ticket/3516)
- **[sql] [change] [mysql]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 자신을 “자동 증가” 열로 간주하는 체계가 변경되어, 복합 기본 키가 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에는 더 이상 자동 증가가 암시적으로 활성화되지 않습니다. 단일 정수 기본 키에 대해 암시적 자동 증가를 활성화하는 SQLAlchemy의 오랜 동작을 유지하면서도 복합 PK 구성 열에 자동 증가를 활성화할 수 있도록, [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수에 세 번째 상태 `"auto"`가 추가되었으며 이것이 이제 기본값입니다.

  더 보기

  [복합 기본 키 열에 대해 .autoincrement 지시문이 더 이상 암시적으로 활성화되지 않음](migration_11.md#change-3216)

  [AUTO_INCREMENT가 있는 복합 기본 키에 대해 더 이상 암시적 KEY를 생성하지 않음](migration_11.md#change-mysql-3216)

  참고: [#3216](https://www.sqlalchemy.org/trac/ticket/3216)
- **[sql] [bug]**

  `FromClause.count()`가 사용 중단되었습니다. 이 함수는 테이블의 임의 열을 사용하므로 신뢰할 수 없습니다. Core에서는 `func.count()`를 우선 사용해야 합니다.

  참고: [#3724](https://www.sqlalchemy.org/trac/ticket/3724)
- **[sql] [bug]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 소문자 t의 [`TableClause`](../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause")에 연결된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 연결된 경우 다소 부적절하게 발생하던 단언 오류를 수정했습니다. 인덱스를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 연결하는 목적에서는 이 연결을 무시해야 합니다.

  참고: [#3616](https://www.sqlalchemy.org/trac/ticket/3616)
- **[sql] [bug]**

  [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 구문은 이제 컴파일 시점에 늦게 평가되는 완전한 Core 표현식 요소입니다. 이전에는 이 함수가 단지 변환 함수로서, 열 지향 표현식의 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")이나 주어진 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체의 복사본을 반환하는 방식으로 여러 표현식 입력을 처리했습니다. 특히 이 때문에 ORM 수준 표현식 변환이 (예: 지연 로딩을 위해) 열을 바인드 매개변수로 변환할 때 이 연산이 논리적으로 유지되지 못했습니다.

  더 보기

  [type_coerce 함수가 이제 영속적인 SQL 요소](migration_11.md#change-3531)

  참고: [#3531](https://www.sqlalchemy.org/trac/ticket/3531)
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 타입 확장기는 이제 테이블별 이벤트가 구현 타입에서 바깥 타입으로 전파되도록 하는 것과 관련해 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 구현, 일반적으로 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이나 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")과 함께 동작합니다. 이 이벤트들은 제약 조건이나 PostgreSQL 타입(예: ENUM)이 부모 테이블과 함께 올바르게 생성(및 경우에 따라 삭제)되도록 하는 데 사용됩니다.

  더 보기

  [TypeDecorator가 이제 Enum, Boolean, “스키마” 타입과 자동으로 동작](migration_11.md#change-2919)

  참고: [#2919](https://www.sqlalchemy.org/trac/ticket/2919)
- **[sql] [bug]**

  [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 구문과 [`Query.union()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.union "sqlalchemy.orm.Query.union") 같은 관련 구문의 동작은 이제, 내장된 SELECT 문에 LIMIT, OFFSET 및/또는 ORDER BY가 포함되어 있어 괄호로 묶어야 하는 경우를 처리합니다. 이러한 쿼리는 **SQLite에서는 동작하지 않으며** 이전과 같이 그 백엔드에서 실패하지만, 이제 다른 모든 백엔드에서는 동작해야 합니다.

  더 보기

  [LIMIT/OFFSET/ORDER BY가 있는 SELECT의 UNION 등에서 이제 내장된 select를 괄호로 묶음](migration_11.md#change-2528)

  참고: [#2528](https://www.sqlalchemy.org/trac/ticket/2528)

### schema

- **[schema] [enhancement]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 전달된 기본값 생성 함수는 이제 “update_wrapper”나, 함수가 아닌 콜러블이 전달된 경우 그에 상응하는 함수를 거치므로, 인트로스펙션 도구가 감싸인 함수의 이름과 docstring을 유지합니다. hsum님이 풀 리퀘스트를 제공했습니다.

### postgresql

- **[postgresql] [feature]**

  새 PostgreSQL 전용 [`Insert`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert "sqlalchemy.dialects.postgresql.dml.Insert") 객체를 사용하는 PostgreSQL의 INSERT..ON CONFLICT 지원을 추가했습니다. 풀 리퀘스트와 많은 노력은 Robin Thomas님이 제공했습니다.

  더 보기

  [INSERT..ON CONFLICT (DO UPDATE | DO NOTHING) 지원](migration_11.md#change-3529)

  참고: [#3529](https://www.sqlalchemy.org/trac/ticket/3529)
- **[postgresql] [feature]**

  [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 `postgresql_concurrently` 플래그가 설정되어 있고 사용 중인 데이터베이스가 PostgreSQL 버전 9.2 이상으로 감지되면 DROP INDEX의 DDL이 “CONCURRENTLY”를 내보냅니다. CREATE INDEX의 경우에도 PG 버전이 8.2 미만이면 이 절을 생략하는 데이터베이스 버전 감지가 추가되었습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature]**

  어떤 종류의 뷰를 반환할지 지정할 수 있는 새 매개변수 `PGInspector.get_view_names.include`를 추가했습니다. 현재 “plain”과 “materialized” 뷰가 포함됩니다. Sebastian Bank님이 풀 리퀘스트를 제공했습니다.

  참고: [#3588](https://www.sqlalchemy.org/trac/ticket/3588)
- **[postgresql] [feature]**

  PostgreSQL에서 인덱스의 TABLESPACE를 지정할 수 있도록 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 `postgresql_tablespace` 인수를 추가했습니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 같은 이름 매개변수를 보완합니다. Benjamin Bertrand님이 풀 리퀘스트를 제공했습니다.

  참고: [#3720](https://www.sqlalchemy.org/trac/ticket/3720)
- **[postgresql] [feature]**

  PostgreSQL 백엔드에서 `FOR UPDATE`의 `FOR NO KEY UPDATE` 버전을 렌더링하고 `FOR SHARE` 대신 `FOR KEY SHARE`를 렌더링하는 새 매개변수 [`GenerativeSelect.with_for_update.key_share`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update.params.key_share "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")를 추가했습니다. Sergey Skopin님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature] [oracle]**

  PostgreSQL과 Oracle 백엔드에서 `FOR UPDATE` 또는 `FOR SHARE` 잠금에 대해 `SKIP LOCKED` 구를 렌더링하는 새 매개변수 [`GenerativeSelect.with_for_update.skip_locked`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.with_for_update.params.skip_locked "sqlalchemy.sql.expression.GenerativeSelect.with_for_update")를 추가했습니다. Jack Zhou님이 풀 리퀘스트를 제공했습니다.
- **[postgresql] [feature]**

  PyGreSQL PostgreSQL 방언을 위한 새 방언을 추가했습니다. 노력해 주신 Christoph Zwerschke님과 Kaolin Imago Fire님께 감사드립니다.
- **[postgresql] [feature]**

  다른 설정과 관계없이 값에 JSON NULL 값을 사용해야 함을 나타내는 새 상수 `JSON.NULL`을 추가했습니다.

  더 보기

  [새 JSON.NULL 상수 추가](migration_11.md#change-3514-jsonnull)

  참고: [#3514](https://www.sqlalchemy.org/trac/ticket/3514)
- **[postgresql] [change]**

  오랫동안 사용 중단 상태였던 `sqlalchemy.dialects.postgres` 모듈이 제거되었습니다. 이 모듈은 수년간 경고를 내보냈으며 프로젝트는 `sqlalchemy.dialects.postgresql`을 호출해야 합니다. 그러나 `postgres://` 형식의 엔진 URL은 계속 동작합니다.
- **[postgresql] [bug]**

  [`Inspector.get_view_definition()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_view_definition "sqlalchemy.engine.reflection.Inspector.get_view_definition") 메서드의 PostgreSQL 버전에 구체화된 뷰(materialized view)의 원본을 리플렉션하는 지원을 추가했습니다.

  참고: [#3587](https://www.sqlalchemy.org/trac/ticket/3587)
- **[postgresql] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이나 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 하위 타입을 참조하는 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 객체를 “CREATE TABLE”이나 “DROP TABLE” 안에서 사용하면 이제 예상대로 “CREATE TYPE”과 “DROP TYPE” DDL을 내보냅니다.

  더 보기

  [이제 ENUM을 사용하는 ARRAY가 해당 ENUM에 대한 CREATE TYPE을 내보냅니다](migration_11.md#change-2729)

  참고: [#2729](https://www.sqlalchemy.org/trac/ticket/2729)
- **[postgresql] [bug]**

  [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY"), [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON"), [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 같은 특수 데이터 타입의 “hashable” 플래그가 이제 False로 설정되므로, 행 안에 엔티티를 포함하는 ORM 쿼리에서 이러한 타입을 가져올 수 있습니다.

  더 보기

  [“해시 불가능한” 타입에 관한 변경, ORM 행 중복 제거에 영향](migration_11.md#change-3499)

  [ARRAY와 JSON 타입이 이제 “해시 불가능”을 올바르게 지정](migration_11.md#change-3499-postgresql)

  참고: [#3499](https://www.sqlalchemy.org/trac/ticket/3499)
- **[postgresql] [bug]**

  PostgreSQL [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 타입은 이제 다차원 인덱스 접근을 지원합니다. 예를 들어 [`ARRAY.dimensions`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY.params.dimensions "sqlalchemy.dialects.postgresql.ARRAY") 매개변수를 원하는 차원 수로 설정하면 명시적 캐스트나 타입 강제 변환 없이 `somecol[5][6]` 같은 표현식을 사용할 수 있습니다.

  더 보기

  [ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](migration_11.md#change-3503)

  참고: [#3487](https://www.sqlalchemy.org/trac/ticket/3487)
- **[postgresql] [bug]**

  인덱스 접근을 사용할 때 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")과 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB")의 반환 타입이 PostgreSQL 자체처럼 동작하도록 수정되어, 그 자체가 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")이나 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 타입인 표현식을 반환합니다. 이전에는 접근자가 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")을 반환해 이후 JSON과 같은 연산자를 사용할 수 없었습니다.

  더 보기

  [ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](migration_11.md#change-3503)

  참고: [#3503](https://www.sqlalchemy.org/trac/ticket/3503)
- **[postgresql] [bug]**

  [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON"), [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB"), [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 데이터 타입은 이제 JSON 타입의 `column[someindex].astext` 또는 HSTORE 타입의 `column[someindex]` 같은 인덱스 텍스트 접근 연산의 반환 타입을 [`JSON.astext_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.params.astext_type "sqlalchemy.dialects.postgresql.JSON")과 [`HSTORE.text_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE.params.text_type "sqlalchemy.dialects.postgresql.HSTORE") 매개변수로 완전히 제어할 수 있게 합니다.

  더 보기

  [ARRAY, JSON, HSTORE의 인덱스 접근에서 올바른 SQL 타입이 설정됨](migration_11.md#change-3503)

  참고: [#3503](https://www.sqlalchemy.org/trac/ticket/3503)
- **[postgresql] [bug]**

  [`Comparator.astext`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.Comparator.astext "sqlalchemy.dialects.postgresql.JSON.Comparator.astext") 수정자는 더 이상 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast")를 암시적으로 호출하지 않습니다. PG의 JSON/JSONB 타입이 서로 간의 교차 캐스팅도 허용하기 때문입니다. `col[someindex].cast(Integer)`처럼 JSON 인덱스 접근에 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast")를 사용하는 코드는 [`Comparator.astext`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON.Comparator.astext "sqlalchemy.dialects.postgresql.JSON.Comparator.astext")를 명시적으로 호출하도록 변경해야 합니다.

  더 보기

  [이제 JSON cast() 연산에는 .astext를 명시적으로 호출해야 합니다](migration_11.md#change-3503-cast)

  참고: [#3503](https://www.sqlalchemy.org/trac/ticket/3503)

### mysql

- **[mysql] [feature]**

  AUTOCOMMIT 격리 수준 설정을 통해 MySQL 드라이버에서 “자동 커밋”에 대한 지원을 추가했습니다. Roman Podoliaka님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [AUTOCOMMIT “격리 수준” 지원 추가](migration_11.md#change-3332)

  참고: [#3332](https://www.sqlalchemy.org/trac/ticket/3332)
- **[mysql] [feature]**

  MySQL 5.7용 [`JSON`](../dialects/mysql.md#sqlalchemy.dialects.mysql.JSON "sqlalchemy.dialects.mysql.JSON")을 추가했습니다. JSON 타입은 MySQL에서 JSON 값을 영속화하고, JSON 구조의 개별 경로를 참조하기 위해 `JSON_EXTRACT` 함수를 사용하여 “getitem”과 “getpath”의 기본적인 연산자 지원을 제공합니다.

  더 보기

  [MySQL JSON 지원](migration_11.md#change-3547)

  참고: [#3547](https://www.sqlalchemy.org/trac/ticket/3547)
- **[mysql] [change]**

  MySQL 방언은 이제 첫 번째 열이 아닌 열에 AUTO_INCREMENT가 있는 복합 기본 키가 있는 InnoDB 테이블에 대해 CREATE TABLE DDL을 생성할 때 추가 “KEY” 지시문을 생성하지 않습니다. InnoDB의 이 제한을 극복하기 위해, 이제 PRIMARY KEY 제약 조건은 AUTO_INCREMENT 열이 열 목록의 맨 앞에 오도록 생성됩니다.

  더 보기

  [AUTO_INCREMENT가 있는 복합 기본 키에 대해 더 이상 암시적 KEY를 생성하지 않음](migration_11.md#change-mysql-3216)

  [복합 기본 키 열에 대해 .autoincrement 지시문이 더 이상 암시적으로 활성화되지 않음](migration_11.md#change-3216)

  참고: [#3216](https://www.sqlalchemy.org/trac/ticket/3216)

### sqlite

- **[sqlite] [feature]**

  SQLite 방언이 이제 외래 키 제약 조건 안의 ON UPDATE와 ON DELETE 구를 리플렉션합니다. Michal Petrucha님이 풀 리퀘스트를 제공했습니다.
- **[sqlite] [feature]**

  SQLite 방언이 이제 기본 키 제약 조건의 이름을 리플렉션합니다. Diana Clarke님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PRIMARY KEY 제약 조건 이름의 리플렉션](migration_11.md#change-3629)

  참고: [#3629](https://www.sqlalchemy.org/trac/ticket/3629)
- **[sqlite] [change]**

  SQLite에서 동작하도록 [`Inspector.get_schema_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_schema_names "sqlalchemy.engine.reflection.Inspector.get_schema_names") 메서드에 대한 지원을 SQLite 방언에 추가했습니다. Brian Van Klaveren님이 풀 리퀘스트를 제공했습니다. 또한 스키마가 있는 인덱스 생성과 스키마에 묶인 테이블의 외래 키 제약 조건 리플렉션에 대한 지원을 바로잡았습니다.

  더 보기

  [원격 스키마 지원 개선](migration_11.md#change-sqlite-schemas)
- **[sqlite] [bug]**

  SQLite가 이 구문을 지원하지 않는 것을 우회하기 위해 오른쪽 중첩 조인을 서브쿼리로 다시 작성하던 SQLite 우회 방법은 이제 SQLite 버전 3.7.16 이상이 감지되면 해제됩니다.

  더 보기

  [SQLite 버전 3.7.16에서 오른쪽 중첩 조인 임시 해결책이 해제됨](migration_11.md#change-3634)

  참고: [#3634](https://www.sqlalchemy.org/trac/ticket/3634)
- **[sqlite] [bug]**

  일부 종류의 쿼리에서 SQLite가 예기치 않게 열 이름을 `tablename.columnname`으로 전달하는 것에 대한 우회 방법은 이제 SQLite 버전 3.10.0 이상이 감지되면 비활성화됩니다.

  더 보기

  [SQLite 버전 3.10.0에서 점이 포함된 열 이름 임시 해결책이 해제됨](migration_11.md#change-3633)

  참고: [#3633](https://www.sqlalchemy.org/trac/ticket/3633)

### mssql

- **[mssql] [feature]**

  [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에서 사용할 수 있는 `mssql_clustered` 플래그는 이제 기본값이 `None`이며, False로 설정할 수 있습니다. 그러면 특히 기본 키에 NONCLUSTERED 키워드가 렌더링되어 다른 인덱스를 “클러스터형”으로 사용할 수 있습니다. Saulius Žemaitaitis님이 풀 리퀘스트를 제공했습니다.
- **[mssql] [feature]**

  [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine")과 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수를 통해 SQL Server 방언에 기본적인 격리 수준 지원을 추가했습니다.

  더 보기

  [SQL Server에 대한 트랜잭션 격리 수준 지원 추가](migration_11.md#change-3534)

  참고: [#3534](https://www.sqlalchemy.org/trac/ticket/3534)
- **[mssql] [change]**

  스키마로 한정된 테이블에 별칭을 생성하려는 MSSQL 방언의 시도를 비활성화할 수 있도록 [#3424](https://www.sqlalchemy.org/trac/ticket/3424)의 일부로 버전 1.0.5에 도입된 `legacy_schema_aliasing` 플래그는 이제 기본값이 False입니다. 명시적으로 켜지 않는 한 이제 이전 동작은 비활성화됩니다.

  더 보기

  [이제 legacy_schema_aliasing 플래그가 False로 설정됩니다](migration_11.md#change-3434)

  참고: [#3434](https://www.sqlalchemy.org/trac/ticket/3434)
- **[mssql] [bug]**

  `VARBINARY` 데이터 타입과 함께 적절할 때 `BinaryNull` 심볼을 사용하도록 mxODBC 방언을 조정했습니다. Sheila Allen님이 풀 리퀘스트를 제공했습니다.
- **[mssql] [bug]**

  SQL Server 방언이 길이가 제한되지 않은 문자열이나 다른 가변 길이 열 타입을 리플렉션할 때 문자열의 길이 어트리뷰트에 토큰 `"max"`를 할당하던 문제를 수정했습니다. `"max"` 토큰을 명시적으로 사용하는 것은 SQL Server 방언이 지원하지만, 이는 기본 문자열 타입의 일반적인 규약에 속하지 않으며, 대신 길이를 None으로 두어야 합니다. 이제 방언은 타입을 리플렉션할 때 길이에 None을 할당하므로 타입이 다른 컨텍스트에서도 정상적으로 동작합니다.

  더 보기

  [리플렉션 시 String / 가변 길이 타입이 더 이상 “max”를 명시적으로 나타내지 않음](migration_11.md#change-3504)

  참고: [#3504](https://www.sqlalchemy.org/trac/ticket/3504)

### misc

- **[feature] [ext]**

  [변경 추적](../orm/extensions/mutable.md#mutable-toplevel) 확장에 [`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")과 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList") 도우미 클래스를 추가했습니다. Jeong YunWon님이 풀 리퀘스트를 제공했습니다.

  참고: [#3297](https://www.sqlalchemy.org/trac/ticket/3297)
- **[bug] [ext]**

  하이브리드 프로퍼티나 메서드에 지정된 docstring이 이제 클래스 수준에서 반영되므로 Sphinx autodoc 같은 도구와 함께 동작합니다. 여기의 동작 방식은 하이브리드 프로퍼티에 대해 표현식을 일부 감싸는 것을 반드시 수반하므로, 인트로스펙션을 사용하면 다르게 보일 수 있습니다.

  더 보기

  [하이브리드 프로퍼티와 메서드가 이제 docstring과 .info를 전파](migration_11.md#change-3653)

  참고: [#3653](https://www.sqlalchemy.org/trac/ticket/3653)
- **[bug] [sybase]**

  지원되지 않는 Sybase 방언은 이제 “offset”을 포함하는 쿼리를 컴파일하려고 하면 `NotImplementedError`를 발생시킵니다. Sybase에는 직접적인 “offset” 기능이 없습니다.

  참고: [#2278](https://www.sqlalchemy.org/trac/ticket/2278)
