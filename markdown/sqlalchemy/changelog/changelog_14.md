<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_14.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 1.4 변경 이력

이 문서는 1.4 릴리스 전반에 걸쳐 이루어진 개별 이슈 수준의 변경 사항을 자세히 설명합니다. 1.4의 새로운 기능에 대한 서술형 개요는 [SQLAlchemy 1.4의 새로운 기능](migration_14.md#migration-14-toplevel)을 참고하세요.

## 1.4.55

릴리스 날짜 없음

## 1.4.54

릴리스: September 5, 2024

### general

- **[general] [change]**

  `pyproject.toml`의 `setuptools<69.3` 고정을 제거했습니다. 이 고정은 [**PEP 625**](https://peps.python.org/pep-0625/)를 사용하도록 하는 setuptools의 갑작스러운 변경이 적용되는 것을 막기 위한 것이었습니다. 그 변경은 pypi에 있는 SQLAlchemy 소스 배포판의 파일 이름을 모두 소문자로 바꾸므로, 이전 이름 지정 방식을 기대하던 다양한 빌드 환경에서 문제를 일으킬 가능성이 높습니다. 그러나 이 고정이 더 새로운 setuptools를 사용하려는 환경을 가로막고 있으므로, 이제는 빌드 환경이 setuptools 변경을 대체로 수용했을 것이라는 가정하에 이 변경을 진행하기로 결정했습니다.

  이 변경은 버전 2.0.33에서 처음 릴리스되었지만, 진행 중인 릴리스를 지원하기 위해 1.4.54로 백포트됩니다.

  참고: [#11818](https://www.sqlalchemy.org/trac/ticket/11818)
- **[general] [change]**

  최신 버전의 setuptools가 이 확장의 존재를 적극적으로 거부하므로, 1.4 시리즈에서 setuptools “test” 명령을 제거했습니다. 이 변경은 이미 2.0 시리즈에 포함되어 있었습니다. 테스트 스위트를 실행하려면 `tox` 명령을 사용하세요.

### orm

- **[orm] [bug] [regression]**

  1.3에서부터의 회귀를 수정했습니다. ORM 매핑된 열을 직접 반환하는 하이브리드 프로퍼티의 경우, 하이브리드 프로퍼티에 사용되는 열 키가 하이브리드 프로퍼티 자체가 사용하는 키가 아니라 반환하는 기반 열의 키로 채워질 수 있었습니다.

  참고: [#11728](https://www.sqlalchemy.org/trac/ticket/11728)

### postgresql

- **[postgresql] [bug]**

  asyncpg 드라이버에서, 특히 `MissingGreenlet` 조건이나 asyncpg 자체가 발생시키지 않은 다른 오류로 롤백 또는 커밋이 실패하면 트랜잭션이 여전히 유휴 상태인데도 어떤 경우든 asyncpg 트랜잭션을 버리던 심각한 문제를 수정했습니다. 이로 인해 서버 측에 유휴 트랜잭션이 남은 상태로 연결 풀에 되돌아갔습니다. 이제 asyncpg 자체의 외부에서 발생한 오류에 대해서는 “트랜잭션 닫힘” 플래그가 리셋되지 않습니다. asyncpg 자체가 `.commit()` 또는 `.rollback()`에 대해 오류를 발생시키면, 그때는 asyncpg가 이 트랜잭션을 버립니다.

  참고: [#11819](https://www.sqlalchemy.org/trac/ticket/11819)

## 1.4.53

릴리스: July 29, 2024

### general

- **[general] [bug]**

  현재 가능한 범위까지 완전한 Python 3.13 지원을 설정하고, 내부 언어 헬퍼와 serializer 확장 모듈의 문제를 수정했습니다.

  버전 1.4의 경우, 두 단어로 된 이름에 밑줄 대신 대시를 사용하도록 setup.cfg의 “extras” 이름도 현대화합니다. 잠재적인 호환성 문제를 수용하기 위해 밑줄 이름도 여전히 존재합니다.

  참고: [#11417](https://www.sqlalchemy.org/trac/ticket/11417)

### orm

- **[orm] [bug] [regression]**

  1.4부터 있던 회귀를 수정했습니다. 임시 객체에서 “dynamic” 전략을 사용하는 컬렉션에 접근하여 쿼리를 시도하면, 1.3에서 발생하던 예상된 [`NoResultFound`](../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound") 대신 내부 오류가 발생했습니다.

  참고: [#11562](https://www.sqlalchemy.org/trac/ticket/11562)

### engine

- **[engine] [usecase]**

  asyncio 호출을 greenlet에 맞게 조정하는 데 사용되는 내부 표현을 수정하여, SQLAlchemy의 “greenlet-to-asyncio” 패턴을 직접 구현하는 서드파티 라이브러리와 덕 타이핑으로 호환될 수 있게 했습니다. `__sqlalchemy_greenlet_provider__ = True` 어트리뷰트가 있는 greenlet 안에서 코드를 실행하면 `sqlalchemy.util.await_only()`를 직접 호출할 수 있습니다.
- **[engine] [bug]**

  SQLAlchemy 1.x 시리즈에 한정된 C 확장을 Python 3.13에서 작동하도록 조정했습니다. Ben Beasley님이 풀 리퀘스트를 제공했습니다.

  참고: [#11499](https://www.sqlalchemy.org/trac/ticket/11499)

### sql

- **[sql] [bug]**

  [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 구성 요소의 [`TextualSelect.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect.add_cte "sqlalchemy.sql.expression.TextualSelect.add_cte") 메서드를 사용하면 서로 다른 CTE 표현식을 구별하는 올바른 캐시 키가 설정되지 않던 캐싱 문제를 수정했습니다.

  참고: [#11471](https://www.sqlalchemy.org/trac/ticket/11471)
- **[sql] [bug]**

  [`Select.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update "sqlalchemy.sql.expression.Select.with_for_update")의 [`Select.with_for_update.key_share`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.key_share "sqlalchemy.sql.expression.Select.with_for_update") 요소가 캐시 키의 일부로 고려되지 않아, 그 외에는 동일한 문에 이 매개변수의 서로 다른 변형을 사용하면 잘못된 캐싱으로 이어지던 캐싱 문제를 수정했습니다.

  참고: [#11544](https://www.sqlalchemy.org/trac/ticket/11544)

### mypy

- **[mypy] [bug]**

  mypy 인터프리터의 변경이 플러그인이 사용하는 접근 방식과 더 이상 호환되지 않으므로, 사용 중단된 mypy 플러그인은 최신 mypy 1.11.0 시리즈에서 더 이상 완전히 작동하지 않습니다. 코드가 sqlalchemy2-stubs와 함께 mypy 플러그인에 의존하는 경우, mypy를 1.11.0 시리즈 미만으로 고정하는 것이 좋습니다. SQLAlchemy 2.0 시리즈로 업그레이드하고 최신 타입 어노테이션으로 마이그레이션하는 것을 고려하세요.

  더 보기

  mypy_toplevel – 절이 제거되었습니다

### sqlite

- **[sqlite] [bug] [reflection]**

  복잡한 표현식을 올바르게 고려하도록 SQLite의 계산된 열 리플렉션을 수정했습니다.

  참고: [#11582](https://www.sqlalchemy.org/trac/ticket/11582)

### mssql

- **[mssql] [bug]**

  윈도 함수의 “프레임 지정”(예: “ROWS BETWEEN” 등)을 렌더링할 때 SQL Server 드라이버가 바인드 매개변수를 지원하지 않는 문제를 수정했습니다.

  참고: [#11514](https://www.sqlalchemy.org/trac/ticket/11514)

## 1.4.52

릴리스: March 4, 2024

### orm

- **[orm] [bug]**

  ON 절이 관계 대상이나 유사한 것이 아니라 일반 SQL 비교로 주어진 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")에 ORM [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")가 적용되지 않던 버그를 수정했습니다.

  이는 버전 2.0의 2.0.22에서 수정된 동일한 문제의 백포트입니다.

  **갱신** - 이 수정은 `select_from()` 목록에만 나타난 서브클래스 엔티티에 단일 상속 조건이 올바르게 적용되지 않던 문제도 해결하는 것으로 확인되었습니다. [#11412](https://www.sqlalchemy.org/trac/ticket/11412)를 참고하세요

  참고: [#10365](https://www.sqlalchemy.org/trac/ticket/10365), [#11412](https://www.sqlalchemy.org/trac/ticket/11412)

## 1.4.51

릴리스: January 2, 2024

### orm

- **[orm] [bug]**

  버전 0.9.8에서 릴리스된 [#3208](https://www.sqlalchemy.org/trac/ticket/3208)에 대해 처음 구현된 수정을 개선했습니다. 일부 테스트 스위트 구성이나 동적 클래스 생성 환경에서 일어날 수 있는 것처럼, 개별 매핑된 클래스가 가비지 컬렉션되는 동시에 새로운 매핑된 클래스가 생성되는 경우, declarative가 내부적으로 사용하는 클래스 레지스트리에 경쟁 조건이 발생할 수 있었습니다. 이미 추가된 weakref 검사에 더하여, “list changed while iterating” 오류를 피하기 위해 이터레이션 대상 항목의 리스트도 먼저 복사합니다. Yilei Yang님이 풀 리퀘스트를 제공했습니다.

  참고: [#10782](https://www.sqlalchemy.org/trac/ticket/10782)

### asyncio

- **[asyncio] [bug]**

  연결 풀의 asyncio 버전에서 [`AsyncEngine.dispose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose")를 호출하면 asyncio 호환 뮤텍스의 사용이 완전히 다시 설정되지 않은 새 연결 풀이 생성되던 심각한 문제를 수정했습니다. 이 때문에 일반 `threading.Lock()`이 사용되어, `asyncio.gather()` 같은 동시성 기능을 사용할 때 asyncio 컨텍스트에서 교착 상태가 발생했습니다.

  참고: [#10813](https://www.sqlalchemy.org/trac/ticket/10813)

### mysql

- **[mysql] [bug]**

  1.0보다 오래된 PyMySQL 버전으로 풀 pre-ping을 사용할 때, 티켓 [#10492](https://www.sqlalchemy.org/trac/ticket/10492)의 수정으로 도입된 회귀를 수정했습니다.

  참고: [#10650](https://www.sqlalchemy.org/trac/ticket/10650)

## 1.4.50

릴리스: October 29, 2023

### orm

- **[orm] [bug]**

  관계 대상에 대해 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용하는 서브쿼리에서 일부 형태의 ORM “어노테이션”이 이루어지지 못하게 하던 근본적인 문제를 수정했습니다. 이러한 어노테이션은 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 안이나 다른 ORM 전용 시나리오처럼 특수한 상황에서 서브쿼리를 사용할 때마다 사용됩니다.

  참고: [#10223](https://www.sqlalchemy.org/trac/ticket/10223)

### sql

- **[sql] [bug]**

  `literal_execute=True`와 함께 동일한 바인드 매개변수를 두 번 이상 사용하고 다른 리터럴 렌더링 매개변수와 일부 조합으로 결합하면, 이터레이션 문제로 인해 잘못된 값이 렌더링되던 문제를 수정했습니다.

  참고: [#10142](https://www.sqlalchemy.org/trac/ticket/10142)
- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 다른 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")를 언피클링할 때, 타입 객체에 특화된 SQL 표현식을 생성하는 데 사용되는 올바른 “comparator” 객체를 복원하지 못하던 문제를 수정했습니다.

  참고: [#10213](https://www.sqlalchemy.org/trac/ticket/10213)

### schema

- **[schema] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 모두에 포함된 Oracle 전용 매개변수 [`Identity.order`](../core/defaults.md#sqlalchemy.schema.Identity.params.order "sqlalchemy.schema.Identity")의 렌더링을 수정해, PostgreSQL과 같은 다른 백엔드가 아니라 Oracle 백엔드에서만 이루어지도록 했습니다. 향후 릴리스에서는 [`Identity.order`](../core/defaults.md#sqlalchemy.schema.Identity.params.order "sqlalchemy.schema.Identity"), [`Sequence.order`](../core/defaults.md#sqlalchemy.schema.Sequence.params.order "sqlalchemy.schema.Sequence"), [`Identity.on_null`](../core/defaults.md#sqlalchemy.schema.Identity.params.on_null "sqlalchemy.schema.Identity") 매개변수의 이름을 Oracle 전용 이름으로 바꾸고 이전 이름은 사용 중단할 예정입니다. 이 매개변수들은 Oracle에만 적용됩니다.

  참고: [#10207](https://www.sqlalchemy.org/trac/ticket/10207)

### mysql

- **[mysql] [usecase]**

  aiomysql이 다시 유지 관리되는 것으로 보여 aiomysql 방언을 업데이트했습니다. 버전 0.2.0을 사용해 CI 테스트에 다시 추가했습니다.
- **[mysql] [bug]**

  MySQL의 “pre-ping” 루틴에서 새로 생긴 비호환성을 수정했습니다. 원하지 않는 “자동 재연결” 기능을 비활성화하기 위해 `connection.ping()`에 전달하는 `False` 인수가 MySQL 드라이버와 백엔드에서 사용 중단되고 있으며, MySQL 네이티브 클라이언트 드라이버의 일부 버전에서 경고를 발생시키고 있습니다. mysqlclient에서는 이 인수를 제거했습니다. PyMySQL과 PyMySQL 기반 드라이버에서는 이 매개변수가 언젠가 사용 중단된 뒤 제거될 예정이므로, 이러한 여러 제거 단계에 미리 대비하기 위해 API 인트로스펙션을 사용합니다.

  참고: [#10492](https://www.sqlalchemy.org/trac/ticket/10492)

### mssql

- **[mssql] [bug] [reflection]**

  identity 시작 값이 큰(18자리 초과) bigint 열에서 identity 열 리플렉션이 실패하던 문제를 수정했습니다.

  참고: [#10504](https://www.sqlalchemy.org/trac/ticket/10504)

## 1.4.49

릴리스: July 5, 2023

### platform

- **[platform] [usecase]**

  Python 3.12에서 완전히 동작하도록 호환성 개선

### sql

- **[sql] [bug]**

  [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")에서 “flags”를 사용할 때 “안정적인” 캐시 키가 생성되지 않던, 즉 캐시 키가 매번 계속 바뀌어 캐시 오염을 일으키던 문제를 수정했습니다. [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")에도 플래그와 실제 치환 표현식 모두에 같은 문제가 있었습니다. 이제 플래그는 바인드 매개변수가 아니라 안전한 문자열(safestring)로 렌더링되는 고정된 수정자 문자열로 표현되며, 치환 표현식은 “binary” 요소의 기본 부분 안에 설정되어 적절한 캐시 키를 생성합니다.

  이 변경의 일부로 [`ColumnOperators.regexp_match.flags`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match.params.flags "sqlalchemy.sql.expression.ColumnOperators.regexp_match")와 [`ColumnOperators.regexp_replace.flags`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace.params.flags "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")가 리터럴 문자열로만 렌더링되도록 수정되었다는 점에 유의하세요. 이전에는 완전한 SQL 표현식, 일반적으로 바인드 매개변수로 렌더링되었습니다. 이 매개변수들은 항상 SQL 표현식 구성 요소가 아니라 일반 Python 문자열로 전달해야 합니다. 실제로 이 매개변수에 SQL 표현식 구성 요소가 사용되었을 것으로는 예상되지 않으므로, 이는 하위 호환되지 않는 변경입니다.

  이 변경은 플래그 유무와 관계없이 [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")에 대해, 그리고 플래그가 있는 [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")에 대해 생성되는 표현식의 내부 구조도 수정합니다. 자체 정규식 구현을 갖춘 서드파티 방언(검색에서 그러한 방언을 찾을 수 없었으므로 영향은 적을 것으로 예상됩니다)은 이에 맞게 구조의 순회 방식을 조정해야 합니다.

  참고: [#10042](https://www.sqlalchemy.org/trac/ticket/10042)
- **[sql] [bug]**

  대부분 내부용인 [`CacheKey`](../core/foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 구성 요소에서 `__ne__()` 연산자가 제대로 구현되지 않아 [`CacheKey`](../core/foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 인스턴스를 서로 비교할 때 무의미한 결과가 나오던 문제를 수정했습니다.

### extensions

- **[extensions] [bug]**

  mypy 1.4와 함께 사용할 때의 mypy 플러그인 문제를 수정했습니다.

## 1.4.48

릴리스: April 30, 2023

### orm

- **[orm] [bug]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 [`hybrid_property()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 표현식 구성의 조합이 캐시 키 불일치를 일으키던 심각한 캐싱 문제를 수정했습니다. 이 문제로 캐시 키가 실제 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 붙들고 있으면서 동등한 구성 요소의 캐시 키와도 일치하지 않아 캐시가 가득 차게 되었습니다.

  참고: [#9728](https://www.sqlalchemy.org/trac/ticket/9728)
- **[orm] [bug]**

  SQL 문 자체가 UNION과 같은 “복합 select”인 경우 [`ORMExecuteState.is_column_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_column_load "sqlalchemy.orm.ORMExecuteState.is_column_load"), [`ORMExecuteState.is_relationship_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_relationship_load "sqlalchemy.orm.ORMExecuteState.is_relationship_load"), [`ORMExecuteState.loader_strategy_path`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.loader_strategy_path "sqlalchemy.orm.ORMExecuteState.loader_strategy_path") 등 여러 ORM 전용 getter가 `AttributeError`를 발생시키던 버그를 수정했습니다.

  참고: [#9634](https://www.sqlalchemy.org/trac/ticket/9634)
- **[orm] [bug]**

  ”별칭 클래스에 대한 관계” 기능을 사용하면서 로더에 `lazy="selectinload"`와 같은 재귀적 즉시 로더를 지정하고, 반대편의 다른 즉시 로더와 함께 사용할 때 발생할 수 있던 무한 루프를 수정했습니다. 순환 검사가 별칭 클래스 관계를 포함하도록 수정되었습니다.

  참고: [#9590](https://www.sqlalchemy.org/trac/ticket/9590)

## 1.4.47

릴리스: March 18, 2023

### sql

- **[sql] [bug]**

  [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 [`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드와, 2.0에만 해당하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드에서 열과 같은 이름으로 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하면, 일부 경우 해당 매개변수가 제시된 SQL 표현식이 조용히 무시되던 버그/회귀를 수정했습니다. 이때 표현식은 같은 이름의 새 매개변수로 대체되고 SQL 함수 등 SQL 표현식의 다른 요소는 모두 버려졌습니다. 구체적으로는 일반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 인스턴스가 아니라 ORM 엔티티를 대상으로 구성된 문에서 발생하며, 문을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 호출하든 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")으로 호출하든 발생했습니다.

  이 문제 중 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 부분은 2.0과 1.4 모두에 존재했으며 1.4로 백포트되었습니다.

  참고: [#9075](https://www.sqlalchemy.org/trac/ticket/9075)
- **[sql] [bug]**

  [`CreateSchema`](../core/ddl.md#sqlalchemy.schema.CreateSchema "sqlalchemy.schema.CreateSchema")와 [`DropSchema`](../core/ddl.md#sqlalchemy.schema.DropSchema "sqlalchemy.schema.DropSchema") DDL 구성 요소를 방언 없이 문자열화할 때 `AttributeError`로 실패하던 문자열화 문제를 수정했습니다.

  참고: [#7664](https://www.sqlalchemy.org/trac/ticket/7664)
- **[sql] [bug]**

  사용자 정의 연산자 함수 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 사용하면 적절한 캐시 키가 생성되지 않아 SQL 캐시의 효율이 떨어지던 심각한 SQL 캐싱 문제를 수정했습니다.

  참고: [#9506](https://www.sqlalchemy.org/trac/ticket/9506)

### mypy

- **[mypy] [bug]**

  SQLAlchemy 1.4를 사용할 때 sqlalchemy2-stubs의 이슈 #236에 대해 이루어질 수 있는 변경에 대응하도록 mypy 플러그인을 조정했습니다. 이 변경은 SQLAlchemy 2.0에서도 동기화된 상태로 유지됩니다. 또한 이 변경은 이전 버전의 sqlalchemy2-stubs와도 하위 호환됩니다.
- **[mypy] [bug]**

  [`mapped()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터에 대해, 세 개 이상의 구성 요소로 된 표현식으로 참조되는 데코레이터(예: `@Backend.mapper_registry.mapped`)를 사용하면 1.4와 2.0 버전 모두에서 발생할 수 있던 mypy 플러그인의 비정상 종료를 수정했습니다. 이제 이 시나리오는 무시됩니다. 플러그인을 사용할 때는 데코레이터 표현식이 두 개의 구성 요소여야 합니다(즉 `@reg.mapped`).

  참고: [#9102](https://www.sqlalchemy.org/trac/ticket/9102)

### postgresql

- **[postgresql] [bug]**

  asyncpg 방언에 SELECT 문의 `cursor.rowcount` 값을 사용할 수 있을 때 반환하는 지원을 추가했습니다. 이는 `cursor.rowcount`의 일반적인 용도는 아니지만, 다른 PostgreSQL 방언은 대체로 이 값을 제공합니다. Michael Gorven님이 풀 리퀘스트를 제공했습니다.

  참고: [#9048](https://www.sqlalchemy.org/trac/ticket/9048)

### mysql

- **[mysql] [usecase]**

  MySQL 인덱스 리플렉션에 `mysql_length` 딕셔너리를 올바르게 리플렉션하는 지원을 추가했습니다. 이전에는 이 딕셔너리가 무시되었습니다.

  참고: [#9047](https://www.sqlalchemy.org/trac/ticket/9047)

### mssql

- **[mssql] [bug]**

  [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table")와 같은 매개변수에 대괄호는 있지만 이름 안에 점이 없는 스키마 이름을 지정하면, 리플렉션 연산에서 스키마 이름을 참조할 때 명시적 대괄호를 토큰 구분자로 해석하는 SQL Server 방언의 문서화된 동작(1.2에서 #2626을 위해 처음 추가됨)에 따라 해석되지 않던 버그를 수정했습니다. #2626의 동작에 대한 원래 가정은 대괄호의 특별한 해석이 점이 있을 때만 의미가 있다는 것이었습니다. 그러나 실제로는 대괄호가 일반 식별자나 구분된 식별자 안에서 유효한 문자가 아니므로 모든 SQL 렌더링 연산에서 식별자 이름의 일부로 포함되지 않습니다. Shan님이 풀 리퀘스트를 제공했습니다.

  참고: [#9133](https://www.sqlalchemy.org/trac/ticket/9133)

### oracle

- **[oracle] [bug]**

  ”CREATE TABLE” 문에 사용될 수 있는 타입이므로 [`ROWID`](../dialects/oracle.md#sqlalchemy.dialects.oracle.ROWID "sqlalchemy.dialects.oracle.ROWID")를 리플렉션되는 타입에 추가했습니다.

  참고: [#5047](https://www.sqlalchemy.org/trac/ticket/5047)

## 1.4.46

릴리스: January 3, 2023

### general

- **[general] [change]**

  이제 SQLAlchemy 2.0 사용 중단 경고가 일반적으로 발생할 상황이지만 `SQLALCHEMY_WARN_20` 환경 변수가 설정되지 않은 경우, 런타임에 처음 한 번 새로운 사용 중단 “우버 경고(uber warning)”가 발생합니다. 이 경고는 최대 한 번만 발생하며, 그 후 불리언을 설정해 두 번째로 발생하지 않도록 합니다.

  이 사용 중단 경고는 요구 사항 파일에 예기치 않은 SQLAlchemy 2.0 업그레이드를 막는 적절한 제약을 설정하지 않았을 수 있는 사용자에게 이를 알리고, 첫 번째 정식 2.0 릴리스가 곧 나올 것으로 예상되므로 SQLAlchemy 2.0 업그레이드 절차를 이용할 수 있다는 점도 알리기 위한 것입니다. 환경 변수 `SQLALCHEMY_SILENCE_UBER_WARNING`을 `"1"`로 설정하면 이 사용 중단 경고를 끌 수 있습니다.

  더 보기

  [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)

  참고: [#8983](https://www.sqlalchemy.org/trac/ticket/8983)
- **[general] [bug]**

  기본 compat 모듈이 일부 시스템 프로퍼티를 감지하기 위해 `platform.architecture()`를 호출하던 회귀를 수정했습니다. 이로 인해 시스템 수준의 `file` 호출에 대한 지나치게 광범위한 시스템 호출이 발생했는데, 일부 보안 환경 구성을 비롯한 특정 상황에서는 이 호출을 사용할 수 없습니다.

  참고: [#8995](https://www.sqlalchemy.org/trac/ticket/8995)

### orm

- **[orm] [bug]**

  [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 같은 DML 문의 내부 SQL 순회에서, 여러 잠재적 문제 중에서도 특히 ORM update/delete 기능과 함께 람다 문을 사용할 때 문제를 일으키던 이슈를 수정했습니다.

  참고: [#9033](https://www.sqlalchemy.org/trac/ticket/9033)

### engine

- **[engine] [bug]**

  eventlet/gevent의 몽키패칭 방식에서 eventlet/gevent `Timeout` 조건을 함께 사용할 때 연결 풀에서 발생할 수 있던 오래된 경쟁 조건을 수정했습니다. 타임아웃으로 중단된 연결 풀 체크아웃이 실패한 상태를 정리하지 못해, 내부 연결 레코드와 때로는 데이터베이스 연결 자체가 “누수”되고 풀이 접근할 수 없는 항목을 가진 잘못된 상태로 남았습니다. 이 문제는 SQLAlchemy 1.2에서 [#4225](https://www.sqlalchemy.org/trac/ticket/4225)로 처음 확인되어 수정되었으나, 당시 수정에서 감지한 실패 유형은 `Exception`이 아닌 `BaseException`을 고려하지 못해 eventlet/gevent `Timeout`이 잡히지 않았습니다. 또한 풀의 최초 연결 내부에 있는 블록도 확인되어, 이 위치에서 같은 조건에 대응하도록 `BaseException` -> “실패한 연결 정리” 블록으로 강화했습니다. 이 복잡한 문제를 끈질기게 찾아내고 설명해 주신 Github 사용자 @niklaus님께 깊이 감사드립니다.

  참고: [#8974](https://www.sqlalchemy.org/trac/ticket/8974)

### sql

- **[sql] [bug]**

  [`FunctionElement.column_valued.joins_implicitly`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued.params.joins_implicitly "sqlalchemy.sql.functions.FunctionElement.column_valued") 매개변수를 추가했습니다. 테이블 값 함수나 열 값 함수를 사용할 때 “카테시안 곱” 경고를 방지하는 데 유용합니다. 이 매개변수는 [#7845](https://www.sqlalchemy.org/trac/ticket/7845)에서 [`FunctionElement.table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")에 이미 도입되었지만 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")에는 추가되지 않았습니다.

  참고: [#9009](https://www.sqlalchemy.org/trac/ticket/9009)
- **[sql] [bug]**

  `literal_binds` 컴파일러 매개변수와 함께 “확장”(즉 “IN”) 매개변수의 컨텍스트에서, 타입에 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression")이 포함된 표현식을 사용하면 SQL 컴파일이 실패하던(2.0에서는 단언문 실패, 1.4에서는 NoneType 오류) 버그를 수정했습니다.

  참고: [#8989](https://www.sqlalchemy.org/trac/ticket/8989)
- **[sql] [bug]**

  람다 SQL 기능에서 리터럴 값의 계산된 타입이 “비교 대상 타입”의 타입 강제 변환 규칙을 고려하지 않아, [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 요소와의 비교 등 SQL 표현식에 타입 정보가 부족해지던 문제를 수정했습니다.

  참고: [#9029](https://www.sqlalchemy.org/trac/ticket/9029)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 타입 `MACADDR8`을 추가했습니다. Asim Farooq님이 풀 리퀘스트를 제공했습니다.

  참고: [#8393](https://www.sqlalchemy.org/trac/ticket/8393)
- **[postgresql] [bug]**

  PostgreSQL의 [`Insert.on_conflict_do_update.constraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update.params.constraint "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update") 매개변수가 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체를 받으면서도 이 인덱스를 개별 인덱스 표현식으로 확장하지 않고, 대신 그 이름을 PostgreSQL이 허용하지 않는 ON CONFLICT ON CONSTRAINT 절에 렌더링하던 버그를 수정했습니다. “제약 조건 이름” 형식은 고유 제약 조건이나 배제(exclude) 제약 조건의 이름만 허용합니다. 이 매개변수는 계속 인덱스를 받지만 이제 렌더링할 때 이를 구성 표현식으로 확장합니다.

  참고: [#9023](https://www.sqlalchemy.org/trac/ticket/9023)

### sqlite

- **[sqlite] [bug]**

  1.4.45에서 [#8804](https://www.sqlalchemy.org/trac/ticket/8804)를 위해 추가된 SQLite 부분 인덱스 리플렉션 지원으로 인한 회귀를 수정했습니다. 아주 오래된 SQLite 버전(아마도 3.8.9 이전)에서 `index_list` pragma 명령이 현재 예상되는 개수의 열을 반환하지 않아 테이블과 인덱스를 리플렉션할 때 예외가 발생했습니다.

  참고: [#8969](https://www.sqlalchemy.org/trac/ticket/8969)

### tests

- **[tests] [bug]**

  tox 4.0 시리즈에서 “passenv” 형식이 변경되어 tox가 올바르게 동작하지 않던, 특히 tox 4.0.6부터 오류를 발생시키던 tox.ini 파일의 문제를 수정했습니다.
- **[tests] [bug]**

  서드파티 방언을 위한 새 제외 규칙 `unusual_column_name_characters`를 추가했습니다. 이름을 적절히 따옴표로 묶더라도 점, 슬래시, 퍼센트 기호 같은 특이한 문자가 포함된 열 이름을 지원하지 않는 서드파티 방언에서는 이 규칙을 “닫을” 수 있습니다.

  참고: [#9002](https://www.sqlalchemy.org/trac/ticket/9002)

## 1.4.45

릴리스: December 10, 2022

### orm

- **[orm] [bug]**

  [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")가 [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 매개변수로 지정된 관계 어트리뷰트에 현재 로딩된 내용을 보존하지 못해, [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")로 캐시에서 완전히 로딩된 객체를 가져오는 전략과 그와 비슷한 기법이 무력화되던 버그를 수정했습니다. 관련된 변경으로, 매핑에서 `lazy='raise'`로 구성되었지만 로딩된 관계를 포함하는 객체를 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")에 전달하면 실패하던 문제를 수정했습니다. 이제 [`Session.merge.load`](../orm/session_api.md#sqlalchemy.orm.Session.merge.params.load "sqlalchemy.orm.Session.merge") 매개변수가 기본값인 `True`로 유지되는 한 병합 과정에서는 “raise” 검사가 중지됩니다.

  전체적으로 이는 1.4 시리즈에서 [#4994](https://www.sqlalchemy.org/trac/ticket/4994)로 도입된 변경에 대한 동작 조정입니다. 해당 변경은 “viewonly” 관계에 기본으로 적용되는 캐스케이드 집합에서 “merge”를 제외했습니다. “viewonly” 관계는 어떤 상황에서도 영속화되지 않으므로, “merge” 중에 그 내용이 옮겨지도록 허용해도 대상 객체의 영속성 동작에는 영향을 주지 않습니다. 이로써 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 다른 곳에서 로딩된 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하는, 흔히 캐시에서 복원하기 위한 사용 사례 하나를 올바르게 충족할 수 있습니다.

  참고: [#8862](https://www.sqlalchemy.org/trac/ticket/8862)
- **[orm] [bug]**

  [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")에서 둘러싸는 SELECT에서 참조된 열로 구성된 표현식이, 해당 표현식의 레이블 이름이 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")을 사용한 어트리뷰트와 일치하는 경우 일부 컨텍스트에서 올바른 SQL을 렌더링하지 못하던 문제를 수정했습니다. 이 문제는 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")에 기본 표현식이 없을 때도 발생했습니다. 당분간 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")에 기본 표현식이 있으면 그 레이블 이름은 여전히 해당 기본값에 사용되며, 같은 이름의 추가 레이블은 계속 무시됩니다. 전반적으로 이 경우는 상당히 까다로워 추가 조정이 필요할 수 있습니다.

  참고: [#8881](https://www.sqlalchemy.org/trac/ticket/8881)

### engine

- **[engine] [bug]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")나 [`Connection.exec_driver_sql()`](../core/connections.md#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하는 텍스트 SQL에서 [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드가 동작하지 않던 문제를 수정했습니다.

  참고: [#8963](https://www.sqlalchemy.org/trac/ticket/8963)

### sql

- **[sql] [usecase]**

  이제 “리터럴 bindparam” 렌더링 연산이 실패하면 값 자체와 사용 중인 데이터 타입을 알려 주는 유용한 정보와 함께 예외가 다시 발생하여, 문에 리터럴 매개변수를 렌더링할 때의 디버깅을 돕습니다.

  참고: [#8800](https://www.sqlalchemy.org/trac/ticket/8800)
- **[sql] [bug]**

  SQLite, asyncpg, MySQL, Oracle 등에서 사용하는 렌더링된 바인드 매개변수의 위치와 때로는 정체성에 관한 일련의 문제를 수정했습니다. PostgreSQL `regexp_replace()` 함수, [#4123](https://www.sqlalchemy.org/trac/ticket/4123)에서 처음 도입된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소의 “중첩” 기능, Oracle에서 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 메서드로 만든 선택 가능한 테이블 등 일부 컴파일된 형식은 매개변수의 순서를 올바르게 유지하지 못했습니다.

  참고: [#8827](https://www.sqlalchemy.org/trac/ticket/8827)

### asyncio

- **[asyncio] [bug]**

  [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에서 동작하지 않는 `merge()` 메서드를 제거했습니다. 이 메서드는 한 번도 동작한 적이 없으며 [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에 잘못 포함된 것이었습니다.

  참고: [#8952](https://www.sqlalchemy.org/trac/ticket/8952)

### postgresql

- **[postgresql] [bug]**

  PG `format_type()` 함수에서 NULL을 반환할 수 있는 대체 백엔드에 대응하도록, PostgreSQL 방언이 테이블에서 열을 리플렉션할 때 열 타입을 고려하는 방식을 조정했습니다.

  참고: [#8748](https://www.sqlalchemy.org/trac/ticket/8748)

### sqlite

- **[sqlite] [usecase]**

  SQLite 백엔드에서 외래 키 구성 요소에 있을 수 있는 “DEFERRABLE”과 “INITIALLY” 키워드를 리플렉션하는 지원을 추가했습니다. Michael Gorven님이 풀 리퀘스트를 제공했습니다.

  참고: [#8903](https://www.sqlalchemy.org/trac/ticket/8903)
- **[sqlite] [usecase]**

  SQLite 방언에서 인덱스에 포함된 표현식 기반 WHERE 조건을 PostgreSQL 방언과 비슷한 방식으로 리플렉션하는 지원을 추가했습니다. Tobias Pfeiffer님이 풀 리퀘스트를 제공했습니다.

  참고: [#8804](https://www.sqlalchemy.org/trac/ticket/8804)
- **[sqlite] [bug]**

  2.0에서 [#4379](https://www.sqlalchemy.org/trac/ticket/4379)의 작은 일부로 릴리스된, 연결된(attached) 스키마의 고유 제약 조건에 대한 SQLite 리플렉션 수정을 백포트했습니다. 이전에는 연결된 스키마의 고유 제약 조건이 SQLite 리플렉션에서 무시되었습니다. Michael Gorven님이 풀 리퀘스트를 제공했습니다.

  참고: [#8866](https://www.sqlalchemy.org/trac/ticket/8866)

### oracle

- **[oracle] [bug]**

  1.4.43에서 릴리스된 Oracle 수정 [#8708](https://www.sqlalchemy.org/trac/ticket/8708)에 이은 추가 수정입니다. Oracle에서 허용하지 않는, 밑줄로 시작하는 바인드 매개변수 이름이 여전히 모든 상황에서 제대로 이스케이프되지는 않았습니다.

  참고: [#8708](https://www.sqlalchemy.org/trac/ticket/8708)
- **[oracle] [bug]**

  Oracle 컴파일러에서 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")의 구문이 잘못되어 소스 테이블을 올바르게 한정하지 않은 채 `COLUMN_VALUE` 이름을 렌더링하던 문제를 수정했습니다.

  참고: [#8945](https://www.sqlalchemy.org/trac/ticket/8945)

## 1.4.44

릴리스: November 12, 2022

### sql

- **[sql] [bug]**

  캐시 키 생성에서 확인된 심각한 메모리 문제를 수정했습니다. 서브쿼리와 함께 많은 ORM 별칭을 사용하는 매우 크고 복잡한 ORM 문에서 캐시 키 생성이 문 자체보다 수십, 수백 배 이상 큰 지나치게 큰 키를 만들 수 있었습니다. 이 문제를 마침내 찾아낼 수 있도록 매우 끈기 있게 오랫동안 도와주신 Rollo Konig Brock님께 깊이 감사드립니다.

  참고: [#8790](https://www.sqlalchemy.org/trac/ticket/8790)

### postgresql

- **[postgresql] [bug] [mssql]**

  PostgreSQL과 SQL Server 방언에 한해, RETURNING 절에 열 표현식을 렌더링할 때 레이블을 생성하는 SQL 표현식 요소에 대해 SELECT 문에서 사용되는 “비익명” 레이블이 제안되도록 컴파일러를 조정했습니다. 대표적인 예는 열 타입의 일부로 출력될 수 있는 SQL 함수로, 이 경우 레이블 이름은 기본적으로 열 이름과 일치해야 합니다. 이는 [#6718](https://www.sqlalchemy.org/trac/ticket/6718), [#6710](https://www.sqlalchemy.org/trac/ticket/6710) 때문에 버전 1.4.21에서 바뀌었던, 명확히 정의되지 않은 동작을 복원합니다. Oracle 방언은 RETURNING 구현이 달라 이 문제의 영향을 받지 않았습니다. 버전 2.0에서는 다른 백엔드에 대한 RETURNING 지원이 크게 확대되면서 이 부분이 전면적으로 변경됩니다.

  참고: [#8770](https://www.sqlalchemy.org/trac/ticket/8770)

### oracle

- **[oracle] [bug]**

  Oracle 방언에서 전체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 한 번에 대상으로 하여 `insert(some_table).values(...).returning(some_table)`을 사용한 INSERT 문이 실행에 실패하고 예외를 발생시키던 문제를 수정했습니다.

### tests

- **[tests] [bug]**

  테스트 스위트의 `--disable-asyncio` 매개변수가 실제로 greenlet 테스트 실행을 막지 못하고, 스위트가 전체 스위트를 “감싸는” greenlet을 사용하는 것도 막지 못하던 문제를 수정했습니다. 이제 이 매개변수를 설정하면 전체 실행 중 greenlet이나 asyncio가 전혀 사용되지 않습니다.

  참고: [#8793](https://www.sqlalchemy.org/trac/ticket/8793)
- **[tests] [bug]**

  메시지 출력을 처리하는 방식에 관한 Mypy 0.990의 변경에 대응하도록 Mypy 플러그인을 테스트하는 테스트 스위트를 조정했습니다. 이 변경은 특정 파일에 대해 참고 사항과 오류를 출력할지 결정할 때 sys.path가 해석되는 방식에 영향을 줍니다. 이 변경으로 테스트 디렉터리 자체에 있는 파일들이 mypy API로 실행될 때 더 이상 메시지를 생성하지 않아 테스트 스위트가 깨졌습니다.

## 1.4.43

릴리스: November 4, 2022

### orm

- **[orm] [bug]**

  중간 매퍼가 상속된 서브클래스 매퍼인 세 매퍼에 걸쳐 즉시 로딩할 때, 외부/내부 조인 즉시 로딩의 특정 조합에서 단언문 실패가 발생하던 조인 즉시 로딩 문제를 수정했습니다.

  참고: [#8738](https://www.sqlalchemy.org/trac/ticket/8738)
- **[orm] [bug]**

  [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 관련된 버그를 수정했습니다. [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")과 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 조합하거나 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")을 사용할 때, 쿼리의 열 절에 JOIN 왼쪽의 엔티티가 명시적으로 포함되지 않으면 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능과 단일 테이블 상속 쿼리에 필요한 IN 조건이 렌더링되지 않았습니다. 이제 올바른 엔티티가 내부적으로 생성되는 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체로 전달되어 왼쪽 엔티티에 대한 조건이 올바르게 추가됩니다.

  참고: [#8721](https://www.sqlalchemy.org/trac/ticket/8721)
- **[orm] [bug]**

  이제 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options") 안에서 사용하는 경우와 같이 특정 “로더 경로”에 추가된 로더 옵션으로 사용하면 유용한 정보를 담은 예외가 발생합니다. [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")는 최상위 로더 옵션으로만 사용하도록 만들어졌으므로 이 사용법은 지원되지 않습니다. 이전에는 내부 오류가 발생했습니다.

  참고: [#8711](https://www.sqlalchemy.org/trac/ticket/8711)
- **[orm] [bug]**

  이름을 지정한 딕셔너리에 기본 키 어트리뷰트 이름을 참조하는 동의어(synonym) 이름을 지정할 수 있도록 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")의 “딕셔너리 모드”를 개선했습니다.

  참고: [#8753](https://www.sqlalchemy.org/trac/ticket/8753)
- **[orm] [bug]**

  [`Mapper.polymorphic_on`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수가 클래스에 직접 매핑되지 않은 SQL 표현식을 참조하면 상속 매퍼에 대한 “selectin_polymorphic” 로딩이 올바르게 동작하지 않던 문제를 수정했습니다.

  참고: [#8704](https://www.sqlalchemy.org/trac/ticket/8704)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 이터레이터로 사용할 때 반복 과정에서 사용자 정의 예외가 발생해 Python 인터프리터가 이터레이터를 닫으면, 내부 DBAPI 커서가 닫히지 않던 문제를 수정했습니다. [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용해 서버 측 커서를 만들 때 이로 인해 서버 측 커서의 동기화가 어긋나는 MySQL 관련 문제가 흔히 발생했으며, [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 직접 접근할 수 없는 최종 사용자 코드는 커서를 닫기 위해 커서에 접근할 수 없었습니다.

  이를 해결하기 위해 이터레이터 메서드 안에서 `GeneratorExit`를 잡아, 이터레이터가 중단되어 정의상 Python 인터프리터에 의해 닫히게 되는 경우 결과 객체를 닫습니다.

  1.4 시리즈에 구현된 이 변경의 일부로, [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")와 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")를 포함한 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 구현에서 `.close()` 메서드를 사용할 수 있도록 했습니다. 이 변경의 2.0 버전에는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 클래스와 함께 사용하는 새로운 컨텍스트 관리자 패턴도 포함됩니다.

  참고: [#8710](https://www.sqlalchemy.org/trac/ticket/8710)

### engine

- **[engine] [bug] [regression]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 닫혀 DBAPI 연결을 연결 풀에 반환하는 과정에 있을 때 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 훅이 모든 경우에 호출되지는 않던 문제를 수정했습니다.

  이 상황은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 연결을 풀에 반환하는 과정에서 DBAPI 연결에 이미 `.rollback()`을 실행한 경우에 발생했습니다. 이때 추가 메서드 호출을 아끼기 위해 연결 풀에 자체 “재설정(reset)”을 생략하도록 지시했습니다. 그러나 이로 인해 이 훅 안에서 사용자 정의 풀 재설정 방식을 사용할 수 없었습니다. 그러한 훅은 정의상 단순히 `.rollback()`을 호출하는 것 이상의 일을 하며 모든 상황에서 호출되어야 하기 때문입니다. 이는 버전 1.4에서 나타난 회귀였습니다.

  버전 1.4에서는 [`PoolEvents.checkin()`](../core/events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin")을 사용자 정의 “재설정” 구현을 위한 대체 이벤트 훅으로 계속 사용할 수 있습니다. 버전 2.0에는 개선된 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset")이 포함될 예정입니다. 이 버전은 asyncio 연결 종료와 같은 추가 시나리오에서도 호출되고 재설정에 관한 컨텍스트 정보도 전달받으므로, 서로 다른 재설정 시나리오에 서로 다른 방식으로 대응하는 “사용자 정의 연결 재설정” 방식을 만들 수 있습니다.

  참고: [#8717](https://www.sqlalchemy.org/trac/ticket/8717)
- **[engine] [bug]**

  [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")와 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")를 포함한 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 [`Result.close()`](../core/connections.md#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드와 [`Result.closed`](../core/connections.md#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed") 어트리뷰트가 포함되도록 했습니다.

  참고: [#8710](https://www.sqlalchemy.org/trac/ticket/8710)

### sql

- **[sql] [bug]**

  리터럴 표현식에 여는 괄호처럼 형식 문자열을 방해할 수 있는 문자가 포함되어 있으면, “익명 레이블” 구조의 구현 세부 사항 때문에 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 컨텍스트와 “익명화된 레이블”이 생성될 수 있는 그 밖의 위치에서 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소가 제대로 동작하지 않던 문제를 수정했습니다.

  참고: [#8724](https://www.sqlalchemy.org/trac/ticket/8724)

### mssql

- **[mssql] [bug]**

  SQL Server 방언에서 임시 테이블을 대상으로 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 사용하면 일부 Azure 변형에서 지원되지 않는 불필요한 information schema 쿼리 때문에 실패하던 문제를 수정했습니다. Mike Barry님이 풀 리퀘스트를 제공했습니다.

  참고: [#8714](https://www.sqlalchemy.org/trac/ticket/8714)
- **[mssql] [bug] [reflection]**

  SQL Server 방언에서 뷰를 대상으로 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 사용하면 잘못하여 `False`를 반환하던 문제를 수정했습니다. 이는 SQL Server에서 이 지원을 제거한 1.4 시리즈의 회귀 때문이었습니다. 다른 리플렉션 아키텍처를 사용하는 2.0 시리즈에는 이 문제가 없습니다. 뷰와 관련해 `has_table()`이 명세대로 계속 동작하도록 테스트 지원을 추가했습니다.

  참고: [#8700](https://www.sqlalchemy.org/trac/ticket/8700)

### oracle

- **[oracle] [bug]**

  비슷한 이름의 데이터베이스 열에서 자동으로 파생된 것을 포함해, Oracle에서 일반적으로 따옴표가 필요한 문자를 포함하는 바인드 매개변수 이름이 Oracle 방언에서 “확장 매개변수”를 사용할 때 이스케이프되지 않아 실행 오류를 일으키던 문제를 수정했습니다. Oracle 방언에서 바인드 매개변수에 사용하는 일반적인 “따옴표 처리”는 “확장 매개변수” 아키텍처에서는 사용되지 않으므로, 대신 넓은 범위의 문자에 대한 이스케이프가 사용됩니다. 이제 Oracle 전용 문자/이스케이프 목록을 사용합니다.

  참고: [#8708](https://www.sqlalchemy.org/trac/ticket/8708)
- **[oracle] [bug]**

  기본 소수점 문자를 얻기 위해 최초 연결 시 조회하는 `nls_session_parameters` 뷰를 Oracle 연결 모드에 따라 사용할 수 없어 오류가 발생할 수 있던 문제를 수정했습니다. 소수점 문자를 감지하는 방식을 시스템 뷰를 읽는 대신 소수 값을 직접 테스트하는 방식으로 단순화했으며, 이는 모든 백엔드/드라이버에서 동작합니다.

  참고: [#8744](https://www.sqlalchemy.org/trac/ticket/8744)

## 1.4.42

릴리스: October 16, 2022

### orm

- **[orm] [bug]**

  [`Session.execute.bind_arguments`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 딕셔너리는 이제 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 등에 전달될 때 더 이상 변경되지 않으며, 대신 상태 변경을 위해 내부 딕셔너리로 복사됩니다. 무엇보다 이는 실제로 실행되는 쿼리가 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")나 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")일 때, [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드에 전달된 “clause”가 “fetch” 동기화 전략에 사용되는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 잘못 참조하던 문제를 수정합니다. 이 문제는 “세션 라우팅” 레시피를 방해했습니다.

  참고: [#8614](https://www.sqlalchemy.org/trac/ticket/8614)
- **[orm] [bug]**

  ORM 구성에서 참조되는 클래스가 동일한 테이블 열을 하나도 포함하지 않는데도, 직접 매핑된 클래스에 로컬인 열에 명시적인 [`remote()`](../orm/relationship_api.md#sqlalchemy.orm.remote "sqlalchemy.orm.remote") 어노테이션을 적용하면 경고가 발생합니다. 매핑 관점에서 올바르지 않으므로 이상적으로는 언젠가 오류를 발생시켜야 합니다.

  참고: [#7094](https://www.sqlalchemy.org/trac/ticket/7094)
- **[orm] [bug]**

  다형성 판별자(discriminator) 열이 지정되어 있는데 매퍼에 다형성 정체성이 지정되지 않은 상태로 상속 계층 안의 매핑된 클래스를 구성하려고 하면 경고가 발생합니다. 직접 로딩할 의도가 전혀 없는 클래스라면 추상 클래스여야 합니다.

  참고: [#7545](https://www.sqlalchemy.org/trac/ticket/7545)
- **[orm] [bug] [regression]**

  [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")에서 1.4의 회귀를 수정했습니다. 비슷한 문(예: `distinct()`, `limit()` 또는 `offset()`을 사용하는 문)에 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 함수를 사용할 때 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")의 “서브쿼리로 감싸기” 로직이 의도치 않게 실행되었고, 이로 인해 SQL 레이블 이름과 별칭의 일부 조합을 사용하는 쿼리에서 2차적인 문제가 발생했습니다. 이러한 “감싸기”는 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")에 적절하지 않습니다. 이 함수는 가져올 적절한 열을 추가하는 것을 제외하면 사용자 정의 SQL 문을 수정하지 않는다는 계약을 항상 유지해 왔기 때문입니다.

  참고: [#8569](https://www.sqlalchemy.org/trac/ticket/8569)
- **[orm] [bug] [regression]**

  synchronize_session=’fetch’와 함께 ORM update()를 사용하면 실패하던 회귀를 수정했습니다. 원인은 객체를 새로 고칠 때 SET 절에 있는 표현식의 Python 내 값을 결정하는 데 현재 평가기(evaluator)를 사용한다는 점이었습니다. 평가기가 PostgreSQL JSONB와 같은 비숫자 값에 수학 연산자를 사용하면 평가할 수 없는 조건이 올바르게 감지되지 않았습니다. 이제 평가기는 수학 변경 연산자의 사용을 숫자 타입으로만 제한하며, 예외적으로 “+”는 문자열에도 계속 동작합니다. SQLAlchemy 2.0에서는 평가를 사용하는 대신 SET 값을 완전히 가져오는 방식으로 이를 더 변경할 수 있습니다.

  참고: [#8507](https://www.sqlalchemy.org/trac/ticket/8507)

### engine

- **[engine] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 열 절에서 “*”와 명시적으로 이름을 지정한 추가 열 표현식을 섞어 사용하면, 결과 열 대상 지정에서 레이블 이름이나 그 밖의 반복되지 않는 이름을 때때로 모호한 대상으로 간주하던 문제를 수정했습니다.

  참고: [#8536](https://www.sqlalchemy.org/trac/ticket/8536)

### asyncio

- **[asyncio] [bug]**

  [#8145](https://www.sqlalchemy.org/trac/ticket/8145)에서 추가된, 컨텍스트 관리자에서 사용하는 `asyncio.shield()`의 구현을 개선했습니다. “close” 연산이 `asyncio.Task`로 감싸지고, 연산이 진행되는 동안 이 태스크에 대한 강한 참조가 유지됩니다. 이는 그렇게 하지 않으면 태스크가 강하게 참조되지 않는다고 설명하는 Python 문서에 따른 것입니다.

  참고: [#8516](https://www.sqlalchemy.org/trac/ticket/8516)

### postgresql

- **[postgresql] [usecase]**

  [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by")가 이제 캐시 생성을 지원합니다.

  참고: [#8574](https://www.sqlalchemy.org/trac/ticket/8574)

### mysql

- **[mysql] [bug]**

  뷰인지 검사할 때 “CREATE VIEW”를 찾는 데 사용하는 정규 표현식을 더 유연하게 동작하도록 조정해, 더 이상 중간에 특수 키워드 “ALGORITHM”이 필요하지 않습니다. 이 키워드는 선택 사항으로 의도되었지만 올바르게 동작하지 않았습니다. 이 변경으로 StarRocks와 같은 MySQL 호환 변형에서 뷰 리플렉션이 더 온전하게 동작합니다. John Bodley님이 풀 리퀘스트를 제공했습니다.

  참고: [#8588](https://www.sqlalchemy.org/trac/ticket/8588)

### mssql

- **[mssql] [bug] [regression]**

  SQL Server 격리 수준 조회의 또 다른 회귀를 수정했습니다([#8231](https://www.sqlalchemy.org/trac/ticket/8231), [#8475](https://www.sqlalchemy.org/trac/ticket/8475) 참조). 이번에는 `system_views` 뷰가 아예 없는 것으로 보이는 “Microsoft Dynamics CRM Database via Azure Active Directory”에서 발생했습니다. 데이터베이스에 연결할 수 있는 한 이 메서드가 어떤 상황에서도 절대 실패하지 않도록 오류 포착 범위를 확장했습니다.

  참고: [#8525](https://www.sqlalchemy.org/trac/ticket/8525)

## 1.4.41

릴리스: September 6, 2022

### orm

- **[orm] [bug] [events]**

  슈퍼클래스에 이벤트 리스너를 추가한 뒤 서브클래스를 생성하고 그 서브클래스에 자체 리스너를 연결하면 슈퍼클래스의 리스너가 사라지던 이벤트 수신 문제를 수정했습니다. 실제 예로는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에 이벤트를 연결한 후 생성된 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 클래스가 있습니다.

  참고: [#8467](https://www.sqlalchemy.org/trac/ticket/8467)
- **[orm] [bug]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소의 캐시 키 전략을 강화했습니다. 실제로 캐시되는 문과 관련된 문제를 쉽게 재현할 수는 없지만(가능한지도 불분명합니다), 이 두 구성 요소는 별칭 구성 요소만으로 캐싱이 정확해질 만큼 자신을 고유하게 만드는 요소를 캐시 키에 충분히 포함하지 않고 있었습니다.

  참고: [#8401](https://www.sqlalchemy.org/trac/ticket/8401)
- **[orm] [bug] [regression]**

  조인 상속 쿼리를 같은 엔티티에 대한 둘러싸는 쿼리 안의 서브쿼리로 배치하면 내부 쿼리의 JOIN이 올바르게 렌더링되지 않던, 1.4 시리즈에서 나타난 회귀를 수정했습니다. 이 문제는 버전 1.4.18 전후로 두 가지 다른 방식으로 나타났습니다(관련 이슈 [#6595](https://www.sqlalchemy.org/trac/ticket/6595)). 한 경우에는 JOIN이 두 번 렌더링되었고, 다른 경우에는 JOIN이 완전히 사라졌습니다. 이를 해결하기 위해 “다형성 로딩”이 적용되는 조건을 축소해 단순한 조인 상속 쿼리에서는 호출되지 않도록 했습니다.

  참고: [#8456](https://www.sqlalchemy.org/trac/ticket/8456)
- **[orm] [bug]**

  [`Session.merge.load`](../orm/session_api.md#sqlalchemy.orm.Session.merge.params.load "sqlalchemy.orm.Session.merge")를 False로 전달하면서 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")로 객체를 병합하면 부모 객체에 대한 컬렉션 연결이 사라지던 [`sqlalchemy.ext.mutable`](../orm/extensions/mutable.md#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장의 문제를 수정했습니다.

  참고: [#8446](https://www.sqlalchemy.org/trac/ticket/8446)
- **[orm] [bug]**

  람다 안에서 바인드 매개변수 값으로 사용된 클로저 변수가 문이 캐시된 후 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 같은 추가 관계 로더로 올바르게 전달되지 않고, 대신 처음에 캐시된 오래된 값을 사용하던 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 관련 문제를 수정했습니다.

  참고: [#8399](https://www.sqlalchemy.org/trac/ticket/8399)

### sql

- **[sql] [bug]**

  [`table.schema`](../core/selectable.md#sqlalchemy.sql.expression.table.params.schema "sqlalchemy.sql.expression.table") 매개변수에 문자열을 전달해 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구성 요소를 사용하면 캐시 키를 생성할 때 “schema” 문자열이 고려되지 않아, 이름은 같고 스키마가 다른 여러 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구성 요소를 사용할 때 캐싱 충돌이 발생하던 문제를 수정했습니다.

  참고: [#8441](https://www.sqlalchemy.org/trac/ticket/8441)

### asyncio

- **[asyncio] [bug]**

  연결 풀이 타임아웃되었을 수 있는 연결을 재활용하는 경우, 정상적으로 닫히지 않은 연결이 가비지 컬렉션되는 경우, 그리고 연결이 무효화된 경우에 asyncpg의 `terminate()` 메서드를 호출하는 지원을 통합했습니다. 이를 통해 asyncpg는 긴 타임아웃을 초래할 수 있는 응답을 기다리지 않고 연결을 버릴 수 있습니다.

  참고: [#8419](https://www.sqlalchemy.org/trac/ticket/8419)

### mssql

- **[mssql] [bug] [regression]**

  1.4.40에서 릴리스된 [#8231](https://www.sqlalchemy.org/trac/ticket/8231)의 수정으로 인한 회귀를 수정했습니다. 현재 트랜잭션 격리 수준을 확인할 때 사용자에게 `dm_exec_sessions` 또는 `dm_pdw_nodes_exec_sessions` 시스템 뷰를 조회할 권한이 없으면 연결이 실패했습니다.

  참고: [#8475](https://www.sqlalchemy.org/trac/ticket/8475)

## 1.4.40

릴리스: August 8, 2022

### orm

- **[orm] [bug]**

  다형성 SELECT와 함께 CTE를 여러 번 참조하면 같은 CTE의 “복제본”이 여러 개 생성되고, 이 두 CTE가 중복으로 처리될 수 있던 문제를 수정했습니다. 이를 해결하기 위해 이런 상황이 발생하면 두 CTE를 깊이 비교해 동등한지 확인한 다음 동등한 것으로 처리합니다.

  참고: [#8357](https://www.sqlalchemy.org/trac/ticket/8357)
- **[orm] [bug]**

  문자열, [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text"), [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 중 어느 것을 통해서든 `SELECT *`를 위해 ‘*’ 인수 하나만 전달된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 ORM 수준 문이 아니라 Core 수준 SQL 문으로 해석됩니다. 이는 `*`가 임의 개수의 열과 일치하도록 확장될 때 모든 열이 결과에 반환되도록 하기 위한 것입니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 ORM 수준에서 해석하려면 모든 ORM 열의 이름과 타입을 미리 알아야 하는데, `'*'`를 사용하면 이것이 불가능합니다.

  ORM 문에서 `'*`를 다른 표현식과 동시에 사용하면 ORM이 이를 올바르게 해석할 수 없으므로 오류가 발생합니다.

  참고: [#8235](https://www.sqlalchemy.org/trac/ticket/8235)

### orm declarative

- **[orm] [declarative] [bug]**

  추상 또는 믹스인 선언적 클래스로 설정된 클래스 계층에서, 슈퍼클래스에 독립 열을 선언한 뒤 이를 하위 클래스에서 사용하려는 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 콜러블로 올바르게 복사할 수 없던 문제를 수정했습니다.

  참고: [#8190](https://www.sqlalchemy.org/trac/ticket/8190)

### engine

- **[engine] [usecase]**

  ORM에서 사용할 수 있는 동일한 [yield_per](../orm/queryguide/api.md#orm-queryguide-yield-per) 옵션을 반영하여, Core의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 새로운 [`Connection.execution_options.yield_per`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 구현했습니다. 이 옵션은 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 설정하는 동시에 [`Result.yield_per()`](../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per")를 호출해 가장 일반적인 스트리밍 결과 구성을 제공하며, 사용 패턴도 ORM 사용 사례와 같습니다.

  더 보기

  [서버 측 커서 사용하기(스트림 결과라고도 함)](../core/connections.md#engine-stream-results) - 개정된 문서
- **[engine] [bug]**

  [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")를 사용할 때, 사용 중인 방언이 명시적인 “서버 측 커서” 설정을 지원하지 않으면 버퍼링된 결과 전략이 사용되지 않던 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 버그를 수정했습니다. SQLite와 Oracle 같은 DBAPI는 이미 버퍼링되지 않는 결과 가져오기 방식을 사용하며 이 역시 부분 결과 가져오기의 이점을 누리므로 이는 잘못된 동작입니다. 이제 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options")가 설정된 모든 경우에 “버퍼링” 전략이 사용됩니다.
- **[engine] [bug]**

  [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult"), [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult"), [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 같은 결과 구현에서 이 메서드에 접근할 수 있도록 [`FilterResult.yield_per()`](../core/connections.md#sqlalchemy.engine.FilterResult.yield_per "sqlalchemy.engine.FilterResult.yield_per")를 추가했습니다.

  참고: [#8199](https://www.sqlalchemy.org/trac/ticket/8199)

### sql

- **[sql] [bug]**

  문자열 포함 함수 `.contains()`, `.startswith()`, `.endswith()`의 SQL 컴파일을 조정해, 덧셈 연산자의 오버로드에 의존하지 않고 문자열 연결 연산자를 강제로 사용하도록 했습니다. 이에 따라 예를 들어 바이트 문자열과 함께 이 연산자들을 비표준적으로 사용하더라도 문자열 연결 연산자가 생성됩니다.

  참고: [#8253](https://www.sqlalchemy.org/trac/ticket/8253)

### mypy

- **[mypy] [bug]**

  Column 기본값으로 람다를 사용할 때 발생하던 mypy 플러그인의 비정상 종료를 수정했습니다. tchapi님이 풀 리퀘스트를 제공했습니다.

  참고: [#8196](https://www.sqlalchemy.org/trac/ticket/8196)

### asyncio

- **[asyncio] [bug]**

  컨텍스트 관리자가 완료될 때 객체를 해제하는 컨텍스트 관리자로 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이나 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 사용하는 경우, 특히 `__aexit__()` 컨텍스트 관리자 종료 내부의 연결 및 세션 해제 과정에 `asyncio.shield()`를 추가했습니다. 이는 태스크 취소 중에 연결 풀이 연결을 제대로 해제할 수 있는 비동기 컨텍스트를 달리 제공하지 않는 `anyio`, `uvloop` 같은 대체 동시성 라이브러리를 사용할 때 태스크 취소에 도움이 되는 것으로 보입니다.

  참고: [#8145](https://www.sqlalchemy.org/trac/ticket/8145)

### postgresql

- **[postgresql] [bug]**

  [#4392](https://www.sqlalchemy.org/trac/ticket/4392)를 위해 구현된 psycopg2 방언의 “다중 호스트” 기능에서 문제를 수정했습니다. 쿼리 문자열에 `?host=host1:port1&host=host2:port2&host=host3:port3`과 같이 여러 `host:port` 쌍을 전달할 수 있는 이 기능은 “port” 매개변수를 적절히 전파하지 않아 올바르게 구현되지 않은 상태였습니다. 다른 “port”를 사용하지 않는 연결은 문제없이 동작했을 가능성이 높고, 일부 항목에 “port”가 있는 연결은 해당 호스트 이름을 잘못 전달했을 수 있습니다. 이제 호스트/포트를 적절히 전달하도록 형식을 바로잡았습니다.

  이 변경의 일부로, 의도치 않게 동작하던 또 다른 다중 호스트 방식인 쉼표로 구분된 `?host=h1,h2,h3&port=p1,p2,p3`에 대한 지원을 유지했습니다. 이 형식은 libpq의 쿼리 문자열 형식과 더 일치하는 반면, 이전 형식은 libpq URI 형식의 다른 측면에서 영감을 받았지만 완전히 같은 것은 아닙니다.

  두 방식을 섞어 사용하면 모호하므로 오류가 발생합니다.

  참고: [#4392](https://www.sqlalchemy.org/trac/ticket/4392)

### mssql

- **[mssql] [bug]**

  [INSERT, UPDATE, ON CONFLICT(즉 upsert)를 사용하여 ORM 객체 반환하기](../orm/persistence_techniques.md#orm-dml-returning-objects)에 제시된, ORM 객체와 함께 DML을 사용하는 새로운 사용 패턴이 SQL Server pyodbc 방언에서 올바르게 동작하지 못하게 하던 문제를 수정했습니다.

  참고: [#8210](https://www.sqlalchemy.org/trac/ticket/8210)
- **[mssql] [bug]**

  Azure Synapse Analytics가 오류 발생 후 트랜잭션 롤백을 처리하는 방식 때문에 현재 격리 수준을 조회하는 SQL Server 방언의 쿼리가 이 데이터베이스에서 실패하던 문제를 수정했습니다. 적절한 시스템 뷰를 감지하려고 할 때 더 이상 오류를 잡는 데 의존하지 않도록 초기 쿼리를 수정했습니다. 또한 이 데이터베이스의 매우 특수한 “롤백” 동작을 더 잘 지원하기 위해, 롤백이 Azure Synapse 오류 ‘No corresponding transaction found. (111214)’를 무시해야 함을 나타내는 새 매개변수 `ignore_no_transaction_on_rollback`을 구현했습니다. 이 오류는 트랜잭션이 없을 때 발생하며 Python DBAPI와 충돌합니다.

  @ww2406님이 초기 패치와 귀중한 디버깅 지원을 제공했습니다.

  더 보기

  [Azure Synapse Analytics에서 트랜잭션 관련 예외 피하기](../dialects/mssql.md#azure-synapse-ignore-no-transaction-on-rollback)

  참고: [#8231](https://www.sqlalchemy.org/trac/ticket/8231)

### misc

- **[bug] [types]**

  명시적인 우회 방법 없이는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입을 데코레이트할 때 `__getitem__()` 연산자를 올바르게 프록시하지 못하던 문제를 수정했습니다.

  참고: [#7249](https://www.sqlalchemy.org/trac/ticket/7249)

## 1.4.39

릴리스: June 24, 2022

### orm

- **[orm] [bug] [regression]**

  [#8133](https://www.sqlalchemy.org/trac/ticket/8133)에서 이전 형식을 인식하는 대체 처리 없이 가변 어트리뷰트의 pickle 형식을 변경해, SQLAlchemy를 그 자리에서 업그레이드하면 이전 버전의 pickle 데이터를 더 이상 읽을 수 없게 되던 회귀를 수정했습니다. 이제 이전 형식에 대한 검사와 대체 처리가 마련되었습니다.

  참고: [#8133](https://www.sqlalchemy.org/trac/ticket/8133)

## 1.4.38

릴리스: June 23, 2022

### orm

- **[orm] [bug] [regression]**

  [#8064](https://www.sqlalchemy.org/trac/ticket/8064)에서 열 대응에 대한 특정 검사를 지나치게 느슨하게 만들어 발생한 회귀를 수정했습니다. 이로 인해 레거시 별칭 기능도 사용하는 조인 상속 쿼리와 함께 [`PropComparator.has()`](../orm/internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has")나 [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any")를 사용하는 경우 등 일부 ORM 서브쿼리가 잘못 렌더링되었습니다.

  참고: [#8162](https://www.sqlalchemy.org/trac/ticket/8162)
- **[orm] [bug] [sql]**

  ORM을 사용해 문을 실행할 때 [`GenerativeSelect.fetch()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.fetch "sqlalchemy.sql.expression.GenerativeSelect.fetch")가 적용되지 않던 문제를 수정했습니다.

  참고: [#8091](https://www.sqlalchemy.org/trac/ticket/8091)
- **[orm] [bug]**

  [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 pickle할 수 없던 문제를 수정했습니다. 캐싱 방식과 함께 지연 로더로 전파하기 위해 이 옵션을 전달할 때는 pickle이 필요합니다. 현재 pickle 가능한 것으로 지원되는 유일한 형식은 SQL 표현식을 생성하는 고정된 모듈 수준 콜러블 함수로 “where 조건”을 전달하는 것입니다. 즉석에서 만든 “람다”는 pickle할 수 없으며, SQL 표현식 객체는 보통 직접 완전히 pickle할 수 없습니다.

  참고: [#8109](https://www.sqlalchemy.org/trac/ticket/8109)

### engine

- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 같은 주요 객체가 올바른 `__weakref__` 어트리뷰트를 갖지 못하게 하여 Python 표준 라이브러리의 `inspect.getmembers()` 같은 연산이 실패하게 하던 사용 중단 경고 클래스 데코레이터를 수정했습니다.

  참고: [#8115](https://www.sqlalchemy.org/trac/ticket/8115)

### sql

- **[sql] [bug]**

  [`lambda_stmt()`](../core/sqlelement.md#sqlalchemy.sql.expression.lambda_stmt "sqlalchemy.sql.expression.lambda_stmt")와 관련해 관찰된 여러 경쟁 조건을 수정했습니다. 여기에는 여러 동시 스레드 사이에서 새 Python 코드 객체를 처음 분석할 때 성능 문제와 일부 내부 상태 손상을 함께 일으키던 초기 “도그파일(dogpile)” 문제가 포함됩니다. 또한 3.10 이전의 Python 버전에서, 다른 스레드에서 컴파일되거나 달리 접근되고 있는 표현식 구성 요소를 “복제”할 때 메모이제이션된 어트리뷰트가 순회 중인 `__dict__`를 변경하여 발생할 수 있던 경쟁 조건도 수정했습니다. 특히 람다 SQL 구성 요소는 하나의 문 객체를 지속적으로 보관하므로 이 문제에 민감합니다. 순회는 추가 반복 여부와 관계없이 `dict.copy()`를 사용하도록 개선되었습니다.

  참고: [#8098](https://www.sqlalchemy.org/trac/ticket/8098)
- **[sql] [bug]**

  [`Cast`](../core/sqlelement.md#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")와 기타 “감싸는” 열 구성 요소의 메커니즘을 강화해, 감싸진 [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label") 구성 요소를 더 온전히 보존하도록 했습니다. 여기에는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")의 `.c` 컬렉션에서 레이블 이름이 보존되는 것도 포함됩니다. 레이블은 이미 자신을 감싼 구성 요소의 바깥쪽에서 SQL로 올바르게 렌더링될 수 있었습니다.

  참고: [#8084](https://www.sqlalchemy.org/trac/ticket/8084)
- **[sql] [bug]**

  특수 문자가 있는 바인드 매개변수 이름의 이스케이프를 조정했던 [#8056](https://www.sqlalchemy.org/trac/ticket/8056)의 수정을 다시 조정했습니다. 해당 수정은 이스케이프된 이름이 SQL 컴파일 단계 이후에 변환되도록 했는데, 이로 인해 컴파일된 SQL 문자열의 문자열 출력에 매개변수 이름을 병합하는 방법을 설명하는 FAQ의 공개된 레시피가 깨졌습니다. 이번 변경은 `compiled.params`에서 나오는 이스케이프된 이름을 복원하고, [`SQLCompiler.construct_params()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.construct_params "sqlalchemy.sql.compiler.SQLCompiler.construct_params")에 기본값이 `True`인 조건부 매개변수 `escape_names`를 추가해 기본적으로 이전 동작을 복원합니다.

  참고: [#8113](https://www.sqlalchemy.org/trac/ticket/8113)

### schema

- **[schema] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.include_columns`](../core/metadata.md#sqlalchemy.schema.Table.params.include_columns "sqlalchemy.schema.Table") 및 [`Table.resolve_fks`](../core/metadata.md#sqlalchemy.schema.Table.params.resolve_fks "sqlalchemy.schema.Table") 매개변수와 관련된 버그를 수정했습니다. 거의 사용되지 않는 이 매개변수들은 외래 키 제약 조건을 참조하는 열에서 동작하지 않던 것으로 보입니다.

  첫 번째 경우, 외래 키를 참조하지만 포함되지 않은 열도 여전히 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체를 만들려고 시도하여, 리플렉션 안에서 외래 키 제약 조건의 열을 해석하려고 할 때 오류가 발생했습니다. 이제 건너뛴 열을 참조하는 외래 키 제약 조건은, 같은 조건의 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 객체와 같은 방식으로 테이블 리플렉션 과정에서 생략됩니다. 다만 2.0에서 모든 제약 조건에 대한 include_columns 경고를 제거할 가능성이 높으므로 경고는 발생하지 않습니다.

  두 번째 경우, `resolve_fks=False`가 있는데도 FK와 관련된 테이블을 찾을 수 없으면 테이블 별칭이나 서브쿼리 생성이 실패했습니다. 이제 관련 테이블을 찾을 수 없더라도 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 별칭 테이블이나 서브쿼리로 여전히 프록시되도록 로직을 수정했습니다(이러한 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체는 일반적으로 조인 조건을 생성하는 데 사용됩니다). 다만 해석할 수 없다는 플래그와 함께 전달됩니다. 그러면 별칭 테이블/서브쿼리는 정상적으로 동작하지만, 외래 키 정보가 없으므로 조인 조건을 자동으로 생성하는 데는 사용할 수 없습니다. 이는 서로 다른 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 조인하는 경우처럼 리플렉션이 아닌 방법으로 생성된 외래 키 제약 조건에서는 이미 그렇게 동작하고 있었습니다.

  참고: [#8100](https://www.sqlalchemy.org/trac/ticket/8100), [#8101](https://www.sqlalchemy.org/trac/ticket/8101)
- **[schema] [bug] [mssql]**

  [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 데이터 타입과 함께 IDENTITY 열을 사용하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 “autoincrement” 열을 조정하려고 할 때 오류를 발생시키던 문제를 수정했습니다. 이 문제로 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수를 사용해 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 구성할 수 없었고, [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 호출하려고 할 때도 오류가 발생했습니다.

  참고: [#8111](https://www.sqlalchemy.org/trac/ticket/8111)

### extensions

- **[extensions] [bug]**

  [`Mutable`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")이 활성화된 어트리뷰트를 여러 개 포함하는 매핑에서, ORM 매핑된 인스턴스를 pickle하고 unpickle하면 상태가 올바르게 복원되지 않던 [`Mutable`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")의 버그를 수정했습니다.

  참고: [#8133](https://www.sqlalchemy.org/trac/ticket/8133)

## 1.4.37

릴리스: May 31, 2022

### orm

- **[orm] [bug]**

  이미 매핑된 열 어트리뷰트에 대해 서브쿼리를 포함하는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 구성 요소를 사용하면 서브쿼리에 ORM 컴파일 동작이 올바르게 적용되지 않던 문제를 수정했습니다. 단일 테이블 상속 표현식에 추가되는 “IN” 표현식이 포함되지 않는 것도 이 문제에 해당했습니다.

  참고: [#8064](https://www.sqlalchemy.org/trac/ticket/8064)
- **[orm] [bug]**

  [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")를 사용하는 경우와 같이 선택할 열 집합이 변경되면, ORM 결과가 반환되는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체에 잘못된 키 이름을 적용하던 문제를 수정했습니다.

  참고: [#8001](https://www.sqlalchemy.org/trac/ticket/8001)
- **[orm] [bug] [oracle] [postgresql]**

  바인드 매개변수 이스케이프가 필요한 열 이름을 사용하면 버전 관리 열 자체에 그런 이름이 있을 때 ORM 버전 관리 기능이 올바르게 동작하지 않던 버그를 수정했습니다. 이는 1.3부터의 회귀일 가능성이 높습니다. 구체적으로는 밑줄로 시작하는 이름처럼 따옴표가 필요한 열 이름을 Oracle에서 사용하는 경우이며, 드물게는 일부 PostgreSQL 드라이버에서 퍼센트 기호가 포함된 열 이름을 사용하는 경우입니다. ORM은 특정 바인드 매개변수 명명 규칙을 가정하는데, 따옴표가 이를 방해했습니다. 이 문제는 [#8053](https://www.sqlalchemy.org/trac/ticket/8053)과 관련되며, 이를 수정하는 접근 방식을 본질적으로 개정해 일반화된 바인드 매개변수 이름 따옴표 처리의 초기 구현을 만든 원래 이슈 [#5653](https://www.sqlalchemy.org/trac/ticket/5653)을 개정합니다.

  참고: [#8056](https://www.sqlalchemy.org/trac/ticket/8056)

### engine

- **[engine] [bug] [tests]**

  [#7612](https://www.sqlalchemy.org/trac/ticket/7612)에서 구현된 로깅 “stacklevel” 지원이 최근 릴리스된 Python 3.11.0b1에서 동작하려면 조정이 필요하던 문제를 수정했습니다. 이 기능을 테스트하던 단위 테스트도 수정했습니다.

  참고: [#8019](https://www.sqlalchemy.org/trac/ticket/8019)

### sql

- **[sql] [bug] [postgresql] [sqlite]**

  [`Insert.on_conflict_do_update.set_`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update.params.set_ "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")에 전달하는 딕셔너리에서 키 이름으로 열을 지정할 때, 별도의 “.key”가 있는 열을 PostgreSQL [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update") 메서드와 SQLite [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 메서드가 모두 올바르게 처리하지 못하던 버그를 수정했습니다. 이 문제는 [`Insert.excluded`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.excluded "sqlalchemy.dialects.postgresql.Insert.excluded") 컬렉션을 딕셔너리로 직접 사용할 때도 발생했습니다.

  참고: [#8014](https://www.sqlalchemy.org/trac/ticket/8014)
- **[sql] [bug]**

  [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select")에 UNION과 같은 “복합 select” 객체를 전달하면서, INSERT 문이 테이블 메타데이터의 Python 측 기본값이나 명시적 SQL 기본값을 지원하기 위해 추가 열을 덧붙여야 하는 사용 사례에 대해 유용한 정보를 담은 오류가 발생합니다. 이 경우 복합 객체의 서브쿼리를 전달해야 합니다.

  참고: [#8073](https://www.sqlalchemy.org/trac/ticket/8073)
- **[sql] [bug]**

  명시적인 데이터나 타입을 지정하지 않고 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하면 [`Comparator.any()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any")와 [`Comparator.all()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all")을 사용하는 경우와 같은 표현식에서 잘못된 타입으로 강제 변환될 수 있던 문제를 수정했습니다.

  참고: [#7979](https://www.sqlalchemy.org/trac/ticket/7979)
- **[sql] [bug]**

  서로 다른 두 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 같은 이름을 공유하면서 하나는 “확장” 컨텍스트(일반적으로 IN 표현식)에서 사용되고 다른 하나는 그렇지 않으면 유용한 정보를 담은 오류가 발생합니다. 이 두 가지 사용 방식에서 같은 이름을 섞어 쓰는 것은 지원되지 않으며, IN 표현식(`expanding`이 기본으로 설정됨) 밖에서 리스트 값을 받을 매개변수에는 일반적으로 `expanding=True` 매개변수를 설정해야 합니다.

  참고: [#8018](https://www.sqlalchemy.org/trac/ticket/8018)

### mysql

- **[mysql] [bug]**

  [#7871](https://www.sqlalchemy.org/trac/ticket/7871)의 수정에도 불구하고 여전히 동작하지 않던 완전한 연결을 가능하게 하도록 MySQL PyODBC 방언을 추가로 조정했습니다.

  참고: [#7966](https://www.sqlalchemy.org/trac/ticket/7966)
- **[mysql] [bug]**

  MySQL >= 8.0.24에 도입된, 연결 유휴 타임아웃 초과를 나타내는 MySQL 오류 4031에 대한 연결 끊김 코드를 추가했습니다. 특히 pre-ping이 타임아웃된 연결에서 재연결할 수 없던 문제를 수정합니다. valievkarim님이 풀 리퀘스트를 제공했습니다.

  참고: [#8036](https://www.sqlalchemy.org/trac/ticket/8036)

### mssql

- **[mssql] [bug]**

  ”{“로 시작하는 비밀번호가 로그인 실패를 일으키던 문제를 수정했습니다.

  참고: [#8062](https://www.sqlalchemy.org/trac/ticket/8062)
- **[mssql] [bug] [reflection]**

  MSSQL을 사용해 테이블 열을 리플렉션할 때 “collation conflict” 오류를 방지하도록 콜레이션을 명시적으로 지정합니다.

  참고: [#8035](https://www.sqlalchemy.org/trac/ticket/8035)

### oracle

- **[oracle] [usecase]**

  Oracle에서 릴리스한 새로운 “python-oracledb” 드라이버의 초기 테스트를 지원하기 위해 Oracle 연결 끊김 처리에 새 오류 코드 두 개를 추가했습니다.

  참고: [#8066](https://www.sqlalchemy.org/trac/ticket/8066)
- **[oracle] [bug]**

  바인드 매개변수의 이름이 “이스케이프”되면 해당 매개변수의 “바인드 처리” 함수가 바인드된 값에 올바르게 적용되지 않던 SQL 컴파일러 문제를 수정했습니다. 구체적으로는 여러 경우 중에서도, Oracle에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 이름 자체에 따옴표가 필요하여 DML 문 안에서 생성되는 바인드 매개변수에 따옴표가 필요한 이름이 사용되고, 사용 중인 데이터 타입에 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입과 같이 바인드 처리가 필요한 경우에 해당합니다.

  참고: [#8053](https://www.sqlalchemy.org/trac/ticket/8053)

## 1.4.36

릴리스: April 26, 2022

### orm

- **[orm] [bug] [regression]**

  버전 1.4.33에 릴리스된 [#7861](https://www.sqlalchemy.org/trac/ticket/7861)의 변경으로 인한 회귀를 수정했습니다. [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 ORM이 활성화된 문으로 부분적으로 인식하게 한 이 변경은 올바른 매퍼/매핑된 테이블 상태를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 제대로 전달하지 않아, [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 매개변수를 사용해 엔진이나 연결에 바인드된 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드가 실패하게 했습니다.

  참고: [#7936](https://www.sqlalchemy.org/trac/ticket/7936)

### orm declarative

- **[orm] [declarative] [bug]**

  타입의 `__init__()` 메서드에 전달되는 별도의 딕셔너리 대신 `cls.__dict__`를 선언적 스캔 과정에 전달해 어트리뷰트를 찾도록 `DeclarativeMeta` 메타클래스를 수정했습니다. `__init_subclass__()`는 `cls.__dict__` 자체에만 영향을 줄 수 있고 다른 딕셔너리에는 영향을 줄 수 없으므로, 이 변경으로 `__init_subclass__()` 안에서 어트리뷰트를 추가하는 사용자 정의 기본 클래스가 예상대로 동작합니다. 엄밀히 말하면 `__dict__`를 사용하던 1.3부터의 회귀입니다.

  참고: [#7900](https://www.sqlalchemy.org/trac/ticket/7900)

### engine

- **[engine] [bug]**

  Python 3에서 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 멤버가 존재하지 않을 때 이름으로 멤버를 호출하면 발생할 수 있던 C 확장의 메모리 누수를 수정했습니다. 특히 NumPy 변환에서 `.__array__` 같은 멤버를 호출하려고 할 때 발생할 수 있었지만, 문제는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 발생시키는 모든 `AttributeError`와 관련된 것이었습니다. 이미 Cython으로 전환한 버전 2.0에는 이 문제가 적용되지 않습니다. 문제를 찾아 주신 Sebastian Berg님께 깊이 감사드립니다.

  참고: [#7875](https://www.sqlalchemy.org/trac/ticket/7875)
- **[engine] [bug]**

  단일 ORM 엔티티를 반환할 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")와 함께 인덱스로 0을 전달하는 경우 [`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드에 존재하는 버그에 대한 경고를 추가했습니다. 이 경고는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아닌 스칼라 값을 산출하므로 이 경우 [`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")의 현재 동작이 잘못되었음을 나타냅니다. 이 문제는 2.0에서 수정될 예정이며, 현재의 잘못된 동작에 의존하는 코드에는 하위 호환되지 않는 변경이 됩니다. 스칼라 값의 컬렉션을 받으려는 코드는 행이 아닌 스칼라 객체를 산출하는 새 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체를 반환하는 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드를 사용해야 합니다.

  참고: [#7953](https://www.sqlalchemy.org/trac/ticket/7953)

### schema

- **[schema] [bug]**

  외래 키 제약 조건이 명시적인 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체가 아니라 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체로 설정된 경우, `referred_column_0` 명명 규칙 키를 사용하는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 명명 규칙이 동작하지 않던 버그를 수정했습니다. 이 변경은 버전 2.0의 일부 수정에 대한 백포트를 사용하므로, 수년간 깨져 있었을 가능성이 높은 잘 알려지지 않은 추가 기능도 함께 수정되었습니다. 이는 참조하는 열의 이름이 참조되는 열과 같으면 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 열 이름 없이 테이블 이름만으로 참조 대상 테이블을 가리킬 수 있는 기능입니다.

  `referred_column_0` 명명 규칙 키는 이전에 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에서만 테스트되고 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체에서는 테스트되지 않았습니다. 이 버그는 모든 FK 제약 조건에 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")를 사용하지 않는 한 이 기능이 한 번도 올바르게 동작한 적이 없음을 보여 줍니다. 이 버그는 [#3989](https://www.sqlalchemy.org/trac/ticket/3989)를 위해 이 기능이 처음 도입된 때로 거슬러 올라갑니다.

  참고: [#7958](https://www.sqlalchemy.org/trac/ticket/7958)

### asyncio

- **[asyncio] [bug]**

  비동기에 맞게 조정된 이벤트 핸들러 안에서 `contextvar.ContextVar` 객체를 처리하는 방식을 수정했습니다. 이전에는 대기 가능하지 않은 코드 안에서 대기 가능 객체를 호출하는 특정 경우에 `ContextVar`에 적용된 값이 전파되지 않았습니다.

  참고: [#7937](https://www.sqlalchemy.org/trac/ticket/7937)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL에서 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입을 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 조합할 때, Python 열거형의 멤버를 인수로 지정하고 `.any()`나 `.all()` 메서드를 사용해 SQL ANY() 또는 ALL()을 렌더링하면 모든 드라이버에서 타입 적응 실패가 발생하던 버그를 수정했습니다.

  참고: [#6515](https://www.sqlalchemy.org/trac/ticket/6515)
- **[postgresql] [bug]**

  PostgreSQL `UUID` 타입 객체에 `UUID.python_type` 어트리뷰트를 구현했습니다. 이 어트리뷰트는 `UUID.as_uuid` 매개변수 설정에 따라 `str` 또는 `uuid.UUID`를 반환합니다. 이전에는 이 어트리뷰트가 구현되어 있지 않았습니다. Alex Grönholm님이 풀 리퀘스트를 제공했습니다.

  참고: [#7943](https://www.sqlalchemy.org/trac/ticket/7943)
- **[postgresql] [bug]**

  psycopg2 방언에서 [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 매개변수를 사용할 때, 사용자가 구성한 `AUTOCOMMIT` 격리 수준이 “ping” 핸들러에 의해 의도치 않게 재설정되던 문제를 수정했습니다.

  참고: [#7930](https://www.sqlalchemy.org/trac/ticket/7930)

### mysql

- **[mysql] [bug] [regression]**

  테스트되지 않던 MySQL PyODBC 방언에서 버전 1.4.32의 [#7518](https://www.sqlalchemy.org/trac/ticket/7518) 수정으로 인해 발생한 회귀를 수정했습니다. 최초 연결 시 인수가 잘못 전파되어 `TypeError`가 발생했습니다.

  참고: [#7871](https://www.sqlalchemy.org/trac/ticket/7871)

### tests

- **[tests] [bug]**

  서드파티 방언을 위해, 대상 방언에서 “rowcount” 함수가 동작하는지 검사하지 않던 `SimpleUpdateDeleteTest` 스위트 테스트의 누락된 요구 사항을 수정했습니다.

  참고: [#7919](https://www.sqlalchemy.org/trac/ticket/7919)

## 1.4.35

릴리스: April 6, 2022

### sql

- **[sql] [bug]**

  새로 구현된 [`FunctionElement.table_valued.joins_implicitly`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued.params.joins_implicitly "sqlalchemy.sql.functions.FunctionElement.table_valued") 기능에서, [`TableValuedAlias.render_derived()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived")나 [`TableValuedAlias.alias()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.alias "sqlalchemy.sql.expression.TableValuedAlias.alias")를 호출할 때 매개변수가 원래의 [`TableValuedAlias`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 객체에서 새로 생성되는 두 번째 객체로 자동 전파되지 않던 버그를 수정했습니다.

  추가로 [`TableValuedAlias`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias")의 다음 문제를 수정했습니다:

  - 같은 객체의 연속된 복사본에 대해 [`TableValuedAlias.render_derived()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived")를 반복해서 호출할 때 발생할 수 있던 잠재적 메모리 문제를 수정했습니다(.alias()의 경우 현재로서는 여전히 이전 요소에서 계속 연결해야 합니다. 개선할 수 있는지는 확실하지 않지만, 이는 다른 곳에서 .alias()의 표준 동작입니다)
  - [`TableValuedAlias.render_derived()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived")나 [`TableValuedAlias.alias()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.alias "sqlalchemy.sql.expression.TableValuedAlias.alias")를 호출할 때 개별 요소 타입이 사라지던 문제를 수정했습니다.

  참고: [#7890](https://www.sqlalchemy.org/trac/ticket/7890)
- **[sql] [bug] [regression]**

  [#7823](https://www.sqlalchemy.org/trac/ticket/7823)으로 인한, 캐싱 시스템에 영향을 준 회귀를 수정했습니다. 다형성 로딩과 같은 ORM 연산 안에서 “복제”된 바인드 매개변수가 일부 경우 올바른 실행 시점 값을 얻지 못해 잘못된 바인드 값이 렌더링되었습니다.

  참고: [#7903](https://www.sqlalchemy.org/trac/ticket/7903)

## 1.4.34

릴리스: March 31, 2022

### orm

- **[orm] [bug] [regression]**

  [#7861](https://www.sqlalchemy.org/trac/ticket/7861)로 인한 회귀를 수정했습니다. ORM 엔티티를 포함하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소를 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 직접 호출하면 실패했습니다.

  참고: [#7878](https://www.sqlalchemy.org/trac/ticket/7878)

### postgresql

- **[postgresql] [bug]**

  psycopg2의 “executemany values” 모드를 모든 “ON CONFLICT” 스타일의 INSERT에서 비활성화한 [#6581](https://www.sqlalchemy.org/trac/ticket/6581)의 수정을 축소해, 매개변수를 포함하지 않으며 “executemany values” 모드에서 안전한 “ON CONFLICT DO NOTHING” 절에는 적용되지 않도록 했습니다. “ON CONFLICT DO UPDATE”는 DO UPDATE 절에 배치할 수 없는 추가 매개변수가 있을 수 있으므로([#6581](https://www.sqlalchemy.org/trac/ticket/6581)에서 수정한 원래 문제) 여전히 “executemany values”에서 차단됩니다.

  참고: [#7880](https://www.sqlalchemy.org/trac/ticket/7880)

## 1.4.33

릴리스: March 31, 2022

### orm

- **[orm] [usecase]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수에 [`with_polymorphic.adapt_on_names`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic.params.adapt_on_names "sqlalchemy.orm.with_polymorphic")를 추가했습니다. 이를 통해 (일반적으로 구체 매핑과 함께) 다형성 로드를, 열 이름만으로 원래 매핑된 선택 가능 객체에 적응할 대체 선택 가능 객체에 대해 지정할 수 있습니다.

  참고: [#7805](https://www.sqlalchemy.org/trac/ticket/7805)
- **[orm] [usecase]**

  [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구성 요소의 일부로 설정된 ORM 어트리뷰트와 엔티티를 검사할 수 있도록 새 어트리뷰트 [`UpdateBase.returning_column_descriptions`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions "sqlalchemy.sql.expression.UpdateBase.returning_column_descriptions")와 [`UpdateBase.entity_description`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.entity_description "sqlalchemy.sql.expression.UpdateBase.entity_description")을 추가했습니다. 이제 Core 전용 선택 가능 객체에도 [`Select.column_descriptions`](../core/selectable.md#sqlalchemy.sql.expression.Select.column_descriptions "sqlalchemy.sql.expression.Select.column_descriptions") 접근자가 구현되었습니다.

  참고: [#7861](https://www.sqlalchemy.org/trac/ticket/7861)
- **[orm] [bug] [regression]**

  ”dynamic” 로더 전략의 회귀를 수정했습니다. 쿼리 대상 관계에 “secondary” 테이블이 있고 매핑이 “with polymorphic”과 같은 복잡한 대상에 대한 것인 경우, [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 메서드에 필터링할 적절한 엔티티가 제공되지 않았습니다.

  참고: [#7868](https://www.sqlalchemy.org/trac/ticket/7868)
- **[orm] [bug]**

  조인 테이블 상속에서 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 어트리뷰트가 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 전략과 함께 동작하지 않던 버그를 수정했습니다.

  참고: [#7801](https://www.sqlalchemy.org/trac/ticket/7801)
- **[orm] [bug] [performance]**

  표현식 객체의 복사본을 만들 때 일반적으로 저장되던 상당수의 중간 표현식 객체를 제거해 ORM의 메모리 사용을 개선했습니다. 이러한 복제본이 크게 줄어, ORM 매핑이 메모리에 저장하는 전체 표현식 객체의 수가 약 30% 감소했습니다.

  참고: [#7823](https://www.sqlalchemy.org/trac/ticket/7823)
- **[orm] [bug]**

  고정된 “polymorphic_on” 열이 없는 조인 상속 매퍼에서 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션이 동작하지 않던 문제를 수정했습니다. 또한 이 구성 요소의 더 다양한 사용 패턴에 대한 테스트 지원을 추가했습니다.

  참고: [#7799](https://www.sqlalchemy.org/trac/ticket/7799)
- **[orm] [bug]**

  부모 객체의 새로 고침 연산 범위 안에서 호출된 조인 즉시 로드에 로더 조건이 적용되지 않던 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 함수의 버그를 수정했습니다.

  참고: [#7862](https://www.sqlalchemy.org/trac/ticket/7862)
- **[orm] [bug]**

  일부 SELECT 항목에서는 두 열이 본질적으로 동등하지만 다른 항목에서는 그렇지 않은 `UNION`에 매핑하는 경우(재귀 CTE 등), [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 사용자 정의 [`Mapper.primary_key`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 인수를 지나치게 적극적으로 축소하던 문제를 수정했습니다. 주어진 사용자 정의 PK를 그대로 받아들이도록 이 부분의 로직을 변경했습니다. 열은 매핑된 선택 가능 객체와 연관되지만, 이 휴리스틱으로는 모든 상황에 대응할 수 없으므로 더 이상 “축소”되지 않습니다.

  참고: [#7842](https://www.sqlalchemy.org/trac/ticket/7842)

### engine

- **[engine] [usecase]**

  기본값이 True인 새 매개변수 [`Engine.dispose.close`](../core/connections.md#sqlalchemy.engine.Engine.dispose.params.close "sqlalchemy.engine.Engine.dispose")를 추가했습니다. False이면 엔진 폐기 시 이전 풀의 연결을 전혀 건드리지 않고 단순히 풀을 버리고 교체합니다. 이 사용 사례는 원래 풀이 부모 프로세스에서 전달된 경우 부모 프로세스가 그 연결을 계속 사용할 수 있도록 하기 위한 것입니다.

  더 보기

  [멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](../core/pooling.md#pooling-multiprocessing) - 개정된 문서

  참고: [#7815](https://www.sqlalchemy.org/trac/ticket/7815), [#7877](https://www.sqlalchemy.org/trac/ticket/7877)
- **[engine] [bug]**

  AUTOCOMMIT 격리 수준을 사용할 때 BEGIN, ROLLBACK, COMMIT 로그 메시지가 실제 트랜잭션을 나타내지 않는다는 점을 알리도록 연결 수준 로깅을 더욱 명확히 했습니다. 메시지는 BEGIN 메시지 자체를 포함하도록 확장되었으며, [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준의 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수를 직접 사용한 경우에도 대응하도록 수정되었습니다.

  참고: [#7853](https://www.sqlalchemy.org/trac/ticket/7853)

### sql

- **[sql] [usecase]**

  [`FunctionElement.table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 구성 요소에 새 매개변수 [`FunctionElement.table_valued.joins_implicitly`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued.params.joins_implicitly "sqlalchemy.sql.functions.FunctionElement.table_valued")를 추가했습니다. 이 매개변수는 제공된 테이블 값 함수가 참조된 테이블과 자동으로 암시적 조인을 수행함을 나타냅니다. 이 매개변수가 있으면 ‘카테시안 곱’ 경고와 같은 ‘from 린팅’ 기능이 발동하지 않도록 사실상 비활성화됩니다. `func.json_each()`와 같은 함수에 사용할 수 있습니다.

  참고: [#7845](https://www.sqlalchemy.org/trac/ticket/7845)
- **[sql] [bug]**

  [`bindparam.literal_execute`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.literal_execute "sqlalchemy.sql.expression.bindparam") 매개변수는 컴파일러가 생성하는 SQL 문자열을 바꾸므로 이제 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")의 캐시 생성에 참여합니다. 이전에는 올바른 바인드 값이 사용되었지만, 같은 쿼리를 이후에 실행할 때 `literal_execute`가 무시되었습니다.

  참고: [#7876](https://www.sqlalchemy.org/trac/ticket/7876)
- **[sql] [bug] [regression]**

  [#7760](https://www.sqlalchemy.org/trac/ticket/7760)으로 인한 회귀를 수정했습니다. [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")의 새 기능이 컴파일러 안에서 제대로 완전히 구현되지 않아, CTE 및 텍스트 문과 결합할 때 “INSERT FROM SELECT”와 “INSERT…ON CONFLICT” 같은 합성 INSERT 구성 요소에서 문제가 발생했습니다.

  참고: [#7798](https://www.sqlalchemy.org/trac/ticket/7798)

### schema

- **[schema] [usecase]**

  [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")에 전달된 [`Table.to_metadata.referred_schema_fn`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata.params.referred_schema_fn "sqlalchemy.schema.Table.to_metadata") 콜러블이 참조된 외래 키를 None으로 재설정해야 함을 나타내는 [`BLANK_SCHEMA`](../core/metadata.md#sqlalchemy.schema.SchemaConst.BLANK_SCHEMA "sqlalchemy.schema.SchemaConst.BLANK_SCHEMA") 값을 반환할 수 있도록 지원을 추가했습니다. 이 함수에서 “변경 없음”을 나타내는 [`RETAIN_SCHEMA`](../core/metadata.md#sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA "sqlalchemy.schema.SchemaConst.RETAIN_SCHEMA") 심벌을 반환할 수도 있습니다. 이는 현재 역시 변경 없음을 나타내는 `None`과 동일하게 동작합니다.

  참고: [#7860](https://www.sqlalchemy.org/trac/ticket/7860)

### sqlite

- **[sqlite] [bug] [reflection]**

  이름에 대소문자가 섞여 있거나 특수 문자를 사용하는 경우처럼 따옴표를 사용해 이름을 만든 CHECK 제약 조건의 이름이 SQLite에서 리플렉션되지 않던 버그를 수정했습니다.

  참고: [#5463](https://www.sqlalchemy.org/trac/ticket/5463)

### mssql

- **[mssql] [bug] [regression]**

  [#7160](https://www.sqlalchemy.org/trac/ticket/7160)으로 인한 회귀를 수정했습니다. 낮은 호환성 수준 설정(호환성 수준 80: SQL Server 2000)에서 FK 리플렉션을 사용하면 “Ambiguous column name” 오류가 발생했습니다. @Lin-Your님이 패치를 제공했습니다.

  참고: [#7812](https://www.sqlalchemy.org/trac/ticket/7812)

### misc

- **[bug] [ext]**

  [`association_proxy()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy") 구성 요소가 클래스 수준에서 대상 어트리뷰트에 접근하려고 시도하고 이 접근이 실패하는 경우 발생하는 오류 메시지를 개선했습니다. 여기서의 구체적인 사용 사례는 동작하는 클래스 수준 구현이 없는 하이브리드 어트리뷰트로 프록시하는 경우입니다.

  참고: [#7827](https://www.sqlalchemy.org/trac/ticket/7827)

## 1.4.32

릴리스: March 6, 2022

### orm

- **[orm] [bug] [regression]**

  INSERT가 (트리거 등으로 인해) 조용히 실패하여 실제로 행을 삽입하지 못했을 때 발생해야 하는 ORM 예외에 도달하지 못하던 회귀를 수정했습니다. 누락된 기본 키 값 때문에 런타임 예외가 먼저 발생하여 올바른 예외 대신 정보가 없는 예외가 발생했습니다. 1.4 이상에서는 이 경우를 위해 1.3의 기존 “null identity” 예외보다 더 일찍 발생하는 새 [`FlushError`](../orm/exceptions.md#sqlalchemy.orm.exc.FlushError "sqlalchemy.orm.exc.FlushError")를 추가했습니다. 실제로 INSERT된 행의 수가 예상과 일치하지 않는 상황은 여러 객체의 배치 처리가 올바르게 동작하지 못하게 하므로 1.4에서 더 심각한 상황이기 때문입니다. 이는 새로 가져온 기본 키가 NULL인 경우와는 별개이며, 그 경우에는 계속 기존 “null identity” 예외가 발생합니다.

  참고: [#7594](https://www.sqlalchemy.org/trac/ticket/7594)
- **[orm] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 클래스 이름에 정규화된 전체 경로를 사용했지만 첫 번째가 아닌 경로 토큰에 잘못된 이름이 포함된 경우, 유용한 정보를 담은 오류를 발생시키지 못하고 이후 단계에서 무작위로 실패하던 문제를 수정했습니다.

  참고: [#7697](https://www.sqlalchemy.org/trac/ticket/7697)

### engine

- **[engine] [bug]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 비롯한 주요 SQLAlchemy 구성 요소의 로깅이 적절한 스택 수준 매개변수를 설정하도록 조정했습니다. 이에 따라 사용자 정의 로깅 포매터에서 Python 로깅 토큰 `funcName`과 `lineno`를 사용할 때 올바른 정보가 보고되며, 로그 출력을 필터링할 때 유용합니다. Python 3.8 이상에서 지원됩니다. Markus Gerstel님이 풀 리퀘스트를 제공했습니다.

  참고: [#7612](https://www.sqlalchemy.org/trac/ticket/7612)

### sql

- **[sql] [bug]**

  문자열 형식 지정 구문 때문에 튜플 값에서 실패하던 타입 관련 오류 메시지를 수정했습니다. 지원되지 않는 리터럴 값과 잘못된 불리언 값의 컴파일도 여기에 포함됩니다.

  참고: [#7721](https://www.sqlalchemy.org/trac/ticket/7721)
- **[sql] [bug] [mysql]**

  MySQL [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 데이터 타입과 범용 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입에서 `__repr__()` 메서드가 문자열 출력에 모든 선택적 매개변수를 렌더링하지 않아, Alembic 자동 생성에서 이 타입들을 사용하는 데 영향을 주던 문제를 수정했습니다. MySQL에 대한 풀 리퀘스트는 Yuki Nishimine님이 제공했습니다.

  참고: [#7598](https://www.sqlalchemy.org/trac/ticket/7598), [#7720](https://www.sqlalchemy.org/trac/ticket/7720), [#7789](https://www.sqlalchemy.org/trac/ticket/7789)
- **[sql] [bug]**

  이제 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum")을 False로 지정하지 않고 [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 인수를 지정하면 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입이 경고를 발생시킵니다. SQLite처럼 네이티브 ENUM 데이터 타입이 없는 백엔드에서는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입이 여전히 VARCHAR DDL을 렌더링하는데도, 그렇지 않으면 이 경우 매개변수가 조용히 무시되기 때문입니다. 이 동작은 향후 릴리스에서 “native_enum” 설정과 관계없이 네이티브가 아닌 모든 “enum” 타입에 “length”가 적용되도록 변경될 수 있습니다.
- **[sql] [bug]**

  [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 인스턴스에서 호출된 [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드가 SQL 컴파일러에서 처리되지 않던 문제를 수정했습니다. 또한 이 수정은 UPDATE와 INSERT 같은 DML CTE를 처리할 수 있게 하는 것을 포함해 [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")에 “SELECT”와 비슷한 컴파일러 동작을 더 추가합니다.

  참고: [#7760](https://www.sqlalchemy.org/trac/ticket/7760)

### asyncio

- **[asyncio] [bug]**

  동기 엔진 인스턴스를 사용해야 하는데 비동기 엔진을 사용한 일부 이벤트 수신에 대해 설명적인 오류 메시지가 발생하지 않던 문제를 수정했습니다.
- **[asyncio] [bug]**

  asyncio 호출 스타일을 사용할 때는 추가 행을 가져오는 연산을 await해야 하므로 동기 스타일의 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체와 호환되지 않는 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용한 경우, [`AsyncSession.execute()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.execute "sqlalchemy.ext.asyncio.AsyncSession.execute") 메서드가 유용한 정보를 담은 예외를 발생시키지 못하던 문제를 수정했습니다. 이제 이 시나리오에서는 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 [`AsyncConnection.execute()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.execute "sqlalchemy.ext.asyncio.AsyncConnection.execute") 메서드와 함께 사용할 때 이미 발생하던 것과 같은 방식으로 예외가 발생합니다.

  또한 asyncmy와 같이 상태에 민감한 데이터베이스 드라이버의 안정성을 높이기 위해, 이제 이 오류 조건이 발생하면 커서가 닫힙니다. 이전에는 asyncmy 방언에서 소비되지 않은 서버 측 결과가 남은 채 연결이 잘못된 상태가 되었습니다.

  참고: [#7667](https://www.sqlalchemy.org/trac/ticket/7667)

### postgresql

- **[postgresql] [usecase]**

  [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint"), [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 스키마 구성 요소의 DDL을 렌더링할 때 PostgreSQL `NOT VALID` 구문을 지원하는 컴파일러 지원을 추가했습니다. Gilbert Gilb’s님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 제약 조건 옵션](../dialects/postgresql.md#postgresql-constraint-options)

  참고: [#7600](https://www.sqlalchemy.org/trac/ticket/7600)

### mysql

- **[mysql] [bug] [regression]**

  [#7518](https://www.sqlalchemy.org/trac/ticket/7518)로 인한 회귀를 수정했습니다. “SHOW VARIABLES” 구문을 “SELECT @@”로 변경해 초기 5.0 릴리스를 포함한 5.6 이전 MySQL 버전과의 호환성이 깨졌습니다. 매우 오래된 MySQL 버전이지만 호환성 변경을 계획한 것은 아니므로, MySQL 서버 버전이 5.6보다 낮으면(< 5.6) “SHOW VARIABLES”로 대체하는 버전별 로직을 복원했습니다.

  참고: [#7518](https://www.sqlalchemy.org/trac/ticket/7518)

### mariadb

- **[mariadb] [bug] [regression]**

  mariadb connector 1.0.10부터 DBAPI가 더 이상 cursor.lastrowid를 미리 버퍼링하지 않아 ORM으로 객체를 삽입할 때 오류가 발생하고 [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key") 어트리뷰트를 사용할 수 없게 되던 mariadbconnector 방언의 회귀를 수정했습니다. 이제 방언은 해당하는 상황에서 이 값을 미리 가져옵니다.

  참고: [#7738](https://www.sqlalchemy.org/trac/ticket/7738)

### sqlite

- **[sqlite] [usecase]**

  열 이름이 SQLite “이스케이프 따옴표” `[]` 또는 `` ` `` 형식으로 지정된 SQLite 인라인 고유 제약 조건을 리플렉션하는 지원을 추가했습니다. 이 따옴표는 데이터베이스가 열 이름을 생성할 때 버려집니다.

  참고: [#7736](https://www.sqlalchemy.org/trac/ticket/7736)
- **[sqlite] [bug]**

  열 이름에 밑줄이 있는 열 인라인 UNIQUE 제약 조건을 SQLite 고유 제약 조건 리플렉션이 감지하지 못하던 문제를 수정했습니다.

  참고: [#7736](https://www.sqlalchemy.org/trac/ticket/7736)

### oracle

- **[oracle] [bug]**

  바인드 매개변수로 작성할 때 따옴표가 필요한 `"_id"`와 같은 열 이름을 사용하면, 바인드 매개변수 재작성에서 Python이 생성한 기본값이 누락되어 이 값을 올바르게 추적하지 못하고 Oracle 오류가 발생하던 Oracle 방언의 문제를 수정했습니다.

  참고: [#7676](https://www.sqlalchemy.org/trac/ticket/7676)
- **[oracle] [bug] [regression]**

  cx_Oracle 예외 객체에서 `DPI-1080`, `DPI-1010` 같은 “DPI” 오류 코드를 파싱하는 지원을 추가했습니다. 두 코드 모두 cx_Oracle 8.3부터 연결 끊김 시나리오를 나타냅니다.

  참고: [#7748](https://www.sqlalchemy.org/trac/ticket/7748)

### tests

- **[tests] [bug]**

  테스트 스위트의 pytest 통합을 개선해, “warnings” 플러그인을 수동으로 활성화해도 테스트 스위트를 방해하지 않도록 했습니다. 서드파티에서 warnings 플러그인을 활성화하거나 `-W` 매개변수를 사용해도 SQLAlchemy의 테스트 스위트는 계속 통과합니다. 또한 “pytest-xdist” 플러그인 감지를 현대화해, xdist가 여전히 설치되어 있더라도 PYTEST_DISABLE_PLUGIN_AUTOLOAD=1을 사용해 테스트 스위트를 깨뜨리지 않고 플러그인을 전역적으로 비활성화할 수 있습니다. 사용 중단 경고를 오류로 승격하는 경고 필터는 이제 SQLAlchemy 전용 경고로, 또는 일반 Python 사용 중단 경고의 경우 SQLAlchemy 전용 소스 안으로 한정되므로, pytest 플러그인에서 발생하는 SQLAlchemy 외의 사용 중단 경고도 테스트 스위트에 영향을 주지 않습니다.

  참고: [#7599](https://www.sqlalchemy.org/trac/ticket/7599)
- **[tests] [bug]**

  테스트 검색 구성에 관한 기본 pytest 구성을 바로잡아, SQLAlchemy 체크아웃이 “test”라는 상위 디렉터리가 있는 절대 경로에 위치한 특정 경우 테스트 스위트가 경고를 올바르게 구성하지 못하고 예제 스위트를 테스트로 로딩하려고 시도하던 문제를 수정했습니다.

  참고: [#7045](https://www.sqlalchemy.org/trac/ticket/7045)

## 1.4.31

릴리스: January 20, 2022

### orm

- **[orm] [bug]**

  `preserve_order` 매개변수가 False로 설정되었을 때 이루어지는 정렬이 부분적으로 `Mapper` 객체를 기준으로 하여 Python 3.11에서 거부되던 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")의 문제를 수정했습니다.

  참고: [#7591](https://www.sqlalchemy.org/trac/ticket/7591)

### postgresql

- **[postgresql] [bug] [regression]**

  PostgreSQL의 ENUM 처리를 수정하기 위한 [#7148](https://www.sqlalchemy.org/trac/ticket/7148)의 변경이 ENUM의 빈 ARRAY 사용 사례를 깨뜨려, 결과를 가져올 때 빈 배열을 포함하는 행을 올바르게 처리하지 못하던 회귀를 수정했습니다.

  참고: [#7590](https://www.sqlalchemy.org/trac/ticket/7590)

### mysql

- **[mysql] [bug] [regression]**

  [#7567](https://www.sqlalchemy.org/trac/ticket/7567)로 인한 asyncmy 방언의 회귀를 수정했습니다. asyncmy 방언이 CI 테스트에 제대로 포함되지 않아, PyMySQL 의존성을 제거하면서 바이너리 열이 깨졌습니다.

  참고: [#7593](https://www.sqlalchemy.org/trac/ticket/7593)

### mssql

- **[mssql]**

  MSSQL에서 `VARBINARY(max)`를 사용할 때 `FILESTREAM` 지원을 추가했습니다.

  더 보기

  `VARBINARY.filestream`

  참고: [#7243](https://www.sqlalchemy.org/trac/ticket/7243)

## 1.4.30

릴리스: January 19, 2022

### orm

- **[orm] [bug]**

  깊은 다단계 상속에서 추가 어트리뷰트를 조인 상속으로 로딩하는 기능의 문제를 수정했습니다. 열이 없는 중간 테이블이 조인된 테이블에 포함되지 않고, 대신 해당 테이블들이 기본 키 식별자로 연결되었습니다. 이는 잘 동작하지만 1.4에서는 카테시안 곱 컴파일러 경고를 발생시키기 시작했습니다. 이러한 중간 테이블이 이와 관계없이 포함되도록 로직을 변경했습니다. 이로 인해 기술적으로 필요하지 않은 추가 테이블이 쿼리에 포함되지만, 기본 키가 아닌 열이 없는 중간 테이블을 가진 3단계 이상의 깊은 상속이라는 매우 드문 경우에만 발생하므로 성능에 미치는 잠재적 영향은 무시할 만할 것으로 예상됩니다.

  참고: [#7507](https://www.sqlalchemy.org/trac/ticket/7507)
- **[orm] [bug]**

  같은 클래스에 대해 [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")를 두 번 이상 호출하면 대상 클래스가 이미 매핑되었다는 유용한 오류 대신 예기치 않은 오류가 발생하던 문제를 수정했습니다. 이 동작은 이미 유용한 메시지를 보고하는 `mapper()` 함수의 동작과 달랐습니다.

  참고: [#7579](https://www.sqlalchemy.org/trac/ticket/7579)
- **[orm] [bug] [asyncio]**

  [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에 누락된 [`AsyncSession.invalidate()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.invalidate "sqlalchemy.ext.asyncio.AsyncSession.invalidate") 메서드를 추가했습니다.

  참고: [#7524](https://www.sqlalchemy.org/trac/ticket/7524)
- **[orm] [bug] [regression]**

  1.4.23에서 나타난 회귀를 수정했습니다. 특히 `polymorphic_load="selectin"` 옵션 및 관계 지연 로딩과 조합하여 조인 테이블 상속을 사용할 때 일부 경우 로더 옵션이 잘못 처리되어 `TypeError`가 발생할 수 있었습니다.

  참고: [#7557](https://www.sqlalchemy.org/trac/ticket/7557)
- **[orm] [bug] [regression]**

  기존 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소가 고정된 테이블에 대한 것일 때 그 구성 요소에 대해 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 함수를 호출하면 올바른 SQL이 생성되지 않던 ORM 회귀를 수정했습니다. 이 수정으로 원래 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소가 지금 교체되는 테이블에 대한 것일 뿐이라면 무시할 수 있습니다. 또한 서브쿼리에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 대상으로 선택 가능 객체 인수 없이 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 구성할 때, 해당 서브쿼리의 별칭을 만드는(즉 이름을 바꾸는) 올바른 동작도 가능해집니다.

  외부 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체가 서브쿼리에 대한 것이고 그 서브쿼리가 다시 내부 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 참조하는 경우에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 중첩 동작은 그대로 유지됩니다. 이는 이전에 사용 중단된 `Query.from_self()` 메서드가 담당하던 사용 사례를 충족하는 데 도움이 되는, 비교적 새로운 1.4 기능입니다.

  참고: [#7576](https://www.sqlalchemy.org/trac/ticket/7576)
- **[orm] [bug]**

  [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except") 메서드에 `None` 값을 전달하거나 인수를 전달하지 않은 경우, ORM 컨텍스트에서 사용하면(즉 ORM 엔티티를 FROM 절로 전달하면) 어떤 요소도 상관되지 않던 문제를 수정했습니다. Core 전용 구성 요소를 사용할 때와 같이 모든 FROM 요소가 “상관된” 것으로 간주되어야 했습니다.

  참고: [#7514](https://www.sqlalchemy.org/trac/ticket/7514)
- **[orm] [bug] [regression]**

  [`Query.from_statement()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.from_statement "sqlalchemy.orm.Query.from_statement")나 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용한 쿼리에 대해 “subqueryload” 로더 전략을 사용하면 스택 트레이스와 함께 실패하던, 1.3부터의 회귀를 수정했습니다. subqueryload는 원래 문을 수정해야 하므로, 특히 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소에 대해 만든 문에서 “from_statement” 사용 사례와 호환되지 않습니다. 이제 동작은 1.3 및 그 이전과 동일합니다. 즉 이러한 문에서는 로더 전략이 조용히 사용되지 않도록 격하되며, 일반적으로 lazyload 전략을 대신 사용합니다.

  참고: [#7505](https://www.sqlalchemy.org/trac/ticket/7505)

### sql

- **[sql] [bug] [postgresql]**

  Python 리터럴에서 `TypeEngine` 구현을 결정하는 시스템에 타입을 한 단계 더 조정하는 추가 규칙을 더해, tzinfo가 있거나 없는 Python datetime이 반환되는 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 객체와 [`Time`](../core/type_basics.md#sqlalchemy.types.Time "sqlalchemy.types.Time")에 `timezone=True` 매개변수를 설정할 수 있도록 했습니다. 이는 asyncpg, psycopg3(2.0 전용)처럼 타입에 민감한 PostgreSQL 방언에서 일부 왕복 시나리오에 도움이 됩니다.

  참고: [#7537](https://www.sqlalchemy.org/trac/ticket/7537)
- **[sql] [bug]**

  SQL 구성 요소에 메서드 객체를 전달하면 유용한 정보를 담은 오류 메시지가 발생하도록 추가했습니다. 이전에는 메서드 체이닝을 사용하는 SQL 구성 요소를 다룰 때 흔한 오타로 이런 콜러블을 전달하면, 컴파일 시점에 호출할 “람다 SQL” 대상으로 해석되어 조용한 실패로 이어졌습니다. 이 기능은 메서드와 함께 사용하도록 만들어지지 않았으므로 이제 메서드 객체는 거부됩니다.

  참고: [#7032](https://www.sqlalchemy.org/trac/ticket/7032)

### mypy

- **[mypy] [bug]**

  내부 mypy `Var` 인스턴스에 어트리뷰트가 없어 id 데몬 모드로 실행할 때 발생하던 Mypy 비정상 종료를 수정했습니다.

  참고: [#7321](https://www.sqlalchemy.org/trac/ticket/7321)

### asyncio

- **[asyncio] [usecase]**

  asyncio 드라이버가 사용하는 DBAPI 연결 인터페이스에 새 메서드 [`AdaptedConnection.run_async()`](../core/internals.md#sqlalchemy.engine.AdaptedConnection.run_async "sqlalchemy.engine.AdaptedConnection.run_async")를 추가했습니다. 이를 통해 SQLAlchemy 이벤트 핸들러 함수 안처럼 `await` 키워드를 사용할 수 없는 동기 스타일 함수 안에서 내부 “드라이버” 연결을 대상으로 메서드를 직접 호출할 수 있습니다. 이 메서드는 비동기 스타일 호출을 동기 스타일로 변환하는 [`AsyncConnection.run_sync()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync") 메서드와 유사합니다. 드라이버 연결이 처음 생성될 때 해당 연결의 대기 가능한 메서드를 호출해야 하는 연결 풀 on-connect 핸들러 같은 경우에 유용합니다.

  더 보기

  [연결 풀 이벤트와 다른 이벤트에서 어웨이터블 전용 드라이버 메서드 사용하기](../orm/extensions/asyncio.md#asyncio-events-run-async)

  참고: [#7580](https://www.sqlalchemy.org/trac/ticket/7580)

### postgresql

- **[postgresql] [usecase]**

  `UUID` 데이터 타입에 문자열 렌더링을 추가해, 이 타입을 사용하는 문을 “literal_binds”로 문자열화하면 PostgreSQL 백엔드에 적합한 문자열 값이 렌더링됩니다. José Duarte님이 풀 리퀘스트를 제공했습니다.

  참고: [#7561](https://www.sqlalchemy.org/trac/ticket/7561)
- **[postgresql] [bug] [asyncpg]**

  완전히 구현되지 않았던 asyncpg의 TIME WITH TIMEZONE 처리에 대한 지원을 개선했습니다.

  참고: [#7537](https://www.sqlalchemy.org/trac/ticket/7537)
- **[postgresql] [bug] [mssql] [reflection]**

  리플렉션된 인덱스 딕셔너리의 `dialect_options` 항목에 `include_columns`를 포함해 보고하도록 커버링 인덱스의 리플렉션을 수정했습니다. 이로써 리플렉션->생성으로 이어지는 왕복이 완전해집니다. 하위 호환성을 위해 포함된 열은 `include_columns` 키 아래에도 계속 존재합니다.

  참고: [#7382](https://www.sqlalchemy.org/trac/ticket/7382)
- **[postgresql] [bug]**

  이스케이프 문자가 필요한 enum 값 배열의 처리를 수정했습니다.

  참고: [#7418](https://www.sqlalchemy.org/trac/ticket/7418)

### mysql

- **[mysql] [change]**

  MySQL과 MariaDB 방언 초기화에서 `SHOW VARIABLES LIKE` 문을 동등한 `SELECT @@variable`로 교체했습니다. 이로써 `SHOW VARIABLES`로 인한 뮤텍스 경합을 피하고 초기화 성능을 개선할 수 있습니다.

  참고: [#7518](https://www.sqlalchemy.org/trac/ticket/7518)
- **[mysql] [bug]**

  asyncmy 방언에서 불필요한 PyMySQL 의존성을 제거했습니다. long2ice님이 풀 리퀘스트를 제공했습니다.

  참고: [#7567](https://www.sqlalchemy.org/trac/ticket/7567)

## 1.4.29

릴리스: December 22, 2021

### orm

- **[orm] [usecase]**

  이전에 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드에서 누락되어 있던 [`Session.get.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.get.params.execution_options "sqlalchemy.orm.Session.get") 매개변수를 추가했습니다.

  참고: [#7410](https://www.sqlalchemy.org/trac/ticket/7410)
- **[orm] [bug]**

  새로운 “로더 조건” 메서드 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")에서, 서브쿼리 객체의 `.c.` 컬렉션 멤버인 열에 대해 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 로더 전략을 사용하고 그 서브쿼리가 문의 FROM 절에 동적으로 추가되는 경우, SQL 문 캐시에 있는 서브쿼리 안의 오래된 매개변수 값이 사용되던 문제를 수정했습니다. 실행 시점에 매개변수를 교체하기 위해 로더 전략이 사용하는 과정이 이 형식으로 받은 서브쿼리를 처리하지 못했기 때문입니다.

  참고: [#7489](https://www.sqlalchemy.org/trac/ticket/7489)
- **[orm] [bug]**

  조건 옵션이 변경하거나 로더 전략이 로딩하는 것과 같은 엔티티를 참조하는 서브쿼리와 함께, 로더 전략 안에서 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능이나 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 메서드를 사용할 때 ORM 문 컴파일 안에서 발생할 수 있던 재귀 오버플로를 수정했습니다. 이 시나리오에 대응하기 위해 같은 로더 조건 옵션을 재귀적으로 만나는지 검사하는 로직을 추가했습니다.

  참고: [#7491](https://www.sqlalchemy.org/trac/ticket/7491)
- **[orm] [bug] [mypy]**

  클래스 계층에서 `Generic[T]` 스타일 타입 선언을 사용한 경우, [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative")가 생성한 선언적 기본 클래스의 `__class_getitem__()` 메서드로 인해 `__table__` 같은 클래스 어트리뷰트에 접근할 수 없게 되던 문제를 수정했습니다. 이는 [#7368](https://www.sqlalchemy.org/trac/ticket/7368)에서 `__class_getitem__()`을 기본적으로 추가한 데 이은 수정입니다. Kai Mueller님이 풀 리퀘스트를 제공했습니다.

  참고: [#7368](https://www.sqlalchemy.org/trac/ticket/7368), [#7462](https://www.sqlalchemy.org/trac/ticket/7462)
- **[orm] [bug] [regression]**

  `lazyload(aliased(A).bs).joinedload(B.cs)` 형식의 로더 옵션을 사용하면 쿼리가 캐시된 이후의 실행에서 joinedload가 호출되지 않던 캐싱 관련 문제를 수정했습니다. 원인은 `aliased()`를 사용한 선두 엔티티가 있는 쿼리로 로딩된 객체에 적용된 옵션/객체 경로가 일치하지 않는 것이었습니다.

  참고: [#7447](https://www.sqlalchemy.org/trac/ticket/7447)

### engine

- **[engine] [bug]**

  변경할 수 없는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스의 어트리뷰트에 쓰려고 할 때 발생하는 `AttributeError`의 오류 메시지를 바로잡았습니다. 이전 메시지는 열이 존재하지 않는다고 하여 오해를 불러일으켰습니다.

  참고: [#7432](https://www.sqlalchemy.org/trac/ticket/7432)
- **[engine] [bug] [regression]**

  URL 문자열을 파싱하는 데 사용되는 [`make_url()`](../core/engines.md#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수에서, Python 2 `u''` 문자열을 사용하면 쿼리 문자열 파싱이 재귀 오버플로에 빠지던 회귀를 수정했습니다.

  참고: [#7446](https://www.sqlalchemy.org/trac/ticket/7446)

### mypy

- **[mypy] [bug]**

  mypy 0.930 릴리스에서 “이름 있는 타입”의 형식에 대한 추가 내부 검사가 도입되어, 이 타입들이 완전히 정규화되고 위치를 찾을 수 있어야 하게 되면서 발생한 mypy 회귀를 수정했습니다. 이로 인해 SQLAlchemy용 mypy 플러그인이 깨져 단언문 오류가 발생했습니다. 이전에는 단언문을 발생시키지 않던 `__builtins__` 같은 심벌과 그 밖에 위치를 찾을 수 없거나 정규화되지 않은 이름을 사용하고 있었기 때문입니다.

  참고: [#7496](https://www.sqlalchemy.org/trac/ticket/7496)

### asyncio

- **[asyncio] [usecase]**

  구성 딕셔너리로 비동기 엔진을 생성하는 `async_engine_config()` 함수를 추가했습니다. 그 외에는 [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config")와 동일하게 동작합니다.

  참고: [#7301](https://www.sqlalchemy.org/trac/ticket/7301)

### mariadb

- **[mariadb] [bug]**

  `mariadbconnector` 방언의 “is_disconnect” 검사에서 확인하는 오류 클래스를 바로잡았습니다. 2006과 같은 일반적인 MySQL/MariaDB 오류 코드로 인한 연결 끊김에서 이 검사가 실패하고 있었습니다. 현재 DBAPI는 오류 코드 2006과 같은 연결 끊김 오류에 `mariadb.InterfaceError` 예외 클래스를 사용하는 것으로 보이며, 이를 검사 대상 클래스 목록에 추가했습니다.

  참고: [#7457](https://www.sqlalchemy.org/trac/ticket/7457)

### tests

- **[tests] [bug] [regression]**

  추가 테스트 산출물이 감지되어 일부 플랫폼에서 `CompareAndCopyTest::test_all_present` 테스트가 실패하던 테스트 스위트의 회귀를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

  참고: [#7450](https://www.sqlalchemy.org/trac/ticket/7450)

## 1.4.28

릴리스: December 9, 2021

### platform

- **[platform] [bug]**

  Python 3.10은 [**PEP 632**](https://peps.python.org/pep-0632/)에 따라 “distutils”를 사용 중단하고 “setuptools”를 명시적으로 사용하도록 했습니다. SQLAlchemy의 setup.py도 이에 맞게 임포트를 교체했습니다. 그러나 pep-632에서 언급된 대체 심벌은 2021년 11월 버전 59.0.1에서야 setuptools 자체에 추가되었고, SQLAlchemy 1.4는 현재 setuptools 버전에 대한 엄격한 요구 사항이 없으므로 `setup.py`에는 여전히 distutils로 대체하는 임포트가 있습니다. SQLAlchemy 2.0은 적절한 setuptools 버전을 미리 명시하는 완전한 [**PEP 517**](https://peps.python.org/pep-0517/) 설치 구성을 사용할 것으로 예상됩니다.

  참고: [#7311](https://www.sqlalchemy.org/trac/ticket/7311)

### orm

- **[orm] [bug] [ext]**

  관련 클래스가 ORM 다형성 로딩도 사용하는 경우, 관련된 다형성 클래스의 하이브리드 프로퍼티를 `any()` 연산의 조건 안에서 사용하면 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대한 [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any") 메서드가 사용하는 내부 복제가 실패하던 문제를 수정했습니다.

  참고: [#7425](https://www.sqlalchemy.org/trac/ticket/7425)
- **[orm] [bug] [mypy]**

  선언적 기본 클래스를 생성하는 데 사용하는 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative") 데코레이터와 비슷한 함수가 주어진 슈퍼클래스에서 `__class_getitem__()` 메서드를 복사하지 않아 `Base` 클래스와 함께 pep-484 제네릭을 사용할 수 없던 문제를 수정했습니다. Kai Mueller님이 풀 리퀘스트를 제공했습니다.

  참고: [#7368](https://www.sqlalchemy.org/trac/ticket/7368)
- **[orm] [bug] [regression]**

  [#1763](https://www.sqlalchemy.org/trac/ticket/1763)에서 추가된 “만료 해제 시 즉시 로더 실행”이라는 새 동작으로 인해 로더 옵션 오류가 부적절하게 발생하던 ORM 회귀를 수정했습니다. 이 문제는 하나의 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")나 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 사용해 여러 종류의 엔티티를 로딩하면서 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")처럼 그중 한 종류의 엔티티에만 적용되는 로더 옵션을 함께 사용한 경우에 발생했습니다. 이후 만료된 객체를 새로 고칠 때 일치하지 않는 객체 타입에 로더 옵션을 적용하려고 시도하여 예외가 발생했습니다. 이제 이 불일치에 대한 검사는 이 경우 오류를 발생시키지 않고 건너뜁니다.

  참고: [#7318](https://www.sqlalchemy.org/trac/ticket/7318)
- **[orm] [bug]**

  dogpile.caching 예제에 나온 것처럼 `UserDefinedOption`을 서브클래싱하는 사용자 정의 ORM 옵션은 정의상 문이 실행될 때마다 처리되므로 문의 캐시 키의 일부로 고려할 필요가 없습니다. 기본 `ExecutableOption` 클래스가 더 이상 직접 [`HasCacheKey`](../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey")의 서브클래스가 되지 않도록 캐싱을 수정해, 사용자 정의 옵션 객체가 있더라도 문 캐싱이 비활성화되는 원치 않는 부작용이 생기지 않도록 했습니다. 이제 모두 SQLAlchemy 내부에 속하는 ORM 전용 로더 및 조건 옵션만 캐싱 시스템에 참여합니다.

  참고: [#7394](https://www.sqlalchemy.org/trac/ticket/7394)
- **[orm] [bug]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")과 잠재적으로 다른 종류의 “프록시” 어트리뷰트를 사용하는 매핑이 모든 경우에 SQL 문의 캐시 키를 성공적으로 생성하지는 못해, 해당 문의 성능이 저하되던 문제를 수정했습니다.

  참고: [#7394](https://www.sqlalchemy.org/trac/ticket/7394)
- **[orm] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 매핑된 리스트를 자기 자신에 제자리로 더하는 경우, 즉 `+=` 연산자를 사용하는 경우와 `.extend()`에 같은 리스트를 전달하는 경우 무한 루프에 빠지던 문제를 수정했습니다.

  참고: [#7389](https://www.sqlalchemy.org/trac/ticket/7389)
- **[orm] [bug]**

  [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")에 컨텍스트 관리자를 사용할 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드 안에서 연결을 닫으려는 순간 예외가 발생하면, 롤백을 시도하던 문제를 수정했습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 트랜잭션이 커밋되고 연결이 풀에 반환되기 직전의 상태에 있으므로 롤백이 불가능해 “this sessiontransaction is in the committed state” 예외가 발생했습니다. 이 예외는 주로 CancelledError가 발생할 수 있는 asyncio 컨텍스트에서 발생할 수 있습니다.

  참고: [#7388](https://www.sqlalchemy.org/trac/ticket/7388)
- **[orm] [deprecated]**

  문서화되지 않은 로더 옵션 구문 `".*"`를 사용 중단했습니다. 이 구문은 별표 하나를 전달하는 것과 차이가 없는 것으로 보이며, 사용하면 사용 중단 경고가 발생합니다. 이 구문은 무언가를 위해 의도되었을 수 있지만 현재는 필요가 없습니다.

  참고: [#4390](https://www.sqlalchemy.org/trac/ticket/4390)

### engine

- **[engine] [usecase]**

  [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 클래스에 `copy()`와 `deepcopy()` 지원을 추가했습니다. Tom Ritchford님이 풀 리퀘스트를 제공했습니다.

  참고: [#7400](https://www.sqlalchemy.org/trac/ticket/7400)

### sql

- **[sql] [usecase]**

  [`Select.union()`](../core/selectable.md#sqlalchemy.sql.expression.Select.union "sqlalchemy.sql.expression.Select.union"), [`Select.intersect_all()`](../core/selectable.md#sqlalchemy.sql.expression.Select.intersect_all "sqlalchemy.sql.expression.Select.intersect_all") 등의 “복합 select” 메서드가 이제 `other` 대신 `*other`를 인수로 받아, 여러 추가 SELECT를 한 번에 부모 문과 합성할 수 있습니다. 특히 [`CTE.union()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.union "sqlalchemy.sql.expression.CTE.union")과 [`CTE.union_all()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.union_all "sqlalchemy.sql.expression.CTE.union_all")에 적용된 이 변경으로 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 사용해 이른바 “비선형 CTE”를 만들 수 있습니다. 이전에는 CTE를 재귀적으로 올바르게 호출하면서 UNION에 세 개 이상의 CTE 하위 요소를 함께 둘 방법이 없었습니다. Eric Masseran님이 풀 리퀘스트를 제공했습니다.

  참고: [#7259](https://www.sqlalchemy.org/trac/ticket/7259)
- **[sql] [usecase]**

  [`Exists.where()`](../core/selectable.md#sqlalchemy.sql.expression.Exists.where "sqlalchemy.sql.expression.Exists.where") 메서드에서 여러 절 요소를 지원하여, 일반 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 제공하는 API와 통일했습니다.

  참고: [#7386](https://www.sqlalchemy.org/trac/ticket/7386)
- **[sql] [bug] [regression]**

  [#6436](https://www.sqlalchemy.org/trac/ticket/6436)의 일부로 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 처음 도입된 [`TypeDecorator.cache_ok`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.cache_ok "sqlalchemy.types.TypeDecorator.cache_ok") 어트리뷰트와, 이 플래그가 정의되지 않은 경우의 해당 경고 메시지를 [`UserDefinedType`](../core/custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")에도 적용되도록 확장했습니다. 이를 위해 플래그와 관련 캐싱 로직을 두 타입의 새 공통 기본 클래스 [`ExternalType`](../core/type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")으로 일반화하여 [`UserDefinedType.cache_ok`](../core/custom_types.md#sqlalchemy.types.UserDefinedType.cache_ok "sqlalchemy.types.UserDefinedType.cache_ok")를 만들었습니다.

  이 변경으로 인해, 클래스가 [`UserDefinedType.cache_ok`](../core/custom_types.md#sqlalchemy.types.UserDefinedType.cache_ok "sqlalchemy.types.UserDefinedType.cache_ok") 플래그를 True로 정의하지 않는 한 현재의 모든 [`UserDefinedType`](../core/custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")은 이제 해당 데이터 타입을 사용하는 문에 대해 SQL 문 캐싱이 더 이상 이루어지지 않게 하며 경고도 발생시킵니다. 데이터 타입이 인수에서 결정론적이고 해시 가능한 캐시 키를 만들 수 없다면 이 어트리뷰트를 False로 설정할 수 있습니다. 그러면 캐싱은 계속 비활성화되지만 경고는 표시되지 않습니다. 특히 SQLAlchemy-utils 같은 패키지에서 현재 사용되는 사용자 정의 데이터 타입은 이 플래그를 구현해야 합니다. 이 문제는 현재 캐시할 수 없는 SQLAlchemy-utils 데이터 타입 때문에 관찰되었습니다.

  더 보기

  [`ExternalType.cache_ok`](../core/type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok")

  참고: [#7319](https://www.sqlalchemy.org/trac/ticket/7319)
- **[sql] [bug]**

  사용자 정의 SQL 요소, 서드파티 방언, 사용자 정의 또는 서드파티 데이터 타입은 SQL 문 캐싱의 사용 여부를 명확히 선택하지 않은 경우 모두 일관된 경고를 발생시킵니다. 이 선택은 각 종류의 클래스에 적절한 어트리뷰트를 설정하여 이루어집니다. 경고에는 캐싱을 활성화하기 위해 각 종류의 객체에 적절한 접근 방식을 설명하는 문서 섹션의 링크가 포함됩니다.

  참고: [#7394](https://www.sqlalchemy.org/trac/ticket/7394)
- **[sql] [bug]**

  SQL Core에서 덜 사용되는 몇 가지 클래스에 캐싱 지시자가 누락되어, 이들을 사용하는 요소에 `[no key]`가 로깅되던 문제를 수정했습니다.

  참고: [#7394](https://www.sqlalchemy.org/trac/ticket/7394)

### mypy

- **[mypy] [bug]**

  `__mapper_args__`, `__table_args__` 또는 기타 던더 이름 같은 매핑되지 않은 이름에 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 메서드를 사용하는 코드에 Mypy 플러그인을 사용할 때 발생하던 Mypy 비정상 종료를 수정했습니다. 플러그인이 이를 매핑된 어트리뷰트로 해석하려고 하여 나중에 잘못 처리했기 때문입니다. 이 변경의 일부로, 플러그인은 데코레이트된 함수를 여전히 일반적인 대입문(예: `__mapper_args__: Any`)으로 변환합니다. 따라서 명시적으로 `@classmethod`가 아닌 메서드의 잘못된 인수 타입에 대해 Mypy가 불평하지 않으면서, 다른 모든 `@classmethod`와 같은 방식으로 인수 시그니처에 계속 어노테이션을 붙일 수 있습니다.

  참고: [#7321](https://www.sqlalchemy.org/trac/ticket/7321)

### postgresql

- **[postgresql] [bug]**

  [`hstore`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.hstore "sqlalchemy.dialects.postgresql.hstore")와 [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array") 구성 요소에 캐싱 지시자가 누락되어 이 요소들에 `[no key]`가 로깅되던 문제를 수정했습니다.

  참고: [#7394](https://www.sqlalchemy.org/trac/ticket/7394)

### tests

- **[tests] [bug]**

  테스트 스위트가 Pytest 7에서 올바르게 실행되도록 지원을 구현했습니다. 이전에는 Python 3에서 Pytest 6.x만 지원했지만 tox.ini에서 버전 상한이 고정되어 있지 않았습니다. 현재 코드베이스로 릴리스된 SQLAlchemy 버전을 환경 변경 없이 tox로 테스트할 수 있도록, tox.ini에서 Pytest를 버전 8 미만으로 고정하지 않습니다. 이 문제에 도움을 주신 Pytest 개발자분들께 깊이 감사드립니다.

## 1.4.27

릴리스: November 11, 2021

### orm

- **[orm] [bug]**

  [별칭 클래스에 대한 관계](../orm/join_conditions.md#relationship-aliased-class)에서 도입된 “별칭 클래스에 대한 관계” 기능의 버그를 수정했습니다. `selectinload(A.aliased_bs).joinedload(aliased_b.cs)`와 같이 두 번째 로더 옵션에서 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 직접 사용해 대상의 어트리뷰트를 지정하는 로더 전략 옵션을 만들려면, 경로의 앞 요소에 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용해 명시적으로 한정해야만 했습니다. 또한 `selectinload(A.aliased_bs).joinedload(B.cs)`와 같이 별칭이 아닌 클래스를 직접 대상으로 지정하면 (부적절하게) 받아들여졌지만 조용히 실패했습니다. 이제는 타입 불일치를 언급하는 오류가 발생합니다.

  참고: [#7224](https://www.sqlalchemy.org/trac/ticket/7224)
- **[orm] [bug]**

  이제 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 하드 클로즈 이후에 사용되면 일관되게 [`ResourceClosedError`](../core/exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")를 발생시킵니다. 여기에는 [`Result.first()`](../core/connections.md#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")와 [`Result.scalar()`](../core/connections.md#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar")처럼 “단일 행 또는 값”을 반환하는 메서드를 호출한 후 발생하는 “하드 클로즈”도 포함됩니다. 이는 Core 문 실행에서 반환되는 가장 일반적인 결과 객체 클래스, 즉 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 기반 객체에서는 이미 존재하던 동작이므로 새로운 것은 아닙니다. 그러나 이 변경은 2.0 스타일 ORM 쿼리를 사용할 때 반환되는 ORM “필터링” 결과 객체도 제대로 처리하도록 확장되었습니다. 이전에 이 객체들은 빈 결과를 반환하는 “소프트 클로즈” 방식으로 동작하거나, 실제로 “소프트 클로즈”되지 않고 내부 커서에서 계속 값을 산출했습니다.

  이 변경의 일부로 기본 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 클래스에 [`Result.close()`](../core/connections.md#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close")를 추가하고 ORM이 사용하는 필터링된 결과 구현에도 이를 구현했습니다. 따라서 `yield_per` 실행 옵션을 사용할 때, 남은 ORM 결과를 가져오기 전에 서버 측 커서를 닫기 위해 내부 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에서 [`CursorResult.close()`](../core/connections.md#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close") 메서드를 호출할 수 있습니다. 이 기능 역시 Core 결과 집합에서는 이미 사용할 수 있었지만, 이 변경으로 2.0 스타일 ORM 결과에서도 사용할 수 있게 되었습니다.

  참고: [#7274](https://www.sqlalchemy.org/trac/ticket/7274)
- **[orm] [bug] [regression]**

  [`Query.union()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.union "sqlalchemy.orm.Query.union"), `Query.from_self()` 등에서 생성된 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by")가 올바르게 동작하지 않던 1.4 회귀를 수정했습니다.

  참고: [#7239](https://www.sqlalchemy.org/trac/ticket/7239)
- **[orm] [bug]**

  load_only가 관계 로더 옵션에서 이어지는 경우, [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션으로 조인 테이블 상속 서브클래스의 어트리뷰트를 처음에 제외했다면 해당 어트리뷰트의 지연된 다형성 로딩이 값을 올바르게 채우지 못하던 문제를 수정했습니다. 이 수정에서도 `defer(..., raiseload=True)` 등 다른 유효한 옵션은 여전히 예상대로 동작합니다.

  참고: [#7304](https://www.sqlalchemy.org/trac/ticket/7304)
- **[orm] [bug] [regression]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용해 대상 엔티티의 별칭 버전을 지정한 엔티티에 조인된 경우 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by")가 올바르게 동작하지 않던 1.4 회귀를 수정했습니다. 이 문제는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")로 구성한 future 스타일 ORM 쿼리에도 적용됩니다.

  참고: [#7244](https://www.sqlalchemy.org/trac/ticket/7244)

### engine

- **[engine] [bug]**

  future [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드가 SQLAlchemy 자체의 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")이나 다른 `abc.collections.Mapping` 객체처럼 딕셔너리가 아닌 매핑 객체를 매개변수 딕셔너리로 받지 못하던 문제를 수정했습니다.

  참고: [#7291](https://www.sqlalchemy.org/trac/ticket/7291)
- **[engine] [bug] [regression]**

  결과가 완전히 소진되었을 때 [`CursorResult.fetchmany()`](../core/connections.md#sqlalchemy.engine.CursorResult.fetchmany "sqlalchemy.engine.CursorResult.fetchmany") 메서드가 서버 측 커서를 자동으로 닫지 못하던(즉 Core 또는 ORM 지향 결과에서 `stream_results`나 `yield_per`를 사용할 때) 회귀를 수정했습니다.

  참고: [#7274](https://www.sqlalchemy.org/trac/ticket/7274)
- **[engine] [bug]**

  이벤트 핸들러가 예외를 발생시키는 등의 이유로 실제 BEGIN 연산이 실패하면, [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin")을 호출하고 컨텍스트 관리자에 들어갈 때 연결이 닫히지 않던 future [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 문제를 수정했습니다. 이 사용 사례는 future 버전의 엔진에서 테스트되지 않았습니다. Core와 ORM에서 `begin()` 블록을 처리하는 “future” 컨텍스트 관리자는 실제로 컨텍스트 관리자에 들어갈 때까지 “BEGIN” 연산을 실행하지 않는다는 점에 유의하세요. 이는 “BEGIN” 연산을 미리 실행하는 레거시 버전과 다릅니다.

  참고: [#7272](https://www.sqlalchemy.org/trac/ticket/7272)

### sql

- **[sql] [usecase]**

  최상위 `sqlalchemy` 임포트 네임스페이스에 `TupleType`을 추가했습니다.
- **[sql] [bug] [regression]**

  ORM 쿼리에서 반환되는 행 객체가 이제 일반 `Row` 객체가 되면서, [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자가 이를 개별 바인드 매개변수로 나눌 튜플 값으로 해석하지 않고 단일 값으로 드라이버에 전달해 실패하던 회귀를 수정했습니다. 이제 “확장 IN” 시스템의 변경으로 표현식이 이미 `TupleType` 타입인 경우를 지원하며, 그럴 경우 값을 이에 맞게 처리합니다. 타입 정보가 없는 텍스트 문처럼 타입이 지정되지 않은 문에 “튜플 IN”을 사용하는 드문 경우에는, `Sequence`인지 테스트할 때 늘 그렇듯 `str`이나 `bytes`가 아니면서 `collections.abc.Sequence`를 구현하는 값을 튜플 값으로 감지합니다.

  참고: [#7292](https://www.sqlalchemy.org/trac/ticket/7292)
- **[sql] [bug]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소에 [레이블로 정렬하거나 그룹화하기](../tutorial/data_select.md#tutorial-order-by-label)에 설명된 정렬 또는 그룹화용 문자열 레이블 기능을 사용할 때, CTE가 그 자체로 스칼라 서브쿼리로 설정된 둘러싸는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문 안에 포함되어 있으면 올바르게 동작하지 않던 문제를 수정했습니다.

  참고: [#7269](https://www.sqlalchemy.org/trac/ticket/7269)
- **[sql] [bug] [regression]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소가 [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구성 요소의 “whens” 목록에서 대상 case로 더 이상 허용되지 않던 회귀를 수정했습니다. 이 회귀는 여기에 전달할 때 모호한 것으로 간주되던 일부 형식의 리터럴 값을 막으려던 시도와 관련된 것으로 보입니다. 그러나 대상 case를 다른 곳에서와 마찬가지로 제한 없는 SQL 표현식으로 해석하지 않을 이유가 없으며, 리터럴 문자열이나 튜플은 다른 곳에서와 같이 바인드 매개변수로 변환됩니다.

  참고: [#7287](https://www.sqlalchemy.org/trac/ticket/7287)

### schema

- **[schema] [bug]**

  기존 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 보강하기 위해 [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")과 함께 [`Table.implicit_returning`](../core/metadata.md#sqlalchemy.schema.Table.params.implicit_returning "sqlalchemy.schema.Table") 매개변수를 전달하면 이 매개변수가 올바르게 처리되지 않던 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 문제를 수정했습니다.

  참고: [#7295](https://www.sqlalchemy.org/trac/ticket/7295)

### postgresql

- **[postgresql] [usecase] [asyncpg]**

  asyncpg를 사용할 때 이 데이터 타입들의 JSON/JSONB 코덱을 등록하는 필수 작업을 처리하는, 재정의 가능한 메서드 `PGDialect_asyncpg.setup_asyncpg_json_codec`과 `PGDialect_asyncpg.setup_asyncpg_jsonb_codec`을 추가했습니다. 이 변경은 특정 코덱의 설정 방법을 변경하거나 비활성화해야 하는 서드파티 방언을 지원하기 위해, 해당 작업을 재정의 가능한 개별 메서드로 분리한 것입니다.

  참고: [#7284](https://www.sqlalchemy.org/trac/ticket/7284)
- **[postgresql] [bug] [asyncpg]**

  `float(inf)` 값을 처리할 수 있도록 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입을 “numeric” 대신 PostgreSQL의 “float” 타입으로 바인드하도록 asyncpg 방언을 변경했습니다. “inf” 값의 영속성에 대한 테스트 스위트 지원을 추가했습니다.

  참고: [#7283](https://www.sqlalchemy.org/trac/ticket/7283)
- **[postgresql] [pg8000]**

  pg8000 방언으로 PostgreSQL을 사용할 때의 배열 처리를 개선했습니다.

  참고: [#7167](https://www.sqlalchemy.org/trac/ticket/7167)

### mysql

- **[mysql] [bug] [mariadb]**

  서로 달라지는 예약어 집합을 더 정확히 관리할 수 있도록 예약어 목록을 MySQL용과 MariaDB용 두 목록으로 재구성했습니다. 명시적으로 구성되거나 서버 버전으로 감지된 “MySQL” 또는 “MariaDB” 백엔드에 따라 두 목록을 전환하도록 MySQL/MariaDB 방언을 조정했습니다. “lead”와 같이 최근 추가된 키워드를 포함해 MySQL 8 및 현재 MariaDB 버전까지의 모든 현행 예약어를 추가했습니다. Kevin Kirsche님이 풀 리퀘스트를 제공했습니다.

  참고: [#7167](https://www.sqlalchemy.org/trac/ticket/7167)
- **[mysql] [bug]**

  VALUES 표현식 안에 표현식을 사용하면 잘못된 열 이름을 렌더링하던 MySQL [`Insert.on_duplicate_key_update()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")의 문제를 수정했습니다. Cristian Sabaila님이 풀 리퀘스트를 제공했습니다.

  참고: [#7281](https://www.sqlalchemy.org/trac/ticket/7281)

### mssql

- **[mssql] [bug]**

  ”확장 IN”과 “스키마 변환 맵”에 사용되는 것을 포함한 “컴파일 후(post compile)” 심벌의 컴파일러 생성 방식을, 밑줄이 있는 일반 대괄호 문자열에 직접 기반하지 않도록 조정했습니다. 이 방식은 역시 대괄호를 사용하는 SQL Server의 따옴표 처리 형식과 직접 충돌하여, 컴파일러가 “컴파일 후” 심벌과 “스키마 변환” 심벌을 교체할 때 잘못된 일치를 만들었습니다. 이 문제는 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 기능과 함께 [`Inspector.get_schema_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_schema_names "sqlalchemy.engine.reflection.Inspector.get_schema_names") 메서드를 사용할 때 쉽게 재현되었으며, 가능성은 낮지만 내부 이름 “POSTCOMPILE”과 겹치는 심벌을 “확장 in”과 같은 기능과 함께 사용할 때도 재현되었습니다.

  참고: [#7300](https://www.sqlalchemy.org/trac/ticket/7300)

## 1.4.26

릴리스: October 19, 2021

### orm

- **[orm] [bug]**

  조인 테이블 상속으로 매핑을 구성할 때 두 테이블 사이에 외래 키 관계가 전혀 설정되지 않았거나 여러 외래 키 관계가 설정된 경우 생성되는 예외 메시지를 개선했습니다. 이제 메시지는 ORM에 특화되었으며, 특히 외래 키가 모호한 경우 [`Mapper.inherit_condition`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.inherit_condition "sqlalchemy.orm.Mapper") 매개변수가 필요할 수 있다는 컨텍스트를 포함합니다.
- **[orm] [bug]**

  암시적 ON 절을 사용하면서 대상을 지정하는 `select(A).join(B)` 형식의 쿼리에서 JOIN에 ON 조건이 추가되지 않던 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능의 문제를 수정했습니다.

  참고: [#7189](https://www.sqlalchemy.org/trac/ticket/7189)
- **[orm] [bug]**

  ORM 열 표현식에서 조회하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 [`ColumnElement.label()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.label "sqlalchemy.sql.expression.ColumnElement.label") 수정자를 사용하면, [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 같은 기능이 올바르게 동작하는 데 필요한 ORM “플러그인”이 적용되지 않던 버그를 수정했습니다.

  참고: [#7205](https://www.sqlalchemy.org/trac/ticket/7205)
- **[orm] [bug]**

  [#6991](https://www.sqlalchemy.org/trac/ticket/6991)에서 추가된 메서드 중 누락된 것을 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session")과 [`async_scoped_session()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")에 추가했습니다.

  참고: [#7103](https://www.sqlalchemy.org/trac/ticket/7103)
- **[orm] [bug]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 ORM 버전의 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 기능에 추가 경고 메시지 계층을 도입했습니다. “자동 별칭 지정”이 계속 발생하는 몇몇 위치가 이제 피해야 할 패턴으로 표시됩니다. 이는 대부분 공통 기본 테이블을 공유하는 클래스들이 명시적 별칭 없이 서로 조인되는 조인 테이블 상속 영역에 해당합니다. 한 경우는 권장되지 않는 패턴에 대해 레거시 경고를 발생시키며, 다른 경우는 완전히 사용 중단됩니다.

  겹치는 매핑된 테이블에 대해 ORM join() 안에서 이루어지는 자동 별칭 지정은 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 같은 모든 API에서 일관되게 동작하지 않습니다. 이러한 사용 사례가 모든 곳에서 동작하도록 계속 시도하는 것보다, 사용자가 더 명시적으로 지정하는 패턴으로 교체하는 편이 더 명확하고 버그가 적으며 SQLAlchemy 내부를 더욱 단순화합니다.

  경고에는 각 패턴과 이를 수정하는 권장 패턴을 함께 보여 주는 errors.rst 페이지의 링크가 포함됩니다.

  더 보기

  [An alias is being generated automatically for raw clauseelement](../errors.md#error-xaj1)

  [An alias is being generated automatically due to overlapping tables](../errors.md#error-xaj2)

  참고: [#6972](https://www.sqlalchemy.org/trac/ticket/6972), [#6974](https://www.sqlalchemy.org/trac/ticket/6974)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 닫힌 후 해당 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 순회하면 객체가 본질적으로 잘못된 상태로 그 세션에 부분적으로 연결되던 버그를 수정했습니다. 이제 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 생성된 후 닫혔거나 [`Session.expunge_all()`](../orm/session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all") 메서드가 호출된 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 **버퍼링되지 않은** 결과를 순회하면 새 문서의 링크가 포함된 예외가 발생합니다. 클라이언트 측 결과 집합에 대해 asyncio 확장이 자동으로 사용하는 것처럼 `prebuffer_rows` 실행 옵션을 사용하면 ORM 객체가 미리 버퍼링된 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 만들 수 있으며, 이 경우 결과를 순회하면 분리된(detached) 객체들이 산출됩니다.

  더 보기

  [Object cannot be converted to ‘persistent’ state, as this identity map is no longer valid.](../errors.md#error-lkrp)

  참고: [#7128](https://www.sqlalchemy.org/trac/ticket/7128)
- **[orm] [bug]**

  [#7153](https://www.sqlalchemy.org/trac/ticket/7153)과 관련하여, limit/offset과 함께 조인 즉시 로딩을 사용하는 경우 등에 발생하는, “상수” 값 표현식(가장 일반적으로 NULL 표현식)을 선택하는 “적응된” SELECT 문에서 결과 열 조회가 실패하던 문제를 수정했습니다. 이는 전체적으로 이슈 [#6259](https://www.sqlalchemy.org/trac/ticket/6259)로 인한 회귀였습니다. 해당 변경은 SQL 문의 표현식을 재작성할 때 NULL, “true”, “false” 같은 상수에 대한 모든 “적응”을 제거했지만, 결과 집합 대상 지정을 위해 같은 적응 로직으로 상수를 레이블이 붙은 표현식으로 해석하는 경우를 깨뜨렸습니다.

  참고: [#7154](https://www.sqlalchemy.org/trac/ticket/7154)
- **[orm] [bug] [regression]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 로더 전략을 하위 요소의 `raiseload('*')`와 결합하는 경우처럼, `"*"`를 사용하는 로더 옵션을 특정 조합으로 사용하면 ORM이 로딩한 객체를 pickle할 수 없던 회귀를 수정했습니다.

  참고: [#7134](https://www.sqlalchemy.org/trac/ticket/7134)
- **[orm] [bug] [regression]**

  ORM이 활성화된 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 문의 [`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드에 키로 전달된 [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 어트리뷰트나 매핑된 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 어트리뷰트를 사용하는 경우와 레거시 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 메서드를 통해 사용하는 경우에 발생하던 회귀를 수정했습니다. 들어오는 ORM/하이브리드/컴포지트 값이 UPDATE 문의 컴파일 단계에서 처리되어, 캐싱이 발생하면 같은 문을 이후에 호출할 때 더 이상 올바른 값을 받지 못했습니다. 여기에는 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 메서드를 사용하는 하이브리드뿐 아니라 일반 하이브리드 어트리뷰트를 사용하는 모든 경우도 포함됩니다. 컴포지트의 경우에는 대신 반복되지 않는 캐시 키가 생성되어 캐싱이 깨지고 반복된 문으로 문 캐시가 가득 찰 수 있었습니다.

  이제 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소는 구성 요소가 처음 생성될 때, 캐시 키가 생성되기 전에 [`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values")와 [`Update.ordered_values()`](../core/dml.md#sqlalchemy.sql.expression.Update.ordered_values "sqlalchemy.sql.expression.Update.ordered_values")에 전달된 키/값 쌍을 미리 처리합니다. 따라서 키/값 쌍은 매번 처리되고, 캐시 키는 최종적으로 문에 사용될 개별 열/값 쌍을 기준으로 생성됩니다.

  참고: [#7209](https://www.sqlalchemy.org/trac/ticket/7209)
- **[orm]**

  [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 전달하는 것은 이 객체의 의도된 사용법이 아니며, 이제 사용 중단 경고가 발생합니다.

  참고: [#6284](https://www.sqlalchemy.org/trac/ticket/6284)

### examples

- **[examples] [bug]**

  SQLAlchemy 1.4 API를 올바르게 사용하도록 examples/versioned_rows의 예제를 수정했습니다. [`Session.is_modified()`](../orm/session_api.md#sqlalchemy.orm.Session.is_modified "sqlalchemy.orm.Session.is_modified")에서 “passive”를 제거하는 등의 API 변경이 이루어지고 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅이 추가될 때 이 예제들이 누락되었습니다.

  참고: [#7169](https://www.sqlalchemy.org/trac/ticket/7169)

### engine

- **[engine] [bug]**

  [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 생성자 대신 [`URL.create()`](../core/engines.md#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 메서드를 사용해야 함을 나타내는 사용 중단 경고가, 일곱 개 인수로 된 전체 위치 인수 목록을 전달하면 발생하지 않던 문제를 수정했습니다. 또한 생성자를 이 방식으로 호출할 때 이전에는 건너뛰던 URL 인수의 유효성 검사가 이제 이루어집니다.

  참고: [#7130](https://www.sqlalchemy.org/trac/ticket/7130)
- **[engine] [bug] [postgresql]**

  이제 [`Inspector.reflect_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.reflect_table "sqlalchemy.engine.reflection.Inspector.reflect_table") 메서드가 사용자 정의 열이 없는 테이블의 리플렉션을 지원합니다. 이로써 그러한 테이블이 있는 데이터베이스에서 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")가 리플렉션을 제대로 완료할 수 있습니다. 현재 일반적인 데이터베이스 백엔드 중에서는 PostgreSQL만 이러한 구성을 지원하는 것으로 알려져 있습니다.

  참고: [#3247](https://www.sqlalchemy.org/trac/ticket/3247)
- **[engine] [bug]**

  모든 SQLAlchemy 예외 객체에 올바른 `__reduce__()` 메서드를 구현해, pickle할 때 모두 깔끔한 왕복을 지원하도록 했습니다. 예외 객체는 다양한 디버깅 도구를 위해 자주 직렬화되기 때문입니다.

  참고: [#7077](https://www.sqlalchemy.org/trac/ticket/7077)

### sql

- **[sql] [bug]**

  주로 `sqlalchemy.ext.serializer` 확장을 사용할 때, 그리고 일반적인 pickle에서도 [`FunctionElement.within_group()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.within_group "sqlalchemy.sql.functions.FunctionElement.within_group") 구성 요소를 사용하는 SQL 쿼리를 pickle할 수 없던 문제를 수정했습니다.

  참고: [#6520](https://www.sqlalchemy.org/trac/ticket/6520)
- **[sql] [bug]**

  [#4123](https://www.sqlalchemy.org/trac/ticket/4123)에서 도입된 새 [`HasCTE.cte.nesting`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 매개변수의 문제를 수정했습니다. UNION과 함께 일반적인 방식으로 [`HasCTE.cte.recursive`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte.params.recursive "sqlalchemy.sql.expression.HasCTE.cte")를 사용하는 재귀 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")가 올바르게 컴파일되지 않았습니다. 또한 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소가 올바른 캐시 키를 생성하도록 몇 가지를 조정했습니다. Eric Masseran님이 풀 리퀘스트를 제공했습니다.

  참고: [#4123](https://www.sqlalchemy.org/trac/ticket/4123)
- **[sql] [bug]**

  `TableClause.fullname` 어트리뷰트에 접근할 때 [`table()`](../core/selectable.md#sqlalchemy.sql.expression.table "sqlalchemy.sql.expression.table") 구성 요소에 전달된 [`table.schema`](../core/selectable.md#sqlalchemy.sql.expression.table.params.schema "sqlalchemy.sql.expression.table") 매개변수를 고려하도록 했습니다.

  참고: [#7061](https://www.sqlalchemy.org/trac/ticket/7061)
- **[sql] [bug]**

  [`ColumnOperators.any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") / [`ColumnOperators.all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 함수/메서드의 불일치를 수정했습니다. “ANY” / “ALL” 표현식이 항상 오른쪽에 오도록 표현식을 “뒤집는” 이 함수들의 특별한 동작이 None 값과 비교할 때는 동작하지 않았습니다. 즉 “column.any_() == None”은 “null() == column.any_()”와 같은 SQL 표현식을 생성해야 합니다. 이를 명확히 하기 위해 문서를 추가하고, any_() / all_()이 일반적으로 ARRAY 버전인 “any()” / “all()”을 대체한다는 언급도 추가했습니다.

  참고: [#7140](https://www.sqlalchemy.org/trac/ticket/7140)
- **[sql] [bug] [regression]**

  메서드를 IN 표현식 전체가 아니라 IN 표현식의 각 요소에 적용해야 하는 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 메서드를 사용하는 데이터 타입에서 “확장 IN”이 올바르게 동작하지 않던 문제를 수정했습니다.

  참고: [#7177](https://www.sqlalchemy.org/trac/ticket/7177)
- **[sql] [bug]**

  반복된 같은 표현식에 “추가 익명” 레이블을 부여하는 1.4의 새로운 “열 구분” 로직을 조정했습니다. [`null()`](../core/sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 같은 “싱글턴” 값을 사용할 때처럼 반복된 요소가 매번 같은 Python 표현식 객체인 경우, 이 로직이 해당 레이블의 중복을 더 적극적으로 제거합니다. 이는 적어도 일부 데이터베이스(예: MySQL, 다만 SQLite는 아님)에서 같은 레이블이 서브쿼리 안에 반복되면 오류가 발생한다는 관찰에 근거합니다.

  참고: [#7153](https://www.sqlalchemy.org/trac/ticket/7153)

### mypy

- **[mypy] [bug]**

  사용자 정의 Python 열거형 클래스를 포함하는 `Enum()` SQL 타입을 감지할 때 발생하던 일부 문제를 개선하도록 mypy 플러그인을 수정했습니다. Hiroshi Ogawa님이 풀 리퀘스트를 제공했습니다.

  참고: [#6435](https://www.sqlalchemy.org/trac/ticket/6435)

### postgresql

- **[postgresql] [bug]**

  psycopg2가 보고하는 “SSL SYSCALL error: Bad address” 오류 메시지에 대한 “연결 끊김” 조건을 추가했습니다. Zeke Brechtel님이 풀 리퀘스트를 제공했습니다.

  참고: [#5387](https://www.sqlalchemy.org/trac/ticket/5387)
- **[postgresql] [bug] [regression]**

  버전 1.4에서 표준화된 SQLAlchemy Core의 “확장 IN” 기능에 있던 여러 문제 때문에, PostgreSQL에서 가능한 배열 요소 시리즈에 대한 IN 표현식이 올바르게 동작하지 않던 문제를 수정했습니다. 이제 psycopg2 방언은 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")와 함께 [`TypeEngine.bind_expression()`](../core/type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression") 메서드를 사용해 요소에 올바른 캐스트를 이식성 있게 적용합니다. asyncpg 방언은 컴파일러 수준이 아니라 드라이버 수준에서 바인드 수준 캐스트를 적용하므로 이 문제의 영향을 받지 않았습니다.

  참고: [#7177](https://www.sqlalchemy.org/trac/ticket/7177)

### mysql

- **[mysql] [bug] [mariadb]**

  MariaDB 10.6 시리즈에 대응하기 위한 수정입니다. 여기에는 mariadb-connector Python 드라이버(SQLAlchemy 1.4에서만 지원)와, mysqlclient DBAPI가 자동으로 사용하는 네이티브 10.6 클라이언트 라이브러리(1.3과 1.4 모두에 적용) 양쪽의 하위 호환되지 않는 변경이 포함됩니다. 인코딩을 “utf8”로 지정하면 이제 이 클라이언트 라이브러리들이 “utf8mb3” 인코딩 기호를 보고하여, 이 기호를 예상하지 않는 MySQL 방언 안에서 조회 및 인코딩 오류로 이어집니다. 이 utf8mb3 기호가 보고되는 것을 수용하도록 MySQL 기본 라이브러리와 테스트 스위트를 모두 업데이트했습니다. 지원해 주신 Georg Richter님께 감사드립니다.

  This change is also **backported** to: 1.3.25

  참고: [#7115](https://www.sqlalchemy.org/trac/ticket/7115), [#7136](https://www.sqlalchemy.org/trac/ticket/7136)
- **[mysql] [bug]**

  ”against” 매개변수에 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 절 표현식이나 다른 SQL 표현식을 전달하면 실패하던 MySQL [`match()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") 구성 요소의 문제를 수정했습니다. Anton Kovalevich님이 풀 리퀘스트를 제공했습니다.

  참고: [#7144](https://www.sqlalchemy.org/trac/ticket/7144)
- **[mysql] [bug]**

  ”greenlet”이 설치되지 않은 경우 `sqlalchemy.dialects.mysql` 모듈을 임포트할 수 없던 설치 문제를 수정했습니다.

  참고: [#7204](https://www.sqlalchemy.org/trac/ticket/7204)

### mssql

- **[mssql] [usecase]**

  ”ON UPDATE”와 “ON DELETE”의 “CASCADE” 및 “SET NULL” 값을 포함한 SQL Server 외래 키 옵션의 리플렉션 지원을 추가했습니다.
- **[mssql] [bug]**

  외래 키가 고유 제약 조건이 아니라 고유 인덱스를 대상으로 설정된 경우 해당 외래 키가 누락되던 [`Inspector.get_foreign_keys()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_foreign_keys "sqlalchemy.engine.reflection.Inspector.get_foreign_keys")의 문제를 수정했습니다.

  참고: [#7160](https://www.sqlalchemy.org/trac/ticket/7160)
- **[mssql] [bug]**

  tempdb를 조회할 때 다른 세션에 있는 같은 이름의 로컬 임시 테이블이 먼저 반환되면 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")이 False를 반환하던 문제를 수정했습니다. 이는 임시 테이블이 현재 세션이 아닌 다른 세션에만 존재하는 경우를 처리한 [#6910](https://www.sqlalchemy.org/trac/ticket/6910)에 이은 수정입니다.

  참고: [#7168](https://www.sqlalchemy.org/trac/ticket/7168)
- **[mssql] [bug] [regression]**

  `dialect.type_descriptor()` 메서드로 타입을 변환하면 ODBC 구현이 올바른 DDL을 생성하지 않던 SQL Server [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 데이터 타입의 버그를 수정했습니다. 이 메서드의 사용법은 대부분의 데이터 타입에는 필요하지 않지만 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 대한 일부 문서화된 예제에 나와 있습니다. 이 회귀는 [#6366](https://www.sqlalchemy.org/trac/ticket/6366)에서 도입되었습니다. 이 변경의 일부로, SQL Server 날짜 타입 전체 목록이 슈퍼타입과 같은 DDL 이름을 생성하는 “방언 구현(dialect impl)”을 반환하도록 수정되었습니다.

  참고: [#7129](https://www.sqlalchemy.org/trac/ticket/7129)

## 1.4.25

릴리스: September 22, 2021

### platform

- **[platform] [bug] [regression]**

  `greenlet` 의존성에 사용되는 “플랫폼 머신” 이름을 재구성하면서 “aarch64”의 철자를 잘못 쓰고 Windows 머신에 필요한 대문자 “AMD64”를 누락한 [#7024](https://www.sqlalchemy.org/trac/ticket/7024)로 인한 회귀를 수정했습니다. James Dow님이 풀 리퀘스트를 제공했습니다.

  참고: [#7024](https://www.sqlalchemy.org/trac/ticket/7024)

## 1.4.24

릴리스: September 22, 2021

### platform

- **[platform] [bug]**

  `platform_machine`과 특정 식별자의 비교가 전체 문자열에만 일치하도록, setup.cfg의 “greenlet” 패키지 지정자를 긴 “or” 표현식 체인을 사용하도록 추가로 조정했습니다.

  참고: [#7024](https://www.sqlalchemy.org/trac/ticket/7024)

### orm

- **[orm] [usecase]**

  새 [`Session.merge.options`](../orm/session_api.md#sqlalchemy.orm.Session.merge.params.options "sqlalchemy.orm.Session.merge") 매개변수를 통해 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")와 [`AsyncSession.merge()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge")에 로더 옵션을 추가했습니다. 이 매개변수는 주어진 로더 옵션을 merge가 내부적으로 사용하는 `get()`에 적용해, 병합 과정에서 새 객체를 로딩할 때 관계의 즉시 로딩 등을 적용할 수 있게 합니다. Daniel Stone님이 풀 리퀘스트를 제공했습니다.

  참고: [#6955](https://www.sqlalchemy.org/trac/ticket/6955)
- **[orm] [bug] [regression]**

  `query()` 또는 ORM이 활성화된 `select()`에 전달된 열 표현식이 객체의 정체성을 기준으로 중복 제거되던 ORM 문제를 수정했습니다. 예를 들어 `select(A.id, null(), null())` 같은 구문은 “NULL” 표현식을 하나만 생성했으며, 이전의 1.3에서는 그렇지 않았습니다. 이 변경으로 ORM 표현식도 주어진 그대로 렌더링할 수 있어, `select(A.data, A.data)`는 두 개의 열이 있는 결과 행을 생성합니다.

  참고: [#6979](https://www.sqlalchemy.org/trac/ticket/6979)
- **[orm] [bug] [regression]**

  최근 수정된 `Query.with_entities()` 메서드의 문제를 수정했습니다. `with_entities()` 호출이 고유화되지 않는 열 전용 행을 반환하도록 `Query`를 설정하는 경우에도, 레거시 ORM `Query` 객체에만 해당하는 자동 고유화 여부 플래그가 부적절하게 `True`로 설정되었습니다.

  참고: [#6924](https://www.sqlalchemy.org/trac/ticket/6924)

### engine

- **[engine] [usecase] [asyncio]**

  asyncio 드라이버처럼 조정된 드라이버가 드라이버에서 반환한 실제 연결 객체에 접근하는 데 사용하는 인터페이스를 개선했습니다.

  [`_ConnectionFairy`](../core/pooling.md#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy") 객체에 새 어트리뷰트가 두 개 추가되었습니다:

  - `_ConnectionFairy.dbapi_connection`은 항상 DBAPI 호환 객체를 나타냅니다. pep-249 드라이버에서는 이전에 `.connection` 어트리뷰트로 접근하던, 지금까지와 같은 DBAPI 연결입니다. SQLAlchemy가 pep-249 인터페이스에 맞게 조정하는 asyncio 드라이버에서는 반환되는 객체가 일반적으로 [`AdaptedConnection`](../core/internals.md#sqlalchemy.engine.AdaptedConnection "sqlalchemy.engine.AdaptedConnection")이라는 SQLAlchemy 적응 객체입니다.
  - `_ConnectionFairy.driver_connection`은 항상 사용 중인 서드파티 pep-249 DBAPI 또는 비동기 드라이버가 유지하는 실제 연결 객체를 나타냅니다. 표준 pep-249 DBAPI에서는 항상 `dbapi_connection`과 같은 객체입니다. asyncio 드라이버에서는 내부의 asyncio 전용 연결 객체입니다.

  `.connection` 어트리뷰트는 계속 사용할 수 있으며 이제 `.dbapi_connection`의 레거시 별칭입니다.

  더 보기

  [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  참고: [#6832](https://www.sqlalchemy.org/trac/ticket/6832)
- **[engine] [usecase] [orm]**

  새 메서드 [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars"), [`Connection.scalars()`](../core/connections.md#sqlalchemy.engine.Connection.scalars "sqlalchemy.engine.Connection.scalars"), [`AsyncSession.scalars()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.scalars "sqlalchemy.ext.asyncio.AsyncSession.scalars"), [`AsyncSession.stream_scalars()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.stream_scalars "sqlalchemy.ext.asyncio.AsyncSession.stream_scalars")를 추가했습니다. 이 메서드들은 행 지향 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 받아 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드를 통해 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult") 객체로 변환함으로써 행의 리스트 대신 값의 리스트를 반환하는 사용 사례를 간편하게 해 줍니다. 새 메서드들은 첫 번째 행에서만 단일 값을 반환하는 데 사용되던 기존의 [`Session.scalar()`](../orm/session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar") 및 [`Connection.scalar()`](../core/connections.md#sqlalchemy.engine.Connection.scalar "sqlalchemy.engine.Connection.scalar") 메서드와 유사합니다. Miguel Grinberg님이 풀 리퀘스트를 제공했습니다.

  참고: [#6990](https://www.sqlalchemy.org/trac/ticket/6990)
- **[engine] [bug] [regression]**

  전달된 SQL 문 객체를 변경하고 호출할 새 객체를 반환하는 [`ConnectionEvents.before_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 메서드의 기능이 의도치 않게 제거되었던 문제를 수정했습니다. 이 동작이 복원되었습니다.

  참고: [#6913](https://www.sqlalchemy.org/trac/ticket/6913)
- **[engine] [bug]**

  [`URL.create.password`](../core/engines.md#sqlalchemy.engine.URL.create.params.password "sqlalchemy.engine.URL.create") 인수에 `str()`이 호출되도록 하여, `__str__()` 메서드를 구현한 객체를 비밀번호 어트리뷰트로 사용할 수 있게 했습니다. 또한 이러한 객체 하나는 데이터베이스 연결마다 비밀번호를 동적으로 바꾸는 데 적합하지 않다는 점을 명확히 했습니다. 대신 [동적 인증 토큰 생성하기](../core/engines.md#engines-dynamic-tokens)의 접근 방식을 사용해야 합니다.

  참고: [#6958](https://www.sqlalchemy.org/trac/ticket/6958)
- **[engine] [bug]**

  문자열이 예상되는 곳에 `None` 값이 있을 때 “drivername”의 유효성 검사가 적절히 응답하지 않던 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 문제를 수정했습니다.

  참고: [#6983](https://www.sqlalchemy.org/trac/ticket/6983)
- **[engine] [bug] [postgresql]**

  [`create_engine.implicit_returning`](../core/engines.md#sqlalchemy.create_engine.params.implicit_returning "sqlalchemy.create_engine")이 False로 설정된 엔진에서 `Sequence`와 함께 PostgreSQL의 “빠른 insertmany” 기능을 사용하거나, `Sequence`와 함께 “return_defaults()”를 사용하는 모든 종류의 “executemany”를 사용하면 동작하지 않던 문제를 수정했습니다. PostgreSQL “빠른 insertmany”는 SQL 문이 드라이버에 전달될 때 정의상 “RETURNING”을 사용한다는 점에 유의하세요. 전반적으로 [`create_engine.implicit_returning`](../core/engines.md#sqlalchemy.create_engine.params.implicit_returning "sqlalchemy.create_engine") 플래그는 레거시이며 최신 SQLAlchemy에서는 실질적인 용도가 없고, 별도의 변경에서 사용 중단될 예정입니다.

  참고: [#6963](https://www.sqlalchemy.org/trac/ticket/6963)

### sql

- **[sql] [usecase]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 생성자와 [`HasCTE.cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte "sqlalchemy.sql.expression.HasCTE.cte") 메서드에 새 매개변수 [`HasCTE.cte.nesting`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte")을 추가했습니다. 이 매개변수는 CTE가 가장 바깥쪽 SELECT의 최상위 수준으로 이동하지 않고 둘러싸는 CTE 안에 중첩된 상태로 유지되어야 함을 표시합니다. 대부분의 경우 SQL 기능에는 차이가 없지만, 사용자들은 CTE 구성 요소의 진정한 중첩이 바람직한 여러 특수한 경우를 찾아냈습니다. 이 복잡한 기능에 많은 노력을 기울여 주신 Eric Masseran님께 깊이 감사드립니다.

  참고: [#4123](https://www.sqlalchemy.org/trac/ticket/4123)
- **[sql] [bug]**

  사용되지는 않지만 pylint가 구현되지 않은 추상 메서드로 보고하게 하던 [`FunctionElement`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 누락된 메서드를 구현했습니다.

  참고: [#7052](https://www.sqlalchemy.org/trac/ticket/7052)
- **[sql] [bug]**

  `select()`와 `join()`의 조합을 적응시켜 요소의 복사본을 만들 때 서브쿼리와 연관된 모든 열 객체의 상태가 완전히 복사되지 않던 두 가지 문제를 수정했습니다. 이로 인한 핵심 문제는 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 메서드(비효율적이고 오류가 발생하기 쉬우므로 아마 레거시 범주로 옮겨야 할 것입니다)를 사용하면 이전 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체의 복사본이 남아, 실행 시점에 매개변수를 올바르게 설정하는 데 문제가 생기는 것이었습니다.

  참고: [#7055](https://www.sqlalchemy.org/trac/ticket/7055)
- **[sql] [bug]**

  두 개의 “INSERT..FROM SELECT” 문을 동시에 짝지으면 서로 독립적인 두 SELECT 문을 추적하지 못해 잘못된 SQL이 생성되던, 새로운 [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 기능 관련 문제를 수정했습니다.

  참고: [#7036](https://www.sqlalchemy.org/trac/ticket/7036)
- **[sql] [bug]**

  ”다중 값 삽입”을 위해 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")에 전달한 딕셔너리 리스트에서 ORM 열 표현식을 키로 사용하면 올바른 열 표현식으로 처리되지 않던 문제를 수정했습니다.

  참고: [#7060](https://www.sqlalchemy.org/trac/ticket/7060)

### mypy

- **[mypy] [bug]**

  `query_expression()` 구성 요소를 해석할 때 mypy 플러그인이 비정상 종료되던 문제를 수정했습니다.

  참고: [#6950](https://www.sqlalchemy.org/trac/ticket/6950)
- **[mypy] [bug]**

  매핑된 클래스가 슈퍼클래스에서 온 `__tablename__` 루틴에 의존하면 믹스인의 열이 올바르게 해석되지 않던 mypy 플러그인의 문제를 수정했습니다.

  참고: [#6937](https://www.sqlalchemy.org/trac/ticket/6937)

### asyncio

- **[asyncio] [feature] [mysql]**

  MySQL과 MariaDB용 asyncio 데이터베이스 드라이버 `asyncmy`에 대한 초기 지원을 추가했습니다. 이 드라이버는 매우 새롭지만, 현재 유지 관리되지 않는 것으로 보이며 현행 Python 버전에서 동작하지 않는 `aiomysql` 드라이버의 유일한 현행 대안으로 보입니다. 이 방언의 풀 리퀘스트를 제공해 주신 long2ice님께 깊이 감사드립니다.

  더 보기

  [asyncmy](../dialects/mysql.md#asyncmy)

  참고: [#6993](https://www.sqlalchemy.org/trac/ticket/6993)
- **[asyncio] [usecase]**

  이제 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에서 프록시되는 인스턴스로 사용할 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 재정의할 수 있습니다. [`AsyncSession.sync_session_class`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.params.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession") 매개변수를 사용하거나, `AsyncSession`을 서브클래싱하고 사용자 정의 [`AsyncSession.sync_session_class`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.sync_session_class "sqlalchemy.ext.asyncio.AsyncSession.sync_session_class")를 지정하여 사용자 정의 `Session` 클래스를 전달할 수 있습니다.

  참고: [#6746](https://www.sqlalchemy.org/trac/ticket/6746)
- **[asyncio] [bug]**

  `execution_options`를 정의할 때 `immutabledict`의 인스턴스여야만 했던 [`AsyncSession.execute()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.execute "sqlalchemy.ext.asyncio.AsyncSession.execute")와 [`AsyncSession.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream")의 버그를 수정했습니다. 이제 모든 매핑을 올바르게 받습니다.

  참고: [#6943](https://www.sqlalchemy.org/trac/ticket/6943)
- **[asyncio] [bug]**

  [`AsyncSession.connection()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.connection "sqlalchemy.ext.asyncio.AsyncSession.connection") 메서드에 누락된 `**kw` 인수를 추가했습니다.
- **[asyncio] [bug]**

  asyncio 드라이버와 함께 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")을 사용하는 것을 사용 중단했습니다. Asyncio를 사용할 때는 대신 [`async_scoped_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 사용해야 합니다.

  참고: [#6746](https://www.sqlalchemy.org/trac/ticket/6746)

### postgresql

- **[postgresql] [bug]**

  사용자가 다른 검색 경로를 구성한 경우 이름이 가려지는 문제를 피하도록 `version()` 호출을 한정했습니다.

  참고: [#6912](https://www.sqlalchemy.org/trac/ticket/6912)
- **[postgresql] [bug]**

  [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 데이터 타입은 PostgreSQL 네이티브이므로 `native_enum=False` 플래그와 함께 사용하면 안 됩니다. 이제 이 플래그를 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 데이터 타입에 전달하면 무시되고 경고가 발생합니다. 이전에는 이 플래그로 인해 타입 객체가 올바르게 동작하지 않았습니다.

  참고: [#6106](https://www.sqlalchemy.org/trac/ticket/6106)

### sqlite

- **[sqlite] [bug]**

  pysqlite 드라이버에서 SQLite의 잘못된 격리 수준에 대한 오류 메시지가 “AUTOCOMMIT”이 유효한 격리 수준 중 하나임을 알리지 않던 버그를 수정했습니다.

### mssql

- **[mssql] [bug] [reflection]**

  실제로는 다른 SQL Server 세션(연결)에 속한 로컬 임시 테이블에 대해 `sqlalchemy.engine.reflection.has_table()`이 `True`를 반환하던 문제를 수정했습니다. 이제 감지된 임시 테이블이 실제로 현재 세션의 소유인지 확인하는 추가 검사를 수행합니다.

  참고: [#6910](https://www.sqlalchemy.org/trac/ticket/6910)

### oracle

- **[oracle] [bug] [performance]**

  ALL_TABLES, ALL_TAB_CONSTRAINTS 등 Oracle 시스템 뷰에 대한 리플렉션 쿼리에서 사용되는 “테이블 이름”, “소유자” 및 기타 DDL 이름 매개변수에 CAST(VARCHAR2(128))를 추가해, 해당 열들에서 인덱싱이 더 잘 이루어지도록 했습니다. 이전에는 Python이 문자열에 Unicode를 사용하므로 암시적으로 NVARCHAR2로 처리되었습니다. 이 열들은 모든 Oracle 버전에서 서버 버전에 따라 30자에서 128자까지 길이가 다른 VARCHAR2로 문서화되어 있습니다. 또한 Oracle 데이터베이스에 대해 Unicode 이름을 가진 DDL 구조의 테스트 지원을 활성화했습니다.

  참고: [#4486](https://www.sqlalchemy.org/trac/ticket/4486)

## 1.4.23

릴리스: August 18, 2021

### general

- **[general] [bug]**

  `greenlet` 설치가 가능하다고 잘 알려져 있고 pypi에 미리 빌드된 바이너리가 이미 있는 플랫폼에서만 `greenlet`이 기본 요구 사항이 되도록 설정 요구 사항을 수정했습니다. 현재 목록은 `x86_64 aarch64 ppc64le amd64 win32`입니다. 다른 플랫폼에서는 greenlet이 기본으로 설치되지 않으므로, `greenlet`을 지원하지 않는 플랫폼에서도 asyncio 기능을 제외한 SQLAlchemy 1.4의 설치와 테스트 스위트 실행이 가능해질 것입니다. 위 목록에 없는 머신 아키텍처에서 `greenlet` 의존성을 포함해 설치하려면 `pip install sqlalchemy[asyncio]`를 실행해 `[asyncio]` extra를 포함할 수 있습니다. 그러면 `greenlet` 설치를 시도합니다.

  또한 greenlet이 설치되지 않았을 때 asyncio 관련 테스트를 적절히 건너뛰면서 테스트를 완전히 마칠 수 있도록 테스트 스위트를 수정했습니다.

  참고: [#6136](https://www.sqlalchemy.org/trac/ticket/6136)

### orm

- **[orm] [usecase]**

  [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문의 열 절이 함의하는 FROM 목록을 가져오는 새 어트리뷰트 [`Select.columns_clause_froms`](../core/selectable.md#sqlalchemy.sql.expression.Select.columns_clause_froms "sqlalchemy.sql.expression.Select.columns_clause_froms")를 추가했습니다. 이는 어떤 ORM 컴파일 단계도 수행하지 않는다는 점에서 이전의 [`Select.froms`](../core/selectable.md#sqlalchemy.sql.expression.Select.froms "sqlalchemy.sql.expression.Select.froms") 컬렉션과 다릅니다. ORM 컴파일 단계는 필연적으로 FROM 요소의 어노테이션을 제거하고 joinedload 계산 등의 일을 하므로, 이전 컬렉션은 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드에 적절하지 않습니다. 또한 열 컬렉션을 교체하기 전에 이 컬렉션을 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")으로 전달하는 새 매개변수 [`Select.with_only_columns.maintain_column_froms`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns.params.maintain_column_froms "sqlalchemy.sql.expression.Select.with_only_columns")를 추가했습니다.

  아울러 [`Select.froms`](../core/selectable.md#sqlalchemy.sql.expression.Select.froms "sqlalchemy.sql.expression.Select.froms")의 이름을 [`Select.get_final_froms()`](../core/selectable.md#sqlalchemy.sql.expression.Select.get_final_froms "sqlalchemy.sql.expression.Select.get_final_froms")로 바꾸었습니다. 이 컬렉션이 단순한 접근자가 아니라 객체의 전체 상태를 바탕으로 계산되며, ORM 컨텍스트에서 사용할 때는 비용이 큰 호출이 될 수 있음을 강조하기 위한 것입니다.

  또한 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 또는 [`Query.with_entities()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities")로 교체된 열 요소에 조건을 적용할 수 있도록 지원하는 `with_only_columns()` 함수 관련 회귀를 수정했습니다. 이 기능은 1.4.19에 릴리스된 [#6503](https://www.sqlalchemy.org/trac/ticket/6503)의 일부로 깨졌습니다.

  참고: [#6808](https://www.sqlalchemy.org/trac/ticket/6808)
- **[orm] [bug] [sql]**

  ”복제”된 바인드 매개변수 객체의 복제본을 하나의 문에서 동시에 두 개 이상 사용하면 컴파일러에서 이름 충돌이 발생하던 문제를 수정했습니다. 특히 하나의 쿼리에서 같은 “판별자(discriminator)” 값을 여러 번 지정하는 ORM 단일 테이블 상속 쿼리 같은 경우에 발생할 수 있었습니다.

  참고: [#6824](https://www.sqlalchemy.org/trac/ticket/6824)
- **[orm] [bug]**

  특히 여러 호출을 중첩할 때 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options") 메서드를 사용하면 지나치게 길고, 더 중요하게는 비결정적인 캐시 키가 생성되던 로더 전략의 문제를 수정했습니다. 이로 인해 캐시 키가 매우 커지고, 사용되는 전체 메모리와 캐시 자체에서 사용되는 항목 수 양쪽 측면에서 캐시를 효율적으로 사용할 수 없었습니다.

  참고: [#6869](https://www.sqlalchemy.org/trac/ticket/6869)
- **[orm] [bug]**

  [`ORMExecuteState.user_defined_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.user_defined_options "sqlalchemy.orm.ORMExecuteState.user_defined_options") 접근자가 컨텍스트에서 `UserDefinedOption`과 관련 옵션 객체를 받는 방법을 개정했습니다. 특히 이전에 이것이 동작하지 않던 로더 전략의 “selectinload”에 중점을 두었으며, 다른 전략에는 이 문제가 없었습니다. 이제 캐시되는 쿼리가 아니라 현재 실행 중인 쿼리와 연관된 객체가 무조건 전파됩니다. 이는 본질적으로, 쿼리의 컴파일된 상태와 명시적으로 연관되어 캐시된 쿼리와 관련해 사용해야 하는 “로더 전략” 옵션과 이 객체들을 분리합니다.

  이 수정의 효과로, dogpile.caching 예제에서 사용하는 옵션이나 수평 샤딩 확장의 “샤드 id”를 정의하는 것과 같은 다른 레시피의 옵션 등 사용자 정의 옵션이, 최종적으로 캐시된 쿼리가 호출되었는지와 관계없이 즉시 로더와 지연 로더로 올바르게 전파됩니다.

  참고: [#6887](https://www.sqlalchemy.org/trac/ticket/6887)
- **[orm] [bug]**

  작업 단위(unit of work)가 내부적으로 2.0에서 사용 중단된 SQL 표현식 형식을 사용해, SQLALCHEMY_WARN_20이 활성화되었을 때 사용 중단 경고를 발생시키던 문제를 수정했습니다.

  참고: [#6812](https://www.sqlalchemy.org/trac/ticket/6812)
- **[orm] [bug]**

  두 단계 이상 깊이 중첩된 옵션 안에서 새로운 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 기능을 사용하면, SQL 문 캐싱의 부작용으로 중첩된 조건에 있는 바인드 매개변수 값이 업데이트되지 않던 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")의 문제를 수정했습니다.

  참고: [#6881](https://www.sqlalchemy.org/trac/ticket/6881)
- **[orm] [bug]**

  1.4에서 추가된 “람다 캐싱” 시스템을 더 이상 사용하지 않도록 ORM 로더 내부를 조정했으며, 쿼리에 여전히 이전의 “baked query” 시스템을 사용하던 한 위치도 수정했습니다. 람다 캐싱 시스템은 사용 패턴이 비교적 고정된 쿼리를 구성하는 오버헤드를 줄이는 효과적인 방법으로 남아 있습니다. 로더 전략의 경우, 사용되는 쿼리는 최종 사용자 코드가 생성하고 때로는 소비하기도 하는 많은 임의의 옵션과 조건을 처리해야 하므로, 람다 캐시 개념은 사용하지 않는 것보다 효율적이지 않으면서 복잡성만 높입니다. 특히 [#6881](https://www.sqlalchemy.org/trac/ticket/6881)과 [#6887](https://www.sqlalchemy.org/trac/ticket/6887)에 언급된 문제는 내부적으로 이 기능을 제거함으로써 훨씬 덜 복잡해집니다.

  참고: [#6079](https://www.sqlalchemy.org/trac/ticket/6079), [#6889](https://www.sqlalchemy.org/trac/ticket/6889)
- **[orm] [bug]**

  [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 구성 요소가 올바른 캐시 키를 만들지 않아 쿼리 캐시를 비효율적으로 사용하던 문제를 수정했습니다. 이는 “selectinload” 전략에 어느 정도 영향을 주었으며 [#6889](https://www.sqlalchemy.org/trac/ticket/6889)의 일부로 확인되었습니다.

  참고: [#6889](https://www.sqlalchemy.org/trac/ticket/6889)

### sql

- **[sql] [bug]**

  버전 1.4.21 / [#6752](https://www.sqlalchemy.org/trac/ticket/6752)에서 추가된 새로운 [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드가 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union"), [`union_all()`](../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all"), `except()` 등의 “복합 select” 구조에서 올바르게 동작하지 않던 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")의 문제를 수정했습니다. Eric Masseran님이 풀 리퀘스트를 제공했습니다.

  참고: [#6752](https://www.sqlalchemy.org/trac/ticket/6752)
- **[sql] [bug]**

  dogpile.caching 예제에서 사용하는 `CacheKey.to_offline_string()` 메서드가, 지연 로더가 생성한 특수한 “람다” 쿼리에서 올바른 캐시 키를 만들려고 할 때 매개변수 값을 포함하지 않아 잘못된 캐시 키를 생성하던 문제를 수정했습니다.

  참고: [#6858](https://www.sqlalchemy.org/trac/ticket/6858)
- **[sql] [bug]**

  ”ON TRUE”와 같은 표현식처럼 ON 절이 대상을 명시적으로 연결하지 않는, 한 단계보다 깊은 조인 체인을 처리하도록 “from 린터” 경고 기능을 조정했습니다. 이 사용 방식은 “a에서 b로”의 JOIN이 있다는 사실만으로 카테시안 곱 경고를 취소하기 위한 것이지만, 조인 체인에 요소가 둘 이상인 경우에는 동작하지 않았습니다.

  참고: [#6886](https://www.sqlalchemy.org/trac/ticket/6886)
- **[sql] [bug]**

  사용자 정의 옵션이나 절 요소처럼 캐시 키를 생성하지 않는 쿼리 요소가 여전히 표현식을 “람다 캐시”에 부적절하게 채우던 람다 캐싱 시스템의 문제를 수정했습니다.

### schema

- **[schema] [enum]**

  별칭 요소가 있는 enum에 허용되는 값과 관련해 네이티브 구현과 비네이티브 구현에서 `Enum`의 동작을 통일했습니다. `Enum.omit_aliases`가 `False`이면 별칭을 포함한 모든 값이 유효한 값으로 허용됩니다. `Enum.omit_aliases`가 `True`이면 별칭이 아닌 값만 유효한 값으로 허용됩니다.

  참고: [#6146](https://www.sqlalchemy.org/trac/ticket/6146)

### mypy

- **[mypy] [usecase]**

  `sqlalchemy2-stubs`에서 정의한 `Column[String]` 같은 “제네릭 클래스” 구문을 사용해, 사용자 코드에서 SQLAlchemy 클래스를 `TYPE_CHECKING` 블록 안에 한정하지 않고도 정의할 수 있도록 지원을 추가했습니다. 이를 위해 이 구문이 런타임에 오류 없이 통과되게 하는 Python 특수 메서드 `__class_getitem__()`을 구현했습니다.

  참고: [#6759](https://www.sqlalchemy.org/trac/ticket/6759), [#6804](https://www.sqlalchemy.org/trac/ticket/6804)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL의 “overlaps”, “contained_by”, “contains” 연산자에 “is_comparison” 플래그를 추가해, 관련 ORM 컨텍스트에서뿐 아니라 “from 린터” 기능과 함께 사용할 때도 동작하도록 했습니다.

  참고: [#6886](https://www.sqlalchemy.org/trac/ticket/6886)

### mssql

- **[mssql] [bug] [sql]**

  바인드 매개변수를 인라인으로 렌더링하기 위해 외부에서 사용하는 `literal_binds` 컴파일러 플래그가 “literal_execute”라고 알려진 특정 종류의 매개변수와 함께 사용될 때 동작하지 않던 문제를 수정했습니다. 이 종류에는 SQL Server의 “TOP” 절처럼 드라이버가 바인드 매개변수를 허용하지 않는 방언의 LIMIT 및 OFFSET 값 등이 포함됩니다. 이 문제는 로컬에서는 MSSQL 방언에만 영향을 주는 것으로 보였습니다.

  참고: [#6863](https://www.sqlalchemy.org/trac/ticket/6863)

### misc

- **[bug] [ext]**

  수평 샤딩 확장이 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달된 일반 텍스트 SQL 문을 올바르게 처리하지 못하던 문제를 수정했습니다.

  참고: [#6816](https://www.sqlalchemy.org/trac/ticket/6816)

## 1.4.22

릴리스: July 21, 2021

### orm

- **[orm] [bug]**

  결과로 생성된 `TableValuedColumn` 구성 요소가 즉시 로딩, 다형성 로딩 등 ORM 전반에서 사용되는 별칭 적응에 올바르게 응답하지 않던 새로운 [`Table.table_valued()`](../core/metadata.md#sqlalchemy.schema.Table.table_valued "sqlalchemy.schema.Table.table_valued") 메서드의 문제를 수정했습니다.

  참고: [#6775](https://www.sqlalchemy.org/trac/ticket/6775)
- **[orm] [bug]**

  `JSON`이나 튜플이 아닌 값을 사용하는 `ARRAY`처럼 해시할 수 없는 타입의 열 표현식이 포함된 ORM 결과에 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드를 사용하면, 오류를 발생시키지 않고 조용히 `id()` 함수를 대신 사용하던 문제를 수정했습니다. 이제 2.0 스타일 ORM 쿼리에서 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드를 사용하면 오류가 발생합니다. 또한 반환 타입을 알 수 없는 SQL 함수를 사용할 때 자주 발생하는 것처럼 타입을 알 수 없는 결과 값은 해시 가능한 것으로 간주합니다. 값이 정말로 해시 불가능하면 `hash()` 자체가 예외를 발생시킵니다.

  레거시 ORM 쿼리에서는 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 모든 경우에 고유화를 수행하므로, 타입을 알 수 없는 결과 값에 `id()`를 사용하는 이전 규칙이 그대로 유지됩니다. 이 레거시 고유화는 대부분 열 값이 아니라 ORM 엔티티를 고유화하기 위한 것이기 때문입니다.

  참고: [#6769](https://www.sqlalchemy.org/trac/ticket/6769)
- **[orm] [bug]**

  테스트 스위트 정리 등에서 매퍼를 비울 때 약한 참조 딕셔너리를 순회하기 때문에 가비지 컬렉션 중에 “dictionary changed size” 경고가 발생할 수 있던 문제를 수정했습니다. 동시에 실행되는 GC가 이 연산에 영향을 주지 않도록 `list()`를 적용했습니다.

  참고: [#6771](https://www.sqlalchemy.org/trac/ticket/6771)
- **[orm] [bug] [regression]**

  INSERT..RETURNING을 사용하는 ORM의 영속성 기능에서, “bulk save”와 표준 “flush” 형식의 INSERT를 섞어 사용하면 잘못된 쿼리가 캐시되던 심각한 캐싱 문제를 수정했습니다.

  참고: [#6793](https://www.sqlalchemy.org/trac/ticket/6793)

### engine

- **[engine] [bug]**

  [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")가 호출되는 것과 동시에 인터프리터가 종료되어 스택 트레이스 경고가 발생하는 경우에 대응하도록, 이벤트 시스템에 `KeyError`에 대한 보호 장치를 추가했습니다.

  참고: [#6740](https://www.sqlalchemy.org/trac/ticket/6740)

### sql

- **[sql] [bug]**

  딕셔너리를 키워드 인수가 아닌 위치 인수로 전달하면서 [`case.whens`](../core/sqlelement.md#sqlalchemy.sql.expression.case.params.whens "sqlalchemy.sql.expression.case") 매개변수를 사용하면, 리스트를 위치 인수로 전달하는 방식의 사용 중단을 언급하는 2.0 사용 중단 경고가 발생하던 문제를 수정했습니다. 위치 인수로 전달하는 “whens”의 딕셔너리 형식은 여전히 지원되며, 실수로 사용 중단된 것으로 표시되었습니다.

  참고: [#6786](https://www.sqlalchemy.org/trac/ticket/6786)
- **[sql] [bug]**

  [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드에 Python `None` 값을 사용하면 타입별 바인드 매개변수 핸들러가 호출되지 않던 문제를 수정했습니다. 특히 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입과 Python `None` 값을 JSON null로 인코딩하지 못하던 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 등의 관련 PostgreSQL 전용 타입을 사용할 때 이 문제가 드러났습니다. 다만 이 문제는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 이 특정 메서드와 함께 사용되는 모든 바인드 매개변수 핸들러에 일반적으로 해당했습니다.

  참고: [#6770](https://www.sqlalchemy.org/trac/ticket/6770)

## 1.4.21

릴리스: July 14, 2021

### orm

- **[orm] [usecase]**

  다대일이 아닌 스칼라 객체 관계, 즉 그렇지 않으면 일대다가 될 일대일 관계의 기록을 추적하는 방식을 수정했습니다. 일대일 값을 교체할 때 교체될 “이전” 값을 더 이상 즉시 로딩하지 않고 플러시 과정에서 처리합니다. 이는 일대일 어트리뷰트에 값을 대입할 때 흔히 발생하던, 오랫동안 문제가 되어 온 지연 로딩을 제거합니다. 이 지연 로딩은 “lazy=’raise‘“와 asyncio 사용 사례에서 특히 문제가 되었습니다.

  이 변경은 [`AttributeEvents.set()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set") 이벤트의 동작을 바꾸지만, 이는 현재 문서화되어 있습니다. 즉 이러한 일대일 어트리뷰트에 적용된 이벤트는 “이전” 매개변수가 로딩되지 않았고 [`relationship.active_history`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.active_history "sqlalchemy.orm.relationship") 플래그가 설정되지 않은 경우 더 이상 이를 전달받지 않습니다. [`AttributeEvents.set()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.set "sqlalchemy.orm.AttributeEvents.set")에 문서화된 것처럼, 이벤트가 발생할 때 이벤트 핸들러가 “이전” 값을 받아야 한다면 이벤트 리스너나 관계에 active_history 플래그를 설정해야 합니다. 이는 다대일이나 열 값 참조 같은 다른 종류의 어트리뷰트에서는 이미 존재하던 동작입니다.

  또한 이 변경은, 덜 일반적인 경우지만 “이전” 값이 세션에 로컬로 존재하면서 해당 관계에 로딩되지 않은 경우 “이전” 값에 대한 backref 업데이트를 다음 플러시가 발생할 때까지 미룹니다. 이로 인해 문제가 생긴다면 이번에도 관계의 일반 [`relationship.active_history`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.active_history "sqlalchemy.orm.relationship") 플래그를 `True`로 설정할 수 있습니다.

  참고: [#6708](https://www.sqlalchemy.org/trac/ticket/6708)
- **[orm] [bug] [regression]**

  [`Query.with_entities()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities")와 관련하여 [#6503](https://www.sqlalchemy.org/trac/ticket/6503) 및 관련 변경 때문에 1.4.19에서 발생한 회귀를 수정했습니다. [`Query.union()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.union "sqlalchemy.orm.Query.union") 같은 집합 연산을 사용할 때 새로 사용된 구조가 둘러싸는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")로 부적절하게 전달되어, 내부의 JOIN 지시가 외부 쿼리에도 적용되었습니다.

  참고: [#6698](https://www.sqlalchemy.org/trac/ticket/6698)
- **[orm] [bug] [regression]**

  [#6060](https://www.sqlalchemy.org/trac/ticket/6060) 때문에 버전 1.4.3에서 나타난 회귀를 수정했습니다. 파생된 선택 가능 객체의 ORM 적응을 제한하는 규칙이 다른 ORM 적응 기반 사례를 방해했습니다. 이 경우는 매핑된 테이블의 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 포함하는 스칼라 select를 사용하는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")가 있는 매핑에 대해, [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")의 적응을 적용할 때 발생했습니다.

  참고: [#6762](https://www.sqlalchemy.org/trac/ticket/6762)
- **[orm] [regression]**

  하이브리드 프로퍼티와 잠재적으로 비슷한 다른 종류의 ORM 활성화 표현식에 대해 즉석에서 생성되는 레이블 이름이 보통 서브쿼리를 통해 바깥쪽으로 전파되어, 서브쿼리에서 선택할 때도 결과 집합의 최종 키에 이름이 유지되던 동작의 ORM 회귀를 수정했습니다. 이제 이 경우 하이브리드가 Core select/서브쿼리에서 선택될 때 사라지지 않는 추가 상태를 추적합니다.

  참고: [#6718](https://www.sqlalchemy.org/trac/ticket/6718)

### sql

- **[sql] [usecase]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소 각각에 새 메서드 [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")를 추가했습니다. 이 메서드는 주어진 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 문의 “독립적인” CTE로 추가합니다. 즉 기본 문에서 달리 참조되지 않더라도 문 위의 WITH 절에 무조건 렌더링됩니다. 이는 PostgreSQL 데이터베이스에서 인기 있는 사용 사례로, 기본 문과 독립적으로 데이터베이스 행에 대해 실행되는 DML 문에 CTE가 사용됩니다.

  참고: [#6752](https://www.sqlalchemy.org/trac/ticket/6752)
- **[sql] [bug]**

  중복된 열 이름이 있는 SELECT를 참조하는 재귀 CTE가 WITH 절 안에서 중복 제거된 레이블 이름을 올바르게 참조하지 못하던 CTE 구성 요소의 문제를 수정했습니다. 1.4에서는 일반적으로 레이블 지정 로직으로 이러한 이름의 중복을 제거합니다.

  참고: [#6710](https://www.sqlalchemy.org/trac/ticket/6710)
- **[sql] [bug] [regression]**

  SQL 함수 안에 포함되지 않은 부동 소수점 샘플링 값을 지정해 [`tablesample()`](../core/selectable.md#sqlalchemy.sql.expression.tablesample "sqlalchemy.sql.expression.tablesample") 구성 요소를 만들면 실행할 수 없던 회귀를 수정했습니다.

  참고: [#6735](https://www.sqlalchemy.org/trac/ticket/6735)

### postgresql

- **[postgresql] [bug]**

  [`Insert.on_conflict_do_nothing()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing")과 [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")의 문제를 수정했습니다. `constraint` 매개변수로 전달된 고유 제약 조건의 이름이 PostgreSQL의 최대 식별자 길이인 63자보다 긴 이름을 생성하는 명명 규칙에 기반한 경우, CREATE TABLE 문에서와 같은 방식으로 길이에 맞게 제대로 잘리지 않았습니다.

  참고: [#6755](https://www.sqlalchemy.org/trac/ticket/6755)
- **[postgresql] [bug]**

  `schema_translate_map` 기능도 사용 중일 때 `ARRAY` 데이터 타입에 포함된 PostgreSQL `ENUM` 데이터 타입이 create/drop에서 올바르게 출력되지 않던 문제를 수정했습니다. 또한 같은 `schema_translate_map` 기능이 `CAST`와 조합된 `ENUM` 데이터 타입에서 동작하지 않던 관련 문제도 수정했습니다. 이는 PostgreSQL 방언에서 `ARRAY(ENUM)` 조합이 동작하는 방식에도 내재된 것입니다.

  참고: [#6739](https://www.sqlalchemy.org/trac/ticket/6739)
- **[postgresql] [bug]**

  `constraint` 매개변수로 전달된 고유 제약 조건의 이름에 따옴표가 필요한 문자가 포함되어 있으면 제대로 따옴표로 묶이지 않던 [`Insert.on_conflict_do_nothing()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing")과 [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")의 문제를 수정했습니다.

  참고: [#6696](https://www.sqlalchemy.org/trac/ticket/6696)

### mssql

- **[mssql] [bug] [regression]**

  `schema_translate_map` 기능 안에서 점으로 구분된 스키마 이름을 사용하면 SQL Server 방언의 특수한 점 구분 스키마 이름 처리가 올바르게 동작하지 않던 회귀를 수정했습니다.

  참고: [#6697](https://www.sqlalchemy.org/trac/ticket/6697)

## 1.4.20

릴리스: June 28, 2021

### orm

- **[orm] [bug] [regression]**

  쿼리가 처리되는 동안 사용자에게 노출된 객체가 가비지 컬렉션될 때, [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소의 내부 재구성 단계와 관련된 ORM의 회귀를 수정했습니다. 재구성 과정에서 “다형성” 경우의 하위 엔티티가 처리되도록 보장하지 않아 `AttributeError`가 발생했습니다.

  참고: [#6680](https://www.sqlalchemy.org/trac/ticket/6680)
- **[orm] [bug] [regression]**

  SQLAlchemy 1.4.19의 [#6661](https://www.sqlalchemy.org/trac/ticket/6661)에서 막 추가된 새 기능과 올바르게 호환되도록 [`Query.union()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.union "sqlalchemy.orm.Query.union")과 비슷한 집합 연산을 조정했습니다. UNION이나 다른 집합 연산의 요소로 렌더링되는 SELECT 문에 지연(deferred)으로 매핑된 직접 매핑 열이 포함됩니다. 이는 여러 단계로 중첩된 union에서 열 불일치가 생기던 회귀를 수정하며, UNION 안의 각 요소에 옵션을 적용하지 않고도 이러한 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 최상위 수준에서 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 옵션을 사용할 수 있게 합니다.

  참고: [#6678](https://www.sqlalchemy.org/trac/ticket/6678)
- **[orm] [bug]**

  `@validates` 유효성 검사 함수나 `@reconstructor` 재구성 함수로 사용되는 콜러블 객체에 대한 매퍼의 검사를 조정했습니다. `MethodType` / `FunctionType`인지 테스트하는 대신 `__func__`와 `__call__` 같은 기본 어트리뷰트에 기반한 객체도 수용하도록 “콜러블” 여부를 더 너그럽게 검사해, cython 함수 같은 것도 제대로 동작할 수 있습니다. Miłosz Stypiński님이 풀 리퀘스트를 제공했습니다.

  참고: [#6538](https://www.sqlalchemy.org/trac/ticket/6538)

### engine

- **[engine] [bug]**

  [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 ORM 객체를 참조하고, 그 ORM 객체가 다시 `Row` 자체를 참조하도록 변경되어 순환이 생기는 드문 경우에 메모리 누수를 일으킬 수 있던 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스 C 확장의 문제를 수정했습니다. 이 경우에 대응하기 위해 GC 순환을 추적하는 Python C API를 네이티브 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 구현에 추가했습니다.

  참고: [#5348](https://www.sqlalchemy.org/trac/ticket/5348)
- **[engine] [bug]**

  ”*” 토큰으로 만든 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 정확히 하나의 열을 산출할 때, `cursor.description` 열 이름을 결과 객체의 키로 올바르게 구성하지 못하던 오래된 문제를 수정했습니다.

  참고: [#6665](https://www.sqlalchemy.org/trac/ticket/6665)

### sql

- **[sql] [usecase]**

  [`PickleType`](../core/type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType") 생성자에 impl 매개변수를 추가해, 기본 구현인 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 대신 임의의 타입을 사용할 수 있게 했습니다. jason3gb님이 풀 리퀘스트를 제공했습니다.

  참고: [#6646](https://www.sqlalchemy.org/trac/ticket/6646)
- **[sql] [bug] [orm]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 더 일반적인 [`DefaultGenerator`](../core/defaults.md#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator") 기본 클래스의 클래스 계층을 수정했습니다. 이들은 문으로 “실행 가능”하므로, 이전에 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 임의로 적용된 `StatementRole`뿐 아니라 [`Executable`](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")도 계층에 포함해야 합니다. 이 수정으로 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 핸들러도 설정된 경우에 동작하지 않던 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 포함해, 모든 `.execute()` 메서드에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 동작합니다.

  참고: [#6668](https://www.sqlalchemy.org/trac/ticket/6668)

### schema

- **[schema] [bug]**

  [`Table.prefixes`](../core/metadata.md#sqlalchemy.schema.Table.params.prefixes "sqlalchemy.schema.Table")의 값으로 `None`을 전달하면 빈 리스트가 아니라 상수 `None`이 저장되어, 서드파티 방언에서 예상하지 못할 수 있던 문제를 수정했습니다. 이 문제는 이 값에 `None`을 전달하는 최신 Alembic 버전의 사용법으로 드러났습니다. Kai Mueller님이 풀 리퀘스트를 제공했습니다.

  참고: [#6685](https://www.sqlalchemy.org/trac/ticket/6685)

### mysql

- **[mysql] [usecase]**

  TiDB와 같은 대체 MySQL 지향 데이터베이스에 대응하도록 MySQL 방언의 테이블 리플렉션 기능을 약간 조정했습니다. 이러한 데이터베이스는 “CREATE TABLE” 안의 제약 조건 지시자 끝에 자체 “주석” 지시자를 포함하는데, 이 형식에는 주석 뒤에 추가 공백 문자가 없습니다. 이 경우는 TiDB의 “클러스터형 인덱스” 기능입니다. Daniël van Eeden님이 풀 리퀘스트를 제공했습니다.

  참고: [#6659](https://www.sqlalchemy.org/trac/ticket/6659)

### misc

- **[bug] [ext] [regression]**

  automap이 생성할 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 요소이기도 한 테이블에 명시적으로 매핑된 클래스를 만드는 사용 사례에서, 1.4에 도입되었고 [relationship X will copy column Q to column P, which conflicts with relationship(s): ‘Y’](../errors.md#error-qzyx)에서 논의된 “overlaps” 경고가 발생하던 [`sqlalchemy.ext.automap`](../orm/extensions/automap.md#module-sqlalchemy.ext.automap "sqlalchemy.ext.automap") 확장의 회귀를 수정했습니다. automap에서 이 경우를 생성하면 여전히 ‘overlaps’ 경고에 언급된 것과 같은 주의 사항이 적용되지만, automap은 주로 더 즉흥적인 사용 사례를 위한 것이므로 이 특정 패턴의 다대다 관계가 생성될 때는 경고를 일으키는 조건이 비활성화됩니다.

  참고: [#6679](https://www.sqlalchemy.org/trac/ticket/6679)

## 1.4.19

릴리스: June 22, 2021

### orm

- **[orm] [bug] [regression]**

  [#6052](https://www.sqlalchemy.org/trac/ticket/6052)와 같은 영역의 추가 회귀를 수정했습니다. 로더 옵션과 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 같은 메서드 호출은, 옵션/조인이 의존하는 문의 왼쪽이 [`Query.with_entities()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities") 메서드로 교체되거나, 2.0 스타일 쿼리에서 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 메서드를 사용할 때 실패했습니다. 옵션/조인의 대상이 된 “왼쪽” 엔티티를 추적하는 새로운 상태 집합을 객체에 추가했으며, 이는 선두 엔티티가 변경될 때 메모이제이션됩니다.

  참고: [#6253](https://www.sqlalchemy.org/trac/ticket/6253), [#6503](https://www.sqlalchemy.org/trac/ticket/6503)
- **[orm] [bug]**

  지연된 열과 열 프로퍼티에 관한 ORM 서브쿼리 렌더링 동작을 개선해, 1.4의 새로운 기능을 제공하면서도 1.3과의 호환성을 높였습니다. 1.4의 서브쿼리는 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")를 포함한 로더 옵션을 사용하지 않으므로, 지연된 어트리뷰트가 있는 ORM 엔티티에 대한 서브쿼리는 이제 매핑된 테이블 열을 직접 참조하는 지연된 어트리뷰트를 렌더링합니다. 외부 SELECT가 이러한 열을 사용한다면 외부 SELECT에 필요하기 때문입니다. 그러나 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")로 일반적으로 하는 것처럼 합성된 SQL 표현식을 참조하는 지연된 어트리뷰트는 필요한 경우 서브쿼리에서 명시적으로 선택할 수 있으므로 서브쿼리에 포함되지 않습니다. 이 서브쿼리에서 엔티티를 SELECT하는 경우에도 열 표현식은 파생된 서브쿼리 열을 기준으로 “바깥쪽”에 렌더링될 수 있습니다. 이는 1.3에서 작업할 때와 본질적으로 같은 동작을 만듭니다. 하지만 이 경우 수정에서는 ORM이 활성화된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 `.selected_columns` 컬렉션도 이러한 규칙을 따르도록 해야 합니다. 특히 이를 통해, 이전에는 이 문제 때문에 올바르게 렌더링되지 않던 재귀 CTE가 이 시나리오에서 올바르게 렌더링될 수 있습니다.

  참고: [#6661](https://www.sqlalchemy.org/trac/ticket/6661)

### sql

- **[sql] [bug]**

  ORM `column_property()` 매핑에서 볼 수 있는 것과 같은 “익명” 레이블에 대한 재귀 CTE가 `WITH RECURSIVE xyz(...)` 섹션에서 깔끔하게 익명화된 이름이 아니라 원시 내부 레이블로 렌더링되던, 주로 ORM 사용 사례에 해당하는 CTE 구성 요소의 문제를 수정했습니다.

  참고: [#6663](https://www.sqlalchemy.org/trac/ticket/6663)

### mypy

- **[mypy] [bug]**

  캐시된 mypy 패스에서 사용자 정의 선언적 기본 클래스의 클래스 정보가 올바르게 처리되지 않아 AssertionError가 발생하던 mypy 플러그인의 문제를 수정했습니다.

  참고: [#6476](https://www.sqlalchemy.org/trac/ticket/6476)

### asyncio

- **[asyncio] [usecase]**

  일부 메서드(특히 [`async_scoped_session.remove()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session.remove "sqlalchemy.ext.asyncio.async_scoped_session.remove") 메서드)를 `await` 키워드와 함께 사용해야 하는, [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")과 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 사이의 일부 asyncio 관련 비호환성을 해결하기 위해 [`async_scoped_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")을 구현했습니다.

  더 보기

  [asyncio 범위 지정 세션 사용하기](../orm/extensions/asyncio.md#asyncio-scoped-session)

  참고: [#6583](https://www.sqlalchemy.org/trac/ticket/6583)
- **[asyncio] [bug] [postgresql]**

  greenlet 적응 시스템이 특히 `asyncio.CancelledError`를 비롯한 `BaseException` 서브클래스를 엔진이 연결을 무효화하고 정리하는 데 사용하는 예외 처리 로직으로 전파하지 못해, 태스크가 취소되었을 때 연결이 올바르게 폐기되지 않던 asyncio 구현의 버그를 수정했습니다.

  참고: [#6652](https://www.sqlalchemy.org/trac/ticket/6652)

### postgresql

- **[postgresql] [bug] [oracle]**

  PostgreSQL과 Oracle의 `INTERVAL` 데이터 타입을 `timedelta()` 객체와의 비교 연산 컨텍스트에서 사용하면 `AttributeError`가 발생하던 문제를 수정했습니다. MajorDallas님이 풀 리퀘스트를 제공했습니다.

  참고: [#6649](https://www.sqlalchemy.org/trac/ticket/6649)
- **[postgresql] [bug]**

  풀의 “pre ping” 기능이 암시적으로 트랜잭션을 시작해, psycopg2 드라이버를 사용할 때 PostgreSQL의 “읽기 전용” 모드 같은 사용자 정의 트랜잭션 플래그를 방해하던 문제를 수정했습니다.

  참고: [#6621](https://www.sqlalchemy.org/trac/ticket/6621)

### mysql

- **[mysql] [usecase]**

  여러 열 지원과 수정자를 포함해 MySQL MATCH 연산자의 전체 범위를 제공하는 새 구성 요소 [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match")를 추가했습니다. Anton Kovalevich님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`match`](../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match")

  참고: [#6132](https://www.sqlalchemy.org/trac/ticket/6132)

### mssql

- **[mssql] [change]**

  잘못된 버전 문자열의 경우 정규식 오버플로를 방지하도록 pymssql 방언에서 사용하는 서버 버전 정규식을 개선했습니다.

  참고: [#6253](https://www.sqlalchemy.org/trac/ticket/6253), [#6503](https://www.sqlalchemy.org/trac/ticket/6503)
- **[mssql] [bug]**

  IDENTITY 열이 있는 테이블에 INSERT할 때 INSERT의 값에 IDENTITY 열의 값을 지정하여 IDENTITY INSERT를 “on”으로 설정하는 SQLAlchemy 기능이 실행되면, “schema_translate_map” 기능이 올바르게 동작하지 않던 버그를 수정했습니다. 바로 이 지시자에서 스키마 변환 맵이 적용되지 않았습니다.

  참고: [#6658](https://www.sqlalchemy.org/trac/ticket/6658)

## 1.4.18

릴리스: June 10, 2021

### orm

- **[orm] [bug]**

  1.4에서 “lazyload”와 “selectinload” 로더 전략 안의 문에 대한 “람다 캐싱”을 활성화하거나 비활성화하는 [`relationship.bake_queries`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.bake_queries "sqlalchemy.orm.relationship") 플래그의 현재 목적을 명확히 했습니다. 이는 대부분의 문에 사용되는 더 기본적인 SQL 쿼리 캐시와는 별개입니다. 또한 지연 로더는 더 이상 다대일 SQL 쿼리에 자체 캐시를 사용하지 않습니다. 이는 다른 어떤 로더 시나리오에도 없는 구현상의 특이점이었습니다. 마지막으로, 매우 다양한 클래스/관계 조합을 처리할 때 lazyloader와 selectinloader 전략이 발생시킬 수 있던 “lru cache” 경고를 제거했습니다. 일부 최종 사용자 사례를 분석한 결과, 이 경고는 중요한 문제를 나타내지 않습니다. 이러한 관계에 `bake_queries=False`를 설정하면 이 캐시가 사용되지 않지만, 캐싱을 전혀 사용하지 않는 것과 자주 갱신해야 하는 캐시를 사용하는 것을 비교하면 캐싱을 사용하는 쪽이 여전히 유리할 가능성이 높으므로 이 경우 특별한 성능 향상은 없습니다.

  참고: [#6072](https://www.sqlalchemy.org/trac/ticket/6072), [#6487](https://www.sqlalchemy.org/trac/ticket/6487)
- **[orm] [bug] [regression]**

  기본 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스에서 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session")과 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 같은 클래스를 생성하는 방법을 조정했습니다. Flask-SQLAlchemy가 사용하는 것과 같은 사용자 정의 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 서브클래스는 슈퍼클래스 메서드를 호출할 때 위치 인수를 구현할 필요가 없으며, 이전 릴리스와 같은 인수 스타일을 계속 사용할 수 있습니다.

  참고: [#6285](https://www.sqlalchemy.org/trac/ticket/6285)
- **[orm] [bug] [regression]**

  절 적응 문제 때문에 조인 테이블 상속이 포함된 복잡한 왼쪽 항에 대한 joinedload의 쿼리 생성이 올바른 쿼리를 만들지 못할 수 있던 문제를 수정했습니다.

  참고: [#6595](https://www.sqlalchemy.org/trac/ticket/6595)
- **[orm] [bug] [performance] [regression]**

  ORM이 주어진 매핑된 열을 결과 행에 대응시키는 방식과 관련된 회귀를 수정했습니다. 조인 즉시 로딩과 같은 경우, 1.3 이후 제거된 일부 로직 때문에 이 대응을 설정하는 데 비용이 약간 더 드는 “대체 처리”가 이루어질 수 있었습니다. 이 문제로 인해 조인 즉시 로딩과 함께 1.4 스타일 쿼리를 사용할 때 열 해석과 관련된 사용 중단 경고가 발생할 수도 있었습니다.

  참고: [#6596](https://www.sqlalchemy.org/trac/ticket/6596)
- **[orm] [bug]**

  문이 단일 테이블 상속 서브클래스에 대한 것이면 오류가 발생하던, 실험적인 “INSERT/UPDATE에서 ORM 객체 선택” 사용 사례의 문제를 수정했습니다.

  참고: [#6591](https://www.sqlalchemy.org/trac/ticket/6591)
- **[orm] [bug]**

  외래 키 어트리뷰트에 쓰는 것과 관련해 여러 관계가 서로 겹칠 때 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 대해 발생하는 경고에, 이제 매핑을 변경하지 않고 경고를 끄기 위해 각 경고에 사용할 구체적인 “overlaps” 인수가 포함됩니다.

  참고: [#6400](https://www.sqlalchemy.org/trac/ticket/6400)

### asyncio

- **[asyncio] [usecase]**

  프록시되는 “동기” 객체, 즉 `Session`, `Connection`이 주어졌을 때 `AsyncSession`, `AsyncConnection` 등 객체의 `Async` 버전을 찾을 수 있게 하는 새로운 레지스트리 아키텍처를 구현했습니다. 이전에는 이러한 조회 함수를 사용할 때마다 `Async` 객체가 다시 생성되어, 호출 간에 “비동기” 객체의 정체성과 상태가 보존되지 않으므로 이상적이지 않았습니다.

  이를 바탕으로 새 도우미 함수 [`async_object_session()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_object_session "sqlalchemy.ext.asyncio.async_object_session"), [`async_session()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_session "sqlalchemy.ext.asyncio.async_session")과 새 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 어트리뷰트 [`InstanceState.async_session`](../orm/internals.md#sqlalchemy.orm.InstanceState.async_session "sqlalchemy.orm.InstanceState.async_session")을 추가했습니다. 이들은 각각 ORM 매핑된 객체와 연관된 원래의 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession"), [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")과 연관된 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")와 연관된 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 가져오는 데 사용됩니다.

  이 패치는 새 메서드 [`AsyncSession.in_nested_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.in_nested_transaction "sqlalchemy.ext.asyncio.AsyncSession.in_nested_transaction"), [`AsyncSession.get_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_transaction"), [`AsyncSession.get_nested_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction")도 구현합니다.

  참고: [#6319](https://www.sqlalchemy.org/trac/ticket/6319)
- **[asyncio] [bug]**

  비동기 엔진에서 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")이나 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")을 사용할 때 나타나던 문제를 수정했습니다. 이는 주로 aiosqlite 방언에 영향을 주었습니다.

  참고: [#6575](https://www.sqlalchemy.org/trac/ticket/6575)
- **[asyncio] [bug]**

  `asyncio.exceptions.TimeoutError`와 `asyncio.exceptions.CancelledError`를 이른바 “종료 예외”로 추가했습니다. 이는 `GreenletExit`와 `KeyboardInterrupt` 같은 것을 포함하는 예외 클래스로, DBAPI 연결이 사용할 수 없는 상태가 되어 재활용해야 한다고 간주할 만한 이벤트로 여겨집니다.

  참고: [#6592](https://www.sqlalchemy.org/trac/ticket/6592)

### postgresql

- **[postgresql] [bug] [regression]**

  ”SET” 절의 바인드 매개변수와 함께 “executemany” 컨텍스트에서 PostgreSQL “INSERT..ON CONFLICT” 구조를 사용하면 psycopg2 드라이버에서 동작하지 않던 회귀를 수정했습니다. 원인은 이러한 스타일의 INSERT 문에 적합하지 않은 psycopg2 빠른 실행 도우미를 암시적으로 사용한 것이었습니다. 1.4에서는 이 도우미가 기본값이므로 이는 사실상 회귀입니다. 이런 종류의 문을 해당 확장에서 제외하기 위한 추가 검사를 넣었습니다.

  참고: [#6581](https://www.sqlalchemy.org/trac/ticket/6581)

### sqlite

- **[sqlite] [bug]**

  url로 전달되는 pysqlcipher의 암호화 관련 프라그마에 대한 참고 사항을 추가합니다.

  This change is also **backported** to: 1.3.25

  참고: [#6589](https://www.sqlalchemy.org/trac/ticket/6589)
- **[sqlite] [bug] [regression]**

  버전 1.4.3에 릴리스된 pysqlcipher 수정 [#5848](https://www.sqlalchemy.org/trac/ticket/5848)은 유감스럽게도 동작하지 않았습니다. 일반적인 방식으로 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용할 때 새로운 `on_connect_url` 훅이 `URL` 객체를 잘못하여 받지 못하고, 대신 처리되지 않는 문자열을 받았기 때문입니다. 테스트 스위트는 이 훅이 호출되는 실제 조건을 완전히 설정하지 못했습니다. 이 문제는 수정되었습니다.

  참고: [#6586](https://www.sqlalchemy.org/trac/ticket/6586)

## 1.4.17

릴리스: May 29, 2021

### orm

- **[orm] [bug] [regression]**

  ORM이 아닌 구조만을 대상으로 쿼리를 만든 경우 관계에 대한 query.join()이 AttributeError를 발생시킬 수 있던, #6550에 언급된 방금 릴리스된 성능 수정으로 인한 회귀를 수정했습니다. 이는 상당히 드문 호출 패턴입니다.

  참고: [#6558](https://www.sqlalchemy.org/trac/ticket/6558)

## 1.4.16

릴리스: May 28, 2021

### general

- **[general] [bug]**

  Python 버전 3.10.0b1부터 나타나던 여러 사용 중단 경고를 해결했습니다.

  참고: [#6540](https://www.sqlalchemy.org/trac/ticket/6540), [#6543](https://www.sqlalchemy.org/trac/ticket/6543)

### orm

- **[orm] [bug]**

  [cascade_backrefs 동작이 사용 중단되어 2.0에서 제거될 예정임](migration_14.md#change-5150)에 따라 SQLAlchemy 2.0에서 표준 동작이 될 예정인, `False`로 설정된 [`relationship.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 매개변수를 사용할 때의 문제를 수정했습니다. 객체가 backref를 통해 이미 해당 컬렉션과 연관되어 있으면, `set`이나 `dict`처럼 고유화하는 컬렉션에 항목을 추가해도 캐스케이드 이벤트가 발생하지 않았습니다. 이 수정은 컬렉션에 실질적인 변화가 없더라도 컬렉션 변경에 대해 발생할 수 있는 새로운 이벤트 상태를 도입하므로 컬렉션 메커니즘의 근본적인 변경에 해당합니다. 이제 이 동작에는 새 이벤트 훅 [`AttributeEvents.append_wo_mutation()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.append_wo_mutation "sqlalchemy.orm.AttributeEvents.append_wo_mutation")을 사용합니다.

  참고: [#6471](https://www.sqlalchemy.org/trac/ticket/6471)
- **[orm] [bug] [regression]**

  조건문이나 CASE 표현식이 있는 단일 테이블 상속 판별자 표현식 같은, 레이블이 지정된 ORM 복합 요소의 절 적응과 관련된 회귀를 수정했습니다. 이로 인해 ORM join / joinedload 연산에 사용되는 것과 같은 별칭 표현식이 올바르게 적응되지 않아, 조인의 ON 절에서 잘못된 테이블을 참조하는 등의 문제가 생길 수 있었습니다.

  이 변경은 ORM 어트리뷰트를 대상으로 지정해 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 호출하는 과정에서 발견된 성능 문제도 개선합니다.

  참고: [#6550](https://www.sqlalchemy.org/trac/ticket/6550)
- **[orm] [bug] [regression]**

  조인 상속, 전역 with_polymorphic, 자기 참조 관계, 조인 로딩을 모두 조합하면, 조인 로더의 렌더링도 시도하는 지연 로딩과 객체 새로 고침 연산의 범위에서 쿼리를 생성하지 못하던 회귀를 수정했습니다.

  참고: [#6495](https://www.sqlalchemy.org/trac/ticket/6495)
- **[orm] [bug]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소처럼 ORM이 아닌 문이지만 ORM 객체를 대상으로 만들어진 경우, 가능한 한 ORM 엔티티를 사용해 바인드를 결정하도록 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")의 바인드 결정 규칙을 강화했습니다. 예를 들어 맵에 특정 매퍼나 테이블을 지정하지 않고 공통 슈퍼클래스에 바인드 맵을 설정한 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이에 해당합니다.

  참고: [#6484](https://www.sqlalchemy.org/trac/ticket/6484)

### engine

- **[engine] [bug]**

  URL에 username:password 섹션도 있으면 URL의 데이터베이스 부분에 있는 `@` 기호가 올바르게 해석되지 않던 문제를 수정했습니다.

  참고: [#6482](https://www.sqlalchemy.org/trac/ticket/6482)
- **[engine] [bug]**

  URL에 백슬래시가 있는 데이터베이스 부분이 없으면 물음표 뒤의 쿼리 매개변수가 올바르게 파싱되지 않던 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 오래된 문제를 수정했습니다.

  참고: [#6329](https://www.sqlalchemy.org/trac/ticket/6329)

### sql

- **[sql] [bug] [regression]**

  [`relationship.order_by`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship") 매개변수가 변경 가능한 리스트로 저장되던, 동적 로더 전략과 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 전반의 회귀를 수정했습니다. 이 리스트는 동적 쿼리 객체에 사용된 추가 “order_by” 메서드와 결합될 때 변경될 수 있어, ORDER BY 조건이 계속 반복적으로 늘어났습니다.

  참고: [#6549](https://www.sqlalchemy.org/trac/ticket/6549)

### mssql

- **[mssql] [usecase]**

  [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소의 대상으로 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 직접 사용하는, 즉 “WITH … AS cte DELETE FROM cte”에 대한 지원을 구현했습니다. 이는 SQL Server의 유용한 기능으로 보입니다.

  참고: [#6464](https://www.sqlalchemy.org/trac/ticket/6464)

### misc

- **[bug] [ext]**

  기존 `Base`를 전달하지 않고 [`automap_base()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.automap_base "sqlalchemy.ext.automap.automap_base")를 사용할 때 발생하던 사용 중단 경고를 수정했습니다.

  참고: [#6529](https://www.sqlalchemy.org/trac/ticket/6529)
- **[bug] [pep484]**

  코드에서 pep484 타입을 제거했습니다. 현재의 노력은 스텁 패키지에 집중되어 있으며, SQLAlchemy 소스의 타입은 스텁의 버전에 비해 대체로 오래되었으므로 타입을 두 곳에 두면 상황이 더 나빠집니다.

  참고: [#6461](https://www.sqlalchemy.org/trac/ticket/6461)
- **[bug] [ext] [regression]**

  계측 폐기가 완전히 동작하지 못하게 하던 `sqlalchemy.ext.instrumentation` 확장의 회귀를 수정했습니다. 이 수정에는 1.4 회귀 수정과 1.3에도 존재하던 관련 문제의 수정이 모두 포함됩니다. 이 변경의 일부로 [`sqlalchemy.ext.instrumentation.InstrumentationManager`](../orm/extensions/instrumentation.md#sqlalchemy.ext.instrumentation.InstrumentationManager "sqlalchemy.ext.instrumentation.InstrumentationManager") 클래스에 새 메서드 `unregister()`가 추가되었습니다. 이는 버전 1.4부터 호출되지 않던 이전 메서드 `dispose()`를 대체합니다.

  참고: [#6390](https://www.sqlalchemy.org/trac/ticket/6390)

## 1.4.15

릴리스: May 11, 2021

### general

- **[general] [feature]**

  각 경고에 적절한 스택 수준을 동적으로 정확히 예측하기 위해 SQLAlchemy의 경고 시스템에 새로운 접근 방식을 적용했습니다. 이제 경고가 SQLAlchemy 자체 소스 코드의 임의 수준이 아니라 최종 사용자 코드의 소스 줄을 나타내므로, SQLAlchemy가 생성한 경고와 사용 중단 경고의 출처를 더 쉽게 파악할 수 있습니다.

  참고: [#6241](https://www.sqlalchemy.org/trac/ticket/6241)

### orm

- **[orm] [bug] [regression]**

  ”만료 해제 시 즉시 로더 실행” 기능 [#1763](https://www.sqlalchemy.org/trac/ticket/1763)으로 인한 추가 회귀를 수정했습니다. `contains_eager()`가 추가 즉시 로더 옵션에 연결된 경우 `contains_eager()` 즉시 로드 옵션에 대해 이 기능이 실행되었는데, 원래 쿼리에 묶인 조인 조건이 더 이상 존재하지 않으므로 잘못된 쿼리가 생성되었습니다.

  참고: [#6449](https://www.sqlalchemy.org/trac/ticket/6449)
- **[orm] [bug]**

  캐싱이 올바르게 동작하지 못하게 하던 서브쿼리 로더 전략의 문제를 수정했습니다. 로그에서는 실행된 모든 subqueryload SQL에 대해 “cached” 대신 “generated” 메시지로 나타났을 것입니다. 이는 캐시를 새 키로 포화시켜 전반적인 성능을 저하시켰고, “LRU size alert” 경고도 발생시켰습니다.

  참고: [#6459](https://www.sqlalchemy.org/trac/ticket/6459)

### sql

- **[sql] [bug]**

  1.4.12의 [#6397](https://www.sqlalchemy.org/trac/ticket/6397)의 일부로 추가된 로직을 조정해, [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체의 내부 변경이 컴파일 단계가 아니라 이전처럼 절 구성 단계에서 일어나도록 했습니다. 컴파일 단계에서는 이 변경이 들어오는 구성 요소에 여전히 부작용을 일으켰고, 추가로 다른 내부 변경 루틴을 방해할 가능성도 있었습니다.

  참고: [#6460](https://www.sqlalchemy.org/trac/ticket/6460)

### mysql

- **[mysql] [bug] [documentation]**

  mysql 연결 URI에서 `ssl_check_hostname=` 매개변수에 대한 지원을 추가하고, 보안 연결에 관한 mysql 방언 문서를 업데이트했습니다. Jerry Zhao님이 원래의 풀 리퀘스트를 제공했습니다.

  참고: [#5397](https://www.sqlalchemy.org/trac/ticket/5397)

## 1.4.14

릴리스: May 6, 2021

### orm

- **[orm] [bug] [regression]**

  분리된(detached) 객체와 함께 사용하는 `lazy='dynamic'` 로더와 관련된 회귀를 수정했습니다. 이전 동작은 동적 로더가 분리된 객체에 대해 `.all()` 같은 메서드를 호출하면 오류 없이 빈 리스트를 반환하는 것이었으며, 이를 복원했습니다. 그러나 이는 올바른 결과가 아니므로 이제 경고가 발생합니다. 다른 동적 로더 시나리오에서는 `DetachedInstanceError`가 올바르게 발생합니다.

  참고: [#6426](https://www.sqlalchemy.org/trac/ticket/6426)

### engine

- **[engine] [usecase] [orm]**

  기존 `.begin()` 컨텍스트 관리자 안에서 `.commit()`이나 `.rollback()`을 호출하는 사용 사례에 일관된 동작을 적용했으며, 커밋이나 롤백 이후 블록 안에서 SQL을 실행할 수 있는 경우도 추가로 고려했습니다. 이 변경은 `.begin()` 컨텍스트 관리자 블록 안에서 “rollback”을 호출하는 사용 사례가 제안된 [#6155](https://www.sqlalchemy.org/trac/ticket/6155)에서 처음 추가된 변경을 이어 갑니다:

  - 이제 레거시 및 future [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), asyncio [`AsyncEngine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 포함한 모든 범위 안에서 오류나 경고 없이 `.commit()`이나 `.rollback()`을 호출할 수 있습니다. 이전에는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이를 허용하지 않았습니다.
  - 그러면 컨텍스트 관리자의 나머지 범위가 닫힙니다. 블록이 끝날 때 트랜잭션이 이미 종료되었는지 확인하고, 그렇다면 블록은 아무 동작 없이 반환됩니다.
  - 이제 `.commit()`이나 `.rollback()`이 호출된 **후** 블록 안에서 어떤 종류든 후속 SQL이 실행되면 **오류**가 발생합니다. 그렇지 않으면 이 상태에서 실행 가능 객체의 상태가 정의되지 않으므로 블록을 닫아야 합니다.

  참고: [#6288](https://www.sqlalchemy.org/trac/ticket/6288)
- **[engine] [bug] [regression]**

  ”records” 패키지와 아직 마이그레이션하지 않은 다른 애플리케이션이 사용하는 레거시 패턴을 지원하기 위해, 행을 반환하지 않는 문에 대해 `CursorResult.keys()` 메서드를 호출하는 경우의 사용 중단 경로를 마련했습니다. 이전에는 행을 가져오려고 할 때와 같은 방식으로 무조건 `ResourceClosedException`이 발생했습니다. 이는 앞으로의 올바른 동작이지만, 이제 `LegacyCursorResult` 객체는 이 경우 1.3에서처럼 `.keys()`에 대해 빈 리스트를 반환하면서 2.0 사용 중단 경고도 발생시킵니다. 2.0 스타일의 “future” 엔진을 사용할 때 쓰이는 `_cursor.CursorResult`는 지금처럼 계속 예외를 발생시킵니다.

  참고: [#6427](https://www.sqlalchemy.org/trac/ticket/6427)

### sql

- **[sql] [bug] [regression]**

  [#6397](https://www.sqlalchemy.org/trac/ticket/6397) 1.4.12에서 방금 이루어진 “빈 in” 변경으로 인한 회귀를 수정했습니다. “not in” 사용 사례에서는 표현식을 괄호로 묶어야 하며, 그렇지 않으면 이 조건이 다른 필터링 조건을 방해합니다.

  참고: [#6428](https://www.sqlalchemy.org/trac/ticket/6428)
- **[sql] [bug] [regression]**

  이제 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스를 캐싱을 사용하는 SQL 컴파일에 사용할 때 `.cache_ok` 플래그가 `True` 또는 `False`로 설정되지 않으면 경고가 발생합니다. 새로운 클래스 수준 어트리뷰트 [`TypeDecorator.cache_ok`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.cache_ok "sqlalchemy.types.TypeDecorator.cache_ok")를 설정할 수 있습니다. `True`로 설정하면 객체에 전달된 모든 매개변수를 캐시 키로 안전하게 사용할 수 있음을 나타내며, `False`는 그렇지 않음을 뜻합니다.

  참고: [#6436](https://www.sqlalchemy.org/trac/ticket/6436)

## 1.4.13

릴리스: May 3, 2021

### orm

- **[orm] [bug] [regression]**

  복합 외래 키를 사용하는 경우와 같이 둘 이상의 열로 조인하는 관계를 처리할 때 내부 상태를 잘못 캐시하던 `selectinload` 로더 전략의 회귀를 수정했습니다. 이 잘못된 캐싱으로 인해 관련 없는 다른 로더 연산이 실패했습니다.

  참고: [#6410](https://www.sqlalchemy.org/trac/ticket/6410)
- **[orm] [bug] [regression]**

  선두 엔티티가 단순한 엔티티나 그 엔티티의 열이 아니라 SQL 함수이거나 해당 기본 엔티티에서 파생된 다른 표현식이면 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by")가 동작하지 않던 회귀를 수정했습니다. 또한 ORM이 아닌 컨텍스트에서도 열 표현식과 함께 동작하도록 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")의 동작을 전반적으로 개선했습니다.

  참고: [#6414](https://www.sqlalchemy.org/trac/ticket/6414)
- **[orm] [bug] [regression]**

  두 단계 깊이의 경로를 로딩하기 위해 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")를 사용하면 어트리뷰트 오류가 발생하던 회귀를 수정했습니다.

  참고: [#6419](https://www.sqlalchemy.org/trac/ticket/6419)
- **[orm] [bug] [regression]**

  ”dynamic” 관계와 함께 [`noload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.noload "sqlalchemy.orm.noload") 로더 전략을 사용하면 noload 전략이 동적 로더에 자신을 적용하려고 시도하여 어트리뷰트 오류가 발생하던 회귀를 수정했습니다.

  참고: [#6420](https://www.sqlalchemy.org/trac/ticket/6420)

### engine

- **[engine] [bug] [regression]**

  이전 버전에서 알려진 사용 사례로 테스트된 적이 없어 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 의도치 않게 제거된 레거시 트랜잭션 동작을 복원했습니다. 트랜잭션이 없을 때 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested") 메서드를 호출하면 SAVEPOINT를 전혀 만들지 않고 대신 외부 트랜잭션을 시작하며, [`NestedTransaction`](../core/connections.md#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction") 객체 대신 [`RootTransaction`](../core/connections.md#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction") 객체를 반환하는 동작입니다. 이 [`RootTransaction`](../core/connections.md#sqlalchemy.engine.RootTransaction "sqlalchemy.engine.RootTransaction")은 커밋될 때 데이터베이스 연결에 실제 COMMIT을 실행합니다. 이전에는 트랜잭션을 자동으로 시작하지만 커밋하지는 않는 2.0 스타일 동작이 모든 경우에 적용되었으며, 이는 동작의 변경이었습니다.

  [2.0 style](../glossary.md#term-2.0-style) 연결 객체를 사용할 때의 동작은 이전 1.4 버전과 달라지지 않습니다. [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")를 호출하면 외부 트랜잭션이 아직 없는 경우 이를 “자동 시작”한 다음, 지시에 따라 SAVEPOINT를 실행하고 [`NestedTransaction`](../core/connections.md#sqlalchemy.engine.NestedTransaction "sqlalchemy.engine.NestedTransaction") 객체를 반환합니다. “진행하면서 커밋(commit-as-you-go)” 스타일의 사용법과 마찬가지로 외부 트랜잭션은 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")을 호출해 커밋합니다.

  ”future”가 아닌 모드에서는 이전 동작이 복원되지만, 레거시 동작이므로 2.0 사용 중단 경고도 발생합니다.

  참고: [#6408](https://www.sqlalchemy.org/trac/ticket/6408)

### asyncio

- **[asyncio] [bug] [regression]**

  asyncio 루프가 시작되기 전에 비동기 엔진을 인스턴스화하면 잘못된 루프에 연결될 수 있는 `asyncio.Lock`을 생성하여, 특정 상황에서 엔진을 사용하려고 할 때 asyncio 오류 메시지가 나타나던, [#6337](https://www.sqlalchemy.org/trac/ticket/6337)에서 도입된 회귀를 수정했습니다.

  참고: [#6409](https://www.sqlalchemy.org/trac/ticket/6409)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL용 pg8000 방언에 서버 측 커서 지원을 추가했습니다. 이를 통해 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 옵션을 사용할 수 있습니다.

  참고: [#6198](https://www.sqlalchemy.org/trac/ticket/6198)

## 1.4.12

릴리스: April 29, 2021

### orm

- **[orm] [bug]**

  영속 객체와 함께 사용할 때, 기본 키의 열 이름이 어트리뷰트 이름과 다른 매핑의 기본 키를 추적하지 못하던 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")의 문제를 수정했습니다.

  This change is also **backported** to: 1.3.25

  참고: [#6392](https://www.sqlalchemy.org/trac/ticket/6392)
- **[orm] [bug] [caching] [regression]**

  SQL 캐싱 시스템에서 사용하는 바인드 매개변수 추적이 모든 매개변수를 추적하지 못할 수 있던 심각한 회귀를 수정했습니다. 이 문제는 클래스 상속과 같은 기능을 사용하는 ORM 관련 쿼리에 매개변수가 포함된 같은 SQL 표현식을 사용하고, 그 쿼리가 UNION처럼 같은 표현식을 여러 번 사용하는 둘러싸는 표현식에 포함된 경우에 발생했습니다. ORM은 클래스 상속이 있는 컴파일의 일부로 개별 SELECT 문을 각각 복사하는데, 이것이 둘러싸는 문에 포함되면 모든 매개변수가 처리되지 않았습니다. 이 조건을 추적하는 로직을 매개변수의 여러 복사본에서도 동작하도록 조정했습니다.

  참고: [#6391](https://www.sqlalchemy.org/trac/ticket/6391)
- **[orm] [bug]**

  주로 [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")에 영향을 주는 서로 다른 두 가지 문제를 수정했습니다. 이 문제들은 1.3에서는 조용히 무시되었지만 1.4에서는 실패하게 된 흔한 잘못된 구성 시나리오에서 나타났으며, “expression” 구현이 불리언 값처럼 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")가 아닌 것을 반환하는 경우입니다. 두 문제 모두 1.3의 동작은 잘못된 구성을 조용히 무시하고 결국 값을 SQL 표현식으로 해석하려고 시도하는 것이었으며, 이는 잘못된 쿼리로 이어졌습니다.

  - 어트리뷰트 시스템과 hybrid_property의 상호 작용에 관한 문제를 수정했습니다. 어트리뷰트의 `__clause_element__()` 메서드가 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")가 아닌 객체를 반환하면, 내부 `AttributeError`로 인해 어트리뷰트가 hybrid_property 자체의 `expression` 함수를 반환했습니다. 어트리뷰트 오류가 `.expression` 이름에 대한 것이어서 대체 처리로 `__getattr__()` 메서드가 호출되었기 때문입니다. 이제 이 경우 명시적으로 예외가 발생합니다. 1.3에서는 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")가 아닌 객체가 직접 반환되었습니다.
  - 열 표현식을 예상하는 메서드에 잘못된 종류의 객체를 전달할 때, 그 객체가 Python 함수처럼 전혀 SQLAlchemy 객체가 아니면서 단순히 바인드 값으로 강제 변환되지 않는 경우 실패하던 SQL 인수 강제 변환 시스템의 문제를 수정했습니다. 이 역시 1.3에는 포괄적인 인수 강제 변환 시스템이 없어 이런 경우도 조용히 통과되었습니다.

  참고: [#6350](https://www.sqlalchemy.org/trac/ticket/6350)
- **[orm] [bug]**

  ORM 컨텍스트에서 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 서브쿼리로 사용하면 해당 객체의 즉시 로드를 비활성화하도록 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 제자리에서 수정되어, 같은 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 최상위 실행 컨텍스트에서 재사용할 때 즉시 로드되지 않던 문제를 수정했습니다.

  참고: [#6378](https://www.sqlalchemy.org/trac/ticket/6378)
- **[orm] [bug] [regression]**

  기존 영속 객체의 어트리뷰트가 변경될 때 새로운 [autobegin](../orm/session_basics.md#session-autobegin) 동작이 “자동 시작”되지 않아, 롤백할 스냅샷이 생성되지 않으므로 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")의 동작에 영향을 주던 문제를 수정했습니다. 영속 어트리뷰트가 변경될 때 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")가 호출될 때와 같은 방식으로, 데이터베이스 작업을 수행하지 않는 “자동 시작”이 이루어지도록 “어트리뷰트 수정” 메커니즘을 업데이트했습니다. 1.3에서는 rollback() 메서드에 항상 롤백할 트랜잭션이 있었고 매번 만료시켰으므로 이는 회귀입니다.

  참고: [#6359](https://www.sqlalchemy.org/trac/ticket/6359), [#6360](https://www.sqlalchemy.org/trac/ticket/6360)
- **[orm] [bug] [regression]**

  하이브리드 프로퍼티를 사용해 다른 엔티티의 표현식을 나타내면 ORM의 열 레이블 지정 로직이 혼동하여 그 다른 클래스에서 하이브리드의 이름을 파생하려고 시도하고 어트리뷰트 오류가 발생하던 ORM의 회귀를 수정했습니다. 이제 하이브리드 어트리뷰트를 소유한 클래스를 이름과 함께 추적합니다.

  참고: [#6386](https://www.sqlalchemy.org/trac/ticket/6386)
- **[orm] [bug] [regression]**

  SQL 함수에 대한 하이브리드가 일부 경우 서브쿼리의 `.c` 컬렉션 항목을 생성하려고 할 때 `AttributeError`를 발생시키던 hybrid_property의 회귀를 수정했습니다. 이는 무엇보다 `Query.count()` 같은 경우의 사용에 영향을 주었습니다.

  참고: [#6401](https://www.sqlalchemy.org/trac/ticket/6401)
- **[orm] [bug] [dataclasses]**

  믹스인에 설정된 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 클래스의 실제 디스크립터 어트리뷰트가 아니라 `dataclasses.field()` 구성 요소 안에 두는 새 형식을 사용할 때, 상속 동작이 올바르게 처리되도록 데이터 클래스의 선언적 스캔을 조정했습니다. 매핑할 대상 클래스가 이미 해당 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 매핑한 기존 매핑 클래스의 서브클래스여서 이 클래스에 다시 적용하면 안 되는 경우를 처리합니다.

  참고: [#6346](https://www.sqlalchemy.org/trac/ticket/6346)
- **[orm] [bug]**

  (1.4에서 사용 중단된) [`ForeignKeyConstraint.copy()`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.copy "sqlalchemy.schema.ForeignKeyConstraint.copy") 메서드를 `schema` 인수와 함께 호출하면 오류가 발생하던 문제를 수정했습니다.

  참고: [#6353](https://www.sqlalchemy.org/trac/ticket/6353)

### engine

- **[engine] [bug]**

  명시적인 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하면 여러 값 구문이 포함된 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소에서 “인라인” 동작이 일관되지 않던 문제를 수정했습니다. 첫 번째 시퀀스는 인라인이었지만 이후의 시퀀스는 “사전 실행”되어 시퀀스 순서가 일관되지 않았습니다. 이제 시퀀스 표현식이 완전히 인라인됩니다.

  참고: [#6361](https://www.sqlalchemy.org/trac/ticket/6361)

### sql

- **[sql] [bug]**

  일부 호환성 및 성능 문제를 일으키던 서브쿼리에 더 이상 의존하지 않도록 “EMPTY IN” 표현식을 개정했습니다. 일부 데이터베이스에 대한 새 접근 방식은 NULL을 반환하는 IN 표현식에, 일반적인 “1 != 1” 또는 “1 = 1” 표현식을 AND 또는 OR로 덧붙이는 방법을 활용합니다. 이전 SQLite 버전의 튜플 “IN”과 관련해 일부 호환성 문제가 남아 있는 SQLite를 제외하고, 이제 이 표현식이 모든 백엔드의 기본값입니다.

  서드파티 방언은 새 컴파일러 메서드 `def visit_empty_set_op_expr(self, type_, expand_op)`를 구현해 “빈 집합” 표현식의 렌더링 방식을 계속 재정의할 수 있습니다. 이 메서드는 그대로 유지되는 기존의 `def visit_empty_set_expr(self, element_types)`보다 우선합니다.

  참고: [#6258](https://www.sqlalchemy.org/trac/ticket/6258), [#6397](https://www.sqlalchemy.org/trac/ticket/6397)
- **[sql] [bug] [regression]**

  [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소로 처리하는 편이 더 나은데도 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 열 절 안에 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소를 사용하면, [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 같은 구성 요소가 올바르게 동작하지 않던 회귀를 수정했습니다. 서브쿼리 구성과 같은 다른 사용 사례는, [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소가 내보낸 열의 컬렉션에서 조용히 생략되던 이전 버전과 같이 계속 동작합니다. ORM 안의 비슷한 사용법도 수정합니다.

  참고: [#6343](https://www.sqlalchemy.org/trac/ticket/6343)
- **[sql] [bug] [regression]**

  내부 단언문이 실패하던 `Select.append_column()` 같은 레거시 메서드와 관련된 회귀를 수정했습니다.

  참고: [#6261](https://www.sqlalchemy.org/trac/ticket/6261)
- **[sql] [bug] [regression]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 시퀀스 검사를 완화한 결과, `__iter__()` 메서드도 있는 매핑된 클래스로 2.0 스타일 쿼리를 수행할 때 실패가 발생하던, [#5395](https://www.sqlalchemy.org/trac/ticket/5395)로 인한 회귀를 수정했습니다. 이 경우와 그 밖의 흥미로운 `__iter__()` 시나리오를 처리하도록 검사를 추가로 조정했습니다.

  참고: [#6300](https://www.sqlalchemy.org/trac/ticket/6300)

### schema

- **[schema] [bug] [mariadb] [mysql] [oracle] [postgresql]**

  MySQL과 MariaDB 방언이 create table에서 `AUTO_INCREMENT` 키워드를 렌더링할 때 `Identity` 구성 요소를 무시하도록 했습니다.

  데이터베이스 버전이 `Identity`를 지원하지 않으면(Oracle < 12 및 PostgreSQL < 10) 이를 렌더링하지 않도록 Oracle과 PostgreSQL 컴파일러를 업데이트했습니다. 이전에는 데이터베이스 버전과 관계없이 렌더링되었습니다.

  참고: [#6338](https://www.sqlalchemy.org/trac/ticket/6338)

### postgresql

- **[postgresql] [bug]**

  [`Enum.metadata`](../core/type_basics.md#sqlalchemy.types.Enum.params.metadata "sqlalchemy.types.Enum")를 사용해 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")에 전달했을 때, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입이 그 객체의 [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 매개변수를 상속하지 않던 매우 오래된 문제를 수정했습니다.

  참고: [#6373](https://www.sqlalchemy.org/trac/ticket/6373)

### sqlite

- **[sqlite] [usecase]**

  URI 파일 이름을 사용해 만든 인메모리 SQLite 데이터베이스에 기본적으로 `SingletonThreadPool`을 사용하도록 했습니다. 이전에 사용된 기본 풀은 여러 엔진 간에 같은 데이터베이스를 공유하지 못하게 하던 `NullPool`이었습니다.

  참고: [#6379](https://www.sqlalchemy.org/trac/ticket/6379)

### mssql

- **[mssql] [bug] [schema]**

  [`sqlalchemy.dialects.mysql.BIT`](../dialects/mysql.md#sqlalchemy.dialects.mysql.BIT "sqlalchemy.dialects.mysql.BIT") 열에 [`TypeEngine.as_generic()`](../core/type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic") 지원을 추가해 `Boolean`에 매핑했습니다.

  참고: [#6345](https://www.sqlalchemy.org/trac/ticket/6345)
- **[mssql] [bug] [regression]**

  `DateTime(timezone=True)` 지원을 추가한 [#6306](https://www.sqlalchemy.org/trac/ticket/6306)으로 인한 회귀를 수정했습니다. 시간대 정보가 없는 DATETIME 열에 INSERT할 때 시간대 정보가 있는 날짜에서 tzinfo를 암시적으로 버리던 pyodbc 드라이버의 이전 동작이 사라져, 시간대 정보가 있는 datetime 객체를 시간대가 네이티브로 처리되는 데이터베이스 열에 삽입할 때 SQL Server 오류가 발생했습니다.

  참고: [#6366](https://www.sqlalchemy.org/trac/ticket/6366)

## 1.4.11

릴리스: April 21, 2021

### orm declarative

- **[orm] [declarative] [bug] [regression]**

  Python 데이터 클래스를 지원하기 위한 최근 변경의 의도치 않은 영향으로 ORM 매핑 클래스가 `__new__()` 메서드를 성공적으로 재정의할 수 없던 회귀를 수정했습니다.

  참고: [#6331](https://www.sqlalchemy.org/trac/ticket/6331)

### engine

- **[engine] [bug] [regression]**

  [#5497](https://www.sqlalchemy.org/trac/ticket/5497)의 변경으로 인한 심각한 회귀를 수정했습니다. 연결 풀의 “초기화” 단계가 더 이상 뮤텍스로 보호된 격리 안에서 이루어지지 않아, 방언이 초기화되지 않은 상태로 다른 스레드가 진행할 수 있었으며, 이는 SQL 문의 컴파일에 영향을 줄 수 있었습니다.

  참고: [#6337](https://www.sqlalchemy.org/trac/ticket/6337)

## 1.4.10

릴리스: April 20, 2021

### orm

- **[orm] [usecase]**

  `immediateload` 로더 전략이 더 이상 재귀 루프에 빠지지 않도록 [#6232](https://www.sqlalchemy.org/trac/ticket/6232)에서 수정한 동작의 일부를 변경했습니다. A->bs->B의 즉시 로드(joinedload, selectinload 또는 subqueryload)에서, 정체성 맵에 있는 단순한 다대일 B->a->A에 대해 `immediateload`를 지정하면 B->A를 채우도록 수정했습니다. 따라서 A/A.bs 컬렉션이 로딩될 때 이 어트리뷰트가 역방향으로 채워집니다. 이로써 객체가 분리되었을 때도 정상적으로 동작할 수 있습니다.
- **[orm] [bug]**

  사용자 정의 람다 안에서 접근되는 어트리뷰트에 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")가 있는 믹스인 클래스를 사용할 때, 람다 콜러블이 처음 초기화되면 매핑되지 않은 declared attr 사용에 관한 경고가 발생하던 새로운 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능의 버그를 수정했습니다. 이제 이 람다 초기화 단계에 특수한 계측을 사용해 이 경고를 방지합니다.

  참고: [#6320](https://www.sqlalchemy.org/trac/ticket/6320)
- **[orm] [bug] [regression]**

  [#1763](https://www.sqlalchemy.org/trac/ticket/1763)에서 추가된 “새로 고침 시 즉시 로더” 기능으로 인한 추가 회귀를 수정했습니다. 새로 고침 연산은 전통적으로 `populate_existing`을 설정했는데, 새 기능으로 인해 autoflush가 false일 때 즉시 로딩된 객체의 보류 중인 변경을 덮어쓰게 되었습니다. 이 경우 populate_existing 플래그를 끄고, 올바른 어트리뷰트가 새로 고쳐지도록 더 구체적인 방법을 사용했습니다.

  참고: [#6326](https://www.sqlalchemy.org/trac/ticket/6326)
- **[orm] [bug] [result]**

  2.0 스타일 실행을 사용할 때, ORM이 어차피 단일 요소 행을 반환하는 경우 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 호출한 후 [`Result.scalar_one()`](../core/connections.md#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one")이나 [`Result.scalar_one_or_none()`](../core/connections.md#sqlalchemy.engine.Result.scalar_one_or_none "sqlalchemy.engine.Result.scalar_one_or_none")을 사용할 수 없던 문제를 수정했습니다.

  참고: [#6299](https://www.sqlalchemy.org/trac/ticket/6299)

### sql

- **[sql] [bug]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 안에 있는 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소에 설정된 바인드 매개변수의 위치가 올바르게 추적되지 않던 SQL 컴파일러의 문제를 수정했습니다. 이는 특히 SQL Server와 asyncpg처럼 VALUES + cte를 지원하고 위치 매개변수를 사용하는 데이터베이스 드라이버에 영향을 주었습니다. 이 수정은 `literal_binds` 같은 컴파일러 플래그 지원도 바로잡습니다.

  참고: [#6327](https://www.sqlalchemy.org/trac/ticket/6327)
- **[sql] [bug]**

  SQLAlchemy의 열 레이블 지정 메커니즘 안에서, 서브쿼리의 `.c` 컬렉션에 익명 열 이름으로 사용할 문자열 표현을 얻기 위해 `str(obj)`를 사용하려던 사용자 정의 함수와 기타 임의 표현식 구성 요소에 관한 문제를 수정하고 견고하게 만들었습니다. 이는 성능이 나쁘고 많은 문제로 이어지는 매우 오래된 레거시 동작이므로, 이 경우를 처리하는 전용 메서드를 [`FunctionElement`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")에 마련해 더 이상 컴파일을 수행하지 않도록 개정했습니다. SQL 함수가 이 동작이 관여하는 유일한 사용 사례이기 때문입니다. 이 동작의 결과로, 이름을 파생할 수 없는 레이블 없는 열 표현식은 서브쿼리의 `.c` 컬렉션에서 접두사 `"_no_label"`로 시작하는 임의의 레이블을 받습니다. 이전에는 이러한 표현식이 일반적인 문자열화 결과나 내부 심벌로 표현되었습니다.

  참고: [#6256](https://www.sqlalchemy.org/trac/ticket/6256)

### schema

- **[schema] [bug]**

  [`next_value()`](../core/functions.md#sqlalchemy.sql.functions.next_value "sqlalchemy.sql.functions.next_value")가 해당하는 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에서 타입을 파생하지 않고 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")로 하드코딩되어 있던 문제를 수정했습니다. 이제 구체적인 숫자 타입이 사용됩니다.

  참고: [#6287](https://www.sqlalchemy.org/trac/ticket/6287)

### mypy

- **[mypy] [bug]**

  문자열 이름으로 클래스를 참조하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 함께 사용된 명시적인 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션을 mypy 플러그인이 올바르게 해석하지 못하던 문제를 수정했습니다. 올바른 어노테이션이 덜 구체적인 것으로 격하되어 타입 오류가 발생했습니다.

  참고: [#6255](https://www.sqlalchemy.org/trac/ticket/6255)

### mssql

- **[mssql] [usecase]**

  이제 [`DateTime.timezone`](../core/type_basics.md#sqlalchemy.types.DateTime.params.timezone "sqlalchemy.types.DateTime") 매개변수를 `True`로 설정하면 SQL Server에서 DDL을 출력할 때 플래그가 조용히 무시되던 `DATETIME` 대신 `DATETIMEOFFSET` 열 타입을 사용합니다.

  참고: [#6306](https://www.sqlalchemy.org/trac/ticket/6306)

### misc

- **[bug] [declarative] [regression]**

  존재하지 않는 레지스트리 메서드를 호출하던 `instrument_declarative()`를 수정했습니다.

  참고: [#6291](https://www.sqlalchemy.org/trac/ticket/6291)

## 1.4.9

릴리스: April 17, 2021

### orm

- **[orm] [usecase]**

  하이브리드 프로퍼티와 함께 사용하는 [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")에 대한 지원을 마련하고 associationproxy를 완전히 설정했습니다. 여기에는 완전히 동작하는 이러한 구성 요소에 연결되는 동의어를 만드는 기능도 포함됩니다. 이는 이전에 반쯤 명시적으로 금지된 동작이었지만, 모든 시나리오에서 실패하지는 않았으므로 연관 프록시와 하이브리드에 대한 명시적 지원을 추가했습니다.

  참고: [#6267](https://www.sqlalchemy.org/trac/ticket/6267)
- **[orm] [bug] [performance] [regression] [sql]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 순회할 때, FROM 절이 열 절의 각 열에서 참조되므로 표현된 FROM 절의 반복적인 곱을 순회하던 심각한 성능 문제를 수정했습니다. 열이 많은 일련의 중첩 서브쿼리에서는 큰 지연과 상당한 메모리 증가를 일으킬 수 있었습니다. 이 순회는 “바인드별 테이블(table-per-bind)”로 구성된 경우의 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 포함해 다양한 SQL 및 ORM 함수에서 사용됩니다. 이는 일반적인 사용 사례가 아니지만 Flask-SQLAlchemy가 이를 사용하도록 하드코딩되어 있는 것으로 보이므로, 이 문제는 Flask-SQLAlchemy 사용자에게 영향을 줍니다. FROM 절을 고유화하도록 순회를 수정했으며, 이는 1.4 이전 아키텍처에서 사실상 암시적으로 일어나던 일입니다.

  참고: [#6304](https://www.sqlalchemy.org/trac/ticket/6304)
- **[orm] [bug] [regression]**

  [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")에 매핑된 어트리뷰트를 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 같은 열 로더 옵션에 사용할 수 없던 회귀를 수정했습니다.

  참고: [#6272](https://www.sqlalchemy.org/trac/ticket/6272)

### sql

- **[sql] [bug] [regression]**

  튜플에 대한 빈 in 문을 `literal_binds=True` 옵션으로 컴파일하면 오류가 발생하던 회귀를 수정했습니다.

  참고: [#6290](https://www.sqlalchemy.org/trac/ticket/6290)

### postgresql

- **[postgresql] [bug] [regression] [sql]**

  기본 컴파일러와 PostgreSQL 컴파일러에서, CTE로 만들어 SELECT하는 UPDATE..FROM 또는 DELETE..FROM..USING 문을 방해하던 인수 오류를 수정했습니다.

  참고: [#6303](https://www.sqlalchemy.org/trac/ticket/6303)

## 1.4.8

릴리스: April 15, 2021

### orm

- **[orm] [bug] [regression]**

  주어진 SQL 표현식이 캐시 키의 일부로 올바르게 고려되지 않던 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 로더 옵션 관련 캐시 누수를 수정했습니다.

  또한 해당하는 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 기능과 관련된 회귀를 수정했습니다. 엄밀히 말하면 이 버그는 1.3에도 존재하지만 1.4에서야 드러났습니다. “기본 표현식” 값인 `null()`이 필요하지 않을 때도 렌더링되었고, 조인 즉시 로딩을 사용할 때처럼 ORM이 문을 재작성하는 경우에도 올바르게 적응되지 않았습니다. 이 수정은 `NULL`과 `true` 같은 “싱글턴” 표현식이 ORM 문의 열을 참조하도록 “적응”되지 않게 하며, 추가로 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 사용하지 않으면 기본 표현식이 없는 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")이 문에 렌더링되지 않게 합니다.

  참고: [#6259](https://www.sqlalchemy.org/trac/ticket/6259)
- **[orm] [bug]**

  즉시 로딩된 관계도 함께 새로 고치는, [#1763](https://www.sqlalchemy.org/trac/ticket/1763)에서 도입된 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")의 새 기능에서 문제를 수정했습니다. `lazy="raise"`와 `lazy="raise_on_sql"` 로더 전략이 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 로더 전략을 방해하여, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")로 로딩된 관계에서도 이 기능이 깨졌습니다.

  참고: [#6252](https://www.sqlalchemy.org/trac/ticket/6252)

### engine

- **[engine] [bug]**

  이제 [`Dialect.has_table()`](../core/internals.md#sqlalchemy.engine.Dialect.has_table "sqlalchemy.engine.Dialect.has_table") 메서드에 Connection이 아닌 것을 전달하면 유용한 정보를 담은 예외가 발생합니다. 이런 잘못된 사용이 흔한 것으로 보이기 때문입니다. 이 메서드는 방언 외부에서 사용하도록 만들어지지 않았습니다. [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드를 사용하거나, 이전 SQLAlchemy 버전과의 상호 호환성을 위해서는 `Engine.has_table()` 메서드를 사용하세요.

### sql

- **[sql] [feature]**

  [`CursorResult.inserted_primary_key`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key "sqlalchemy.engine.CursorResult.inserted_primary_key")가 반환하는 튜플은 이제 기존 튜플 인터페이스에 더해 이름 있는 튜플 인터페이스를 제공하는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체입니다.

  참고: [#3314](https://www.sqlalchemy.org/trac/ticket/3314)
- **[sql] [bug] [regression]**

  내부 복제 연산이나 pickle 연산으로 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체가 복사되고 매개변수 이름에 공백이나 다른 특수 문자가 포함된 경우, IN 표현식에서(즉 1.4의 “컴파일 후” 기능을 사용할 때) 객체가 제대로 렌더링되지 않던 회귀를 수정했습니다.

  참고: [#6249](https://www.sqlalchemy.org/trac/ticket/6249)
- **[sql] [bug] [regression] [sqlite]**

  INSERT 구문 “INSERT… VALUES (DEFAULT)”의 도입이 SQLite를 포함해 “INSERT..DEFAULT VALUES”는 지원하는 일부 백엔드에서 지원되지 않던 회귀를 수정했습니다. 이제 두 구문은 각 방언별로 개별적으로 지원되거나 지원되지 않습니다. 예를 들어 MySQL은 “VALUES (DEFAULT)”를 지원하지만 “DEFAULT VALUES”는 지원하지 않습니다. Oracle에 대한 지원도 활성화되었습니다.

  참고: [#6254](https://www.sqlalchemy.org/trac/ticket/6254)

### mypy

- **[mypy] [change]**

  의미 분석기의 공개 플러그인 인터페이스만 사용하도록 Mypy 플러그인을 업데이트했습니다.
- **[mypy] [bug]**

  잘못된 API를 대상으로 테스트하던 버전 1.4.7의 `OrderingList` 수정을 개정했습니다.

  참고: [#6205](https://www.sqlalchemy.org/trac/ticket/6205)

### asyncio

- **[asyncio] [bug]**

  [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 `bind` 어트리뷰트를 올바른 값으로 설정하지 못하게 하던 오타를 수정했습니다.

  참고: [#6220](https://www.sqlalchemy.org/trac/ticket/6220)

### mssql

- **[mssql] [bug] [regression]**

  [#6173](https://www.sqlalchemy.org/trac/ticket/6173), [#6184](https://www.sqlalchemy.org/trac/ticket/6184)와 같은 영역의 추가 회귀를 수정했습니다. SQL Server에서 LIMIT과 함께 OFFSET에 0 값을 사용하면 1.3의 동작처럼 “TOP”을 사용하는 문이 생성되었지만, 캐싱 때문에 이후 다른 OFFSET 값에 적절히 반응하지 못했습니다. “0”이 먼저 사용되지 않으면 문제가 없었습니다. 이 수정으로 이제 OFFSET 값이 완전히 생략된 경우, 즉 [`Select.offset()`](../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset")을 사용하지 않은 경우에만 “TOP” 구문이 출력됩니다. 이 변경으로 인해 “with_ties”나 “percent” 수정자를 사용하면 문에 0인 OFFSET을 지정할 수 없으며, 이제 완전히 생략해야 한다는 점에 유의하세요.

  참고: [#6265](https://www.sqlalchemy.org/trac/ticket/6265)

## 1.4.7

릴리스: April 9, 2021

### orm

- **[orm] [bug] [regression]**

  subqueryload의 “경로”가 한 단계보다 깊으면, [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 로더 전략이 열에 대한 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션과 같은 하위 옵션을 올바르게 처리하지 못하던 회귀를 수정했습니다.

  참고: [#6221](https://www.sqlalchemy.org/trac/ticket/6221)
- **[orm] [bug] [regression]**

  dogpile.caching 예제가 의존하는 [`merge_frozen_result()`](../orm/internals.md#sqlalchemy.orm.merge_frozen_result "sqlalchemy.orm.merge_frozen_result") 함수가 테스트에 포함되지 않아 잘못된 내부 인수로 인해 실패하기 시작한 회귀를 수정했습니다.

  참고: [#6211](https://www.sqlalchemy.org/trac/ticket/6211)
- **[orm] [bug] [regression]**

  기존 트랜잭션이 없는 상태에서 플러시가 발생할 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 새 트랜잭션을 “자동 시작”하지 못하고, 암시적으로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 트랜잭션을 커밋하는 레거시 autocommit 모드로 전환할 수 있던 심각한 회귀를 수정했습니다. 플러시 문제를 수정한 것에 더해, 이제 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 이 조건이 발생하지 않도록 방지하는 검사가 있습니다.

  추가로, 만료 해제 연산 중에 autoflush를 실행할 수 있는 [#5226](https://www.sqlalchemy.org/trac/ticket/5226)의 변경 일부를 축소해, 레거시 [`Session.autocommit`](../orm/session_api.md#sqlalchemy.orm.Session.params.autocommit "sqlalchemy.orm.Session") 모드를 사용하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 경우에는 실제로 이를 수행하지 않도록 했습니다. 이로 인해 새로 고침 연산 안에서 커밋이 발생하기 때문입니다.

  참고: [#6233](https://www.sqlalchemy.org/trac/ticket/6233)
- **[orm] [bug] [regression]**

  ORM 컴파일 방식이 하이브리드 프로퍼티의 함수 이름이 어트리뷰트 이름과 같다고 가정하여, 결과 튜플의 각 요소에 대한 올바른 이름을 결정하려고 할 때 `AttributeError`가 발생하던 회귀를 수정했습니다. 비슷한 문제가 1.3에도 있지만 튜플 행의 이름에만 영향을 줍니다. 이번 수정에서는 이 이름을 할당하기 전에 하이브리드의 함수 이름이 실제로 클래스나 그 슈퍼클래스의 `__dict__`에 있는지 검사하는 로직을 추가했습니다. 그렇지 않으면 하이브리드를 “이름 없음”으로 간주하고, ORM 결과 튜플은 내부 표현식의 명명 방식을 사용합니다.

  참고: [#6215](https://www.sqlalchemy.org/trac/ticket/6215)
- **[orm] [bug] [regression]**

  만료 해제 연산에서 즉시 로더가 호출되는, [#1763](https://www.sqlalchemy.org/trac/ticket/1763)의 일부로 추가된 새 기능으로 인한 심각한 회귀를 수정했습니다. 새 기능은 컬렉션 로딩 전략의 대체로 “immediateload” 즉시 로더 전략을 사용하는데, 이 전략은 다른 “post-load” 전략과 달리 상호 의존적인 관계 사이의 재귀 호출을 처리하지 않아 재귀 오버플로 오류가 발생했습니다.

  참고: [#6232](https://www.sqlalchemy.org/trac/ticket/6232)

### engine

- **[engine] [bug] [regression]**

  [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체에 딕셔너리 접근을 사용할 때의 동작을 수정했습니다. 즉 `dict(row)`로 딕셔너리로 변환하거나 문자열 또는 다른 객체로 멤버에 접근하는 경우(예: `row["some_key"]`), C 확장의 유무와 관계없이 튜플에서처럼 `TypeError`를 발생시키지 않고 딕셔너리처럼 동작합니다. 원래는 `LegacyRow`를 사용하는 “future가 아닌” 경우 2.0 사용 중단 경고를 발생시키고, “future” [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스에서는 `TypeError`를 발생시키도록 되어 있었습니다. 그러나 C 버전의 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 이 `TypeError`를 발생시키지 못했습니다. 문제를 더 복잡하게 만든 것은, ORM 결과의 경우와 일관성을 유지하기 위해 이제 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드가 모든 경우에 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 반환한다는 점입니다. 따라서 C 확장이 설치되지 않은 사용자는 기존의 1.4 이전 스타일 코드에서 이 한 가지 경우에 다른 동작을 보게 되었습니다.

  따라서 1.4.6까지 대부분의 사용자가 더 엄격한 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 동작을 접하지 않았으므로 전반적인 업그레이드를 완화하기 위해, `LegacyRow`와 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 모두 문자열 키 접근과 `dict(row)` 지원을 제공하며, `SQLALCHEMY_WARN_20`이 활성화되면 모든 경우에 2.0 사용 중단 경고를 발생시킵니다. [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 여전히 `__contains__`에 튜플과 같은 동작을 사용합니다. 딕셔너리 스타일 메서드 `values()`와 `items()`가 제거된 것을 제외하면 이것이 아마 `LegacyRow`와 비교해 눈에 띄는 유일한 동작 변경일 것입니다.

  참고: [#6218](https://www.sqlalchemy.org/trac/ticket/6218)

### sql

- **[sql] [bug] [regression]**

  왼쪽 항에 명시적인 타입이 설정되지 않은 경우 오른쪽 요소 목록에서 표현식의 타입을 추론하도록, [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산에 사용되는 “확장” 기능을 강화했습니다. 이로써 표현식은 무엇보다 문자열화를 지원할 수 있습니다. 1.3에서는 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 표현식에 “확장”이 자동으로 사용되지 않았으므로, 그런 의미에서 이 변경은 동작 회귀를 수정합니다.

  참고: [#6222](https://www.sqlalchemy.org/trac/ticket/6222)
- **[sql] [bug]**

  ”다중 행” INSERT 문, 즉 VALUES 키워드 뒤에 여러 튜플이 있는 문의 기본적인 문자열화를 지원하도록 “stringify” 컴파일러를 수정했습니다.

### schema

- **[schema] [bug] [regression]**

  중괄호 같은 특수 문자가 포함된 토큰을 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 딕셔너리에 사용하면 제대로 치환되지 않던 회귀를 수정했습니다. 현재 구현에서 구분자 문자로 사용되므로, 대괄호 문자 `[]`의 사용은 이제 명시적으로 허용되지 않습니다.

  참고: [#6216](https://www.sqlalchemy.org/trac/ticket/6216)

### mypy

- **[mypy] [bug]**

  `TypeEngine`에서 직접 파생되지 않은 서브클래스, 특히 `TypeDecorator`와 `UserDefinedType`의 열에 대해 플러그인이 올바른 타입을 추론하지 못하던 Mypy 플러그인의 문제를 수정했습니다.

### tests

- **[tests] [change]**

  [`DefaultDialect`](../core/internals.md#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")에 `supports_schemas`라는 새 플래그를 추가했습니다. 서드파티 방언은 이 플래그를 `False`로 설정해 서드파티 방언의 테스트 스위트를 실행할 때 SQLAlchemy의 스키마 수준 테스트를 비활성화할 수 있습니다.

## 1.4.6

릴리스: April 6, 2021

### orm

- **[orm] [bug] [regression]**

  하나의 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 호출에 ON 절 없이 조인할 엔티티를 연속으로 전달하는, 사용 중단된 형식의 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 올바르게 동작하지 않던 회귀를 수정했습니다.

  참고: [#6203](https://www.sqlalchemy.org/trac/ticket/6203)
- **[orm] [bug] [regression]**

  ORM의 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드가 한 번에 청크 단위로 산출하도록 내부 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 설정하면서도, 전체 결과에 걸쳐 고유화하는 새로운 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드를 사용하던 심각한 회귀를 수정했습니다. ORM은 고유화 함수로 `id(obj)`를 사용하는데, 이미 본 객체가 가비지 컬렉션되면서 새 객체에 반복된 식별자가 부여되므로 행이 유실될 수 있었습니다. 1.3의 동작은 각 청크에 걸쳐 “고유화”하는 것이었지만, 결과가 청크 단위로 산출되면 실제로 “고유화된” 결과가 만들어지지 않습니다. “고유화” 기능의 주요 근거인 조인 즉시 로딩이 있을 때 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드는 이미 명시적으로 금지되어 있으므로, 이제 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용하면 “고유화” 기능이 완전히 꺼집니다.

  이 회귀는 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에만 해당합니다. [2.0 style](../glossary.md#term-2.0-style) 실행을 사용할 때는 “고유화”가 자동으로 적용되지 않습니다. [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 명시적으로 사용할 때 문제가 발생하지 않도록, 이제 [yield per](../orm/queryguide/api.md#orm-queryguide-yield-per) API도 사용 중인 상태에서 “고유화된” ORM 수준 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 행을 가져오면 오류가 발생합니다. `yield_per`의 목적은 임의로 많은 수의 행을 허용하는 것인데, 전체 결과 크기에 맞게 항목 수를 늘리지 않고는 메모리에서 이를 고유화할 수 없기 때문입니다.

  참고: [#6206](https://www.sqlalchemy.org/trac/ticket/6206)

### sql

- **[sql] [bug] [mssql] [oracle] [regression]**

  1.4.5에 릴리스된 [#6173](https://www.sqlalchemy.org/trac/ticket/6173)과 같은 영역의 추가 회귀를 수정했습니다. “컴파일 후” 매개변수, 이번에도 가장 일반적으로 Oracle과 SQL Server의 LIMIT/OFFSET 렌더링에 사용되는 매개변수가 문의 여러 위치에 렌더링되면 올바르게 처리되지 않았습니다.

  참고: [#6202](https://www.sqlalchemy.org/trac/ticket/6202)
- **[sql] [bug]**

  [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")를 사용해 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")를 실행하는 것은 사용 중단되었으며 사용 중단 경고가 발생합니다. 이 사용 사례는 1.4에서 제거되었어야 했지만 누락된 것입니다. 이제 하위 호환성을 위해 이 연산은 내부 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 직접 실행합니다. 마찬가지로 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 클래스도 실행에 적합하지 않습니다. 1.3에서 CTE를 실행하려고 하면 잘못된 “빈” SQL 문이 실행되었습니다. 이 사용 사례는 동작하지 않았으므로 이제 [`ObjectNotExecutableError`](../core/exceptions.md#sqlalchemy.exc.ObjectNotExecutableError "sqlalchemy.exc.ObjectNotExecutableError")가 발생합니다. 이전에 1.4는 CTE를 문으로 실행하려고 시도했지만 불규칙하게만 동작했습니다.

  참고: [#6204](https://www.sqlalchemy.org/trac/ticket/6204)

### schema

- **[schema] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체는 이제 최소한 [`Table.name`](../core/metadata.md#sqlalchemy.schema.Table.params.name "sqlalchemy.schema.Table")과 [`Table.metadata`](../core/metadata.md#sqlalchemy.schema.Table.params.metadata "sqlalchemy.schema.Table") 인수를 위치 인수로 전달하지 않고 인스턴스화되면 유익한 오류 메시지를 발생시킵니다. 이전에는 이를 키워드 인수로 전달하면 객체가 조용히 올바르게 초기화되지 못했습니다.

  This change is also **backported** to: 1.3.25

  참고: [#6135](https://www.sqlalchemy.org/trac/ticket/6135)

### mypy

- **[mypy] [bug]**

  이전에 고려되지 않았던 여러 파일에 걸친 Mypy “증분” 모드를 처리하기 위해 일련의 리팩터링과 수정을 적용했습니다. 이 모드에서 Mypy 플러그인은 다른 파일에 표현된 Python 데이터 타입을 직접 실행할 때보다 적은 정보로 받아 처리해야 합니다.

  또한 새 데코레이터 `declarative_mixin()`이 추가되었습니다. 특정 Python 파일 안에서 달리 사용되지 않는 Declarative 믹스인 클래스를 Mypy 플러그인이 확실히 식별하려면 이 데코레이터가 필요합니다.

  더 보기

  mypy_declarative_mixins – 섹션이 제거되었습니다

  참고: [#6147](https://www.sqlalchemy.org/trac/ticket/6147)
- **[mypy] [bug]**

  관계의 “collection_class”가 클래스가 아니라 콜러블이면 Mypy 플러그인이 이를 해석하지 못하던 문제를 수정했습니다. 또한 컬렉션 지향 관계의 타입 일치와 오류 보고를 개선했습니다.

  참고: [#6205](https://www.sqlalchemy.org/trac/ticket/6205)

### asyncio

- **[asyncio] [usecase] [postgresql]**

  asyncpg DBAPI 어댑터가 발생시킨 SQLAlchemy 예외 클래스의 `.orig` 어트리뷰트에 접근자 `.sqlstate`와 동의어 `.pgcode`를 추가했습니다. 이는 asyncpg 라이브러리 자체가 발생시킨 예외 위를 감싸지만 SQLAlchemy 방언 수준보다는 아래에 있는 중간 예외 객체입니다.

  참고: [#6199](https://www.sqlalchemy.org/trac/ticket/6199)

## 1.4.5

릴리스: April 2, 2021

### orm

- **[orm] [bug] [regression]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 로더 전략이 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소에 매핑된 매퍼로 joinedload하는 데 성공하지 못하던 회귀를 수정했습니다.

  참고: [#6172](https://www.sqlalchemy.org/trac/ticket/6172)
- **[orm] [bug] [regression]**

  특정 관계가 서브클래스에 로컬이므로 겹침을 나타내지 않는 상속 시나리오에서는 겹치는 열에 대해 경고하지 않도록, [#5171](https://www.sqlalchemy.org/trac/ticket/5171)에서 추가된 경고 메시지를 축소했습니다.

  참고: [#6171](https://www.sqlalchemy.org/trac/ticket/6171)

### sql

- **[sql] [bug] [postgresql]**

  별칭 SQL에 명시적으로 렌더링된 열 이름 중 대소문자를 구분하는 이름과 기타 영숫자가 아닌 이름에 적절한 따옴표가 적용되지 않던 새로운 `FunctionElement.render_derived()` 기능의 버그를 수정했습니다.

  참고: [#6183](https://www.sqlalchemy.org/trac/ticket/6183)
- **[sql] [bug] [regression]**

  테이블에 묶이지 않은 열에 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 함께 `Operators.in_()` 메서드를 사용하면 `AttributeError`가 발생하고, 더 일반적으로는 이항 표현식에 데이터 타입이 없는 [`ScalarSelect`](../core/selectable.md#sqlalchemy.sql.expression.ScalarSelect "sqlalchemy.sql.expression.ScalarSelect")를 사용하면 잘못된 상태가 되던 회귀를 수정했습니다.

  참고: [#6181](https://www.sqlalchemy.org/trac/ticket/6181)
- **[sql] [bug]**

  [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 클래스에 [`Dialect.supports_statement_cache`](../core/internals.md#sqlalchemy.engine.Dialect.supports_statement_cache "sqlalchemy.engine.Dialect.supports_statement_cache")라는 새 플래그를 추가했습니다. SQLAlchemy의 [쿼리 캐시](../core/connections.md#sql-caching)가 해당 방언에 적용되려면 이제 이 플래그가 방언 클래스에 직접 존재해야 합니다. 이렇게 한 근거는 [#6173](https://www.sqlalchemy.org/trac/ticket/6173)과 같이 발견된 문제들입니다. 이 문제들은 컴파일된 문의 리터럴 값(흔히 LIMIT / OFFSET에 사용되는 숫자 매개변수)을 하드코딩하는 방언이, 문에 있는 매개변수만 사용하도록 개정되기 전까지는 캐싱과 호환되지 않는다는 점을 드러냈습니다. 이 플래그가 적용되지 않은 서드파티 방언의 경우 SQL 로깅에 “dialect does not support caching”이라는 메시지가 표시되며, 이는 컴파일 단계에서 문별 리터럴 값이 렌더링되지 않는다는 점을 확인한 뒤 해당 방언이 이 플래그를 적용해야 함을 나타냅니다.

  더 보기

  [서드파티 방언의 캐싱](../core/connections.md#engine-thirdparty-caching)

  참고: [#6184](https://www.sqlalchemy.org/trac/ticket/6184)

### schema

- **[schema] [bug]**

  pep435 Enum을 사용할 때 별칭을 걸러 낼 수 있도록 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 타입에 새 매개변수 [`Enum.omit_aliases`](../core/type_basics.md#sqlalchemy.types.Enum.params.omit_aliases "sqlalchemy.types.Enum")를 도입했습니다. 이전 버전의 SQLAlchemy는 모든 경우에 별칭을 유지하여 추가 상태가 있는 데이터베이스 enum 타입을 생성했으며, 이는 별칭이 db에서 서로 다른 값으로 취급된다는 뜻이었습니다. 하위 호환성을 위해 이 플래그는 1.4 시리즈에서 기본값이 `False`이지만, 향후 버전에서 `True`로 바뀔 예정입니다. 이 플래그가 지정되지 않았고 전달된 enum에 별칭이 포함되어 있으면 사용 중단 경고가 발생합니다.

  참고: [#6146](https://www.sqlalchemy.org/trac/ticket/6146)

### mypy

- **[mypy] [bug]**

  mypy 플러그인에서 새로 추가된 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative") 지원이 이름을 찾을 수 없다는 오류를 일으키지 않도록 `DeclarativeMeta` 클래스를 mypy 인터프리터의 상태에 더 완전하게 추가해야 했던 문제를 수정했습니다. 추가로 `Mapped` 이름을 포함하여 플러그인의 전역 이름을 설정하는 방식을 개선했습니다.

  참고: [#sqlalchemy/sqlalchemy2-stubs/#14](https://www.sqlalchemy.org/trac/ticket/sqlalchemy/sqlalchemy2-stubs/#14)

### asyncio

- **[asyncio] [bug]**

  `contextvars`의 백포트 라이브러리가 설치된 Python 3.6을 실행하는 경우 asyncio 확장을 로드할 수 없던 문제를 수정했습니다.

  참고: [#6166](https://www.sqlalchemy.org/trac/ticket/6166)

### postgresql

- **[postgresql] [bug] [regression]**

  [#6023](https://www.sqlalchemy.org/trac/ticket/6023)으로 인해 발생한 회귀를 수정했습니다. psycopg2를 사용할 때 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 안의 요소에 적용되는 PostgreSQL 캐스트 연산자가, 데이터 타입이 [`Variant`](../core/type_api.md#sqlalchemy.types.Variant "sqlalchemy.types.Variant") 어댑터의 인스턴스 안에도 포함된 경우 올바른 타입을 사용하지 못했습니다.

  추가로, `Variant(ARRAY(some_schema_type))`를 사용할 때 올바른 CREATE TYPE을 내보내는 지원을 바로잡습니다.

  This change is also **backported** to: 1.3.25

  참고: [#6182](https://www.sqlalchemy.org/trac/ticket/6182)
- **[postgresql] [bug]**

  1.4.4에서 릴리스된 [#6099](https://www.sqlalchemy.org/trac/ticket/6099)의 수정 사항에 있던 오타를 수정했습니다. 이 오타 때문에 해당 변경이 올바르게 동작하는 것이 완전히 막혀 있었습니다. 즉 오류 메시지가 pg8000이 실제로 내보내는 것과 일치하지 않았습니다.

  참고: [#6099](https://www.sqlalchemy.org/trac/ticket/6099)
- **[postgresql] [bug]**

  PostgreSQL [`PGInspector`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.base.PGInspector "sqlalchemy.dialects.postgresql.base.PGInspector")가 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 대상으로 생성되었을 때, 연결을 직접 사용하지 않고 “future” 스타일 엔진을 대상으로 사용하면 `.get_enums()`, `.get_view_names()`, `.get_foreign_table_names()`, `.get_table_oid()`가 실패하던 문제를 수정했습니다.

  참고: [#6170](https://www.sqlalchemy.org/trac/ticket/6170)

### mysql

- **[mysql] [bug] [regression]**

  MySQL 방언에서 테이블의 존재 여부를 감지하는 데 사용되는 리플렉션 쿼리가 매우 오래된 MySQL 5.0 및 5.1 버전에서 실패하던 회귀를 수정했습니다.

  참고: [#6163](https://www.sqlalchemy.org/trac/ticket/6163)

### mssql

- **[mssql] [bug]**

  서브쿼리에서 `offset=0`이 사용될 때 order by 절이 렌더링되지 않게 하던 MSSQL 2012+의 회귀를 수정했습니다.

  참고: [#6163](https://www.sqlalchemy.org/trac/ticket/6163)

### oracle

- **[oracle] [bug] [regression]**

  캐싱 문제로 인해 Oracle 컴파일러가 select의 LIMIT/OFFSET에서 올바른 매개변수 값을 유지하지 못하던 치명적인 회귀를 수정했습니다.

  참고: [#6173](https://www.sqlalchemy.org/trac/ticket/6173)

## 1.4.4

릴리스: March 30, 2021

### orm

- **[orm] [bug]**

  새로운 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 기능에서 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")처럼 보조 SELECT 문을 내보내는 로더 전략이, 사용자가 정의한 조건의 바운드 매개변수를 캐시된 문이 아니라 현재 실행 중인 문을 기준으로 처리하지 못하여 오래된 바운드 값이 사용되게 하던 치명적인 문제를 수정했습니다.

  또한 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")를 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")와 함께 사용하는 객체를 직렬화하려고 시도하는 경우에 대한 경고를 추가합니다. 로더 조건은 안정적으로 직렬화 및 역직렬화할 수 없으므로 이 경우에는 즉시 로딩을 사용해야 합니다.

  참고: [#6139](https://www.sqlalchemy.org/trac/ticket/6139)
- **[orm] [bug] [regression]**

  `ScopedSession` 인터페이스에 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드가 빠져 있던 것을 수정했습니다.

  참고: [#6144](https://www.sqlalchemy.org/trac/ticket/6144)

### engine

- **[engine] [usecase]**

  블록 안에서 트랜잭션이 이미 수동으로 롤백된 경우, 컨텍스트 관리자 자체의 종료로 인해 “already detached” 경고가 발생하지 않도록 [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 사용하는 컨텍스트 관리자를 수정했습니다. 이는 일반 트랜잭션, 세이브포인트 트랜잭션, 레거시 “marker” 트랜잭션에 적용됩니다. `.rollback()` 메서드를 명시적으로 두 번 이상 호출하면 여전히 경고가 발생합니다.

  참고: [#6155](https://www.sqlalchemy.org/trac/ticket/6155)
- **[engine] [bug]**

  CursorResult에서 예외 처리 메서드에 전달되던 잘못된 인수를 바로잡았습니다.

  참고: [#6138](https://www.sqlalchemy.org/trac/ticket/6138)

### postgresql

- **[postgresql] [bug] [reflection]**

  ”NOT NULL”을 표현하는 열이 해당 도메인의 null 허용 여부보다 우선하도록 PostgreSQL 리플렉션의 문제를 수정했습니다.

  This change is also **backported** to: 1.3.24

  참고: [#6161](https://www.sqlalchemy.org/trac/ticket/6161)
- **[postgresql] [bug]**

  pg8000 방언의 `is_disconnect()` 핸들러를 수정하여 이제 pg8000 1.19.0이 내보내는 새로운 `InterfaceError`를 처리합니다. Hamdi Burak Usul님이 풀 리퀘스트를 제공했습니다.

  참고: [#6099](https://www.sqlalchemy.org/trac/ticket/6099)

### misc

- **[misc] [bug]**

  일부 사용 중단 변경에 대응하기 위해, setuptools 엔트리 포인트를 로드할 때 `importlib_metadata` 라이브러리를 사용하는 방식을 조정했습니다.

## 1.4.3

릴리스: March 25, 2021

### orm

- **[orm] [bug]**

  python 2.7.5(CentOS 7의 기본값)에서 sqlalchemy를 임포트할 수 없던 버그를 수정했습니다. 이 Python 버전에서는 `exec "statement"`와 `exec("statement")`가 같은 방식으로 동작하지 않기 때문입니다. 대신 호환성 함수 `exec_()`를 사용했습니다.

  참고: [#6069](https://www.sqlalchemy.org/trac/ticket/6069)
- **[orm] [bug]**

  [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 함께 상관 서브쿼리를 사용하는 ORM 쿼리에서, 상관을 제어하기 위해 프로퍼티에 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")를 사용한 경우, 상관되지 않도록 의도한 상관 서브쿼리 내의 셀렉터블과 동일한 셀렉터블이 서브쿼리에 포함되어 있으면 둘러싸는 서브쿼리나 CTE에 올바르게 상관되지 못하던 버그를 수정했습니다.

  참고: [#6060](https://www.sqlalchemy.org/trac/ticket/6060)
- **[orm] [bug]**

  새로운 “조건이 있는 관계(relationship with criteria)” 기능의 조합이, 다형성 로딩과 같은 더 복잡한 시나리오에서 selectinload와 lazyload 같은 로더 전략을 포함하여 새로운 “람다 SQL” 기능을 활용하는 기능과 함께 사용될 때 실패할 수 있던 버그를 수정했습니다.

  참고: [#6131](https://www.sqlalchemy.org/trac/ticket/6131)
- **[orm] [bug]**

  1.4의 새 기능인, ORM 관계 구조에 걸친 조인을 포함하는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에서 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 메서드가 올바르게 동작할 수 있도록 지원을 바로잡았습니다.

  참고: [#6124](https://www.sqlalchemy.org/trac/ticket/6124)
- **[orm] [bug]**

  관계 로더 메커니즘에 의해 내부적으로 “removed in 2.0” 경고가 생성되던 문제를 수정했습니다.

  참고: [#6115](https://www.sqlalchemy.org/trac/ticket/6115)

### orm declarative

- **[orm] [declarative] [bug] [regression]**

  클래스 단위의 `.metadata` 어트리뷰트가 존중되지 않아, 추상 선언적 클래스와 믹스인에 대해 클래스 계층별 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 사용하는 사례가 깨지던 회귀를 수정했습니다.

  더 보기

  [metadata](../orm/declarative_config.md#declarative-metadata)

  참고: [#6128](https://www.sqlalchemy.org/trac/ticket/6128)

### engine

- **[engine] [bug] [regression]**

  `ResultProxy` 이름을 `sqlalchemy.engine` 네임스페이스에 복원했습니다. 이 이름은 `LegacyCursorResult` 객체를 가리킵니다.

  참고: [#6119](https://www.sqlalchemy.org/trac/ticket/6119)

### schema

- **[schema] [bug]**

  주어진 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 전체 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 직접 관련되지 않고 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에만 관련되더라도, 여러 테이블을 삭제할 때 모든 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체가 모든 테이블 다음에 삭제되도록 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체의 DROP 문을 내보내는 로직을 조정했습니다. 이 사용 사례는 같은 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 동시에 둘 이상의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 연결되는 것을 지원합니다.

  This change is also **backported** to: 1.3.24

  참고: [#6071](https://www.sqlalchemy.org/trac/ticket/6071)

### mypy

- **[mypy] [bug]**

  Mypy 확장이 [`registry.as_declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.registry.as_declarative_base "sqlalchemy.orm.registry.as_declarative_base") 메서드뿐 아니라 [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative") 함수를 사용하여 생성된 선언적 기본 클래스도 올바르게 해석하도록 지원을 추가했습니다.
- **[mypy] [bug]**

  Mypy 플러그인에서 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 열 타입에 대한 Python 타입 감지가 예외를 일으키던 버그를 수정했습니다. 추가로 문자열 기반 enum과 Python `enum.Enum` 사용을 구분하여 감지하는 것을 포함하여 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 지원을 구현했습니다.

  참고: [#6109](https://www.sqlalchemy.org/trac/ticket/6109)

### postgresql

- **[postgresql] [bug] [types]**

  ARRAY 요소를 포함하는 바운드 매개변수에 대해 명시적인 PostgreSQL 스타일 캐스트를 내보내도록 psycopg2 방언을 조정했습니다. 이를 통해 배열 안에서 모든 범위의 데이터 타입이 올바르게 작동할 수 있습니다. asyncpg 방언은 이미 최종 문에서 이러한 내부 캐스트를 생성하고 있었습니다. 여기에는 배열 슬라이스 업데이트와 PostgreSQL 전용 `ARRAY.contains()` 메서드에 대한 지원도 포함됩니다.

  This change is also **backported** to: 1.3.24

  참고: [#6023](https://www.sqlalchemy.org/trac/ticket/6023)
- **[postgresql] [bug] [reflection]**

  PostgreSQL에서 대소문자가 섞인 이름을 가진 테이블의 identity 열 리플렉션을 수정했습니다.

  참고: [#6129](https://www.sqlalchemy.org/trac/ticket/6129)

### sqlite

- **[sqlite] [feature] [asyncio]**

  SQLAlchemy asyncio 확장과 함께 사용할 수 있도록 aiosqlite 데이터베이스 드라이버 지원을 추가했습니다.

  더 보기

  [Aiosqlite](../dialects/sqlite.md#aiosqlite)

  참고: [#5920](https://www.sqlalchemy.org/trac/ticket/5920)
- **[sqlite] [bug] [regression]**

  1.4에서 회귀했던 `pysqlcipher` 방언이 올바르게 연결되도록 바로잡고, 드라이버를 작동하는 상태로 유지하기 위해 테스트 및 CI 지원을 추가했습니다. 이 방언은 이제 Python 3에서 기본적으로 `sqlcipher3` 모듈을 임포트하며, 그다음에 현재 유지 관리되지 않는다고 문서화된 `pysqlcipher3`로 대체합니다.

  더 보기

  [Pysqlcipher](../dialects/sqlite.md#pysqlcipher)

  참고: [#5848](https://www.sqlalchemy.org/trac/ticket/5848)

## 1.4.2

릴리스: March 19, 2021

### orm

- **[orm] [usecase] [dataclasses]**

  [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 객체가 dataclass 필드의 컨텍스트에서 동작하도록 지원을 추가했습니다.

  더 보기

  [기존 데이터클래스에 선언적 믹스인 사용하기](../orm/dataclasses.md#orm-declarative-dataclasses-mixin)

  참고: [#6100](https://www.sqlalchemy.org/trac/ticket/6100)
- **[orm] [bug] [dataclasses]**

  새로운 ORM dataclasses 기능에서, 추상 기본 클래스나 믹스인에 있는 dataclass 필드 중 열이나 다른 매핑 구조를 담은 필드가 dataclasses.field() 객체 안에 “default” 키도 포함하고 있으면 매핑되지 않던 문제를 수정했습니다.

  참고: [#6093](https://www.sqlalchemy.org/trac/ticket/6093)
- **[orm] [bug] [regression]**

  `Query.__clause_element__()`의 동의어인 [`Query.selectable`](../orm/queryguide/query.md#sqlalchemy.orm.Query.selectable "sqlalchemy.orm.Query.selectable") 접근자가 제거되었던 회귀를 수정했습니다. 이제 복원되었습니다.

  참고: [#6088](https://www.sqlalchemy.org/trac/ticket/6088)
- **[orm] [bug] [regression]**

  쿼리 자체가 엔터티에 joinedload를 사용하고 있고 joinedload 즉시 로딩 과정에 의해 서브쿼리로 감싸지는 경우, SQL 함수와 같은 이름 없는 SQL 표현식을 사용하면 열 대상 지정 오류가 발생하던 회귀를 수정했습니다.

  참고: [#6086](https://www.sqlalchemy.org/trac/ticket/6086)
- **[orm] [bug] [regression]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드가 어떤 종류의 ON 절도 없이 엔터티를 대상으로 사용된 경우 [`Query.filter_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.filter_by "sqlalchemy.orm.Query.filter_by") 메서드가 올바른 소스 엔터티를 찾지 못하던 회귀를 수정했습니다.

  참고: [#6092](https://www.sqlalchemy.org/trac/ticket/6092)
- **[orm] [bug] [regression]**

  [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 객체가 “어노테이션”된 경우 그 SQL 컴파일이 올바르게 동작하지 않던 회귀를 수정했습니다. 어노테이션은 주로 ORM이 사용하는 내부 메모이제이션 과정입니다. 특히 1.4에서 이 기능을 더 많이 활용하는 ORM 지연 로딩에 영향을 줄 수 있었습니다.

  참고: [#6095](https://www.sqlalchemy.org/trac/ticket/6095)
- **[orm] [bug]**

  매핑된 열 이름이 판별자 열 이름과 겹칠 때 [`ConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase")가 아예 매핑되지 못하고 단언문 오류를 일으키던 회귀를 수정했습니다. 이 사용 사례는 1.3에서도 올바르게 작동하지 않았습니다. 다형성 유니온이 중복 열 경고를 내보내면서 판별자 열을 완전히 무시하는 쿼리를 생성했기 때문입니다. 1.4의 아키텍처로는 현재 `select()` 수준에서 1.3의 이 본질적으로 깨진 동작을 쉽게 재현할 수 없으므로, 이 사용 사례는 이제 충돌을 해결하기 위해 `.ConcreteBase._concrete_discriminator_name` 어트리뷰트를 사용하도록 안내하는 유익한 오류 메시지를 발생시킵니다. 이 구성을 돕기 위해 `.ConcreteBase._concrete_discriminator_name`을 기본 클래스에만 둘 수 있으며, 그러면 서브클래스가 이를 자동으로 사용합니다. 이전에는 그렇지 않았습니다.

  참고: [#6090](https://www.sqlalchemy.org/trac/ticket/6090)

### engine

- **[engine] [bug] [regression]**

  `sqlalchemy.engine.reflection`의 최상위 임포트를 복원했습니다. 이를 통해 기본 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 클래스가 제대로 등록되어, 이 패키지를 따로 임포트하지 않는 서드파티 방언에서도 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")가 동작합니다.

### sql

- **[sql] [bug] [regression]**

  점이 있는 패키지 이름을 포함하는 `func`를 사용할 때, 튜플이어야 하는 이름 목록이 Python 리스트였기 때문에 SQL 캐싱 시스템에서 캐시할 수 없던 문제를 수정했습니다.

  참고: [#6101](https://www.sqlalchemy.org/trac/ticket/6101)
- **[sql] [bug] [regression]**

  [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구조에서 “딕셔너리” 형태의 인수 지정이 “whens” 키워드 인수가 아니라 위치 인수로 전달되면 올바르게 동작하지 않던 회귀를 수정했습니다.

  참고: [#6097](https://www.sqlalchemy.org/trac/ticket/6097)

### mypy

- **[mypy] [bug]**

  타입이 `sa.Integer()`처럼 모듈 접두사와 함께 주어지면 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입을 감지할 때 MyPy 확장이 비정상 종료되던 문제를 수정했습니다.

  참고: [#sqlalchemy/sqlalchemy2-stubs/2](https://www.sqlalchemy.org/trac/ticket/sqlalchemy/sqlalchemy2-stubs/2)

### postgresql

- **[postgresql] [usecase]**

  일부 postgresql 호환 데이터베이스에서 예약어를 사용하던 리플렉션 쿼리의 열 이름을 변경했습니다.

  참고: [#6982](https://www.sqlalchemy.org/trac/ticket/6982)

## 1.4.1

릴리스: March 17, 2021

### orm

- **[orm] [bug] [regression]**

  ORM 엔터티를 사용하여 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 같은 Core 표현식 구조를 생성하면 매퍼가 즉시 구성되던 회귀를 수정했습니다. 이는 많은 backref 관련 레거시 사례를 지원하기 위해 필연적으로 그렇게 하는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체와의 호환성을 유지하려는 것이었습니다. 그러나 코어 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조는 매퍼 구성 등에도 사용되며, 그런 점에서 이 즉시 구성은 오히려 불편을 줍니다. 따라서 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load")와 같은 ORM 로딩 유형의 함수가 없는 경우 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 다른 Core 구조에 대해 즉시 구성을 비활성화했습니다.

  이 변경은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 동작을 유지하므로 하위 호환성이 유지됩니다. 그러나 ORM 엔터티와 함께 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 사용할 때, 매퍼 구성 시점까지 클래스 중 하나에 명시적으로 배치되지 않는 “backref”는 [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")나 더 새로운 [`configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")가 다른 곳에서 호출되지 않았다면 사용할 수 없습니다. 즉시 구성 요구 사항이 없는, 더 명시적인 관계 구성을 위해 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용하는 것이 좋습니다.

  참고: [#6066](https://www.sqlalchemy.org/trac/ticket/6066)
- **[orm] [bug] [regression]**

  매퍼가 늦게 구성되거나 필요에 따라 구성될 때처럼 매퍼에 구성 변경이 있는 경우, 관계 지연 로더에서 관련 다대일 객체를 가져오는 데 사용되는 SQL 조건이 로더 내의 다른 메모이제이션된 구조에 비해 오래된 상태가 되어 None과의 비교를 만들어 내고 객체를 반환하지 않던 치명적인 회귀를 수정했습니다. 밤늦게까지 이를 추적하는 데 도움을 주신 Alan Hamlett님께 깊이 감사드립니다.

  참고: [#6055](https://www.sqlalchemy.org/trac/ticket/6055)
- **[orm] [bug] [regression]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 엔터티 목록이 임의의 SQL 열 표현식인 경우 [`Query.exists()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.exists "sqlalchemy.orm.Query.exists") 메서드가 표현식을 생성하지 못하던 회귀를 수정했습니다.

  참고: [#6076](https://www.sqlalchemy.org/trac/ticket/6076)
- **[orm] [bug] [regression]**

  [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count")를 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 같은 로더 옵션과 함께 호출할 때 로더 옵션을 무시하지 못하던 회귀를 수정했습니다. 이는 언제나 [`Query.count()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count") 메서드에만 매우 한정된 동작입니다. 주어진 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 반환 대상에 적용되지 않는 옵션이 있으면 일반적으로 오류가 발생합니다.

  참고: [#6052](https://www.sqlalchemy.org/trac/ticket/6052)
- **[orm] [bug] [regression]**

  [`Session.identity_key()`](../orm/session_api.md#sqlalchemy.orm.Session.identity_key "sqlalchemy.orm.Session.identity_key")의 회귀를 수정했습니다. 여기에는 이 메서드와 관련 메서드가 어떤 단위 테스트로도 다루어지지 않았던 점과, 메서드에 올바른 작동을 막는 오타가 있던 점이 포함됩니다.

  참고: [#6067](https://www.sqlalchemy.org/trac/ticket/6067)

### orm declarative

- **[orm] [declarative] [bug] [regression]**

  ”registry”라는 이름의 어트리뷰트를 포함하는 사용자 매핑 클래스가 `DeclarativeMeta`를 사용할 때 새로운 레지스트리 기반 매핑 시스템과 충돌을 일으키던 버그를 수정했습니다. 이 어트리뷰트는 여전히 메타클래스가 사용하도록 선언적 기본 클래스에 명시적으로 설정할 수 있지만, 일단 발견되면 비공개 클래스 변수 아래에 배치되므로 같은 이름을 다른 목적으로 사용하는 이후의 서브클래스와 충돌하지 않습니다.

  참고: [#6054](https://www.sqlalchemy.org/trac/ticket/6054)

### engine

- **[engine] [bug] [regression]**

  Python `namedtuple()`은 이름 있는 튜플이 `count`와 `index`라는 이름을 포함하면 이 이름들을 튜플 값으로 제공하고, 없으면 `collections.abc.Sequence`의 메서드로서의 동작을 유지합니다. 따라서 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")와 `LegacyRow` 클래스가 이와 같은 방식으로 동작하도록 수정하여, “index”나 “count”라는 이름의 열이 있는 데이터베이스 행에서 예상되는 동작을 유지합니다.

  참고: [#6074](https://www.sqlalchemy.org/trac/ticket/6074)

### mssql

- **[mssql] [bug] [regression]**

  pyodbc에서 사용할 수 있는 새로운 setinputsizes() API가 활성화된 회귀를 수정했습니다. 이 API는 더 정확한 타입 정보가 없을 때 pyodbc의 fast_executemany() 모드와 호환되지 않는 것으로 보이며, 그 타입 정보는 아직 완전히 구현되거나 테스트되지 않았습니다. pyodbc 방언과 커넥터를 수정하여, [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 등을 통해 방언에 `use_setinputsizes` 매개변수를 전달하지 않는 한 setinputsizes()를 전혀 사용하지 않습니다. 이 매개변수를 전달하면 [`DialectEvents.do_setinputsizes()`](../core/events.md#sqlalchemy.events.DialectEvents.do_setinputsizes "sqlalchemy.events.DialectEvents.do_setinputsizes") 훅을 사용하여 동작을 사용자 정의할 수 있습니다.

  더 보기

  [setinputsizes 지원](../dialects/mssql.md#mssql-pyodbc-setinputsizes)

  참고: [#6058](https://www.sqlalchemy.org/trac/ticket/6058)

### misc

- **[bug] [regression]**

  `ColumnCollection` 클래스에 `items`와 `values`를 다시 추가했습니다. 이 회귀는 티켓 #4753에서 from 절과 셀렉터블의 중복 열에 대한 지원을 추가하면서 도입되었습니다.

  참고: [#6068](https://www.sqlalchemy.org/trac/ticket/6068)

## 1.4.0

릴리스: March 15, 2021

### orm

- **[orm] [bug]**

  passive_deletes가 다대일 관계를 위한 것이 아니라고 알리는 아주 오래된 경고를 제거했습니다. 많은 경우 이 매개변수를 다대일 관계에 두는 것이 의도한 바가 아닐 가능성이 크지만, 그러한 관계에서 이어지는 삭제 연쇄를 허용하지 않으려는 사용 사례가 있습니다.

  This change is also **backported** to: 1.3.24

  참고: [#5983](https://www.sqlalchemy.org/trac/ticket/5983)
- **[orm] [bug]**

  테이블 중 하나에 조인 과정 안에서 [`NoReferenceError`](../core/exceptions.md#sqlalchemy.exc.NoReferenceError "sqlalchemy.exc.NoReferenceError")를 발생시키는, 관련 없고 해석할 수 없는 외래 키 제약 조건이 있는 경우 두 테이블을 조인하는 과정이 실패할 수 있던 문제를 수정했습니다. 이 예외는 조인을 완료할 수 있도록 우회할 수 있는 것이었습니다. 과정 안에서 예외의 중요성을 검사하던 로직이 구조에 대해 가정을 했고 그 가정이 실패했습니다.

  This change is also **backported** to: 1.3.24

  참고: [#5952](https://www.sqlalchemy.org/trac/ticket/5952)
- **[orm] [bug]**

  합성 프로퍼티의 새로 고침 핸들러가 객체를 mutable 확장이 처리하지 않는 새 객체로 대체했기 때문에, 부모 객체가 이미 로드된 상태에서 이후의 쿼리 대상에 포함되면 [`MutableComposite`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 구조가 잘못된 상태에 놓일 수 있던 문제를 수정했습니다.

  This change is also **backported** to: 1.3.24

  참고: [#6001](https://www.sqlalchemy.org/trac/ticket/6001)
- **[orm] [bug]**

  [`relationship.query_class`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.query_class "sqlalchemy.orm.relationship") 매개변수가 “dynamic” 관계에서 기능하지 않게 된 회귀를 수정했습니다. `AppenderQuery`는 여전히 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 클래스에 의존합니다. “dynamic” 관계를 사용하는 대신 [`with_parent()`](../orm/queryguide/api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent")를 사용하도록 마이그레이션할 것을 권장합니다.

  참고: [#5981](https://www.sqlalchemy.org/trac/ticket/5981)
- **[orm] [bug] [regression]**

  쿼리 자체와 조인 대상이 모두 매핑된 클래스가 아닌 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 대상으로 하는 경우 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")이 아무런 효과도 내지 않던 회귀를 수정했습니다. 이는 생성된 문 안에 ORM 엔터티가 없으면 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 레거시 ORM 쿼리 컴파일러가 올바르게 사용되지 않던 더 체계적인 문제의 일부였습니다.

  참고: [#6003](https://www.sqlalchemy.org/trac/ticket/6003)
- **[orm] [bug] [asyncio]**

  [`AsyncSession.delete()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.delete "sqlalchemy.ext.asyncio.AsyncSession.delete")의 API는 이제 어웨이터블입니다. 이 메서드는 [`AsyncSession.merge()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.merge "sqlalchemy.ext.asyncio.AsyncSession.merge") 메서드와 비슷한 방식으로 로드해야 하는 관계를 따라 연쇄 적용됩니다.

  참고: [#5998](https://www.sqlalchemy.org/trac/ticket/5998)
- **[orm] [bug]**

  작업 단위(unit of work) 과정은 이제 플러시가 진행 중일 때 모든 “lazy=’raise’” 동작을 완전히 끕니다. UOW가 궁극적으로 필요하지 않은 것을 로드하는 영역도 있지만, 사용자가 플러시 과정을 제어하거나 들여다볼 여지가 많지 않은 경우가 흔하므로 lazy=”raise” 전략은 여기서 도움이 되지 않습니다.

  참고: [#5984](https://www.sqlalchemy.org/trac/ticket/5984)

### engine

- **[engine] [bug]**

  시퀀스와 같은 [`DefaultGenerator`](../core/defaults.md#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator") 객체를 직접 실행하는 사용 사례에서 “schema_translate_map” 기능이 고려되지 않던 버그를 수정했습니다. 여기에는 implicit_returning이 비활성화되었을 때 기본 키 값을 생성하기 위해 이들이 “사전 실행”되는 경우가 포함되었습니다.

  This change is also **backported** to: 1.3.24

  참고: [#5929](https://www.sqlalchemy.org/trac/ticket/5929)
- **[engine] [bug]**

  DBAPI 드라이버가 AUTOCOMMIT 모드에 있는 동안 로깅되는 ROLLBACK과 COMMIT을 표시하도록 엔진 로깅을 개선했습니다. 이 ROLLBACK/COMMIT은 라이브러리 수준이며 AUTOCOMMIT이 적용 중일 때는 아무런 효과가 없지만, SQLAlchemy가 “트랜잭션” 경계를 어디로 보는지를 나타내므로 로깅할 가치가 있습니다.

  참고: [#6002](https://www.sqlalchemy.org/trac/ticket/6002)
- **[engine] [bug] [regression]**

  연결 풀의 “reset agent”가 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 닫힐 때 실제로는 활용되지 않고, 다소 낭비인 이중 롤백 시나리오로도 이어지던 회귀를 수정했습니다. 엔진의 새로운 아키텍처를 업데이트하여, 풀을 연결에 반환하기 전에 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 트랜잭션을 명시적으로 닫으면 연결 풀의 “reset-on-return” 로직을 건너뜁니다.

  참고: [#6004](https://www.sqlalchemy.org/trac/ticket/6004)

### sql

- **[sql] [change]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구조가 둘러싸는 SELECT의 컨텍스트 밖에서 직접 문자열화되면 내부 SELECT 문을 나타내는 문자열이 반환되도록 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")의 컴파일을 변경했습니다. 이는 [`FromClause.alias()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.alias "sqlalchemy.sql.expression.FromClause.alias") 및 [`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery")와 같은 동작입니다. 이전에는 빈 문자열이 반환되었습니다. CTE는 일반적으로 SELECT가 생성된 후 그 SELECT 위에 배치되기 때문인데, 이는 디버깅할 때 대체로 오해를 일으킵니다.
- **[sql] [bug]**

  ”format” 또는 “pyformat” 바운드 매개변수 스타일을 사용하는 방언에서 일어나는 “퍼센트 이스케이프” 기능이, 퍼센트 기호를 사용하는 사용자 정의 연산자를 위한 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")와 [`custom_op`](../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op") 구조에서 활성화되지 않던 버그를 수정했습니다. 이제 퍼센트 기호는 paramstyle에 따라 필요한 경우 자동으로 두 번 겹쳐 씁니다.

  참고: [#6016](https://www.sqlalchemy.org/trac/ticket/6016)
- **[sql] [bug] [regression]**

  알 수 없는 데이터 타입에 대한 “unsupported compilation error”가 올바르게 발생하지 않던 회귀를 수정했습니다.

  참고: [#5979](https://www.sqlalchemy.org/trac/ticket/5979)
- **[sql] [bug] [regression]**

  독립형 [`distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct")를 직접 SELECT하는 형태로 사용하면, ORM이 열을 찾는 방식인 열 동일성으로 결과 집합에서 찾을 수 없던 회귀를 수정했습니다. 독립형 [`distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct")는 직접 SELECT하는 용도로 만들어지지 않았지만(일반적인 `SELECT DISTINCT..`에는 `select.distinct()`를 사용하세요), 이전에는 제한된 범위에서 이런 방식으로 사용할 수 있었습니다(예를 들어 서브쿼리에서는 동작하지 않았습니다). “DISTINCT <col>”과 같은 단항 표현식의 열 대상 지정을 개선하여 이 경우가 다시 동작하며, 이 형태를 서브쿼리에서 사용하면 적어도 유효한 SQL을 생성하도록 추가로 개선했습니다. 이전에는 그렇지 않았습니다.

  이 변경은 추가로, 문이 `connection.execute()`로 호출되었든 `session.execute()`로 호출되었든, ORM이 활성화된 SELECT 문에서 SQL 표현식 객체를 기준으로 `row._mapping`의 요소를 대상으로 지정하는 기능을 향상시킵니다.

  참고: [#6008](https://www.sqlalchemy.org/trac/ticket/6008)

### schema

- **[schema] [bug] [sqlite]**

  제약 조건에 부여된 이름 안의 의도하지 않은 상태 변경으로 인해, [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이나 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이 생성한 CHECK 제약 조건이 첫 컴파일 이후 명명 규칙을 올바르게 렌더링하지 못하던 문제를 수정했습니다. 이 문제는 0.9에서 이슈 #3067의 수정에서 처음 도입되었으며, 이번 수정은 당시 취한 접근 방식을 개정합니다. 그 접근 방식은 필요 이상으로 복잡했던 것으로 보입니다.

  This change is also **backported** to: 1.3.24

  참고: [#6007](https://www.sqlalchemy.org/trac/ticket/6007)
- **[schema] [bug]**

  열 이름/키 등을 규칙의 일부로 사용하는 기본 키 제약 조건 명명 규칙에 대한 지원을 바로잡고 구현했습니다. 특히 여기에는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 자동으로 연결되는 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 객체가, 새 기본 키 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 테이블에 추가되고 이어서 제약 조건에 추가될 때 이름을 업데이트하는 것이 포함됩니다. 열이 없거나, 이름이 없거나, 빈 이름이 있는 경우를 포함하여 이 제약 조건 생성 과정과 관련된 내부 실패 유형을 이제 처리합니다.

  This change is also **backported** to: 1.3.24

  참고: [#5919](https://www.sqlalchemy.org/trac/ticket/5919)
- **[schema] [bug]**

  모든 스키마 수준의 `.copy()` 메서드를 사용 중단하고 이름을 `_copy()`로 변경했습니다. 이들은 일반적으로 선택적 키워드 인수로 메서드에 전달되는 특정 컨텍스트 안에서 인스턴스화되는 것에 의존하므로 표준 Python “copy()” 메서드가 아닙니다. [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드가 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체의 복사를 제공하는 공개 API입니다.

  참고: [#5953](https://www.sqlalchemy.org/trac/ticket/5953)

### mypy

- **[mypy] [feature]**

  새 플러그인 형태로 Mypy에 대한 기초적이고 실험적인 지원을 추가했습니다. 이 플러그인 자체는 SQLAlchemy용 새 타입 스텁에 의존합니다. 이 플러그인을 사용하면 표준 형태의 선언적 매핑이 Mypy와 호환될 뿐 아니라 매핑된 클래스와 인스턴스에 대한 타입 지정 지원도 제공됩니다.

  더 보기

  mypy_toplevel – 절이 제거되었습니다

  참고: [#4609](https://www.sqlalchemy.org/trac/ticket/4609)

### postgresql

- **[postgresql] [usecase] [asyncio] [mysql]**

  asyncpg 및 aiomysql 방언을 위해, SQLAlchemy의 에뮬레이션된 DBAPI 커서 내에 `cursor.execute()`와 `cursor.executemany()` 메서드 범위에 대한 연결 로컬 `asyncio.Lock()`을 추가했습니다. 이는 연결이 여러 어웨이터블에서 동시에 사용되는 경우의 실패와 손상을 방지하기 위한 것입니다.

  이 사용 사례는 스레드 코드와 비 asyncio 방언에서도 일어날 수 있지만, asyncio API가 그런 사용을 장려하므로 asyncio에서는 이런 종류의 사용이 더 흔할 것으로 예상합니다. 다만 동시 어웨이터블마다 별도의 연결을 사용하는 것이 분명히 더 좋습니다. 그렇지 않으면 동시성을 얻을 수 없기 때문입니다.

  asyncpg 방언의 경우 이는 `prepare()` 호출과 `fetch()` 호출 사이에 연결에서 동시 실행이 허용되어 인터페이스 오류 예외가 발생하는 것을 막고, 새 트랜잭션을 시작할 때의 경쟁 상태를 방지하기 위한 것입니다. 다른 PostgreSQL DBAPI는 연결 수준에서 스레드 안전하므로, 이는 서버 측 커서의 영역을 제외하고 비슷한 동작을 제공하려는 것입니다.

  aiomysql 방언의 경우 뮤텍스는 연결 수준에서 서로 다른 두 단계인 문 실행과 결과 집합 가져오기가 같은 연결에서의 동시 실행으로 손상되지 않도록 안전성을 제공합니다.

  참고: [#5967](https://www.sqlalchemy.org/trac/ticket/5967)
- **[postgresql] [bug]**

  [`aggregate_order_by`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by")를 사용하면 특정 조건에서 ARRAY(NullType)이 반환되어 결과 객체가 데이터를 올바르게 반환하는 것을 방해하던 문제를 수정했습니다.

  This change is also **backported** to: 1.3.24

  참고: [#5989](https://www.sqlalchemy.org/trac/ticket/5989)

### mssql

- **[mssql] [bug]**

  필터링된 인덱스의 리플렉션으로 인해 도입된 MSSQL 2005의 리플렉션 오류를 수정했습니다.

  참고: [#5919](https://www.sqlalchemy.org/trac/ticket/5919)

### misc

- **[usecase] [ext]**

  `only`와 같은 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 옵션이나 `oracle_resolve_synonyms`와 같은 방언별 리플렉션 옵션을 전달할 수 있도록 새 매개변수 [`AutomapBase.prepare.reflection_options`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.reflection_options "sqlalchemy.ext.automap.AutomapBase.prepare")를 추가했습니다.

  참고: [#5942](https://www.sqlalchemy.org/trac/ticket/5942)
- **[bug] [ext]**

  `sqlalchemy.ext.mutable` 확장은 이제 객체 자체가 아니라 객체와 연결된 [`InstanceState`](../orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")를 사용하여 “parents” 컬렉션을 추적합니다. 객체 자체를 사용하는 방식은 객체가 `WeakKeyDictionary` 안에 들어갈 수 있도록 해시 가능해야 했습니다. 이는 ORM으로 매핑된 객체가 특정한 종류의 `__hash__()` 메서드를 제공할 필요가 없으며 해시할 수 없는 객체도 지원된다는 ORM 전체의 동작 계약에 어긋납니다.

  참고: [#6020](https://www.sqlalchemy.org/trac/ticket/6020)

## 1.4.0b3

릴리스: February 15, 2021

### orm

- **[orm] [feature]**

  [2.0 style](../glossary.md#term-2.0-style)로 사용되는 ORM은 이제 UPDATE..RETURNING 또는 INSERT..RETURNING 문이 반환한 행에서 ORM 객체를 반환할 수 있습니다. ORM 컨텍스트에서 해당 구조를 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")에 제공하면 됩니다.

  더 보기

  [INSERT, UPDATE, ON CONFLICT(즉 upsert)를 사용하여 ORM 객체 반환하기](../orm/persistence_techniques.md#orm-dml-returning-objects)
- **[orm] [bug]**

  새로운 1.4/2.0 스타일 ORM 쿼리에서 문 수준의 레이블 스타일이 결과 행에서 사용하는 키에 보존되지 않던 문제를 수정했습니다. 문에서 결과 행으로의 연결이 모든 경우에 동일하도록, 이를 Core/ORM 열, 세션 대 연결 등의 모든 조합에 적용했습니다. 이 변경의 일환으로, 서브쿼리에서 사용되더라도 ORM 어트리뷰트의 원래 이름을 유지하도록 행의 열 표현식 레이블 지정을 개선했습니다.

  참고: [#5933](https://www.sqlalchemy.org/trac/ticket/5933)

### engine

- **[engine] [bug] [postgresql]**

  [#5653](https://www.sqlalchemy.org/trac/ticket/5653)의 일부로 이루어진 개선을 이어 가, 콜론, 괄호, 물음표를 포함하는 이름에 대해 열 이름에서 생성된 것을 포함한 바운드 매개변수 이름을 더 폭넓게 지원하고 테스트 지원도 개선했습니다. 이제 바운드 매개변수 이름은 열 이름에서 자동으로 도출되더라도 psycopg2의 “pyformat” 스타일에서 괄호를 사용하는 경우를 포함하여 아무런 문제가 없어야 합니다.

  이 변경의 일환으로, asyncpg DBAPI 어댑터(SQLAlchemy의 asyncpg 방언에 국한됨)가 사용하는 형식을 “qmark” paramstyle에서 “format”으로 변경했습니다. “qmark” 스타일에서 물음표를 사용하는 이름의 경우 pep-249나 Python에 이스케이프 체계가 정의되어 있지 않은 반면, “format” 스타일에서 퍼센트 기호를 사용하는 이름에는 표준이면서 내부적으로 지원되는 SQL 문자열 이스케이프 방식(즉 퍼센트 기호를 두 번 쓰는 것)이 있기 때문입니다.

  더 보기

  [psycopg2 방언에 더 이상 바인드 매개변수 이름에 관한 제한이 없음](migration_14.md#change-5941)

  참고: [#5941](https://www.sqlalchemy.org/trac/ticket/5941)

### sql

- **[sql] [usecase] [postgresql] [sqlite]**

  `OnConflictDoUpdate`의 `set_` 키워드가 `Selectable`의 `.c.` 컬렉션이나 `.excluded` 컨텍스트 객체와 같은 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 받도록 향상시켰습니다.

  참고: [#5939](https://www.sqlalchemy.org/trac/ticket/5939)
- **[sql] [bug]**

  둘러싸는 컨텍스트에서 LATERAL을 사용하여 한 서브쿼리를 다른 서브쿼리에 연결하는 테이블 간 조인을 “카테시안 곱” 단언이 올바르게 처리하지 못하던 버그를 수정했습니다.

  참고: [#5924](https://www.sqlalchemy.org/trac/ticket/5924)
- **[sql] [bug]**

  `Function.in_()` 메서드가 테스트로 다루어지지 않았고 모든 경우에 제대로 작동하지 않던 1.4 회귀를 수정했습니다.

  참고: [#5934](https://www.sqlalchemy.org/trac/ticket/5934)
- **[sql] [bug]**

  일반 리스트가 아닌 임의의 이터러블을 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 함수에 사용하면 동작하지 않던 회귀를 수정했습니다. 이곳의 상위/하위 호환성 로직은 이제 셀렉터블의 `.c` 컬렉션을 직접 전달할 수 있는 것을 포함하여 들어오는 더 다양한 “이터러블” 타입을 검사합니다. Oliver Rice님이 풀 리퀘스트를 제공했습니다.

  참고: [#5935](https://www.sqlalchemy.org/trac/ticket/5935)

## 1.4.0b2

릴리스: February 3, 2021

### general

- **[general] [bug]**

  ”INSERT..ON CONFLICT” 기능에서 도입된, 소스 인코딩 없이 독스트링 안에 비 ascii 문자가 있던 SQLite 소스 파일을 수정했습니다. 이는 Python 2에서 실패를 일으켰습니다.

### platform

- **[platform] [performance]**

  1.3에 비해 라이브러리를 임포트하는 시간을 크게 늘리던, 임포트 시점의 내부 클래스 생성과 관련된 일부 요소를 조정했습니다. 이제 이 시간은 1.3보다 200%가 아니라 약 20-30% 느립니다.

  참고: [#5681](https://www.sqlalchemy.org/trac/ticket/5681)

### orm

- **[orm] [usecase]**

  핸들러가 ORM 문 실행에 관련된 대상 매퍼나 매핑된 클래스에 대응할 수 있도록 [`ORMExecuteState`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState "sqlalchemy.orm.ORMExecuteState") 이벤트 객체에 [`ORMExecuteState.bind_mapper`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.bind_mapper "sqlalchemy.orm.ORMExecuteState.bind_mapper")와 [`ORMExecuteState.all_mappers`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.all_mappers "sqlalchemy.orm.ORMExecuteState.all_mappers") 접근자를 추가했습니다.
- **[orm] [usecase] [asyncio]**

  [`AsyncSession.scalar()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.scalar "sqlalchemy.ext.asyncio.AsyncSession.scalar"), [`AsyncSession.get()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get "sqlalchemy.ext.asyncio.AsyncSession.get")을 추가하고, [`sessionmaker.begin()`](../orm/session_api.md#sqlalchemy.orm.sessionmaker.begin "sqlalchemy.orm.sessionmaker.begin")이 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")과 함께 비동기 컨텍스트 관리자로 동작하도록 지원을 추가했습니다. [`AsyncSession.in_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.in_transaction "sqlalchemy.ext.asyncio.AsyncSession.in_transaction") 접근자도 추가했습니다.

  참고: [#5796](https://www.sqlalchemy.org/trac/ticket/5796), [#5797](https://www.sqlalchemy.org/trac/ticket/5797), [#5802](https://www.sqlalchemy.org/trac/ticket/5802)
- **[orm] [changed]**

  [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers") 함수 안에서 일어나는 매퍼 “구성”은 이제 레지스트리별로 이루어집니다. 이를 통해 예를 들어 특정 선언적 기본 클래스의 매퍼는 구성하고, 메모리에 함께 존재하는 다른 기본 클래스의 매퍼는 구성하지 않을 수 있습니다. 목표는 필요한 매퍼 집합에 대해서만 “configure” 과정을 실행하여 애플리케이션 시작 시간을 줄이는 수단을 제공하는 것입니다. 또한 특정 레지스트리에 속한 매퍼만 구성하는 [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 메서드를 추가합니다.

  참고: [#5897](https://www.sqlalchemy.org/trac/ticket/5897)
- **[orm] [bug]**

  매핑된 클래스나 매핑된 클래스의 문자열 이름이 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")에 전달되는 경우에 대한 포괄적인 검사와 유익한 오류 메시지를 추가했습니다. 이는 명확한 메시지가 필요한 매우 흔한 오류입니다.

  추가로, [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수와 관련하여 매핑된 클래스와 그 테이블의 문자열 이름이 동일하면 이 매개변수를 해석할 때 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 우선하는 새 규칙을 클래스 레지스트리 해석에 추가했습니다. 다른 모든 경우에는 클래스와 테이블이 같은 이름을 공유하면 계속 클래스를 우선합니다.

  This change is also **backported** to: 1.3.21

  참고: [#5774](https://www.sqlalchemy.org/trac/ticket/5774)
- **[orm] [bug]**

  [`InstanceEvents.load()`](../orm/events.md#sqlalchemy.orm.InstanceEvents.load "sqlalchemy.orm.InstanceEvents.load")와 같은 ORM 이벤트의 `restore_load_context` 옵션에서, 이벤트 핸들러가 처음 설정된 후 매핑된 서브클래스로 플래그가 전달되지 않던 버그를 수정했습니다.

  This change is also **backported** to: 1.3.21

  참고: [#5737](https://www.sqlalchemy.org/trac/ticket/5737)
- **[orm] [bug] [regression]**

  [`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트 훅 안에서 SQL이 실행되면 새로운 “autobegin” 로직이 재진입(재귀) 상태에 빠질 수 있던, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 문제와 비슷한 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 문제를 수정했습니다.

  참고: [#5845](https://www.sqlalchemy.org/trac/ticket/5845)
- **[orm] [bug] [unitofwork]**

  위상 정렬이 이제 입력 집합의 정렬을 기준으로 결정적이 되도록 작업 단위의 위상 정렬 시스템을 개선했습니다. 입력 집합 자체도 이제 매퍼 수준에서 정렬되므로, 서로 의존하지 않는 매퍼/테이블 사이에서 영향을 받는 매퍼의 입력이 같으면 매번 같은 출력을 만들어야 합니다. 이는 행 잠금이 생성되도록 서로 관련 없는 여러 테이블을 UPDATE하는 플러시에서 관찰될 수 있는 교착 상태의 가능성을 더욱 줄입니다.

  참고: [#5735](https://www.sqlalchemy.org/trac/ticket/5735)
- **[orm] [bug]**

  [`Bundle.single_entity`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle.params.single_entity "sqlalchemy.orm.Bundle") 플래그가 설정되지 않았는데도 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")에 적용되던 회귀를 수정했습니다. 추가로, 이 플래그는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에서만 의미가 있고 2.0 스타일 실행에서는 의미가 없으므로 레거시입니다. 새 스타일 실행에서 사용하면 사용 중단 경고가 발생합니다.

  참고: [#5702](https://www.sqlalchemy.org/trac/ticket/5702)
- **[orm] [bug]**

  일반 셀렉터블을 대상으로 이름을 포함하여 [`aliased`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구조를 생성하면 assertionerror가 발생하던 회귀를 수정했습니다.

  참고: [#5750](https://www.sqlalchemy.org/trac/ticket/5750)
- **[orm] [bug]**

  Core 내의 람다 조건 시스템에 대한 수정과 관련하여, ORM 내에서 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능과 이와 함께 자주 사용되는 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 핸들러에 대해 다양한 수정을 구현했습니다 [ticket:5760]:

  - 주어진 엔터티나 기본 클래스가 하위 클래스 계층에 매핑되지 않은 믹스인을 포함하면 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 함수가 실패하던 문제를 수정했습니다 [ticket:5766]
  - [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능은 이제 ORM “refresh” 작업의 경우 무조건 비활성화됩니다. 여기에는 지연되거나 만료된 열 어트리뷰트의 로드뿐 아니라 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")와 같은 명시적 작업도 포함됩니다. 이러한 로드는 반드시 기본 키 식별을 기반으로 하므로 추가 WHERE 조건은 결코 적절하지 않습니다. [ticket:5762]
  - 특정 작업이 추가 조건을 더하지 말아야 하는 기본 키 기반 열 어트리뷰트 로드임을 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 핸들러에 알려 주는 새 어트리뷰트 [`ORMExecuteState.is_column_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_column_load "sqlalchemy.orm.ORMExecuteState.is_column_load")를 추가했습니다. 위에서 설명한 대로 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 함수는 이제 어떤 경우에도 이를 무시합니다. [ticket:5761]
  - 많은 지연 로딩과 모든 selectinload에서 [`ORMExecuteState.is_relationship_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_relationship_load "sqlalchemy.orm.ORMExecuteState.is_relationship_load") 어트리뷰트가 올바르게 설정되지 않던 문제를 수정했습니다. 이 플래그는 옵션을 문에 추가해야 하는지, 아니면 관계 로딩을 통해 이미 전파되었는지를 확인하는 데 필수적입니다. [ticket:5764]

  참고: [#5760](https://www.sqlalchemy.org/trac/ticket/5760), [#5761](https://www.sqlalchemy.org/trac/ticket/5761), [#5762](https://www.sqlalchemy.org/trac/ticket/5762), [#5764](https://www.sqlalchemy.org/trac/ticket/5764), [#5766](https://www.sqlalchemy.org/trac/ticket/5766)
- **[orm] [bug]**

  내부적으로 조정된 SQL 요소가 있는 쿼리(상속 시나리오에서 흔함)와 함께 [`Query.having()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.having "sqlalchemy.orm.Query.having")을 사용하면 잘못된 함수 호출로 인해 실패하던 1.4 회귀를 수정했습니다. esoh님이 풀 리퀘스트를 제공했습니다.

  참고: [#5781](https://www.sqlalchemy.org/trac/ticket/5781)
- **[orm] [bug]**

  오랫동안 게시되어 온 문서에 따라 `sqlalchemy.ext.compiles` 확장을 사용하여 사용자 정의 실행 가능 SQL 구조를 만드는 API가, 기본 클래스로 `Executable, ClauseElement`만 사용한 경우 더 이상 작동하지 않던 문제를 수정했습니다. [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용하려면 추가 클래스가 필요했습니다. 이제 그 추가 클래스가 필요하지 않도록 해결했습니다.
- **[orm] [bug] [regression]**

  잘못된 “assert primary_key” 문이, 테이블의 열이 실제 기본 키 제약 조건을 사용하는 것으로 보지 않고 대신 [`Mapper.primary_key`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper")를 사용하여 특정 열을 “기본”으로 지정하는 기본 키 생성 시퀀스를 방해하던 ORM 작업 단위 회귀를 수정했습니다.

  참고: [#5867](https://www.sqlalchemy.org/trac/ticket/5867)

### orm declarative

- **[orm] [declarative] [feature]**

  dataclasses.Field 객체의 “metadata” 딕셔너리에서 SQLAlchemy 열이나 매핑된 프로퍼티를 추출하는 대체 해석 방식을 Declarative에 추가했습니다. 이를 통해 완전한 선언적 매핑을 dataclass 필드와 결합할 수 있습니다.

  더 보기

  [선언적 스타일 필드로 기존 데이터클래스 매핑하기](../orm/dataclasses.md#orm-declarative-dataclasses-declarative-table)

  참고: [#5745](https://www.sqlalchemy.org/trac/ticket/5745)

### engine

- **[engine] [feature]**

  [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")와 같은 방언별 구조를 이제 명시적인 방언 객체를 지정하지 않고도 그 자리에서 문자열화할 수 있습니다. 이 구조들은 `str()`, `print()` 등으로 호출될 때 이를 문자열화하는 방법을 모르는 “default” 방언 대신 적절한 방언을 호출하도록 내부적으로 지시를 받습니다. 이 접근 방식은 [`AddConstraint`](../core/ddl.md#sqlalchemy.schema.AddConstraint "sqlalchemy.schema.AddConstraint")와 같은 일반 스키마 수준의 생성/삭제에도 적용되며, [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 객체처럼 그 안의 요소가 나타내는 방언에 맞추어 문자열화 방언을 조정합니다.
- **[engine] [feature]**

  새로운 실행 옵션 [`Connection.execution_options.logging_token`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options")을 추가했습니다. 이 옵션은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 문을 실행하면서 생성하는 로그 메시지에 메시지별 토큰을 추가합니다. 이 토큰은 로거 이름 자체의 일부가 아니므로(그 부분은 기존 [`create_engine.logging_name`](../core/engines.md#sqlalchemy.create_engine.params.logging_name "sqlalchemy.create_engine") 매개변수로 조정할 수 있습니다) 새 로거를 많이 만드는 부작용 없이 임시 연결 사용에 적합합니다. 이 옵션은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준에서 설정할 수 있습니다.

  더 보기

  [연결별 / 하위 엔진별 토큰 설정하기](../core/engines.md#dbengine-logging-tokens)

  참고: [#5911](https://www.sqlalchemy.org/trac/ticket/5911)
- **[engine] [bug] [sqlite]**

  [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 2.0 “future” 버전에서 `EngineEvents.begin()` 이벤트 훅 중에 SQL을 내보내면 autobegin으로 인해 재진입(재귀) 상황이 발생하던 버그를 수정했습니다. 이는 무엇보다도 세이브포인트와 serializable 격리 지원을 가능하게 하는, SQLite용으로 문서화된 레시피에 영향을 주었습니다.

  참고: [#5845](https://www.sqlalchemy.org/trac/ticket/5845)
- **[engine] [bug] [oracle] [postgresql]**

  [`TypeDecorator.get_dbapi_type()`](../core/custom_types.md#sqlalchemy.types.TypeDecorator.get_dbapi_type "sqlalchemy.types.TypeDecorator.get_dbapi_type") 메서드의 재정의를 포함하는 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 지원하도록 cx_Oracle, asyncpg, pg8000 방언이 의존하는 “setinputsizes” 로직을 조정했습니다.
- **[engine] [bug]**

  `sqlalchemy.future = true` 또는 `sqlalchemy.future = false`와 같은 키를 사용할 때 “true”와 “false” 값을 “불리언” 값으로 구성할 수 있도록, [`engine_from_config()`](../core/engines.md#sqlalchemy.engine_from_config "sqlalchemy.engine_from_config") 함수가 아는 단어 목록에 “future” 키워드를 추가했습니다.

### sql

- **[sql] [feature]**

  가장 많이 요청된 기능 중 하나인 “테이블 값 함수(table valued functions)” 지원을 PostgreSQL이 지원하는 추가 구문과 함께 구현했습니다. 테이블 값 함수는 값이나 행의 목록을 반환하는 SQL 함수로, PostgreSQL의 JSON 함수 영역에서 널리 사용되며 여기서 “테이블 값”은 흔히 “record” 데이터 타입이라고 불립니다. 테이블 값 함수는 Oracle과 SQL Server에서도 지원됩니다.

  추가된 기능은 다음과 같습니다.

  - SQL 함수에서 테이블과 유사한 셀렉터블 객체를 생성하는 [`FunctionElement.table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued") 수정자
  - SQL 함수를 이름 있는 테이블로 렌더링하는 [`TableValuedAlias`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias "sqlalchemy.sql.expression.TableValuedAlias") 구조
  - [`TableValuedAlias.render_derived()`](../core/selectable.md#sqlalchemy.sql.expression.TableValuedAlias.render_derived "sqlalchemy.sql.expression.TableValuedAlias.render_derived") 메서드를 사용하는, `json_to_recordset` 함수 등을 위해 열 이름과 때로는 데이터 타입을 포함하는 PostgreSQL의 특별한 “derived column” 구문 지원.
  - [`FunctionElement.table_valued.with_ordinality`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued.params.with_ordinality "sqlalchemy.sql.functions.FunctionElement.table_valued") 매개변수를 사용하는 PostgreSQL의 “WITH ORDINALITY” 구조 지원
  - PostgreSQL과 Oracle이 지원하는 구문인, 열 값 스칼라로서의 SQL 함수를 FROM으로 선택하는 기능을 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 메서드로 지원
  - [`FunctionElement.scalar_table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.scalar_table_valued "sqlalchemy.sql.functions.FunctionElement.scalar_table_valued") 메서드를 통해 FROM 절을 사용하지 않고 테이블 값 표현식에서 단일 열을 SELECT하는 방법.

  더 보기

  [테이블 값 함수](../tutorial/data_select.md#tutorial-functions-table-valued) - [SQLAlchemy 통합 튜토리얼](../tutorial/index.md#unified-tutorial)에 있음

  참고: [#3566](https://www.sqlalchemy.org/trac/ticket/3566)
- **[sql] [usecase]**

  이제 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")과 같은 “returning”을 여러 번 호출하여 RETURNING 절에 새 열을 추가하도록 연결할 수 있습니다.

  참고: [#5695](https://www.sqlalchemy.org/trac/ticket/5695)
- **[sql] [usecase]**

  [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")을 보완하는 [`Select.outerjoin_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin_from "sqlalchemy.sql.expression.Select.outerjoin_from") 메서드를 추가했습니다.
- **[sql] [usecase]**

  값이 명시적으로 전달되었든 생략되었든 `None`인 바운드 매개변수에 대해 NULL을 렌더링하도록 `Compiler`의 “literal_binds” 기능을 조정했습니다. 이전 오류 메시지 “bind parameter without a renderable value”는 제거되었으며, 값이 없거나 `None`이면 이제 모든 경우에 NULL이 렌더링됩니다. 이전에는 내부 리팩터링으로 인해 DML 문에서 NULL이 렌더링되기 시작했지만 명시적으로 테스트 범위에 포함되지는 않았는데, 이제는 포함됩니다.

  오류는 발생하지 않지만, 컨텍스트가 열 비교 안에 있고 연산자가 “IS”/”IS NOT”이 아니면 SQL 관점에서 일반적으로 유용하지 않다는 경고가 발생합니다.

  참고: [#5888](https://www.sqlalchemy.org/trac/ticket/5888)
- **[sql] [bug]**

  새로운 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드에서 현재 JOIN에 이어 연결할 때 올바른 상태를 보지 않아 “FROM a JOIN b <onclause> JOIN c <onclause>”가 아니라 “FROM a JOIN b <onclause>, b JOIN c <onclause>”와 같은 표현식을 만들던 문제를 수정했습니다.

  참고: [#5858](https://www.sqlalchemy.org/trac/ticket/5858)
- **[sql] [bug]**

  [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 일반 문자열을 전달하면 “SQLALCHEMY_WARN_20” 모드에서 사용 중단 경고가 발생합니다.

  참고: [#5754](https://www.sqlalchemy.org/trac/ticket/5754)
- **[sql] [bug] [orm]**

  [람다를 사용하여 문 생성 속도를 크게 높이기](../core/connections.md#engine-lambda-caching)에서 도입된 “람다 SQL” 기능에 대해 사용자 의견을 바탕으로 매우 다양한 수정을 구현했으며, 이 기능이 가장 두드러지게 사용되는 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능 내에서의 사용에 중점을 두었습니다 [ticket:5760]:

  - 람다의 클로저 변수에서 참조된 불리언 True/False 값이 실패를 일으키던 문제를 수정했습니다. [ticket:5763]
  - 바운드 값을 생성하는, 람다에 포함된 Python 함수에 대한 작동하지 않던 감지를 바로잡았습니다. 이 경우는 지원할 수 없을 가능성이 크므로 유익한 오류를 발생시키며, 함수는 람다 자체의 바깥에서 호출해야 합니다. 이 동작을 더 자세히 설명하는 새 문서를 추가했습니다. [ticket:5770]
  - 람다 시스템은 이제 기본적으로 람다의 클로저 변수 안에서 SQL이 아닌 요소를 사용하는 것을 완전히 거부합니다. 이때 오류는 두 가지 선택지를 제안합니다. SQL 매개변수가 아닌 클로저 변수를 명시적으로 무시하거나, 해시 값을 기준으로 캐시 키의 일부로 간주할 특정 값 집합을 지정하는 것입니다. 이는 람다 시스템이 람다의 클로저 안에 있는 임의의 객체를 캐싱에 적합하다고 가정하는 것을 확실히 막으면서, 기본적으로 이를 무시하는 것도 거부하여 객체의 상태가 일정하지 않아 생성되는 SQL 구조에 영향을 주는 경우를 방지합니다. 오류 메시지는 포괄적이며, 이 동작을 더 자세히 설명하는 새 문서를 추가했습니다. [ticket:5765]
  - [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal") 객체와 같은 SQL 요소의 리스트에 대한 `in_()` 표현식이 올바르게 처리되지 않던 예외적인 경우에 대한 지원을 수정했습니다. [ticket:5768]

  참고: [#5760](https://www.sqlalchemy.org/trac/ticket/5760), [#5763](https://www.sqlalchemy.org/trac/ticket/5763), [#5765](https://www.sqlalchemy.org/trac/ticket/5765), [#5768](https://www.sqlalchemy.org/trac/ticket/5768), [#5770](https://www.sqlalchemy.org/trac/ticket/5770)
- **[sql] [bug] [mysql] [postgresql] [sqlite]**

  이제 선택된 DML 메서드 집합(현재 모두 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구조의 일부)이 두 번째로 호출되면 유익한 오류 메시지가 발생합니다. 두 번째 호출은 이전 설정을 암묵적으로 취소하기 때문입니다. 변경된 메서드는 다음과 같습니다. [`on_conflict_do_update`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update"), [`on_conflict_do_nothing`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") (SQLite), [`on_conflict_do_update`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update"), [`on_conflict_do_nothing`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_nothing") (PostgreSQL), [`on_duplicate_key_update`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update") (MySQL)

  참고: [#5169](https://www.sqlalchemy.org/trac/ticket/5169)
- **[sql] [bug]**

  새로운 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구조에서 객체의 튜플을 전달하면, 예상되는 타입이 무엇인지 SQLAlchemy에 알려 주도록 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")에 직접 전달된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 활용하지 않고 값별 타입 감지로 대체되던 문제를 수정했습니다. 이는 enumeration과 numpy 문자열 같은 객체에서 문제로 이어졌는데, 예상되는 타입이 주어져 있으므로 실제로는 필요 없는 문제였습니다.

  참고: [#5785](https://www.sqlalchemy.org/trac/ticket/5785)
- **[sql] [bug]**

  객체의 `.bind` 어트리뷰트에 내부적으로 접근할 때, 특히 SQL 구조를 문자열화할 때 `RemovedIn20Warning`이 잘못 발생하던 문제를 수정했습니다.

  참고: [#5717](https://www.sqlalchemy.org/trac/ticket/5717)
- **[sql] [bug]**

  `Sequence`와 `Identity` 객체에서 `cycle=False`와 `order=False`를 `NO CYCLE`과 `NO ORDER`로 올바르게 렌더링합니다.

  참고: [#5722](https://www.sqlalchemy.org/trac/ticket/5722)
- **[sql]**

  [`Query.with_labels()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_labels "sqlalchemy.orm.Query.with_labels")와 `GenerativeSelect.apply_labels()`를 명시적인 게터와 세터인 [`GenerativeSelect.get_label_style()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.get_label_style "sqlalchemy.sql.expression.GenerativeSelect.get_label_style")과 [`GenerativeSelect.set_label_style()`](../core/selectable.md#sqlalchemy.sql.expression.GenerativeSelect.set_label_style "sqlalchemy.sql.expression.GenerativeSelect.set_label_style")로 대체하여, 지원되는 세 가지 레이블 스타일인 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY"), [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL"), [`SelectLabelStyle.LABEL_STYLE_NONE`](../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_NONE")을 수용합니다.

  또한 Core 및 “future 스타일” ORM 쿼리에서는 이제 `LABEL_STYLE_DISAMBIGUATE_ONLY`가 기본 레이블 스타일입니다. 이 스타일은 열 이름이 충돌하는 경우 레이블이 적용된다는 점에서 기존의 “레이블 없음” 스타일과 다릅니다. `LABEL_STYLE_NONE`에서는 어떤 경우에도 중복된 열 이름에 이름으로 접근할 수 없습니다.

  레이블 지정이 중요한 경우, 즉 서브쿼리의 `.c` 컬렉션이 모든 열을 모호함 없이 참조할 수 있어야 하는 경우에도, 이제 `LABEL_STYLE_DISAMBIGUATE_ONLY`의 동작은 이 동작이 관련된 Core와 ORM 전반의 모든 SQLAlchemy 기능에 충분합니다. SQLAlchemy 1.0부터 결과 집합 행은 보통 위치에 따라 열 구조와 맞추어집니다.

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하는 레거시 ORM 쿼리에서는 `LABEL_STYLE_TABLENAME_PLUS_COL`이 적용하는 테이블 이름과 열 이름을 합친 레이블 스타일이 계속 사용되므로, 기존 테스트 스위트와 로깅 기능의 동작은 기본적으로 바뀌지 않습니다.

  참고: [#4757](https://www.sqlalchemy.org/trac/ticket/4757)

### schema

- **[schema] [feature]**

  [`sqlalchemy.dialects.mysql.INTEGER`](../dialects/mysql.md#sqlalchemy.dialects.mysql.INTEGER "sqlalchemy.dialects.mysql.INTEGER")와 같은 방언별 타입을 “가장 잘 맞는” 일반 SQLAlchemy 타입(이 경우 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer"))으로 매핑하는 [`TypeEngine.as_generic()`](../core/type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic")을 추가했습니다. Andrew Hannigan님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [데이터베이스에 독립적인 타입으로 리플렉션하기](../core/reflection.md#metadata-reflection-dbagnostic-types) - 사용 예시

  참고: [#5659](https://www.sqlalchemy.org/trac/ticket/5659)
- **[schema] [usecase]**

  [`DDLEvents.column_reflect()`](../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트를 이제 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체에 적용할 수 있으며, 이 경우 해당 컬렉션에 속한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 적용됩니다.

  더 보기

  [`DDLEvents.column_reflect()`](../core/events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect")

  [리플렉션된 테이블의 열 이름 지정 방식 자동화하기](../orm/declarative_tables.md#mapper-automated-reflection-schemes) - ORM 매핑 문서

  [열 정의 가로채기](../orm/extensions/automap.md#automap-intercepting-columns) - [Automap](../orm/extensions/automap.md#automap-toplevel) 문서

  참고: [#5712](https://www.sqlalchemy.org/trac/ticket/5712)
- **[schema] [usecase]**

  [`CreateTable`](../core/ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable"), [`DropTable`](../core/ddl.md#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable"), [`CreateIndex`](../core/ddl.md#sqlalchemy.schema.CreateIndex "sqlalchemy.schema.CreateIndex"), [`DropIndex`](../core/ddl.md#sqlalchemy.schema.DropIndex "sqlalchemy.schema.DropIndex") 구조에 [`CreateTable.if_not_exists`](../core/ddl.md#sqlalchemy.schema.CreateTable.params.if_not_exists "sqlalchemy.schema.CreateTable"), [`CreateIndex.if_not_exists`](../core/ddl.md#sqlalchemy.schema.CreateIndex.params.if_not_exists "sqlalchemy.schema.CreateIndex"), [`DropTable.if_exists`](../core/ddl.md#sqlalchemy.schema.DropTable.params.if_exists "sqlalchemy.schema.DropTable"), [`DropIndex.if_exists`](../core/ddl.md#sqlalchemy.schema.DropIndex.params.if_exists "sqlalchemy.schema.DropIndex") 매개변수를 추가했습니다. 이를 사용하면 CREATE/DROP에 “IF NOT EXISTS” / “IF EXISTS” DDL이 추가됩니다. 이 구문은 모든 데이터베이스에서 허용되는 것이 아니며, 단일 DDL 문의 범위에는 비슷하게 호환되는 대체 수단이 없으므로 이를 지원하지 않는 데이터베이스에서는 작업이 실패합니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#2843](https://www.sqlalchemy.org/trac/ticket/2843)
- **[schema] [changed]**

  [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구조가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 적용될 때, `Column.primary_key` 매개변수가 `True`로 설정된 경우와 비슷하게 `Column.nullable` 값의 기본값이 자동으로 `False`가 되도록 동작을 변경했습니다. 이는 `IDENTITY`가 `NOT NULL`을 의미하는, 이를 지원하는 모든 데이터베이스의 기본 동작과 일치합니다. PostgreSQL 백엔드는 `IDENTITY` 열에 `NULL`을 추가하는 것을 지원하는 유일한 백엔드이며, 여기서는 `Column.nullable` 매개변수에 `True` 값을 함께 전달하여 이를 지원합니다.

  참고: [#5775](https://www.sqlalchemy.org/trac/ticket/5775)

### asyncio

- **[asyncio] [usecase]**

  [`AsyncEngine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine"), [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection"), [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 객체를 Python `==` 또는 `!=`로 비교할 수 있으며, 이때 주어진 두 객체는 프록시하는 “sync” 객체를 기준으로 비교됩니다. 이는 특히 [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")에서 여러 [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction") 인스턴스가 같은 동기 [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")을 프록시하여 실제로는 동등한 경우가 있으므로 유용합니다. [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")은 이를 만든 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 다른 방식으로 상태를 갖추어 연결되지 않으므로, [`AsyncConnection.get_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.get_transaction "sqlalchemy.ext.asyncio.AsyncConnection.get_transaction") 메서드는 현재 매번 새로운 프록시 [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환합니다.
- **[asyncio] [bug]**

  SQLAlchemy에서 Python asyncio 지원을 제공하는 greenlet 통합을 조정하여, 0.4.17보다 높은 `greenlet` 버전에서 Python `contextvars`(Python 3.7에서 도입됨)의 처리를 수용하도록 했습니다. greenlet 0.4.17 버전은 하위 호환되지 않는 방식으로 contextvars의 자동 처리를 추가했습니다. 저희는 greenlet 작성자들과 협의하여 0.4.17 이후 버전에 이를 위한 권장 API를 추가했으며, 이제 SQLAlchemy의 greenlet 통합이 이를 지원합니다. 0.4.17 이전의 greenlet 버전에는 동작 변경이 필요하지 않으며, 0.4.17 버전 자체는 의존성에서 차단됩니다.

  참고: [#5615](https://www.sqlalchemy.org/trac/ticket/5615)
- **[asyncio] [bug]**

  [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 전달하여 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 생성하는 기능인 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 “연결 바인딩”을 구현했습니다. 이전에는 이 사용 사례가 구현되지 않아 연결을 전달하면 연관된 엔진을 사용했습니다. 이로써 “세션을 외부 트랜잭션에 참여시키기” 사용 사례가 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")에서 올바르게 동작하지 않던 문제가 수정됩니다. 추가로 [`AsyncConnection.in_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.in_transaction "sqlalchemy.ext.asyncio.AsyncConnection.in_transaction"), [`AsyncConnection.in_nested_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.in_nested_transaction "sqlalchemy.ext.asyncio.AsyncConnection.in_nested_transaction"), [`AsyncConnection.get_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.get_transaction "sqlalchemy.ext.asyncio.AsyncConnection.get_transaction"), [`AsyncConnection.get_nested_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.get_nested_transaction "sqlalchemy.ext.asyncio.AsyncConnection.get_nested_transaction") 메서드와 [`AsyncConnection.info`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.info "sqlalchemy.ext.asyncio.AsyncConnection.info") 어트리뷰트를 추가했습니다.

  참고: [#5811](https://www.sqlalchemy.org/trac/ticket/5811)
- **[asyncio] [bug]**

  asyncio 연결 풀에서 [`TimeoutError`](../core/exceptions.md#sqlalchemy.exc.TimeoutError "sqlalchemy.exc.TimeoutError")가 아니라 `asyncio.TimeoutError`가 발생하던 버그를 수정했습니다. 또한 비동기 엔진을 사용할 때 0으로 설정된 [`create_engine.pool_timeout`](../core/engines.md#sqlalchemy.create_engine.params.pool_timeout "sqlalchemy.create_engine") 매개변수를 바로잡았습니다. 이전에는 일반 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")의 동작처럼 즉시 타임아웃되지 않고 타임아웃을 무시한 채 블로킹되었습니다.

  참고: [#5827](https://www.sqlalchemy.org/trac/ticket/5827)
- **[asyncio] [bug] [pool]**

  asyncio 엔진을 사용할 때, 명시적으로 닫히거나 풀에 반환되지 않은 풀링된 연결의 추적 객체가 가비지 컬렉션되면 연결 풀은 이제 그 연결을 분리하고 폐기하며, 연결이 제대로 닫히지 않았다는 경고를 내보냅니다. 이 작업은 Python gc 파이널라이저 중에 일어나 이벤트 루프 밖에서 수행되는 경우가 많으므로, 트랜잭션 롤백이나 연결 닫기를 포함하여 연결에서 어떤 IO 작업을 실행하는 것도 안전하지 않습니다.

  비동기 dpapi에서 기본적으로 사용되는 `AsyncAdaptedQueue`는 잘못되었을 수 있는 이벤트 루프에 큐를 바인딩하지 않도록 처음 사용될 때만 큐를 인스턴스화해야 합니다.

  참고: [#5823](https://www.sqlalchemy.org/trac/ticket/5823)
- **[asyncio]**

  SQLAlchemy 비동기 모드는 이제 asyncio와 호환되지 않는 [DBAPI](../glossary.md#term-DBAPI)가 사용되면 이를 감지하여 유익한 오류를 발생시킵니다. 비동기 SQLAlchemy에서 표준 `DBAPI`를 사용하면 여느 동기 호출처럼 블로킹되어 실행 중인 asyncio 루프를 중단시킵니다.

### postgresql

- **[postgresql] [usecase]**

  이 제약 조건에서 연산자 클래스 지정을 지원하기 위해 [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 객체에 새 매개변수 [`ExcludeConstraint.ops`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint.params.ops "sqlalchemy.dialects.postgresql.ExcludeConstraint")를 추가했습니다. Alon Menczer님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.3.21

  참고: [#5604](https://www.sqlalchemy.org/trac/ticket/5604)
- **[postgresql] [usecase]**

  asyncpg 방언의 DBAPI 적응 계층에 읽기/쓰기 `.autocommit` 어트리뷰트를 추가했습니다. 이는 DBAPI 연결에서 “autocommit”을 직접 사용해야 하는 DBAPI별 방식으로 작업할 때, psycopg2와 pg8000 양쪽에서 동작하는 것과 같은 `.autocommit` 어트리뷰트를 사용할 수 있도록 하기 위한 것입니다.
- **[postgresql] [changed]**

  psycopg2 DBAPI는 Python 3에서 무조건 Unicode를 사용하므로, Python 3에서 psycopg2 방언이 `use_native_unicode=False` 플래그를 실제로는 아무 효과 없이 조용히 통과시키던 문제를 수정했습니다. 이제 Python 3에서 이를 사용하면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. Python 2에 대한 테스트 지원을 추가했습니다.
- **[postgresql] [performance]**

  asyncpg PreparedStatement 객체를 연결별로 캐시하여 asyncpg 방언의 성능을 향상시켰습니다. 풀링된 연결 집합에서 같은 문을 활용하는 테스트 사례에서는 10-20%의 속도 개선을 제공하는 것으로 보입니다. 캐시 크기는 조정할 수 있으며 비활성화할 수도 있습니다.

  더 보기

  [준비된 문 캐시](../dialects/postgresql.md#asyncpg-prepared-statement-cache)
- **[postgresql] [bug] [mysql]**

  1.3.2에서 PostgreSQL 방언에 도입되고 1.3.18에서 MySQL 방언의 기능에도 복사된 회귀를 수정했습니다. [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update")의 인수로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 같이 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 아닌 구조를 사용하면 PostgreSQL이나 MySQL 컴파일러 안에서 올바르게 처리되지 못했습니다.

  This change is also **backported** to: 1.3.21

  참고: [#5729](https://www.sqlalchemy.org/trac/ticket/5729)
- **[postgresql] [bug]**

  서버 버전 정보가 8.2 미만으로 감지되어도 초기화 시 “show standard_conforming_strings” 쿼리가 내보내지던 작은 회귀를 수정했습니다. 이전에는 서버 버전 8.2 이상에서만 실행되었습니다. 이 쿼리는 이 값보다 오래된 PG 서버 버전을 보고하는 Amazon Redshift에서 실패합니다.

  참고: [#5698](https://www.sqlalchemy.org/trac/ticket/5698)
- **[postgresql] [bug]**

  [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")와 [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 메서드에 전달하는 `set_` 딕셔너리의 키로, 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `.c` 컬렉션에 있는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 일치하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 ORM 계측 어트리뷰트를 지원하도록 했습니다. 이전에는 문자열 열 이름만 예상되었으며, 열 표현식은 테이블 외부 표현식으로 간주되어 경고와 함께 전체가 렌더링되었습니다.

  참고: [#5722](https://www.sqlalchemy.org/trac/ticket/5722)
- **[postgresql] [bug] [asyncio]**

  asyncpg 방언에서 “commit” 중의 실패(또는 가능성은 더 낮지만 “rollback” 중의 실패)가 전체 트랜잭션을 취소해야 하는 버그를 수정했습니다. 더 이상 롤백을 내보낼 수 없습니다. 이전에는 asyncpg가 거부하므로 성공할 수 없는 롤백을 연결이 계속 기다렸습니다.

  참고: [#5824](https://www.sqlalchemy.org/trac/ticket/5824)

### mysql

- **[mysql] [feature]**

  asyncio SQLAlchemy 확장을 사용할 때의 aiomysql 드라이버 지원을 추가했습니다.

  더 보기

  [aiomysql](../dialects/mysql.md#aiomysql)

  참고: [#5747](https://www.sqlalchemy.org/trac/ticket/5747)
- **[mysql] [bug] [reflection]**

  MariaDB에서만, 값에 소수점이 포함된 서버 기본값이 올바르게 리플렉션되지 않아 리플렉션된 테이블에 서버 기본값이 아예 없게 되던 문제를 수정했습니다.

  This change is also **backported** to: 1.3.21

  참고: [#5744](https://www.sqlalchemy.org/trac/ticket/5744)

### sqlite

- **[sqlite] [usecase]**

  SQLite용 INSERT… ON CONFLICT 절을 구현했습니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [INSERT…ON CONFLICT(업서트)](../dialects/sqlite.md#sqlite-on-conflict-insert)

  참고: [#4010](https://www.sqlalchemy.org/trac/ticket/4010)
- **[sqlite] [bug]**

  sqlite를 사용할 때 `Column.regexp_match()` 메서드가 사용하는 연산으로 python `re.match()` 대신 `re.search()`를 사용합니다. 이는 다른 데이터베이스의 정규 표현식 동작 및 잘 알려진 SQLite 플러그인의 동작과 일치합니다.

  참고: [#5699](https://www.sqlalchemy.org/trac/ticket/5699)

### mssql

- **[mssql] [bug] [datatypes] [mysql]**

  `Comparator.as_float()` 메서드를 사용하여 JSON 문자열에서 부동소수점 및/또는 십진수 값을 추출할 때, JSON 문자열 안의 숫자 값에 유효 자릿수가 많은 경우의 십진수 정확도와 동작을 개선했습니다. 이전에는 유효 자릿수가 많은 값을 MySQL 백엔드가 잘라 내고, SQL Server 백엔드는 유효 자릿수가 부족한 DECIMAL 캐스트로 인해 예외를 발생시켰습니다. 이제 두 백엔드 모두 부동소수점 값의 유효 자릿수를 하드코딩하지 않는 FLOAT 호환 방식을 사용합니다. 정밀 숫자를 위해 정밀도와 스케일 인수를 받는 새 메서드 `Comparator.as_numeric()`을 추가했으며, DBAPI가 지원하는 경우(pysqlite를 제외한 전부) 부동소수점 변환 없이 값을 Python `Decimal` 객체로 반환합니다.

  참고: [#5788](https://www.sqlalchemy.org/trac/ticket/5788)

### oracle

- **[oracle] [bug]**

  Oracle의 격리 수준 지원을 구현한 [#5755](https://www.sqlalchemy.org/trac/ticket/5755)로 인해 발생한 회귀를 수정했습니다. 많은 Oracle 계정에 실제로 `v$transaction` 뷰를 쿼리할 권한이 없다는 보고가 있어, 데이터베이스 연결 시 실패하면 정상적으로 대체하도록 이 기능을 변경했습니다. 이 경우 방언은 SQLAlchemy 1.3.21 이전과 같이 “READ COMMITTED”를 기본 격리 수준으로 가정합니다. 그러나 이 제한이 있는 Oracle 데이터베이스는 사용자가 현재 격리 수준을 읽는 것을 명시적으로 허용하지 않으므로, [`Connection.get_isolation_level()`](../core/connections.md#sqlalchemy.engine.Connection.get_isolation_level "sqlalchemy.engine.Connection.get_isolation_level") 메서드를 명시적으로 사용하면 이제 반드시 예외가 발생해야 합니다.

  This change is also **backported** to: 1.3.22

  참고: [#5784](https://www.sqlalchemy.org/trac/ticket/5784)
- **[oracle] [bug]**

  기초적인 수준의 Oracle 2단계 트랜잭션은 이제 더 이상 사용 중단 상태가 아닙니다. cx_Oracle 개발자들의 지원을 받아 몇 가지 제한이 있는 기본적인 xid + begin/prepare 지원을 제공할 수 있으며, 이는 곧 나올 cx_Oracle 릴리스에서 더 완전하게 동작할 것입니다. 2단계 “복구”는 현재 지원되지 않습니다.

  참고: [#5884](https://www.sqlalchemy.org/trac/ticket/5884)
- **[oracle] [bug]**

  Oracle 방언은 이제 Oracle에서 세션 로컬 스키마 이름이 변경되는 경우를 수용하기 위해, 기본 스키마 이름을 가져올 때 `SELECT USER FROM DUAL` 대신 `select sys_context( 'userenv', 'current_schema' ) from dual`을 사용합니다.

  참고: [#5716](https://www.sqlalchemy.org/trac/ticket/5716)

### tests

- **[tests] [usecase] [pool]**

  문서를 개선하고 1초 미만의 풀 타임아웃에 대한 테스트를 추가했습니다. Jordan Pittier님이 풀 리퀘스트를 제공했습니다.

  참고: [#5582](https://www.sqlalchemy.org/trac/ticket/5582)

### misc

- **[usecase] [pool]**

  엔진 연결 루틴의 내부 메커니즘을 변경하여, `PoolEvents.connect()` 핸들러에 대한 사용자 정의 이벤트 핸들러를 `insert=True`로 설정하면 방언별 초기화가 시작되기 **전에** 확실히 호출되는 이벤트 핸들러를 실행할 수 있음이 이제 보장됩니다. 특히 기본 스키마 이름 감지와 같은 작업이 수행될 때 중요합니다. 이전에는 대부분의 경우에 그렇게 되었지만 무조건은 아니었습니다. on-connect 이벤트 안에서 “기본 스키마 이름”을 설정하는 방법을 보여 주는 새 예제를 스키마 문서에 추가합니다.

  참고: [#5497](https://www.sqlalchemy.org/trac/ticket/5497), [#5708](https://www.sqlalchemy.org/trac/ticket/5708)
- **[bug] [reflection]**

  관련 테이블이 리플렉션될 때, 현재 사용 중단된 `autoload` 매개변수가 리플렉션 루틴 안에서 내부적으로 호출되던 버그를 수정했습니다.

  참고: [#5684](https://www.sqlalchemy.org/trac/ticket/5684)
- **[bug] [pool]**

  키워드(특히 `insert=True`)와 함께 지정한 연결 풀 이벤트가 이벤트를 설정할 때 사라지던 회귀를 수정했습니다. 이로 인해 방언 수준의 이벤트보다 먼저 발생해야 하는 시작 이벤트가 올바르게 동작하지 못했습니다.

  참고: [#5708](https://www.sqlalchemy.org/trac/ticket/5708)
- **[bug] [pool] [pypy]**

  pypy에서 체크아웃된 연결이 닫히지 않고 범위를 벗어나면, 가비지 컬렉션 시 연결 풀이 연결을 풀에 반환하거나 다른 방식으로 마무리하지 않던 문제를 수정했습니다. 이는 weakref 파이널라이저가 함께 가비지 컬렉션되는 다른 객체에 관련된 경우 이를 호출하지 않는 pypy의 GC 동작 차이로 인한 오래된 문제입니다. 이제 관련 레코드에 대한 강한 참조를 유지하여, weakref가 작동할 수 있는 강하게 참조된 “기반”을 갖도록 합니다.

  참고: [#5842](https://www.sqlalchemy.org/trac/ticket/5842)

## 1.4.0b1

릴리스: November 2, 2020

### general

- **[general] [change]**

  ”python setup.py test”는 Pypa에서 사용 중단되었으므로 더 이상 테스트 러너가 아닙니다. 기본 테스트 실행에는 인수 없이 “tox”를 사용하세요.

  참고: [#4789](https://www.sqlalchemy.org/trac/ticket/4789)
- **[general] [bug]**

  서로 의존하는 모듈을 교차 임포트하는 데 사용되는 내부 규칙을 리팩터링하여, 함수와 메서드의 검사된 인수가 더 이상 수정되지 않도록 했습니다. 이를 통해 pylint, Pycharm, 다른 코드 린터 같은 도구와 향후 추가될 가상의 pep-484 구현이 함수 호출에서 인수가 누락된 것으로 보지 않게 되어 올바르게 작동할 수 있습니다. 새로운 접근 방식은 더 단순하고 성능도 더 좋습니다.

  더 보기

  [코드 린터가 올바르게 작동할 수 있도록 내부 임포트 규칙을 수정함](migration_14.md#change-4656)

  참고: [#4656](https://www.sqlalchemy.org/trac/ticket/4656), [#4689](https://www.sqlalchemy.org/trac/ticket/4689)

### platform

- **[platform] [change]**

  setuptools 엔트리 포인트를 스캔할 때 pkg_resources 대신 `importlib_metadata` 라이브러리를 사용합니다. importlib_metadata는 Python 3.8부터 포함된 작은 라이브러리이므로, 3.8보다 오래된 Python 버전에서는 호환성 라이브러리가 의존성으로 설치됩니다.

  참고: [#5400](https://www.sqlalchemy.org/trac/ticket/5400)
- **[platform] [change]**

  대부분의 패키지 메타데이터에 setup.cfg를 사용하도록 설치를 현대화했습니다.

  참고: [#5404](https://www.sqlalchemy.org/trac/ticket/5404)
- **[platform] [removed]**

  EOL에 도달한 python 3.4 및 3.5 지원을 중단했습니다. SQLAlchemy 1.4 시리즈에는 python 2.7 또는 3.6+가 필요합니다.

  더 보기

  [Python 3.6이 최소 Python 3 버전이며 Python 2.7은 계속 지원됨](migration_14.md#change-5634)

  참고: [#5634](https://www.sqlalchemy.org/trac/ticket/5634)
- **[platform] [removed]**

  Jython 및 zxJDBC 지원과 관련된 모든 방언 코드를 제거했습니다. Jython은 여러 해 동안 SQLAlchemy에서 지원되지 않았으며 현재의 zxJDBC 코드는 전혀 작동하지 않을 것으로 예상됩니다. 지금은 공간만 차지하고 문서에 나타나 혼란을 더할 뿐입니다. 현재 Jython은 릴리스에서 Python 2.7 지원을 달성했지만 Python 3은 그렇지 않은 것으로 보입니다. Jython을 다시 지원하게 된다면 Python 3 버전의 Jython을 대상으로 하는 형태여야 하며, 여러 백엔드를 위한 다양한 zxJDBC 스텁은 서드파티 방언으로 구현되어야 합니다.

  참고: [#5094](https://www.sqlalchemy.org/trac/ticket/5094)

### orm

- **[orm] [feature]**

  ORM은 이제 이전에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용할 때만 가능했던 쿼리를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조를 직접 사용하여 생성할 수 있습니다. ORM “플러그인”이 Core [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 안에 자리 잡을 수 있는 새 시스템을 통해, 이전에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 안에 있던 쿼리 구축 로직의 대부분이 이제 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 컴파일 수준 확장 안에서 이루어집니다. [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구조에도 비슷한 변경이 이루어졌습니다. [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용하여 이 구조들을 호출하면 이제 이 메서드 안에서 ORM 관련 작업을 수행합니다. [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 경우 반환되는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 이제 ORM 수준의 엔터티와 결과가 포함됩니다.

  더 보기

  [ORM Query가 내부적으로 select, update, delete와 통합되고 2.0 스타일 실행을 사용할 수 있음](migration_14.md#change-5159)

  참고: [#5159](https://www.sqlalchemy.org/trac/ticket/5159)
- **[orm] [feature]**

  쿼리에서 관계 어트리뷰트가 생성하는 ON 절에 임의의 조건을 추가하는 기능을 추가했습니다. 이는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 같은 메서드와 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 같은 로더 옵션에 적용됩니다. 추가로, 이 옵션의 “전역” 버전을 사용하면 쿼리 전체에서 특정 엔터티에 제한 조건을 전역으로 적용할 수 있습니다.

  더 보기

  [로더 옵션에 기준 추가하기](../orm/queryguide/relationships.md#loader-option-criteria)

  [전역 WHERE / ON 기준 추가하기](../orm/session_events.md#do-orm-execute-global-criteria)

  [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")

  참고: [#4472](https://www.sqlalchemy.org/trac/ticket/4472)
- **[orm] [feature]**

  ORM Declarative 시스템은 이제 `sqlalchemy.orm` 아래의 새 임포트 공간 및 새로운 종류의 매핑과 함께 ORM 자체에 통합되었습니다. 기본 클래스를 사용하지 않는 데코레이터 기반 매핑, 관계를 위해 선언적 클래스 레지스트리에 접근할 수 있는 고전 스타일 mapper() 호출, 그리고 `dataclasses`와 `attrs` 같은 서드파티 클래스 어트리뷰트 시스템과 Declarative의 완전한 통합이 이제 지원됩니다.

  더 보기

  [Declarative가 새 기능과 함께 ORM에 통합됨](migration_14.md#change-5508)

  [선언적, 명령형 매핑에서 Python Dataclasses, attrs 지원](migration_14.md#change-5027)

  참고: [#5508](https://www.sqlalchemy.org/trac/ticket/5508)
- **[orm] [feature]**

  매퍼에 구성되거나 쿼리 옵션을 통해 구성된 조인 로딩, SELECT IN 로딩 등의 즉시 로더는 이제 만료된 객체를 새로 고치는 동안 호출됩니다. selectinload와 subqueryload의 경우 추가 로딩이 단일 객체만을 위한 것이므로, 지연 로딩이 내보내는 단일 부모 쿼리와 비슷한 “immediateload” 방식을 이러한 경우에 사용합니다.

  더 보기

  [즉시 로더가 만료 해제 작업 중에 실행됨](migration_14.md#change-1763)

  참고: [#1763](https://www.sqlalchemy.org/trac/ticket/1763)
- **[orm] [feature]**

  Python `dataclasses` 데코레이터를 사용하여 정의된 Python 클래스의 직접 매핑 지원을 추가했습니다. Václav Klusák님이 풀 리퀘스트를 제공했습니다. 이 새 기능은 `dataclasses`와 `attrs` 같은 시스템을 위한 Declarative 수준의 새 지원에 통합됩니다.

  더 보기

  [선언적, 명령형 매핑에서 Python Dataclasses, attrs 지원](migration_14.md#change-5027)

  [Declarative가 새 기능과 함께 ORM에 통합됨](migration_14.md#change-5508)

  참고: [#5027](https://www.sqlalchemy.org/trac/ticket/5027)
- **[orm] [feature]**

  [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")와 [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")의 [`defer.raiseload`](../orm/queryguide/columns.md#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") 매개변수를 통해 ORM 매핑 열을 위한 “raiseload” 기능을 추가했습니다. 이는 관계로 매핑된 어트리뷰트에 대해 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션이 하는 것과 비슷한 동작을 열 표현식으로 매핑된 어트리뷰트에 제공합니다. 이 변경에는 만료와 관련된 지연 열의 일부 동작 변경도 포함됩니다. 자세한 내용은 마이그레이션 노트를 참조하세요.

  더 보기

  [열에 대한 Raiseload](migration_14.md#change-4826)

  참고: [#4826](https://www.sqlalchemy.org/trac/ticket/4826)
- **[orm] [usecase]**

  synchronize_session=”evaluate”에 대해 ORM 대량 업데이트 및 삭제 안에서 수행되는 평가기가 이제 IN과 NOT IN 연산자를 지원합니다. 튜플 IN도 지원됩니다.

  참고: [#1653](https://www.sqlalchemy.org/trac/ticket/1653)
- **[orm] [usecase]**

  관계들이 같은 열에 쓸 때 서로 충돌하는지 추적하는 로직을 향상시켜, 서로 간에 “backref”가 있어야 하는 두 관계의 단순한 경우를 포함하도록 했습니다. 즉 두 관계가 viewonly가 아니고, back_populates로 연결되어 있지 않으며, 상속하는 형제/재정의 관계도 아니면서 같은 외래 키 열을 채우게 되는 경우, 매퍼 구성 시점에 충돌이 발생할 수 있다는 경고가 발생합니다. 그러한 중첩된 영속성 구성을 피할 수 없는 매우 드문 경우에 맞도록 새 매개변수 [`relationship.overlaps`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.overlaps "sqlalchemy.orm.relationship")를 추가합니다.

  참고: [#5171](https://www.sqlalchemy.org/trac/ticket/5171)
- **[orm] [usecase]**

  이전부터 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드와 [2.0 style](../glossary.md#term-2.0-style) 실행을 위한 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 및 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 구조를 통해 사용할 수 있던 ORM 대량 업데이트 및 삭제 작업은, 이제 요청된 특정 하위 타입을 가리키는 행으로 문을 제한하기 위해 단일 테이블 상속 판별자에 필요한 추가 WHERE 조건을 자동으로 처리합니다. 새로운 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 구조도 대량 업데이트/삭제 작업과 함께 지원됩니다.

  참고: [#3903](https://www.sqlalchemy.org/trac/ticket/3903), [#5018](https://www.sqlalchemy.org/trac/ticket/5018)
- **[orm] [usecase]**

  관계의 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship") 플래그를 업데이트하여, `viewonly=True` 관계에서 암묵적으로 `False`가 되어 동기화 이벤트를 방지하도록 했습니다.

  더 보기

  [viewonly 관계는 backref를 동기화하지 않음](migration_14.md#change-5237-14)

  참고: [#5237](https://www.sqlalchemy.org/trac/ticket/5237)
- **[orm] [change]**

  플러시되는 대기 중 객체의 식별자가 식별 맵에 이미 존재하는 상황을 조정하여, [`FlushError`](../orm/exceptions.md#sqlalchemy.orm.exc.FlushError "sqlalchemy.orm.exc.FlushError")를 던지는 대신 경고를 내보내도록 했습니다. 이는 기존 객체가 식별 맵에 아직 없는 것과 같은 방식으로 플러시가 진행되어 대신 [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")를 발생시키도록 하기 위한 것입니다. 이는 테이블에 행이 이미 존재하는지 확인하는 수단으로 [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")를 사용하는 방식에 도움이 됩니다.

  더 보기

  [“New instance conflicts with existing identity” 오류가 이제 경고임](migration_14.md#change-4662)

  참고: [#4662](https://www.sqlalchemy.org/trac/ticket/4662)
- **[orm] [change] [sql]**

  일부 Core 및 ORM 쿼리 객체는 이제 Python 연산 작업의 훨씬 많은 부분을 생성 시점이 아니라 컴파일 단계에서 수행합니다. 이는 문 구조에서 도출된 캐시 키를 기반으로 컴파일된 문 구조의 캐싱을 제공할, 앞으로 나올 캐싱 모델을 지원하기 위한 것입니다. 문 구조 자체는 사용될 때마다 Python 코드에서 새로 생성될 것으로 예상됩니다. 이는 이 객체들의 내부 상태가 이전과 같지 않을 수 있으며, 다양한 종류의 인수 유효성 검사에 대한 오류 발생 시나리오 중 전부는 아니지만 일부가 문 생성 시점이 아니라 컴파일 / 실행 단계에서 일어난다는 것을 의미합니다. 전체 내용은 아래에 링크된 마이그레이션 노트를 참조하세요.

  더 보기

  [이제 많은 Core 및 ORM 문 객체가 구성과 유효성 검사의 상당 부분을 컴파일 단계에서 수행함](migration_14.md#change-deferred-construction)
- **[orm] [change]**

  새로운 [2.0 style](../glossary.md#term-2.0-style)의 ORM 쿼리에서는 클라이언트 측에서 행의 중복을 자동으로 제거하는 기능이 꺼집니다. 이는 명확성과 성능을 모두 개선합니다. 그러나 컬렉션에 조인 즉시 로딩을 사용할 때는 조인이 사용되어 컬렉션의 각 요소마다 기본 엔터티가 중복되므로 클라이언트 측의 행 중복 제거가 일반적으로 필요합니다. 이제 이 중복 제거는 수동으로 활성화해야 하며, 새로운 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 수정자를 사용하여 달성할 수 있습니다. 조용한 실패를 피하기 위해, ORM은 2.0 스타일 ORM 쿼리의 결과가 조인 로딩 컬렉션을 활용하는 경우 이 메서드를 호출할 것을 명시적으로 요구합니다. 어쨌든 컬렉션의 즉시 로딩에는 더 새로운 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 전략이 더 나을 가능성이 큽니다.

  더 보기

  [ORM 행의 중복이 기본적으로 제거되지 않음](migration_20.md#joinedload-not-uniqued)

  참고: [#4395](https://www.sqlalchemy.org/trac/ticket/4395)
- **[orm] [change]**

  ORM은 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조를 암묵적으로 서브쿼리로 강제 변환하도록 요청받으면 경고합니다. 이는 `Query.select_entity_from()` 및 [`Query.select_from()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.select_from "sqlalchemy.orm.Query.select_from") 메서드와 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수 같은 곳에서 일어납니다. [`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")([`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 생성하는 것)나 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 이러한 함수 및 다른 함수에 직접 전달되면, ORM은 일반적으로 [`SelectBase.alias()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드(이제 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드로 대체됨)를 자동으로 호출하여 이를 서브쿼리로 강제 변환합니다. 자세한 내용은 아래에 링크된 마이그레이션 노트를 참조하세요.

  더 보기

  [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](migration_14.md#change-4617)

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[orm] [change]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 반환하는 “KeyedTuple” 클래스는 이제 KeyedTuple과 같은 방식으로 동작하는 Core [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스로 대체되었습니다. SQLAlchemy 2.0에서는 Core와 ORM 모두 같은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 사용하여 결과 행을 반환합니다. 그 전까지 Core는 “RowProxy”가 사용하던 이전의 매핑/튜플 혼합 동작을 유지하는 하위 호환성 클래스 `LegacyRow`를 사용합니다.

  더 보기

  [Query가 반환하는 “KeyedTuple” 객체가 Row로 교체됨](migration_14.md#change-4710-orm)

  참고: [#4710](https://www.sqlalchemy.org/trac/ticket/4710)
- **[orm] [performance]**

  대량 업데이트 및 삭제 메서드인 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update")와 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete"), 그리고 그에 대응하는 2.0 스타일 구조는 이제 “fetch” 전략이 사용되고 사용 중인 백엔드가 RETURNING을 지원하는 경우, 영향을 받는 기본 키 식별자 목록을 가져오기 위해 별도의 SELECT를 내보내는 대신 RETURNING을 사용합니다. 추가로, “fetch” 전략은 일반적인 경우 업데이트된 어트리뷰트를 만료시키지 않고, 객체를 새로 고칠 필요가 없도록 “evaluate” 전략과 같은 방식으로 업데이트된 값을 직접 적용합니다. “evaluate” 전략도 Python에서 평가할 수 없는 SQL 표현식으로 업데이트된 어트리뷰트는 만료시키는 방식으로 대체합니다.

  더 보기

  [ORM 대량 업데이트 및 삭제가 가능한 경우 “fetch” 전략에 RETURNING을 사용함](migration_14.md#change-orm-update-returning-14)
- **[orm] [performance] [postgresql]**

  [#5401](https://www.sqlalchemy.org/trac/ticket/5401)에서 이루어진 Core의 향상을 통해 ORM 플러시 과정 안에서 psycopg2 `execute_values()` 확장 지원을 구현했습니다. 이 확장은 INSERT 문을 함께 묶는 전략으로 사용되며, 이제 여러 매개변수 집합에서 RETURNING을 사용하여 기본 키 값을 배치로 되돌려받을 수도 있습니다. 이를 통해 ORM이 PostgreSQL을 위해 내보내는 거의 모든 INSERT 문을 배치로, 또한 `execute_values()` 확장을 통해 제출할 수 있으며, 이 확장은 이 특정 백엔드에서 일반 executemany()보다 다섯 배 빠른 것으로 측정됩니다.

  더 보기

  [psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함](migration_14.md#change-5263)

  참고: [#5263](https://www.sqlalchemy.org/trac/ticket/5263)
- **[orm] [bug]**

  SELECT할 기존 서브쿼리를 제공하기 위해 `Query.select_entity_from()`이나 비슷한 기법을 함께 사용하는, 매핑된 상속 서브클래스에 대한 쿼리는 이제 주어진 서브쿼리가 해당 서브클래스에 대응하지 않는 엔터티, 즉 같은 계층의 형제나 슈퍼클래스를 반환하면 오류를 발생시킵니다. 이전에는 이러한 엔터티가 오류 없이 반환되었습니다. 추가로, 상속 매핑이 단일 상속 매핑인 경우 이 오류를 피하려면 주어진 서브쿼리가 다형성 판별자 열에 대해 적절한 필터링을 적용해야 합니다. 이전에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 이 조건을 바깥 쿼리에 추가했지만, 이는 다른 종류의 엔터티도 반환하는 일부 쿼리를 방해합니다.

  더 보기

  [사용자 정의 쿼리를 사용하여 상속 매핑을 쿼리할 때의 더 엄격한 동작](migration_14.md#change-5122)

  참고: [#5122](https://www.sqlalchemy.org/trac/ticket/5122)
- **[orm] [bug]**

  내부 어트리뷰트 기호 NO_VALUE와 NEVER_SET을 통합했습니다. 이 두 기호 사이에는 미묘하고 문서화되지 않은 방식으로 구분되던 몇몇 코드 경로를 제외하면 의미 있는 차이가 없었으며, 그 코드 경로들도 수정했습니다.

  참고: [#4696](https://www.sqlalchemy.org/trac/ticket/4696)
- **[orm] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조를 대상으로 하는 매퍼에 지정된 버전 관리 열에서 version_id_col 자체가 기저 테이블을 대상으로 하는 경우, 값이 플러시에 의해 로컬에 유지되더라도 접근할 때 추가 로드가 발생하던 버그를 수정했습니다. 실제 수정은 [#4617](https://www.sqlalchemy.org/trac/ticket/4617)의 변경에 따른 결과입니다. [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체에 더 이상 `.c` 어트리뷰트가 없으므로, 매퍼가 알 수 없는 열 값이 존재한다고 혼동하지 않기 때문입니다.

  참고: [#4194](https://www.sqlalchemy.org/trac/ticket/4194)
- **[orm] [bug]**

  인스턴스가 매핑되지 않은 객체이면 이제 [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")에 대해 `UnmappedInstanceError`가 발생합니다. 이전에는 `AttributeError`가 발생했습니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#3858](https://www.sqlalchemy.org/trac/ticket/3858)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 더 이상 생성 직후나 이전 트랜잭션이 닫힌 직후에 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 즉시 시작하지 않습니다. 대신 이제 “autobegin” 로직이 다음에 필요할 때 새 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")을 시작합니다. 이는 닫힌 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 참조 순환을 제거하고, 흔히 즉시 폐기되는 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체의 생성으로 발생하는 오버헤드를 제거하기 위한 것입니다. 이 변경은 [`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 훅의 동작에 영향을 줍니다. 이 이벤트는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 생성되거나 이전 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 닫힐 때마다가 아니라, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음으로 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")을 필요로 할 때 발생합니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 데이터베이스 자체와의 상호작용은 영향을 받지 않습니다.

  더 보기

  [Session이 새로운 “autobegin” 동작을 제공함](migration_14.md#change-5074)

  참고: [#5074](https://www.sqlalchemy.org/trac/ticket/5074)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 단일 바인드가 아니라 매핑된 클래스에 대한 바인드 딕셔너리를 사용하고 있고, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 궁극적으로 [`Query.subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.subquery "sqlalchemy.orm.Query.subquery")와 같은 메서드에서 생성된 Core 문을 대상으로 하는 경우를 돕기 위해, ORM 쿼리 컨텍스트에 새로운 엔터티 대상 지정 기능을 추가했습니다. 처음에는 깊은 탐색으로 구현되었으나, 현재 접근 방식은 통합된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조를 활용하여 구조의 일부인 첫 번째 매퍼를 추적합니다.

  참고: [#4829](https://www.sqlalchemy.org/trac/ticket/4829)
- **[orm] [bug] [inheritance]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")에서 `selectable`과 `flat` 매개변수가 모두 True로 설정되면 이제 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다. 셀렉터블 이름은 이미 별칭이 지정되어 있는데 flat=True를 적용하면 셀렉터블 이름이 익명 이름으로 재정의되어 이전에는 코드가 깨졌을 것입니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#4212](https://www.sqlalchemy.org/trac/ticket/4212)
- **[orm] [bug]**

  ”with_polymorphic”의 사용과 함께 특정 만료 해제 시나리오에서, 더 비용이 크고 곧 사용 중단될 형태의 결과 열 조회로 대체되던 다형성 로딩 내부의 문제를 수정했습니다.

  참고: [#4718](https://www.sqlalchemy.org/trac/ticket/4718)
- **[orm] [bug]**

  viewonly=True도 설정하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 영속성 관련 “cascade” 설정이 있으면 오류가 발생합니다. 이제 viewonly도 설정된 경우 “cascade” 설정의 기본값은 영속성과 관련 없는 설정뿐입니다. 이는 1.3에서 이 설정이 경고를 내보내도록 변경된 [#4993](https://www.sqlalchemy.org/trac/ticket/4993)의 연속입니다.

  더 보기

  [viewonly=True에서 영속성 관련 캐스케이드 작업이 허용되지 않음](migration_14.md#change-4994)

  참고: [#4994](https://www.sqlalchemy.org/trac/ticket/4994)
- **[orm] [bug]**

  같은 기본 클래스가 기본 상속 목록에 여러 번 나타날 때 문제를 일으키지 않도록 선언적 상속 스캔을 개선했습니다.

  참고: [#4699](https://www.sqlalchemy.org/trac/ticket/4699)
- **[orm] [bug]**

  version_id_col이 기저 테이블을 대상으로 하는 매핑된 셀렉터블에 대해 구성된 카운터에서, 이전 값이 만료된 경우 명시적 version_id를 할당하면 실패하던 ORM 버전 관리 기능의 버그를 수정했습니다. 이는 매핑된 어트리뷰트가 active_history=True로 구성되지 않았기 때문이었습니다.

  참고: [#4195](https://www.sqlalchemy.org/trac/ticket/4195)
- **[orm] [bug]**

  판별자 열은 null이 아니어야 하므로, 이제 기본 키가 있지만 판별자 열이 NULL인 다형성 인스턴스의 행을 ORM이 로드하면 예외가 발생합니다.

  참고: [#4836](https://www.sqlalchemy.org/trac/ticket/4836)
- **[orm] [bug]**

  새로 생성된 객체의 컬렉션 지향 어트리뷰트에 접근해도 더 이상 `__dict__`가 변경되지 않지만, 언제나 그랬던 것처럼 여전히 빈 컬렉션을 반환합니다. 이를 통해 컬렉션 지향 어트리뷰트가, `None`을 반환하면서 역시 `__dict__`를 변경하지 않는 스칼라 어트리뷰트와 일관되게 동작할 수 있습니다. 컬렉션이 변경되는 경우를 처리하기 위해, 처음 생성된 후에는 매번 같은 빈 컬렉션이 반환되며, 컬렉션이 변경되면(예: 항목이 덧붙여지거나 추가되는 등) `__dict__`로 옮겨집니다. 이로써 ORM 내에서 읽기 전용 어트리뷰트 접근 시의 마지막 변경 부작용이 제거됩니다.

  더 보기

  [임시(transient) 객체에서 초기화되지 않은 컬렉션 어트리뷰트에 접근해도 더 이상 __dict__를 변경하지 않음](migration_14.md#change-4519)

  참고: [#4519](https://www.sqlalchemy.org/trac/ticket/4519)
- **[orm] [bug]**

  만료된 어트리뷰트 목록에 [`Session.expire()`](../orm/session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 또는 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드를 사용하여 명시적으로 만료되거나 새로 고쳐진 어트리뷰트가 하나 이상 포함되어 있으면, 만료된 객체를 새로 고칠 때 이제 자동 플러시가 발생합니다. 이는 자동 플러시가 바람직하지 않은 많은 경우에 일어날 수 있는 일반적인 어트리뷰트 만료 해제와, 어트리뷰트를 명시적으로 만료시키거나 새로 고치며 이 어트리뷰트가 세션 안의 플러시해야 하는 다른 대기 중 상태에 의존할 수 있는 경우 사이에서 중간 지점을 찾으려는 시도입니다. 두 메서드에는 이제 기본값이 True인 새 플래그 [`Session.expire.autoflush`](../orm/session_api.md#sqlalchemy.orm.Session.expire.params.autoflush "sqlalchemy.orm.Session.expire")와 [`Session.refresh.autoflush`](../orm/session_api.md#sqlalchemy.orm.Session.refresh.params.autoflush "sqlalchemy.orm.Session.refresh")도 추가되었습니다. False로 설정하면 해당 어트리뷰트의 만료 해제 시 일어나는 자동 플러시가 비활성화됩니다.

  참고: [#5226](https://www.sqlalchemy.org/trac/ticket/5226)
- **[orm] [bug]**

  [`relationship.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 플래그의 동작은 2.0에서 반대로 바뀌어 무조건 `False`로 설정되며, backref가 정방향 할당에서 역방향 할당으로 save-update 작업을 연쇄 적용하지 않게 됩니다. 매개변수가 기본값 `True`로 남아 있으면 그러한 연쇄 작업이 실제로 일어나는 시점에 2.0 사용 중단 경고가 발생합니다. 새 동작은 언제나처럼 특정 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 플래그를 `False`로 설정하여 사용할 수 있으며, 더 일반적으로는 [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그를 True로 설정하여 전체에 적용할 수 있습니다.

  더 보기

  [cascade_backrefs 동작이 사용 중단되어 2.0에서 제거될 예정임](migration_14.md#change-5150)

  참고: [#5150](https://www.sqlalchemy.org/trac/ticket/5150)
- **[orm] [deprecated]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 동적 관계 로더가 사용하는 “슬라이스 인덱스” 기능은 SQLAlchemy 2.0에서 더 이상 음수 인덱스를 받지 않습니다. 이러한 작업은 효율적으로 동작하지 않으며 전체 컬렉션을 로드하는데, 이는 의외이면서 바람직하지도 않습니다. 1.4에서는 [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그가 설정되어 있지 않으면 경고하고, 설정되어 있으면 IndexError를 발생시킵니다.

  참고: [#5606](https://www.sqlalchemy.org/trac/ticket/5606)
- **[orm] [deprecated]**

  [`QueryContext`](../orm/internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")를 전달하지 않고 [`Query.instances()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.instances "sqlalchemy.orm.Query.instances") 메서드를 호출하는 것은 사용 중단되었습니다. 원래 사용 사례는 선택할 엔터티와 DBAPI 커서 객체만 주어졌을 때 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 ORM 객체를 산출할 수 있다는 것이었습니다. 그러나 이것이 올바르게 동작하려면 매핑된 열 표현식에서 도출된 SQLAlchemy `ResultProxy`에서 전달되는 필수 메타데이터가 있어야 하며, 이는 원래 [`QueryContext`](../orm/internals.md#sqlalchemy.orm.QueryContext "sqlalchemy.orm.QueryContext")에서 옵니다. 임의의 SELECT 문에서 ORM 결과를 가져오려면 [`Query.from_statement()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.from_statement "sqlalchemy.orm.Query.from_statement") 메서드를 사용해야 합니다.

  참고: [#4719](https://www.sqlalchemy.org/trac/ticket/4719)
- **[orm] [deprecated]**

  [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 같은 ORM 작업에서 관계 이름을 나타내기 위해 문자열을 사용하는 것과, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 로더 옵션에서 모든 ORM 어트리뷰트 이름에 문자열을 사용하는 것은 사용 중단되었으며 SQLAlchemy 2.0에서 제거됩니다. 대신 클래스에 바인딩된 어트리뷰트를 전달해야 합니다. 이는 주어진 메서드에 훨씬 더 나은 구체성을 제공하고, `of_type()`과 같은 수정자를 사용할 수 있게 하며, 내부 복잡성을 줄입니다.

  추가로, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 `aliased`와 `from_joinpoint` 매개변수도 사용 중단되었습니다. 이제 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구조가 매우 큰 유연성과 기능을 제공하므로 이를 직접 사용해야 합니다.

  더 보기

  [ORM Query - 관계에 대한 조인/로딩에 문자열이 아닌 어트리뷰트 사용](migration_20.md#migration-20-orm-query-join-strings)

  [ORM Query - join(…, aliased=True), from_joinpoint 제거](migration_20.md#migration-20-query-join-options)

  참고: [#4705](https://www.sqlalchemy.org/trac/ticket/4705), [#5202](https://www.sqlalchemy.org/trac/ticket/5202)
- **[orm] [deprecated]**

  ORDER BY 절의 열을 열 절에 자동으로 추가하는 [`Query.distinct()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.distinct "sqlalchemy.orm.Query.distinct")의 로직을 사용 중단했습니다. 이는 2.0에서 제거됩니다.

  더 보기

  [추가 열과 함께 DISTINCT를 사용하지만 엔터티만 선택하기](migration_20.md#migration-20-query-distinct)

  참고: [#5134](https://www.sqlalchemy.org/trac/ticket/5134)
- **[orm] [deprecated]**

  [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind") 메서드로 전달될 키워드 인수를 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 메서드에 전달하는 것은 사용 중단되었습니다. 대신 새로운 [`Session.execute.bind_arguments`](../orm/session_api.md#sqlalchemy.orm.Session.execute.params.bind_arguments "sqlalchemy.orm.Session.execute") 딕셔너리를 전달해야 합니다.

  참고: [#5573](https://www.sqlalchemy.org/trac/ticket/5573)
- **[orm] [deprecated]**

  `eagerload()`와 `relation()`은 오래된 별칭이었으며 이제 사용 중단되었습니다. 각각 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하세요.

  참고: [#5192](https://www.sqlalchemy.org/trac/ticket/5192)
- **[orm] [removed]**

  MapperExtension, SessionExtension, PoolListener, ConnectionProxy, AttributeExtension을 포함하여 오래전에 사용 중단된 모든 “확장” 클래스를 제거했습니다. 이 클래스들은 버전 0.7부터 사용 중단되었으며 오래전에 이벤트 리스너 시스템으로 대체되었습니다.

  참고: [#4638](https://www.sqlalchemy.org/trac/ticket/4638)
- **[orm] [removed]**

  사용 중단된 로더 옵션 `joinedload_all`, `subqueryload_all`, `lazyload_all`, `selectinload_all`을 제거합니다. 그 대신 메서드 체이닝을 사용하는 일반 버전을 사용해야 합니다.

  참고: [#4642](https://www.sqlalchemy.org/trac/ticket/4642)
- **[orm] [removed]**

  사용 중단된 함수 `comparable_property`를 제거합니다. [`hybrid`](../orm/extensions/hybrid.md#module-sqlalchemy.ext.hybrid "sqlalchemy.ext.hybrid") 확장을 참조하세요. 이로써 선언적 확장의 `comparable_using` 함수도 제거됩니다.

  사용 중단된 함수 `compile_mappers`를 제거합니다. [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")를 사용하세요

  사용 중단된 메서드 `collection.linker`를 제거합니다. [`AttributeEvents.init_collection()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.init_collection "sqlalchemy.orm.AttributeEvents.init_collection")과 [`AttributeEvents.dispose_collection()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.dispose_collection "sqlalchemy.orm.AttributeEvents.dispose_collection") 이벤트 핸들러를 참조하세요.

  사용 중단된 메서드 `Session.prune`과 매개변수 `Session.weak_identity_map`을 제거합니다. 강한 식별 참조를 유지하는 이벤트 기반 접근 방식은 [Session의 참조 동작](../orm/session_state_management.md#session-referencing-behavior)의 레시피를 참조하세요. 이 변경으로 `StrongInstanceDict` 클래스도 제거됩니다.

  사용 중단된 매개변수 `mapper.order_by`를 제거합니다. 결과 집합의 순서를 결정하려면 [`Query.order_by()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.order_by "sqlalchemy.orm.Query.order_by")를 사용하세요.

  사용 중단된 매개변수 `Session._enable_transaction_accounting`을 제거합니다.

  사용 중단된 매개변수 `Session.is_modified.passive`를 제거합니다.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)

### engine

- **[engine] [feature]**

  이전 `ResultProxy` 객체를 대체하는 완전히 새로운 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 구현했습니다. Core에 구현된 서브클래스 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")는 이전 `ResultProxy`와 호환되는 호출 인터페이스를 갖추고 있으며, 추가로 이제 같은 모델로 통합된 Core 결과 집합과 ORM 결과 집합에 모두 적용할 수 있는 매우 많은 새 기능을 더합니다. [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")에는 열 선택 및 재배열, 개선된 fetchmany 패턴, 중복 제거와 같은 기능과, 메모리 내 구조에서도 데이터베이스 결과를 만드는 데 사용할 수 있는 다양한 구현이 포함됩니다.

  더 보기

  [새로운 Result 객체](migration_14.md#change-result-14-core)

  참고: [#4395](https://www.sqlalchemy.org/trac/ticket/4395), [#4959](https://www.sqlalchemy.org/trac/ticket/4959), [#5087](https://www.sqlalchemy.org/trac/ticket/5087)
- **[engine] [feature] [orm]**

  SQLAlchemy는 이제 포함된 [asyncio 확장](../orm/extensions/asyncio.md#asyncio-toplevel)을 사용하여 Core와 ORM 모두에서 Python asyncio를 지원합니다. 이 확장은 [greenlet](https://greenlet.readthedocs.io/en/latest/) 라이브러리를 활용하여 SQLAlchemy의 동기 지향 내부를 조정함으로써, 궁극적으로 asyncio 데이터베이스 어댑터와 상호작용하는 asyncio 인터페이스를 이제 실현할 수 있게 합니다. 현재 지원되는 유일한 드라이버는 PostgreSQL용 [asyncpg](../dialects/postgresql.md#dialect-postgresql-asyncpg) 드라이버입니다.

  더 보기

  [Core 및 ORM의 비동기 IO 지원](migration_14.md#change-3414)

  참고: [#3414](https://www.sqlalchemy.org/trac/ticket/3414)
- **[engine] [feature] [alchemy2]**

  SQLAlchemy 2와의 상위 호환성을 활성화하는 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 매개변수를 구현했습니다. 이는 SQLAlchemy 2와의 상위 호환성을 위해 사용됩니다. 이 엔진은 autobegin과 함께 항상 트랜잭션을 사용하는 동작을 특징으로 합니다.

  더 보기

  [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)

  참고: [#4644](https://www.sqlalchemy.org/trac/ticket/4644)
- **[engine] [feature] [pyodbc]**

  방언이 해당 DBAPI에 적합한 방식으로 cursor.setinputsizes()를 호출할 수 있는 개별 훅을 가질 수 있게 하여, “setinputsizes()” 방언 훅 집합을 임의의 DBAPI에 대해 올바르게 확장할 수 있도록 다시 작업했습니다. 특히 이는 cx_Oracle과 근본적으로 다른 pyodbc의 사용 방식을 지원하기 위한 것입니다. pyodbc 지원을 추가했습니다.

  참고: [#5649](https://www.sqlalchemy.org/trac/ticket/5649)
- **[engine] [feature]**

  정의된 모든 시퀀스를 반환하는 새 리플렉션 메서드 [`Inspector.get_sequence_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_sequence_names "sqlalchemy.engine.reflection.Inspector.get_sequence_names")와 특정 시퀀스가 존재하는지 확인하는 [`Inspector.has_sequence()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_sequence "sqlalchemy.engine.reflection.Inspector.has_sequence")를 추가했습니다. 이 메서드에 대한 지원은 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 지원하는 백엔드인 PostgreSQL, Oracle, MariaDB >= 10.3에 추가되었습니다.

  참고: [#2056](https://www.sqlalchemy.org/trac/ticket/2056)
- **[engine] [feature]**

  [`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table") 매개변수는 이제 이전과 같이 모든 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 받을 뿐 아니라 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체도 직접 받습니다.

  참고: [#4755](https://www.sqlalchemy.org/trac/ticket/4755)
- **[engine] [change]**

  `RowProxy` 클래스는 더 이상 “프록시” 객체가 아니며, 대신 생성 시 후처리된 DBAPI 행 튜플의 내용으로 직접 채워집니다. 이제 이름은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")이며, 특히 C 코드의 형식에 영향을 주는 Python 수준 값 처리기의 메커니즘을 단순화하여 DBAPI 행이 미리 결과 튜플로 처리됩니다. `ResultProxy`가 반환하는 객체는 이제 매핑/튜플 혼합 동작을 유지하는 `LegacyRow` 서브클래스이지만, 기본 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스는 이제 이름 있는 튜플처럼 더 완전하게 동작합니다.

  더 보기

  [RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](migration_14.md#change-4710-core)

  참고: [#4710](https://www.sqlalchemy.org/trac/ticket/4710)
- **[engine] [change] [performance] [py3k]**

  Python 3에서 실행할 때 방언 시작 시 실행되는 “unicode 반환” 검사를 비활성화했습니다. 이 검사는 현재 DBAPI가 VARCHAR 및 NVARCHAR 데이터 타입에 대해 Python Unicode를 반환하는지 Py2K 문자열을 반환하는지 그 동작을 테스트하기 위해 여러 해 동안 수행되었습니다. Python 2에서는 이 검사가 여전히 기본적으로 수행되지만, 동작을 테스트하는 메커니즘은 Python 2 지원도 제거되는 SQLAlchemy 2.0에서 제거됩니다.

  이 로직은 필요했을 때 매우 효과적이었지만, 이제 Python 3이 표준이므로 모든 DBAPI는 문자 데이터 타입에 대해 Python 3 문자열을 반환할 것으로 예상됩니다. 드물게 서드파티 DBAPI가 이를 지원하지 않는 경우에도 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 안의 변환 로직을 여전히 사용할 수 있습니다. 서드파티 방언은 방언 수준 플래그 `returns_unicode_strings`를 `String.RETURNS_CONDITIONAL` 또는 `String.RETURNS_BYTES` 중 하나로 설정하여 이를 초기 방언 플래그에서 지정할 수 있으며, 둘 다 Python 3에서도 Unicode 변환을 활성화합니다.

  참고: [#5315](https://www.sqlalchemy.org/trac/ticket/5315)
- **[engine] [performance]**

  풀의 “pre-ping” 기능을 다듬어 같은 체크아웃 작업에서 방금 열린 DBAPI 연결에 대해서는 호출되지 않도록 했습니다. pre ping은 풀에 체크인된 후 다시 체크아웃되는 DBAPI 연결에만 적용됩니다.

  참고: [#4524](https://www.sqlalchemy.org/trac/ticket/4524)
- **[engine] [bug]**

  특정 스키마 이름을 받기 위한 SQL 문의 처리가 컴파일 단계가 아니라 문의 실행 단계에서 일어나도록 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 기능을 개정했습니다. 이는 문이 효율적으로 캐시되도록 지원하기 위한 것입니다. 이전에는 특정 실행에서 문에 렌더링되는 현재 스키마가 캐시 키 자체의 일부로 간주되었습니다. 즉 수백 개의 스키마에 대해 실행하면 캐시 키도 수백 개가 되어 캐시 성능이 크게 떨어졌습니다. 새로운 동작에서는 [#4645](https://www.sqlalchemy.org/trac/ticket/4645), [#4808](https://www.sqlalchemy.org/trac/ticket/4808)의 일부로 1.4에 추가된 “컴파일 후” 렌더링과 비슷한 방식으로 렌더링이 이루어집니다.

  참고: [#5004](https://www.sqlalchemy.org/trac/ticket/5004)
- **[engine] [bug]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 이제 가장 바깥쪽 트랜잭션이 명시적으로 롤백될 때까지 롤백된 트랜잭션을 지우지 않습니다. 이는 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 오랫동안 가지고 있던 것과 본질적으로 같은 동작으로, DBAPI 수준의 트랜잭션이 이미 롤백되었더라도 트랜잭션이 논리적으로 지워지려면 둘러싸는 모든 트랜잭션에서 `.rollback()`을 명시적으로 호출해야 합니다. 새로운 동작은 테스트 스위트가 ORM 범위 안에서 트랜잭션을 롤백하지만, 트랜잭션의 범위를 외부에서 제어하려는 테스트 하네스는 새 트랜잭션이 암묵적으로 시작될 것을 예상하지 않는 “ORM 롤백 테스트 스위트” 패턴과 같은 상황에 도움이 됩니다.

  더 보기

  [서브트랜잭션에 따라 연결 수준 트랜잭션이 이제 비활성 상태가 될 수 있음](migration_14.md#change-4712)

  참고: [#4712](https://www.sqlalchemy.org/trac/ticket/4712)
- **[engine] [bug]**

  첫 연결에서 [`Dialect.on_connect()`](../core/internals.md#sqlalchemy.engine.Dialect.on_connect "sqlalchemy.engine.Dialect.on_connect")가 두 번 호출되지 않도록 방언 초기화 과정을 조정했습니다. 먼저 이 훅이 호출되고, 그 연결이 해당 방언의 첫 연결이면 [`Dialect.initialize()`](../core/internals.md#sqlalchemy.engine.Dialect.initialize "sqlalchemy.engine.Dialect.initialize")가 호출된 다음, 더 이상 이벤트가 호출되지 않습니다. 이로써 디버깅하기 매우 어려운 상황을 만들 수 있는 “on_connect” 함수의 두 번 호출이 제거됩니다.

  참고: [#5497](https://www.sqlalchemy.org/trac/ticket/5497)
- **[engine] [deprecated]**

  [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 불변인 이름 있는 튜플입니다. URL 객체를 수정하려면 [`URL.set()`](../core/engines.md#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set") 메서드를 사용하여 새 URL 객체를 생성하세요.

  더 보기

  [URL 객체가 이제 불변임](migration_14.md#change-5526) - 마이그레이션에 대한 참고 사항

  참고: [#5526](https://www.sqlalchemy.org/trac/ticket/5526)
- **[engine] [deprecated]**

  [`MetaData.bind`](../core/metadata.md#sqlalchemy.schema.MetaData.params.bind "sqlalchemy.schema.MetaData") 인수와 “바인딩된 메타데이터”라는 전체 개념은 SQLAlchemy 1.4에서 사용 중단되었으며 SQLAlchemy 2.0에서 제거됩니다. [SQLAlchemy 2.0 사용 중단 모드](migration_14.md#deprecation-20-mode)를 사용 중일 때 이 매개변수와 관련 함수는 이제 `RemovedIn20Warning`을 내보냅니다.

  더 보기

  [“암시적” 실행과 “연결 없는” 실행, “바인딩된 메타데이터” 제거](migration_20.md#migration-20-implicit-execution)

  참고: [#4634](https://www.sqlalchemy.org/trac/ticket/4634)
- **[engine] [deprecated]**

  엔진 전체에 적용되는 `server_side_cursors` 매개변수는 사용 중단되었으며 향후 릴리스에서 제거됩니다. 버퍼링되지 않은 커서에는 실행별로 [`Connection.execution_options.stream_results`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.stream_results "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 사용해야 합니다.
- **[engine] [deprecated]**

  `Connection.connect()` 메서드는, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 아무 동작도 하지 않는 “.close()” 메서드를 가진 새 연결로 복사하는 “연결 분기” 개념과 함께 사용 중단되었습니다. 이 패턴은 역시 2.0에서 제거되는 “연결 없는 실행” 개념을 중심으로 한 것입니다.

  참고: [#5131](https://www.sqlalchemy.org/trac/ticket/5131)
- **[engine] [deprecated]**

  [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `case_sensitive` 플래그는 사용 중단되었습니다. 이 플래그는 이전의 일치 방식에 대한 하위 호환성을 제공하면서 대소문자를 구분하는 열 일치를 기본으로 허용하기 위한, 결과 행 객체 전환의 일부였습니다. 행에 대한 모든 문자열 접근은 다른 Python 매핑과 마찬가지로 대소문자를 구분한다고 가정해야 합니다.

  참고: [#4878](https://www.sqlalchemy.org/trac/ticket/4878)
- **[engine] [deprecated]**

  연결에서 DML 또는 DDL 문을 내보낼 때 일어나는 COMMIT인 “암묵적 자동 커밋”은 사용 중단되었으며 SQLAlchemy 2.0에 포함되지 않습니다. 자동 커밋이 적용되면 호출 코드가 명시적 트랜잭션을 사용하도록 조정할 수 있게 2.0 스타일 경고가 발생합니다.

  이 변경의 일환으로, [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")과 같은 DDL 메서드를 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대해 사용하면 아직 시작되지 않은 경우 BEGIN 블록 안에서 작업을 실행합니다.

  더 보기

  [SQLAlchemy 2.0 사용 중단 모드](migration_14.md#deprecation-20-mode)

  참고: [#4846](https://www.sqlalchemy.org/trac/ticket/4846)
- **[engine] [deprecated]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 선택되는 SQL 셀렉터블의 일부가 아닐 때, 즉 이름으로만 일치할 때 결과 집합 행 조회의 키로 그 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용할 수 있던 동작을 사용 중단했습니다. 이제 이 경우 사용 중단 경고가 발생합니다. [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구조와 관련된 것을 비롯한 여러 ORM 사용 사례를 개선하여 대부분의 경우 이 대체 로직을 피하도록 했습니다.

  참고: [#4877](https://www.sqlalchemy.org/trac/ticket/4877)
- **[engine] [deprecated]**

  `Engine.run_callable()`, `Engine.transaction()`, `Engine.table_names()`, `Engine.has_table()`을 포함하여 남아 있는 엔진 수준의 인트로스펙션 및 유틸리티 메서드를 사용 중단했습니다. 유틸리티 메서드는 현대적인 컨텍스트 관리자 패턴으로 대체되며, 테이블 인트로스펙션 작업에는 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체가 적합합니다.

  참고: [#4755](https://www.sqlalchemy.org/trac/ticket/4755)
- **[engine] [removed]**

  [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 및 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 클래스에서 사용 중단된 메서드 `get_primary_keys`를 제거합니다. [`Dialect.get_pk_constraint()`](../core/internals.md#sqlalchemy.engine.Dialect.get_pk_constraint "sqlalchemy.engine.Dialect.get_pk_constraint")와 `Inspector.get_primary_keys()` 메서드를 참조하세요.

  사용 중단된 이벤트 `dbapi_error`와 메서드 `ConnectionEvents.dbapi_error`를 제거합니다. `ConnectionEvents.handle_error()` 이벤트를 참조하세요. 이 변경으로 어트리뷰트 `ExecutionContext.is_disconnect`와 `ExecutionContext.exception`도 제거됩니다.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)
- **[engine] [removed]**

  내부 방언 메서드 `Dialect.reflecttable`을 제거했습니다. 이 메서드는 이미 외부 방언이 사용해서는 안 되는 것으로 문서화되어 있었으며, 서드파티 방언을 검토한 결과 이를 사용하는 방언은 발견되지 않았습니다. 추가로 비공개 `Engine._run_visitor` 메서드도 제거합니다.

  참고: [#4755](https://www.sqlalchemy.org/trac/ticket/4755)
- **[engine] [removed]**

  오래전에 사용 중단된 `Inspector.get_table_names.order_by` 매개변수를 제거했습니다.

  참고: [#4755](https://www.sqlalchemy.org/trac/ticket/4755)
- **[engine] [renamed]**

  `Inspector.reflecttable()`의 이름을 [`Inspector.reflect_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.reflect_table "sqlalchemy.engine.reflection.Inspector.reflect_table")로 변경했습니다.

  참고: [#5244](https://www.sqlalchemy.org/trac/ticket/5244)

### sql

- **[sql] [feature]**

  SQL 컴파일러에 내장 기능으로 “from 린팅”을 추가했습니다. 이를 통해 컴파일러는 특정 SELECT 문에 있는 모든 FROM 절의 그래프를, 이 FROM 절들을 서로 연결하는 WHERE 또는 JOIN 절의 조건으로 이어서 유지할 수 있습니다. 두 FROM 절 사이에 경로가 없으면 쿼리가 카테시안 곱을 만들고 있을 수 있다는 경고가 발생합니다. Core 표현식 언어와 ORM은 쿼리의 어떤 부분이든 특정 FROM 절을 참조하면 그 절이 자동으로 추가되는 “암묵적 FROM” 모델을 기반으로 하므로 이런 일이 의도치 않게 일어나기 쉬우며, 새 기능이 이 문제에 도움이 되기를 바랍니다.

  더 보기

  [내장 FROM 린팅이 SELECT 문의 잠재적 카테시안 곱에 대해 경고함](migration_14.md#change-4737)

  참고: [#4737](https://www.sqlalchemy.org/trac/ticket/4737)
- **[sql] [feature] [mssql] [oracle]**

  새로운 “컴파일 후 매개변수” 기능을 추가했습니다. 이 기능을 사용하면 컴파일 단계가 끝난 후 DBAPI 드라이버에 전달되기 전에, 컴파일러의 “리터럴 렌더링” 기능을 사용하여 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구조의 값을 SQL 문자열에 렌더링할 수 있습니다. 이 기능의 직접적인 근거는 데이터베이스 드라이버가 처리하는 바운드 매개변수로는 동작하지 않거나 성능이 좋지 않은 LIMIT/OFFSET 방식을 지원하면서도 SQLAlchemy SQL 구조를 컴파일된 형태로 캐시할 수 있게 하는 것입니다. 새 기능의 직접적인 대상은 바운드 매개변수를 지원하지 않는, SQL Server(및 Sybase)가 사용하는 “TOP N” 절과, Oracle 방언이 사용하는 “ROWNUM” 및 선택적 “FIRST_ROWS()” 방식입니다. 전자는 바운드 매개변수가 없을 때 성능이 더 좋은 것으로 알려져 있고, 후자는 바운드 매개변수를 지원하지 않습니다. 이 기능은 IN 표현식의 “확장” 매개변수를 지원하기 위해 처음 개발된 메커니즘을 기반으로 합니다. 이 기능의 일부로 Oracle `use_binds_for_limits` 기능이 무조건 켜지며, 이 플래그는 이제 사용 중단되었습니다.

  더 보기

  [Oracle, SQL Server에서 LIMIT/OFFSET에 새로운 “컴파일 후” 바인드 매개변수 사용](migration_14.md#change-4808)

  참고: [#4808](https://www.sqlalchemy.org/trac/ticket/4808)
- **[sql] [feature]**

  지원되는 백엔드에서 정규 표현식 지원을 추가합니다. 두 가지 연산이 정의되었습니다.

  - 정규 표현식 일치와 유사한 함수를 구현하는 [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match").
  - 정규 표현식 문자열 치환 함수를 구현하는 [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace").

  지원되는 백엔드에는 SQLite, PostgreSQL, MySQL / MariaDB, Oracle이 포함됩니다.

  더 보기

  [SQL 정규 표현식 연산자 지원](migration_14.md#change-1390)

  참고: [#1390](https://www.sqlalchemy.org/trac/ticket/1390)
- **[sql] [feature]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조와 관련 구조는 이제 열 절에서 열 레이블과 열 자체의 중복을 허용하여, 열 표현식이 전달된 그대로를 정확히 반영합니다. 이를 통해 실행 결과가 반환하는 튜플이 애초에 SELECT한 것과 일치할 수 있습니다. 이는 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 동작하는 방식이므로 두 구조 사이에 더 나은 상호 호환성이 확립됩니다. 추가로, 특정 열이 둘 이상의 위치에 나타날 수 있는 경우 UNION(즉 `_selectable.CompoundSelect`)처럼 열 위치에 민감한 구조를 더 직관적으로 구성할 수 있습니다. 이 변경을 지원하기 위해 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")이 중복 열을 지원하고 정수 인덱스 접근을 허용하도록 개정되었습니다.

  더 보기

  [SELECT 객체와 파생된 FROM 절에서 중복된 열과 열 레이블을 허용함](migration_14.md#change-4753)

  참고: [#4753](https://www.sqlalchemy.org/trac/ticket/4753)
- **[sql] [feature]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조의 모호성 해소 레이블 기능을 향상시켜, select 문이 서브쿼리에서 사용될 때 테이블 이름과 열 이름을 결합하는 전체 “apply_labels()” 기능을 사용하지 않고도 서로 다른 테이블의 반복되는 열 이름에 이제 자동으로 고유한 레이블 이름이 지정됩니다. 모호성이 해소된 레이블은 서브쿼리의 .c 컬렉션에서 일반 문자열 키로 사용할 수 있습니다. 가장 중요한 점은, 이 기능을 통해 엔터티와 임의의 서브쿼리의 조합에 대한 ORM [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구조가 올바르게 동작하여, 원본 테이블에 이름이 같은 열이 있더라도 “레이블을 적용하라”는 경고 없이 올바른 열을 대상으로 지정한다는 것입니다.

  더 보기

  [쿼리 자체를 서브쿼리로 선택하기, 예: “from_self()”](migration_20.md#migration-20-query-from-self) - `Query.from_self()` 메서드에서 벗어나 마이그레이션하는 전략의 일부로 새로운 모호성 해소 기능을 설명합니다.

  참고: [#5221](https://www.sqlalchemy.org/trac/ticket/5221)
- **[sql] [feature]**

  문 실행과 연결된 특정 매개변수를 기반으로 쿼리 실행 시점에 IN 표현식을 생성하는 “확장 IN” 기능이 이제 리터럴 값의 리스트에 대한 모든 IN 표현식에 사용됩니다. 이를 통해 IN 표현식을 전달되는 값의 리스트와 독립적으로 완전히 캐시할 수 있으며, 빈 리스트에 대한 지원도 포함됩니다. IN 표현식에 리터럴이 아닌 SQL 표현식이 포함된 모든 시나리오에서는 IN의 각 위치를 미리 렌더링하는 기존 동작이 유지됩니다. 이 변경은 또한 이전에 타입별 바인드 처리기가 적용되지 않던, 튜플을 사용하는 확장 IN에 대한 지원을 완성합니다.

  더 보기

  [모든 IN 표현식은 리스트의 각 값에 대한 매개변수를 즉석에서 렌더링함(예: 확장 매개변수)](migration_14.md#change-4645)

  참고: [#4645](https://www.sqlalchemy.org/trac/ticket/4645)
- **[sql] [feature]**

  [#4369](https://www.sqlalchemy.org/trac/ticket/4369)의 일부로 도입된 새로운 투명한 문 캐싱 기능과 함께, 문 생성 시의 Python 오버헤드를 줄이기 위한 새 기능을 추가했습니다. 이를 통해 select(), Query(), update() 등의 문 객체에 전달되는 인수를 나타낼 때 람다를 사용할 수 있으며, “baked query” 시스템과 비슷한 방식으로 람다 안에서 전체 문을 구성할 수도 있습니다. 람다를 사용하는 근거는 “baked query” 접근 방식에서 가져온 것으로, 이 방식은 람다를 사용하여 임의의 양의 Python 코드를 문이 문자열로 처음 구성될 때만 호출하면 되는 콜러블로 캡슐화합니다. 그러나 새 기능은 매개변수로 전달될 Python 리터럴 값이 자동으로 추출된다는 점에서 더 정교하며, 이러한 쿼리에 더 이상 bindparam() 객체를 사용할 필요가 없습니다. 이 기능의 사용은 선택 사항이며, 원하는 만큼 적게 또는 많이 사용하면서도 문을 완전히 캐시할 수 있습니다.

  더 보기

  [람다를 사용하여 문 생성 속도를 크게 높이기](../core/connections.md#engine-lambda-caching)

  참고: [#5380](https://www.sqlalchemy.org/trac/ticket/5380)
- **[sql] [usecase]**

  [`Index.create()`](../core/constraints.md#sqlalchemy.schema.Index.create "sqlalchemy.schema.Index.create")와 [`Index.drop()`](../core/constraints.md#sqlalchemy.schema.Index.drop "sqlalchemy.schema.Index.drop") 메서드에 이제 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 같은 방식으로 [`Index.create.checkfirst`](../core/constraints.md#sqlalchemy.schema.Index.create.params.checkfirst "sqlalchemy.schema.Index.create") 매개변수가 있습니다. 이를 활성화하면 생성 또는 삭제 작업을 수행하기 전에 인덱스가 존재하는지(또는 존재하지 않는지) 감지합니다.

  참고: [#527](https://www.sqlalchemy.org/trac/ticket/527)
- **[sql] [usecase]**

  이제 Oracle이나 SQL Server처럼 “네이티브 불리언” 표현식을 지원하지 않는 백엔드에서 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")와 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false") 연산자를 [`join()`](../core/selectable.md#sqlalchemy.sql.expression.join "sqlalchemy.sql.expression.join")의 “onclause”로 적용할 수 있으며, 이 표현식은 true이면 “1=1”로, false이면 “1=0”으로 렌더링됩니다. 이는 여러 해 전 [#2804](https://www.sqlalchemy.org/trac/ticket/2804)에서 and/or 표현식에 도입된 동작입니다.
- **[sql] [usecase]**

  python의 문자열 리스트와 혼동되지 않도록 `ColumnCollection`의 `__str` 메서드를 변경했습니다.

  참고: [#5191](https://www.sqlalchemy.org/trac/ticket/5191)
- **[sql] [usecase]**

  지원되는 백엔드(현재 PostgreSQL, Oracle, MSSQL)에서 select의 `FETCH {FIRST | NEXT} [ count ] {ROW | ROWS} {ONLY | WITH TIES}` 지원을 추가합니다.

  참고: [#5576](https://www.sqlalchemy.org/trac/ticket/5576)
- **[sql] [usecase]**

  일반적으로 단일 데이터베이스 열을 감싸는 특정 SQL 표현식이 SELECT 문 안에서 그 열의 이름을 “익명 레이블” 이름으로 사용하도록 추가 로직을 넣어, 결과 튜플에서의 키 기반 조회를 더 직관적으로 만들 수 있게 했습니다. 대표적인 예는 `CAST(table.colname AS INTEGER)`와 같은 CAST 표현식으로, 일반적인 “anon_1” 레이블 대신 “colname”을 기본 이름으로 내보냅니다. 즉 `CAST(table.colname AS INTEGER) AS colname`이 됩니다. 내부 표현식에 이름이 없으면 이전의 “익명 레이블” 로직이 사용됩니다. ORM이 내보내는 것처럼 `Select.apply_labels()`를 활용하는 SELECT 문을 사용하면, 레이블 지정 로직은 열만 단독으로 이름이 지정된 경우와 같은 방식으로 `<tablename>_<inner column name>`을 생성합니다. 이 로직은 현재 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 및 [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce") 구조와 일부 단일 요소 불리언 표현식에 적용됩니다.

  더 보기

  [CAST 또는 유사한 것을 사용하는 단순 열 표현식의 열 레이블 개선](migration_14.md#change-4449)

  참고: [#4449](https://www.sqlalchemy.org/trac/ticket/4449)
- **[sql] [change]**

  SQL 표현식 객체를 구축하기 위해 인수를 받아 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 구조로 해석하는 SQLAlchemy Core의 시스템인 “절 강제 변환” 시스템을 일련의 임시 함수에서 완전히 일관된 클래스 기반 시스템으로 다시 작성했습니다. 이 변경은 내부적인 것이며, 잘못된 종류의 인수가 표현식 객체에 전달될 때 더 구체적인 오류 메시지가 표시되는 것 외에는 최종 사용자에게 영향이 없어야 합니다. 그러나 이 변경은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체의 역할과 동작에 관련된 더 큰 변경 집합의 일부입니다.

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[sql] [change]**

  이를 지원하는 데이터베이스(주로 PostgreSQL과 SQL Server)에서 SQL 문의 FROM 절에 VALUES 구조를 사용할 수 있게 하는 코어 `Values` 객체를 추가했습니다.

  참고: [#4868](https://www.sqlalchemy.org/trac/ticket/4868)
- **[sql] [change]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조는 `select(col1, col2, col3, ..)`라는 새로운 호출 형태로 옮겨 가고 있으며, 다른 모든 키워드 인수는 생성형 메서드를 사용하는 것이 적합하므로 제거됩니다. `select()`에 전달되는 열 또는 테이블 인수의 단일 리스트는 여전히 허용되지만, 표현식을 단순한 위치 인수 방식으로 전달하면 더 이상 필요하지 않습니다. 이 형태를 사용하면 다른 키워드 인수는 허용되지 않습니다.

  더 보기

  [select(), case()가 이제 위치 표현식을 받음](migration_14.md#change-5284)

  참고: [#5284](https://www.sqlalchemy.org/trac/ticket/5284)
- **[sql] [change]**

  SQLAlchemy 2.0 마이그레이션 프로젝트의 일부로, 모든 “SELECT” 문 구조의 루트인 [`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 클래스 계층의 역할에 개념적인 변경이 이루어졌습니다. 이들은 더 이상 직접 FROM 절 역할을 하지 않습니다. 즉 더 이상 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 서브클래스가 아닙니다. 최종 사용자에게 이 변경은 주로 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구조를 다른 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 FROM 절에 배치하려면 먼저 서브쿼리로 감싸야 한다는 것을 의미합니다. 이는 이전부터 [`SelectBase.alias()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드를 사용하여 이루어졌으며, 이제 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")를 사용해서도 가능합니다. 여러 데이터베이스가 FROM 절에서 이름 없는 SELECT 서브쿼리를 허용하지 않으므로 이는 어차피 보통 요구 사항이었습니다.

  더 보기

  [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](migration_14.md#change-4617)

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[sql] [change]**

  [`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체에 대해 이름 있는 서브쿼리를 생성할 때 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")를 대신하는 새 Core 클래스 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")를 추가했습니다. [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")는 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")와 같은 방식으로 작동하며 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드에서 생성됩니다. 사용 편의성과 하위 호환성을 위해 [`SelectBase.alias()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드는 이 새 메서드와 동의어입니다.

  더 보기

  [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](migration_14.md#change-4617)

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[sql] [performance]**

  Core와 ORM 내부의 전면적인 재구성 및 리팩터링을 통해, 이제 DQL(예: SELECT)과 DML(예: INSERT, UPDATE, DELETE) 영역의 모든 Core 및 ORM 문에서 SQL 컴파일과 결과 가져오기 메타데이터의 구성을 대부분의 경우 완전히 캐시할 수 있습니다. 이는 이전 버전에서 “Baked Query” 확장이 ORM에 제공하던 것의 투명하고 일반화된 버전을 사실상 제공합니다. 새 기능은 주어진 방언에 대해 궁극적으로 생성될 문자열을 기준으로 주어진 SQL 구성의 캐시 키를 계산할 수 있으므로, 매번 동등한 select(), Query(), insert(), update(), delete() 객체를 구성하는 함수에서 해당 문이 처음 생성된 후 캐시될 수 있습니다.

  이 기능은 투명하게 활성화되지만, 캐싱을 더욱 효율적으로 만들기 위해 사용할 수 있는 몇 가지 새로운 프로그래밍 패러다임을 포함합니다.

  더 보기

  [Core와 ORM의 모든 DQL, DML 문에 투명한 SQL 컴파일 캐싱 추가](migration_14.md#change-4639)

  [SQL 컴파일 캐싱](../core/connections.md#sql-caching)

  참고: [#4639](https://www.sqlalchemy.org/trac/ticket/4639)
- **[sql] [bug]**

  ORM에 바인딩된 열에서 제약 조건(주로 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체이지만 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint") 등도 포함)을 생성할 때, ORM 수준의 [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")를 완전히 버리고 열에서 모든 ORM 수준 어노테이션을 제거하도록 문제를 수정했습니다. 이는 ORM 수준의 엔터티를 끌어들이지 않고도 제약 조건을 여전히 완전히 피클할 수 있도록 하기 위한 것입니다. 이러한 어노테이션은 스키마/메타데이터 수준에 존재할 필요가 없습니다.

  참고: [#5001](https://www.sqlalchemy.org/trac/ticket/5001)
- **[sql] [bug]**

  [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")을 기반으로 등록된 함수 이름은 이제 모든 경우에 대소문자를 구분하지 않고 조회되며, 대소문자가 다른 여러 [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction") 객체의 존재를 일시적으로 허용하던 1.3의 사용 중단 로직이 제거됩니다. 대소문자 구분 여부와 관계없이 같은 이름의 다른 함수를 대체하는 [`GenericFunction`](../core/functions.md#sqlalchemy.sql.functions.GenericFunction "sqlalchemy.sql.functions.GenericFunction")은 객체를 대체하기 전에 경고를 내보냅니다.

  참고: [#4569](https://www.sqlalchemy.org/trac/ticket/4569), [#4649](https://www.sqlalchemy.org/trac/ticket/4649)
- **[sql] [bug]**

  인수 없이 또는 빈 `*args`로 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")나 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구조를 생성하면 생성되는 SQL이 아무 동작도 하지 않으므로(즉 빈 문자열로 렌더링되므로) 이제 사용 중단 경고가 발생합니다. 이 동작은 직관적이지 않다고 여겨지므로, 비어 있거나 비어 있을 수 있는 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 또는 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 구조에는 `and_(True, *args)`나 `or_(False, *args)`처럼 적절한 기본 불리언을 포함해야 합니다. SQLAlchemy의 여러 주 버전에서 그래 왔듯이, `*args` 부분이 비어 있지 않으면 이 특정 불리언 값은 렌더링되지 않습니다.

  참고: [#5054](https://www.sqlalchemy.org/trac/ticket/5054)
- **[sql] [bug]**

  열 절 컨텍스트에서 사용될 때 예측 가능하게 동작하도록 [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 구조를 개선했습니다. SQL 튜플은 대부분의 백엔드에서 “SELECT” 열 절 요소로 지원되지 않습니다. 지원하는 백엔드(당연히 PostgreSQL)에서도 Python DBAPI에는 “중첩 타입” 개념이 없으므로 그러한 객체의 행을 가져오는 데에는 여전히 어려움이 있습니다. 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")나 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")을 사용하면, [`tuple_()`](../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 객체가 행을 가져오기 위해 제시된 것으로 확인되는 시점에 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다(즉 튜플이 서브쿼리의 열 절에 있으면 오류가 발생하지 않습니다). ORM 사용의 경우 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체가 일련의 열을 행마다 하위 튜플로 반환해야 한다는 명시적 지시이며, 오류 메시지가 이를 제안합니다. 추가로 튜플은 이제 모든 컨텍스트에서 괄호와 함께 렌더링됩니다. 이전에는 열 컨텍스트에서 괄호가 렌더링되지 않아 정의되지 않은 동작으로 이어졌습니다.

  참고: [#5127](https://www.sqlalchemy.org/trac/ticket/5127)
- **[sql] [bug] [postgresql]**

  문자열에 퍼센트 기호가 포함된 열 이름에 대한 지원을 개선했습니다. 여기에는 퍼센트 기호가 있는 열 이름을 포함하는 익명 레이블과 관련된 문제의 수정과, cx_Oracle 방언이 사용하는 것과 비슷한 지연 이스케이프 과정을 사용하여 psycopg2 방언에서 퍼센트 기호가 포함된 바운드 매개변수 이름에 대한 지원을 다시 확립한 것이 포함됩니다.

  참고: [#5653](https://www.sqlalchemy.org/trac/ticket/5653)
- **[sql] [bug]**

  [`FunctionElement`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement")의 서브클래스로 생성된 사용자 정의 함수는 이제 다른 [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function") 객체와 마찬가지로 함수의 “name”을 기반으로 “익명 레이블”을 생성합니다(예: `"SELECT myfunc() AS myfunc_1"`). SELECT 문은 더 이상 결과 프록시 객체가 작동하는 데 레이블을 필요로 하지 않지만, ORM은 여전히 객체를 매핑 키로 사용하여 행의 열을 대상으로 지정하며, 이는 열 표현식에 서로 다른 이름이 있을 때 더 안정적으로 동작합니다. 어쨌든 이제 `func`가 생성한 함수와 사용자 정의 [`FunctionElement`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement "sqlalchemy.sql.functions.FunctionElement") 객체로 생성된 함수의 동작이 일관됩니다.

  참고: [#4887](https://www.sqlalchemy.org/trac/ticket/4887)
- **[sql] [bug]**

  새로운 방문자 기반 접근 방식에 따라 [`ClauseElement.compare()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compare "sqlalchemy.sql.expression.ClauseElement.compare") 메서드를 다시 작업하고, 추가로 모든 [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement") 서브클래스를 구조 측면에서 서로 정확하게 비교할 수 있음을 보장하는 테스트 범위를 추가했습니다. 구조적 비교 기능은 현재 ORM 안에서 작은 범위로 사용되지만, 새로운 캐싱 기능의 기반이 될 수도 있습니다.

  참고: [#4336](https://www.sqlalchemy.org/trac/ticket/4336)
- **[sql] [bug]**

  PostgreSQL 이외의 방언에서 `DISTINCT ON` 사용을 사용 중단합니다. MySQL 방언에서 문자열 distinct의 오래된 사용법을 사용 중단합니다

  참고: [#4002](https://www.sqlalchemy.org/trac/ticket/4002)
- **[sql] [bug]**

  UNION, EXCEPT 등의 `_selectable.CompoundSelect`의 ORDER BY 절은 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 바인딩된 열을 기준으로 `CompoundSelect.order_by()`를 적용할 때 주어진 열과 연결된 테이블 이름을 렌더링하지 않습니다. 대부분의 데이터베이스는 ORDER BY 절의 이름이 첫 번째 SELECT 문의 이름과 일치하는 레이블 이름으로만 표현될 것을 요구합니다. 이 변경은 이전의 우회 방법이 테이블 이름이 없는 열을 얻기 위해 `_selectable.CompoundSelect`의 `.c` 어트리뷰트를 참조하는 것이었다는 점에서 [#4617](https://www.sqlalchemy.org/trac/ticket/4617)과 관련이 있습니다. 이제 서브쿼리에 이름이 있으므로, 이 변경을 통해 우회 방법이 계속 동작할 뿐 아니라 테이블에 바인딩된 열과 `CompoundSelect.selected_columns` 컬렉션도 `CompoundSelect.order_by()` 메서드에서 사용할 수 있습니다.

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[sql] [bug]**

  [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구조는 더 이상 “onclause”를, 둘러싸는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 FROM 목록에서 독립형 FROM 객체로서 생략할 추가 FROM 객체의 출처로 간주하지 않습니다. 이는 JOIN 외부의 다른 FROM 객체에 대한 참조를 포함하는 ON 절에 적용됩니다. 이는 보통 SQL 관점에서 올바르지 않지만, 이를 생략하는 것도 올바르지 않으므로 이 동작 변경으로 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") / [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")이 조금 더 직관적으로 동작합니다.

  참고: [#4621](https://www.sqlalchemy.org/trac/ticket/4621)
- **[sql] [deprecated]**

  `Join.alias()` 메서드는 사용 중단되었으며 SQLAlchemy 2.0에서 제거됩니다. 대신 명시적인 select + 서브쿼리나 내부 테이블의 별칭 지정을 사용해야 합니다.

  참고: [#5010](https://www.sqlalchemy.org/trac/ticket/5010)
- **[sql] [deprecated]**

  이제 이름이 같은 열이 정의되면 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 클래스가 사용 중단 경고를 발생시킵니다. 열을 대체할 수 있도록 [`Table.append_column()`](../core/metadata.md#sqlalchemy.schema.Table.append_column "sqlalchemy.schema.Table.append_column") 메서드에 새 매개변수 [`Table.append_column.replace_existing`](../core/metadata.md#sqlalchemy.schema.Table.append_column.params.replace_existing "sqlalchemy.schema.Table.append_column")을 추가했습니다.

  이제 문자열로 [`ColumnCollection.contains_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection.contains_column "sqlalchemy.sql.expression.ColumnCollection.contains_column")을 호출하면 대신 `in`을 사용하도록 제안하는 오류가 발생합니다.
- **[sql] [removed]**

  1.3에서 사용 중단된 “threadlocal” 실행 전략을 “엔진 전략” 개념 및 `Engine.contextual_connect` 메서드와 함께 1.4에서 제거했습니다. “strategy=’mock’” 키워드 인수는 당분간 사용 중단 경고와 함께 계속 허용됩니다. 이 사용 사례에는 대신 [`create_mock_engine()`](../core/engines.md#sqlalchemy.create_mock_engine "sqlalchemy.create_mock_engine")을 사용하세요.

  더 보기

  [“threadlocal” 엔진 전략 사용 중단](migration_13.md#change-4393-threadlocal) - 사용 중단의 근거를 논의하는 1.3 마이그레이션 노트.

  참고: [#4632](https://www.sqlalchemy.org/trac/ticket/4632)
- **[sql] [removed]**

  `sqlalchemy.sql.visitors.iterate_depthfirst`와 `sqlalchemy.sql.visitors.traverse_depthfirst` 함수를 제거했습니다. 이 함수들은 SQLAlchemy의 어떤 부분에서도 사용되지 않았습니다. 이러한 기능에는 [`iterate()`](../core/visitors.md#sqlalchemy.sql.visitors.iterate "sqlalchemy.sql.visitors.iterate")와 [`traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.traverse "sqlalchemy.sql.visitors.traverse") 함수가 일반적으로 사용됩니다. 또한 “column_collections”, “schema_visitor”를 포함하여 나머지 함수에서 사용되지 않는 옵션을 제거했습니다.
- **[sql] [removed]**

  `Compiler` 객체에서 바인딩된 엔진의 개념을 제거하고, `Compiler`에서 `.execute()`와 `.scalar()` 메서드를 제거했습니다. 이들은 사실상 10년도 더 전에 잊힌 메서드로 실질적인 용도가 없었으며, `Compiler` 객체 자체가 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 대한 참조를 유지하는 것은 적절하지 않습니다.
- **[sql] [removed]**

  사용 중단된 메서드 `Compiled.compile`, `ClauseElement.__and__`, `ClauseElement.__or__`와 어트리뷰트 `Over.func`를 제거합니다.

  사용 중단된 `FromClause.count` 메서드를 제거합니다. `func` 네임스페이스에서 사용할 수 있는 [`count`](../core/functions.md#sqlalchemy.sql.functions.count "sqlalchemy.sql.functions.count") 함수를 사용하세요.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)
- **[sql] [removed]**

  사용 중단된 매개변수 `text.bindparams`와 `text.typemap`을 제거합니다. [`TextClause.bindparams()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.bindparams "sqlalchemy.sql.expression.TextClause.bindparams")와 [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns") 메서드를 참조하세요.

  사용 중단된 매개변수 `Table.useexisting`을 제거합니다. [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")을 사용하세요.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)
- **[sql] [renamed]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 매개변수 `mustexist`의 이름을 [`Table.must_exist`](../core/metadata.md#sqlalchemy.schema.Table.params.must_exist "sqlalchemy.schema.Table")로 변경했으며, 이제 사용하면 경고합니다.
- **[sql] [renamed]**

  [`SelectBase.as_scalar()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.as_scalar "sqlalchemy.sql.expression.SelectBase.as_scalar")와 [`Query.as_scalar()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.as_scalar "sqlalchemy.orm.Query.as_scalar") 메서드의 이름을 각각 [`SelectBase.scalar_subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")와 [`Query.scalar_subquery()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.scalar_subquery "sqlalchemy.orm.Query.scalar_subquery")로 변경했습니다. 이전 이름은 1.4 시리즈 안에서 사용 중단 경고와 함께 계속 존재합니다. 또한 [`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase"), [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 및 기타 SELECT 지향 객체가 열 컨텍스트에서 평가될 때 스칼라 서브쿼리로 암묵적으로 강제 변환되는 것도 사용 중단되었으며, [`SelectBase.scalar_subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery") 메서드를 명시적으로 호출해야 한다는 경고가 발생합니다. 이 경고는 이후의 주 릴리스에서 오류가 되지만, [`SelectBase.scalar_subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.scalar_subquery "sqlalchemy.sql.expression.SelectBase.scalar_subquery")를 호출해야 할 때 메시지는 항상 명확할 것입니다. 변경의 뒷부분은 명확성을 위한 것이며, 쿼리 강제 변환 시스템의 암묵적인 의사 결정을 줄이기 위한 것입니다. 이전에 `Alias.as_scalar`였던 [`Subquery.as_scalar()`](../core/selectable.md#sqlalchemy.sql.expression.Subquery.as_scalar "sqlalchemy.sql.expression.Subquery.as_scalar") 메서드도 사용 중단되었습니다. ` [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체나 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에서 `.scalar_subquery()`를 직접 호출해야 합니다.

  이 변경은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체가 더 이상 “from 절” 클래스 계층의 직접적인 일부가 되지 않도록 전환하는 더 큰 변경의 일부이며, 여기에는 절 강제 변환 시스템의 전면 개편도 포함됩니다.

  참고: [#4617](https://www.sqlalchemy.org/trac/ticket/4617)
- **[sql] [renamed]**

  SQLAlchemy 전반에서 더 일관된 명명을 위해 여러 연산자의 이름을 변경합니다.

  연산자 변경 사항은 다음과 같습니다.

  - `isfalse`는 이제 `is_false`입니다
  - `isnot_distinct_from`은 이제 `is_not_distinct_from`입니다
  - `istrue`는 이제 `is_true`입니다
  - `notbetween`은 이제 `not_between`입니다
  - `notcontains`는 이제 `not_contains`입니다
  - `notendswith`는 이제 `not_endswith`입니다
  - `notilike`는 이제 `not_ilike`입니다
  - `notlike`는 이제 `not_like`입니다
  - `notmatch`는 이제 `not_match`입니다
  - `notstartswith`는 이제 `not_startswith`입니다
  - `nullsfirst`는 이제 `nulls_first`입니다
  - `nullslast`는 이제 `nulls_last`입니다
  - `isnot`은 이제 `is_not`입니다
  - `notin_`은 이제 `not_in`입니다

  이들은 핵심 연산자이므로, 이 변경의 내부 마이그레이션 전략은 레거시 용어를 무기한은 아니더라도 오랜 기간 지원하되, 모든 문서, 튜토리얼, 내부 사용을 새 용어로 업데이트하는 것입니다. 새 용어는 함수를 정의하는 데 사용되며, 레거시 용어는 사용 중단되어 새 용어의 별칭이 되었습니다.

  참고: [#5429](https://www.sqlalchemy.org/trac/ticket/5429), [#5435](https://www.sqlalchemy.org/trac/ticket/5435)
- **[sql] [postgresql]**

  [`Sequence.data_type`](../core/defaults.md#sqlalchemy.schema.Sequence.params.data_type "sqlalchemy.schema.Sequence") 매개변수를 사용하여 PostgreSQL에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 생성할 때 데이터 타입을 지정할 수 있게 합니다.

  참고: [#5498](https://www.sqlalchemy.org/trac/ticket/5498)
- **[sql] [reflection]**

  외래 키 “ON UPDATE”의 “NO ACTION” 키워드는 이제 지원하는 모든 백엔드(SQlite, MySQL, PostgreSQL)에서 외래 키의 기본 연쇄 동작으로 간주되며, 감지되더라도 리플렉션 딕셔너리에 포함되지 않습니다. 어차피 이는 이전의 모든 SQLAlchemy 버전에서 PostgreSQL과 MySQL의 기존 동작입니다. “RESTRICT” 키워드는 감지되면 명확하게 저장됩니다. PostgreSQL은 이 키워드를 보고하며, MySQL도 8.0 버전부터 보고합니다. 이전 MySQL 버전에서는 데이터베이스가 이를 보고하지 않습니다.

  참고: [#4741](https://www.sqlalchemy.org/trac/ticket/4741)
- **[sql] [reflection]**

  ”identity” 열의 리플렉션 지원을 추가했으며, 이 열은 이제 [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")가 반환하는 구조의 일부로 반환됩니다. 전체 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 리플렉션하면 identity 열은 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구조를 사용하여 표현됩니다. 현재 지원되는 백엔드는 PostgreSQL >= 10, Oracle >= 12, MSSQL(구문이 다르고 기능의 일부만 지원)입니다.

  참고: [#5324](https://www.sqlalchemy.org/trac/ticket/5324), [#5527](https://www.sqlalchemy.org/trac/ticket/5527)

### schema

- **[schema] [change]**

  [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum")와 [`Boolean.create_constraint`](../core/type_basics.md#sqlalchemy.types.Boolean.params.create_constraint "sqlalchemy.types.Boolean") 매개변수의 기본값은 이제 False이며, 이 두 데이터 타입의 이른바 “비네이티브” 버전이 생성될 때 기본적으로 CHECK 제약 조건이 생성되지 않음을 나타냅니다. 이러한 CHECK 제약 조건은 스키마 관리에서 유지 관리상의 복잡성을 야기하므로, 기본적으로 켜 두기보다는 선택하여 사용해야 합니다.

  더 보기

  [Enum 및 Boolean 데이터 타입이 더 이상 “제약 조건 생성”을 기본으로 하지 않음](migration_14.md#change-5367)

  참고: [#5367](https://www.sqlalchemy.org/trac/ticket/5367)
- **[schema] [bug]**

  방언이 없는 상태에서도 모든 타입이 문자열 표현을 생성하도록 데이터 타입의 내부 `str()`을 정리했으며, 여기에는 해당 방언이 없는 상태에서 서드파티 방언 타입에 대해 동작하는 것도 포함됩니다. 문자열 표현은 기본적으로 다른 것 없이 해당 타입의 대문자(UPPERCASE) 이름입니다.

  참고: [#4262](https://www.sqlalchemy.org/trac/ticket/4262)
- **[schema] [removed]**

  사용 중단된 클래스 `Binary`를 제거합니다. [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")를 사용하세요.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)
- **[schema] [renamed]**

  [`Table.tometadata()`](../core/metadata.md#sqlalchemy.schema.Table.tometadata "sqlalchemy.schema.Table.tometadata") 메서드의 이름을 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")로 변경했습니다. 이전 이름은 사용 중단 경고와 함께 유지됩니다.

  참고: [#5413](https://www.sqlalchemy.org/trac/ticket/5413)
- **[schema] [sql]**

  GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY로 렌더링되는 identity 열을 구성하는 데 사용할 수 있는 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구조를 추가했습니다. 현재 지원되는 백엔드는 PostgreSQL >= 10, Oracle >= 12, MSSQL(구문이 다르고 기능의 일부만 지원)입니다.

  참고: [#5324](https://www.sqlalchemy.org/trac/ticket/5324), [#5360](https://www.sqlalchemy.org/trac/ticket/5360), [#5362](https://www.sqlalchemy.org/trac/ticket/5362)

### extensions

- **[extensions] [usecase]**

  `sqlalchemy.ext.compiled` 확장을 사용하여 생성된 사용자 정의 컴파일러 구조는, 사용자 정의 구조가 SELECT 문 열 절의 요소로 해석될 때 컴파일러에 컨텍스트 정보를 자동으로 추가합니다. 이를 통해 사용자 정의 요소를 결과 행 매핑의 키로 대상 지정할 수 있으며, 이는 ORM이 열 요소를 결과 튜플에 일치시키기 위해 사용하는 종류의 대상 지정입니다.

  참고: [#4887](https://www.sqlalchemy.org/trac/ticket/4887)
- **[extensions] [change]**

  [`AutomapBase.prepare.reflect`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.reflect "sqlalchemy.ext.automap.AutomapBase.prepare")와 [`AutomapBase.prepare.engine`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.engine "sqlalchemy.ext.automap.AutomapBase.prepare")을 대체하는 새 매개변수 [`AutomapBase.prepare.autoload_with`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.autoload_with "sqlalchemy.ext.automap.AutomapBase.prepare")를 추가했습니다.

  참고: [#5142](https://www.sqlalchemy.org/trac/ticket/5142)

### postgresql

- **[postgresql] [usecase]**

  psycopg2, asyncpg, pg8000 방언 모두에서 PostgreSQL “readonly” 및 “deferrable” 플래그 지원을 추가했습니다. 이는 실행 옵션을 통해 설정되고 연결이 연결 풀에 반환될 때 확실하게 재설정되는 다른 종류의 세션 어트리뷰트를 지원하기 위해, 새로 일반화된 버전의 “격리 수준” API를 활용합니다.

  더 보기

  [READ ONLY / DEFERRABLE 설정하기](../dialects/postgresql.md#postgresql-readonly-deferrable)

  참고: [#5549](https://www.sqlalchemy.org/trac/ticket/5549)
- **[postgresql] [usecase]**

  `stream_results=True`일 때 PostgreSQL과 같은 방언이 사용하는 `BufferedRowResultProxy`의 최대 버퍼 크기를 이제 1000보다 큰 수로 설정할 수 있으며, 버퍼는 그 크기까지 커집니다. 이전에는 값을 더 크게 설정해도 버퍼가 1000을 넘지 않았습니다. 버퍼의 증가도 이제 현재 5로 설정된 단순한 곱셈 계수를 기반으로 합니다. Soumaya Mauthoor님이 풀 리퀘스트를 제공했습니다.

  참고: [#4914](https://www.sqlalchemy.org/trac/ticket/4914)
- **[postgresql] [change]**

  PostgreSQL용 psycopg2 방언을 사용할 때 psycopg2의 최소 버전을 2.7로 설정했습니다. psycopg2 방언은 지난 몇 년 동안 릴리스된 psycopg2의 많은 기능에 의존하므로, 방언을 단순화하기 위해 2017년 3월에 릴리스된 2.7 버전이 이제 필요한 최소 버전입니다.
- **[postgresql] [performance]**

  psycopg2 방언은 이제 컴파일된 INSERT 문에 매우 성능이 좋은 `execute_values()` psycopg2 확장을 기본적으로 사용하며, 이 확장이 사용될 때의 RETURNING 지원도 구현합니다. 이를 통해 자동 증가하는 SERIAL 또는 IDENTITY 값을 포함하는 INSERT 문도 매우 빠르게 실행하면서 새로 생성된 기본 키 값을 반환할 수 있습니다. ORM은 별도의 변경에서 이 새 기능을 통합합니다.

  더 보기

  [psycopg2 방언이 INSERT 문에 대해 기본적으로 RETURNING과 함께 “execute_values”를 제공함](migration_14.md#change-5401) - `executemany_mode` 매개변수에 관한 전체 변경 목록.

  참고: [#5401](https://www.sqlalchemy.org/trac/ticket/5401)
- **[postgresql] [bug]**

  pg8000 방언을 PostgreSQL용 pg8000 드라이버의 최신 버전에 맞게 개정하고 현대화했습니다. Tony Locke님이 풀 리퀘스트를 제공했습니다. 이로 인해 pg8000은 필연적으로 1.16.6 이상으로 고정되며, 이 버전은 더 이상 Python 2를 지원하지 않습니다. pg8000이 필요한 Python 2 사용자는 요구 사항이 `SQLAlchemy<1.4`로 고정되어 있는지 확인해야 합니다.
- **[postgresql] [deprecated]**

  pygresql과 py-postgresql 방언은 사용 중단되었습니다.

  참고: [#5189](https://www.sqlalchemy.org/trac/ticket/5189)
- **[postgresql] [removed]**

  `postgres://` 형태의 사용 중단된 엔진 URL 지원을 제거합니다. 이는 여러 해 동안 경고를 내보냈으며 프로젝트는 `postgresql://`을 사용해야 합니다.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)

### mysql

- **[mysql] [feature]**

  mysql 방언에 MariaDB Connector/Python 지원을 추가했습니다. Georg Richter님이 원래의 풀 리퀘스트를 제공했습니다.

  참고: [#5459](https://www.sqlalchemy.org/trac/ticket/5459)
- **[mysql] [usecase]**

  [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") URL에서 “mysql” 대신 사용할 수 있는 새 방언 토큰 “mariadb”를 추가했습니다. 이는 사용 중인 MySQLDialect의 MariaDB 방언 서브클래스를 제공하며 “is_mariadb” 플래그를 강제로 True로 설정합니다. 사용 중인 MariaDB를 나타내지 않는 서버 버전 문자열을 받으면 이 방언은 오류를 발생시킵니다. 이는 MariaDB별 테스트 시나리오에 유용하며, MariaDB 전용 개념에 하드코딩된 애플리케이션을 지원하는 데에도 유용합니다. MariaDB와 MySQL의 기능 집합과 사용 패턴이 계속 갈라짐에 따라 이 패턴은 더 두드러질 수 있습니다.

  참고: [#5496](https://www.sqlalchemy.org/trac/ticket/5496)
- **[mysql] [usecase]**

  MariaDB 10.3 이상에서 이제 데이터베이스가 지원하므로 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구조의 사용 지원을 추가했습니다. 이 구조는 PostgreSQL 및 Oracle과 같은 다른 데이터베이스에서와 같은 방식으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체와 통합됩니다. 정수 기본 키 “autoincrement” 열에 존재하면 기본값을 생성하는 데 사용됩니다. 하위 호환성을 위해, Oracle과 같은 시퀀스 전용 데이터베이스를 지원하고자 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 있는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 지원하면서도 MariaDB에서는 시퀀스가 실행되지 않게 하려면 optional=True 플래그를 설정해야 합니다. 이는 대상 데이터베이스가 다른 선택지를 제공하지 않는 경우에만 시퀀스를 사용하여 기본 키를 생성해야 함을 나타냅니다.

  더 보기

  [MariaDB 10.3에 대한 Sequence 지원 추가](migration_14.md#change-4976)

  참고: [#4976](https://www.sqlalchemy.org/trac/ticket/4976)
- **[mysql] [bug]**

  MySQL과 MariaDB 방언은 이제 특정 테이블의 존재 여부를 확인하기 위해 information_schema.tables 시스템 뷰에 쿼리합니다. 이전에는 존재하지 않음을 감지하기 위해 예외 처리와 함께 “DESCRIBE” 명령을 사용했으며, 이는 연결에서 ROLLBACK을 내보내는 바람직하지 않은 효과가 있었습니다. 이를 위해 “SHOW TABLES”를 사용하지 못하게 하는 레거시 인코딩 문제가 있었던 것으로 보이지만, [#4189](https://www.sqlalchemy.org/trac/ticket/4189)로 인해 MySQL 지원이 이제 5.0.2 이상이므로 information_schema 테이블을 모든 경우에 사용할 수 있습니다.
- **[mysql] [bug]**

  `with_for_update()`와 함께 사용하는 “skip_locked” 키워드는 모든 MySQL 백엔드에서 “SKIP LOCKED”를 렌더링합니다. 즉 버전 8 미만의 MySQL과 현재의 MariaDB 백엔드에서는 실패합니다. 이러한 백엔드는 “SKIP LOCKED”나 그에 상응하는 것을 지원하지 않으므로 이 오류를 조용히 무시해서는 안 되기 때문입니다. 이는 1.3 시리즈의 경고에서 격상된 것입니다.

  참고: [#5568](https://www.sqlalchemy.org/trac/ticket/5568)
- **[mysql] [bug]**

  MySQL 방언의 server_version_info 튜플은 이제 모두 숫자입니다. “MariaDB”와 같은 문자열 토큰이 더 이상 존재하지 않으므로 숫자 비교가 모든 경우에 동작합니다. mariadb가 감지되었는지는 방언의 .is_mariadb 플래그를 참조해야 합니다. 추가로 매우 오래된 MySQL 버전 3.x 및 4.x를 지원하기 위한 구조를 제거했습니다. 이제 지원되는 최소 MySQL 버전은 5.0.2입니다.

  참고: [#4189](https://www.sqlalchemy.org/trac/ticket/4189)
- **[mysql] [deprecated]**

  OurSQL 방언은 사용 중단되었습니다.

  참고: [#5189](https://www.sqlalchemy.org/trac/ticket/5189)
- **[mysql] [removed]**

  버전 1.0부터 사용 중단된 `mysql+gaerdbms` 방언을 제거합니다. MySQLdb 방언을 직접 사용하세요.

  `mysql` 방언의 [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM")과 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET")에서 사용 중단된 매개변수 `quoting`을 제거합니다. enum이나 set에 전달되는 값은 필요할 때 SQLAlchemy가 자동으로 따옴표로 묶습니다.

  참고: [#4643](https://www.sqlalchemy.org/trac/ticket/4643)

### sqlite

- **[sqlite] [change]**

  2013년에 릴리스된 3.7.16 이전의 오래된 SQLite 버전을 지원하기 위한 오른쪽 중첩 조인 재작성 지원을 중단했습니다. 현재 지원되는 모든 최신 Python 버전에는 훨씬 새로운 버전의 SQLite가 포함되어 있을 것으로 예상합니다.

  더 보기

  [SQLite 방언에서 “조인 재작성” 로직을 제거하고 임포트를 갱신함](migration_14.md#change-4895)

  참고: [#4895](https://www.sqlalchemy.org/trac/ticket/4895)

### mssql

- **[mssql] [feature] [sql]**

  SQL Server 문서에 따라 `NVARCHAR(max)` 데이터 타입에 대해 SQL Server의 JSON 기능을 구현하는 [`JSON`](../dialects/mssql.md#sqlalchemy.dialects.mssql.JSON "sqlalchemy.dialects.mssql.JSON") 구현을 사용하여, SQL Server 방언에 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입 지원을 추가했습니다. 구현은 Gord Thompson님 제공.

  참고: [#4384](https://www.sqlalchemy.org/trac/ticket/4384)
- **[mssql] [feature]**

  Microsoft SQL Server에 대해 “CREATE SEQUENCE” 지원과 완전한 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 지원을 추가했습니다. 이로써 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 사용하여 IDENTITY 특성을 조작하는 사용 중단된 기능이 제거되며, 이제 이는 [자동 증가 동작 / IDENTITY 열](../dialects/mssql.md#mssql-identity)에 문서화된 대로 `mssql_identity_start`와 `mssql_identity_increment`를 사용하여 수행해야 합니다. 이 변경에는 SQL Server의 데이터 타입 선택을 수용하기 위한 새 매개변수 [`Sequence.data_type`](../core/defaults.md#sqlalchemy.schema.Sequence.params.data_type "sqlalchemy.schema.Sequence")이 포함되며, 이 백엔드의 경우 INTEGER, BIGINT, DECIMAL(n, 0)이 포함됩니다. SQL Server 버전 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")의 기본 시작 값은 1로 설정되었습니다. 이 기본값은 이제 모든 백엔드의 CREATE SEQUENCE DDL 안에서 내보내집니다.

  더 보기

  [SQL Server에 IDENTITY와 구별되는 Sequence 지원 추가](migration_14.md#change-4235)

  참고: [#4235](https://www.sqlalchemy.org/trac/ticket/4235), [#4633](https://www.sqlalchemy.org/trac/ticket/4633)
- **[mssql] [usecase] [postgresql] [reflection] [schema]**

  커버링 인덱스(INCLUDE 열 포함)에 대한 지원을 개선했습니다. postgresql에서 INCLUDE 절이 있는 CREATE INDEX 문을 Core에서 렌더링하는 기능을 추가했습니다. 인덱스 리플렉션도 mssql과 postgresql (11+) 모두에서 INCLUDE 열을 별도로 보고합니다.

  참고: [#4458](https://www.sqlalchemy.org/trac/ticket/4458)
- **[mssql] [usecase] [postgresql]**

  부분 인덱스 / 필터링된 인덱스, 즉 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에 `mssql_where` 또는 `postgresql_where` 매개변수를 사용하는 인덱스의 검사 / 리플렉션 지원을 추가했습니다. 이 항목은 [`Inspector.get_indexes()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_indexes "sqlalchemy.engine.reflection.Inspector.get_indexes")가 반환하는 딕셔너리의 일부이자 리플렉션된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구조의 일부입니다. Ramon Williams님이 풀 리퀘스트를 제공했습니다.

  참고: [#4966](https://www.sqlalchemy.org/trac/ticket/4966)
- **[mssql] [usecase] [reflection]**

  SQL Server 방언에서 임시 테이블의 리플렉션 지원을 추가했습니다. 파운드 기호 “#”이 앞에 붙은 테이블 이름은 이제 MSSQL “tempdb” 시스템 카탈로그에서 인트로스펙션됩니다.

  참고: [#5506](https://www.sqlalchemy.org/trac/ticket/5506)
- **[mssql] [change]**

  SQL Server 버전 11 이상에서는 limit/offset에 윈도우 함수 대신 이제 SQL Server OFFSET 및 FETCH 키워드가 사용됩니다. LIMIT만 있는 쿼리에는 여전히 TOP이 사용됩니다. Elkin님이 풀 리퀘스트를 제공했습니다.

  참고: [#5084](https://www.sqlalchemy.org/trac/ticket/5084)
- **[mssql] [bug] [schema]**

  `sqlalchemy.engine.reflection.has_table()`이 임시 테이블에 대해 항상 `False`를 반환하던 문제를 수정했습니다.

  참고: [#5597](https://www.sqlalchemy.org/trac/ticket/5597)
- **[mssql] [bug]**

  [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 데이터 타입은 datetime을 담는 데이터 타입이므로, 그 기본 클래스가 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 클래스 계층을 기반으로 하도록 수정했습니다.

  참고: [#4980](https://www.sqlalchemy.org/trac/ticket/4980)
- **[mssql] [deprecated]**

  adodbapi와 mxODBC 방언은 사용 중단되었습니다.

  참고: [#5189](https://www.sqlalchemy.org/trac/ticket/5189)
- **[mssql]**

  mssql 방언은 최소한 MSSQL 2005가 사용된다고 가정합니다. 이전 버전이 감지되어도 강제로 예외가 발생하지는 않지만, 이전 버전에서는 작업이 실패할 수 있습니다.
- **[mssql] [reflection]**

  [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 객체의 리플렉션 지원의 일부로, [`Inspector.get_columns()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns") 메서드는 더 이상 `dialect_options`의 일부로 `mssql_identity_start`와 `mssql_identity_increment`를 반환하지 않습니다. 대신 `identity` 키의 정보를 사용하세요.

  참고: [#5527](https://www.sqlalchemy.org/trac/ticket/5527)
- **[mssql] [engine]**

  [`sqlalchemy.create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 `legacy_schema_aliasing` 매개변수를 사용 중단했습니다. 이는 버전 1.1부터 기본값이 False였던, 오래전에 구식이 된 매개변수입니다.

  참고: [#4809](https://www.sqlalchemy.org/trac/ticket/4809)

### oracle

- **[oracle] [usecase]**

  Oracle 방언의 max_identifier_length는 첫 연결 시 호환성 버전이 12.2 미만인 경우를 제외하면 이제 기본적으로 128자이며, 12.2 미만인 경우 레거시 길이인 30자가 사용됩니다. 이는 첫 연결 시 최대 식별자 길이 감지를 추가하고 Oracle 서버의 변경에 대해 경고하는, 1.3 시리즈에 커밋된 이슈의 연속입니다.

  더 보기

  [최대 식별자 길이](../dialects/oracle.md#oracle-max-identifier-lengths) - Oracle 방언 문서에 있음

  참고: [#4857](https://www.sqlalchemy.org/trac/ticket/4857)
- **[oracle] [change]**

  Oracle에서 사용되는 LIMIT / OFFSET 방식은 이제 SELECT 문을 ROWNUM을 포함하는 서브쿼리를 사용하는 문으로 투명하게 재작성할 때 이름 없는 서브쿼리 대신 이름 있는 서브쿼리를 활용합니다. 이 변경은 Core가 더 이상 이름 없는 서브쿼리를 직접 지원하지 않는 더 큰 변경의 일부이며, Oracle 방언 내에서 select() 구조의 내부 사용을 현대화하기 위한 것이기도 합니다.
- **[oracle] [bug]**

  oracle 데이터베이스에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 열 옵션 `nominvalue`와 `nomaxvalue`를 [``](#id1)NOMAXVALUE` and [``](#id3)NOMINVALUE``로 올바르게 렌더링합니다.
- **[oracle] [bug]**

  Oracle 방언의 [`INTERVAL`](../dialects/oracle.md#sqlalchemy.dialects.oracle.INTERVAL "sqlalchemy.dialects.oracle.INTERVAL") 클래스는 이제 [`Interval`](../core/type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval") 추상 버전의 올바른 서브클래스이자 올바른 “에뮬레이션” 기본 클래스의 서브클래스이므로, 네이티브 모드와 비네이티브 모드 모두에서 올바르게 동작합니다. 이전에는 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")만을 기반으로 했습니다.

  참고: [#4971](https://www.sqlalchemy.org/trac/ticket/4971)

### misc

- **[deprecated] [firebird]**

  이제 이 데이터베이스를 지원하는 서드파티 방언이 있으므로 Firebird 방언은 사용 중단되었습니다.

  참고: [#5189](https://www.sqlalchemy.org/trac/ticket/5189)
- **[misc] [deprecated]**

  Sybase 방언은 사용 중단되었습니다.

  참고: [#5189](https://www.sqlalchemy.org/trac/ticket/5189)
