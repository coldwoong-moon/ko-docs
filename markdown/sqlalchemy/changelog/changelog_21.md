<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_21.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 2.1 변경 이력

## 2.1.10

릴리스: December 4, 2026

### orm

- **[orm] [bug]**

  `synchronize_session="evaluate"`를 사용하거나 SET 값에 대해 `"fetch"`를 사용하는 ORM 지원 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 데이터베이스와 일치하지 않는 값을 가진 객체를 남기던 여러 문제를 수정했습니다:

  - SET 대상인 다른 열을 읽는 SET 표현식은 이제 SQL에서와 같이 UPDATE 이전의 값을 봅니다.
  - 만료된 어트리뷰트를 읽는 SET 표현식은 이제 내부 자리 표시자 객체를 값으로 저장하지 않고 대상 어트리뷰트를 만료시킵니다.
  - WHERE 조건에 필요한 어트리뷰트가 만료된 객체는, 행이 일치했는지와 관계없이 새 값을 받는 대신, DELETE에서 이미 그랬던 것처럼 이제 UPDATE에 의해 전체가 만료됩니다.
  - WHERE 및 SET 표현식의 Python 평가는 이제 목록 안의 NULL 값, 빈 `IN` 목록, NULL이 포함된 튜플을 포함하여 `AND`, `IN`, `NOT IN`에 대한 SQL의 NULL 처리를 따릅니다.
  - Python 평가의 정수 나머지 연산은 이제 SQL에서와 같이 피제수의 부호를 따릅니다.

  This change is also **backported** to: 2.0.59

  참고: [#13793](https://www.sqlalchemy.org/trac/ticket/13793)
- **[orm] [bug]**

  [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload"), [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 사용해 관계에 추가한 조건이, 자기 참조 관계의 다음 수준처럼 그 관계 아래에 있는 동일 엔티티의 추가 관계 로드에도 적용되어 해당 수준의 컬렉션까지 필터링하던 문제를 수정했습니다. 이제 이 조건은 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")에서 이미 그랬던 것처럼 로더 옵션이 가리키는 관계에만 적용되므로, 더 깊은 수준에서 추가 행이 로드될 수 있습니다. 이후 수준에 조건을 적용하려면 각 수준의 로더 옵션에 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 추가하거나, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")의 경우 [`selectinload.recursion_depth`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload.params.recursion_depth "sqlalchemy.orm.selectinload")를 사용할 수 있으며, 이때 조건은 해당 재귀로 로드되는 각 수준에 계속 적용됩니다.

  참고: [#13799](https://www.sqlalchemy.org/trac/ticket/13799)
- **[orm] [bug] [regression]**

  매핑된 엔티티나 어트리뷰트를 SQL 함수, [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 또는 동일한 엔티티에서 파생된 다른 표현식과 함께 선택할 때, 해당 표현식이 별도의 FROM 절 엔티티로 계산되어 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")가 [`AmbiguousColumnError`](../core/exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")를 발생시키던 [#8601](https://www.sqlalchemy.org/trac/ticket/8601)로 인한 회귀를 수정했습니다. 원본 풀 리퀘스트는 Frazer McLean님이 제공했습니다.

  참고: [#13817](https://www.sqlalchemy.org/trac/ticket/13817)
- **[orm] [bug] [regression]**

  [#12168](https://www.sqlalchemy.org/trac/ticket/12168)로 인한 회귀를 수정했습니다. [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능을 사용하는 컬렉션 기반 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 [`relationship.collection_class`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")가 [`ordering_list()`](../orm/extensions/orderinglist.md#sqlalchemy.ext.orderinglist.ordering_list "sqlalchemy.ext.orderinglist.ordering_list")가 반환하는 것처럼 클래스가 아닌 함수일 때, [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")를 컬렉션의 기반이 되는 일반 `list`, `set` 또는 `dict` 타입으로 설정하면 오류가 발생했습니다. 일반 컬렉션 타입을 허용하는 [#13718](https://www.sqlalchemy.org/trac/ticket/13718)의 수정이 이제 함수 기반 컬렉션 팩토리에도 적용됩니다.

  참고: [#13818](https://www.sqlalchemy.org/trac/ticket/13818)

### engine

- **[engine] [bug]**

  이벤트 리스너를 대상과 연결하는 동안 가비지 컬렉션이 발생하면 이벤트 레지스트리의 내부 리스너 관리 정보가 일관되지 않은 상태로 남아, 나중에 리스너의 대상이 가비지 컬렉션될 때 약한 참조 콜백 안에서 “Exception ignored while calling weakref callback”으로 보고되는 `KeyError`가 발생할 수 있던 문제를 수정했습니다. 이 문제는 [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")가 호출될 때처럼 다시 생성되는 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 적용된 리스너에서 간헐적으로 발생할 수 있었습니다.

  문제와 수정 방법을 찾아낸 공로는 Tommaso Movis님에게 있습니다.

  This change is also **backported** to: 2.0.59

  참고: [#13805](https://www.sqlalchemy.org/trac/ticket/13805)

### sql

- **[sql] [bug]**

  레이블, 열, 테이블 이름 같은 식별자나 문에 인라인으로 렌더링된 문자열 값에 `__[POSTCOMPILE_name]`이나 `__[SCHEMA_name]`처럼 SQLAlchemy가 내부적으로 사용하는 자리 표시자 토큰과 같은 텍스트가 들어 있으면, 문이 실행될 때 그 텍스트가 치환되어 식별자나 문자열의 따옴표 처리가 깨지던 문제를 수정했습니다. 그러한 이름이나 값을 신뢰할 수 없는 입력에서 가져온 경우, 문에 SQL이 주입될 수 있었습니다. 이제 `__[` 시퀀스 뒤에 대문자 단어와 밑줄이 이어지는 식별자와 인라인 리터럴 값은 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")로 거부됩니다. 기본 방식인 바인드 매개변수로 전달된 값은 영향을 받지 않습니다.

  This change is also **backported** to: 2.0.59

  참고: [#13830](https://www.sqlalchemy.org/trac/ticket/13830)

### asyncio

- **[asyncio] [usecase]**

  asyncio 확장에 2단계 트랜잭션 지원을 추가했습니다. [`AsyncConnection.begin_twophase()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase "sqlalchemy.ext.asyncio.AsyncConnection.begin_twophase") 메서드는 [`AsyncTransaction.prepare()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction.prepare "sqlalchemy.ext.asyncio.AsyncTransaction.prepare") 메서드와 [`AsyncTransaction.is_two_phase`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction.is_two_phase "sqlalchemy.ext.asyncio.AsyncTransaction.is_two_phase") 및 [`AsyncTransaction.xid`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction.xid "sqlalchemy.ext.asyncio.AsyncTransaction.xid") 어트리뷰트를 제공하는 [`AsyncTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncTransaction "sqlalchemy.ext.asyncio.AsyncTransaction")을 반환하며, [`AsyncConnection.recover_twophase()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.recover_twophase "sqlalchemy.ext.asyncio.AsyncConnection.recover_twophase"), [`AsyncConnection.commit_prepared()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.commit_prepared "sqlalchemy.ext.asyncio.AsyncConnection.commit_prepared") 및 [`AsyncConnection.rollback_prepared()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.rollback_prepared "sqlalchemy.ext.asyncio.AsyncConnection.rollback_prepared") 메서드가 대응하는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 메서드의 프록시로 추가되었습니다. Vinayak님이 풀 리퀘스트를 제공했습니다.

  참고: [#12803](https://www.sqlalchemy.org/trac/ticket/12803)

### postgresql

- **[postgresql] [bug]**

  asyncpg 방언이 대부분의 PostgreSQL 오류에 대해 오류의 SQLSTATE 클래스와 일치하는 [**PEP 249**](https://peps.python.org/pep-0249/) 서브클래스 대신 일반 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")를 발생시키던 문제를 수정했습니다. 이제 각 SQLSTATE 클래스는 psycopg에서 사용하는 것과 같은 예외 클래스에 매핑됩니다. 예를 들어 데이터 예외(클래스 22)는 [`DataError`](../core/exceptions.md#sqlalchemy.exc.DataError "sqlalchemy.exc.DataError")를, 교착 상태나 직렬화 실패(클래스 40)는 [`OperationalError`](../core/exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError")를 발생시키며, 달리 매핑되지 않은 오류는 [`DatabaseError`](../core/exceptions.md#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")를 발생시킵니다. 이들은 모두 여전히 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 서브클래스이므로 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")를 포착하는 코드는 영향을 받지 않습니다. 그러나 [`OperationalError`](../core/exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError")나 [`DatabaseError`](../core/exceptions.md#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")를 포착하는 asyncpg 애플리케이션은 이제 그 핸들러에서 교착 상태, 직렬화 실패, 문 타임아웃 같은 오류를 받을 수 있습니다. Max Azatian님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.59

  참고: [#13636](https://www.sqlalchemy.org/trac/ticket/13636)

### mysql

- **[mysql] [bug]**

  PyMySQL, aiomysql 및 asyncmy 드라이버가 발생시키는 “Packet sequence number wrong” 오류가 연결 끊김으로 간주되지 않아, [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 사용할 때 연결이 교체되지 않고 오류가 발생하던 문제를 수정했습니다. 이 오류는 서버나 MySQL Router 같은 프록시가 풀에서 유휴 상태인 연결로 오류를 보낼 때 발생할 수 있습니다.

  This change is also **backported** to: 2.0.59

  참고: [#13827](https://www.sqlalchemy.org/trac/ticket/13827)

### sqlite

- **[sqlite] [bug] [asyncio]**

  aiosqlite 방언에서 문의 실행을 기다리는 태스크를 취소하면 연결이 무효화된 후에도 데이터베이스 파일이 잠긴 상태로 남아, 버려진 커서가 가비지 컬렉션될 때까지 다른 연결의 커밋이 “database is locked”로 실패하던 문제를 수정했습니다. 이는 연결이 닫힐 때 `sqlite3` 모듈이 더 이상 미완료 문을 마무리하지 않는 Python 3.11 이상에서 발생합니다. 이제 이렇게 실행이 중단되면 커서가 닫힙니다.

  This change is also **backported** to: 2.0.59

  참고: [#13831](https://www.sqlalchemy.org/trac/ticket/13831)

### mssql

- **[mssql] [bug]**

  새로 생성된 기본 키를 가져오기 위해 `scope_identity()` 또는 `@@identity`에 의존하는 SQL Server의 INSERT가, `IGNORE_DUP_KEY`를 사용하는 인덱스에 의해 모든 행이 버려지거나 테이블에 `INSTEAD OF` 트리거가 있는 경우처럼 데이터베이스가 이 값에 대해 NULL을 반환하면 `TypeError`를 발생시키던 문제를 수정했습니다. 이제 이 값은 `None`으로 반환됩니다.

  문제와 수정 방법을 찾아낸 공로는 George Margaritis님에게 있습니다.

  This change is also **backported** to: 2.0.59

  참고: [#13824](https://www.sqlalchemy.org/trac/ticket/13824)

### oracle

- **[oracle] [bug]**

  Oracle 방언의 새로운 JSON 지원에서 `table.c.data["key"]`나 `table.c.data[("key", 1)]`처럼 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 열의 인덱스 연산에 지정한 키나 경로가 SQL 문자열 자체의 일부로 SQL 컴파일 캐시에 저장되던 심각한 문제를 수정했습니다. 이 때문에 구조는 같지만 다른 JSON 키를 사용하는 이후의 문이 원래 키가 들어 있는 캐시된 SQL을 사용하여, 잘못된 JSON 요소를 반환하거나 그 요소로 필터링했습니다. 이제 매개변수는 캐싱 단계 밖에서 올바르게 렌더링됩니다.

  참고: [#13829](https://www.sqlalchemy.org/trac/ticket/13829)

## 2.1.9

릴리스: November 16, 2026

### orm

- **[orm] [bug]**

  양방향 `post_update` 관계의 일대다 쪽처럼 [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship")로 구성된 일대다 관계의 부모 객체를 삭제하면, 남아 있는 관련 객체의 외래 키를 NULL로 설정하는 UPDATE를 해당 객체에 대한 일반 UPDATE에서 한 번, post-update로 다시 한 번, 총 두 번 내보내던 문제를 수정했습니다. 이제 post-update UPDATE만 내보내며, 부모 행의 DELETE보다 먼저 실행되도록 순서가 명시적으로 지정됩니다. 수정 방식은 18Abhinav07님이 제공했으며, 초기 분석을 해 주신 canblmz1님께 감사드립니다.

  This change is also **backported** to: 2.0.58

  참고: [#10936](https://www.sqlalchemy.org/trac/ticket/10936)
- **[orm] [bug]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")로 관계에 적용한 조건이, 로더 옵션의 부모 엔티티이기도 한 서브쿼리에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 참조할 때, 문이 컴파일된 캐시에서 조회된 이후에는 문의 첫 번째 실행에서 온 해당 서브쿼리 안의 바인드 매개변수 값을 사용하여 관련 컬렉션을 로드하던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13766](https://www.sqlalchemy.org/trac/ticket/13766)
- **[orm] [bug]**

  서브클래스별 관계에 대한 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")처럼 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션 아래에 중첩된 로더 옵션이, 이를 둘러싼 관계 로드가 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 생성한 것과 같은 별칭 엔티티에 대한 것이고, 동일한 로더 옵션을 사용하는 구조가 다른 부모 문이 이전에 실행되어 캐시되어 있으면, 조용히 건너뛰어지던 문제를 수정했습니다. 이제 selectin polymorphic 로더는 selectin 관계 로더가 이미 하고 있는 것과 같은 방식으로 캐시된 문의 옵션을 사용합니다.

  This change is also **backported** to: 2.0.58

  참고: [#13777](https://www.sqlalchemy.org/trac/ticket/13777)
- **[orm] [bug]**

  `subqueryload(A.bs.of_type(aliased(B)))`처럼 별칭 엔티티에 대한 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션 아래에 중첩된 로더 옵션이, 문이 컴파일된 캐시에서 제공되고 함수 안에서 문을 작성할 때 흔히 그러하듯 새로운 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 또는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 객체를 사용해 만들어진 경우, 조용히 건너뛰어지던 문제를 수정했습니다. [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only"), [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer"), [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 중첩 옵션은 문이 처음 실행될 때만 적용되었습니다. 이제 subquery 로더는 selectin 관계 로더와 같은 방식으로 캐시된 문의 옵션을 사용합니다.

  This change is also **backported** to: 2.0.58

  참고: [#13779](https://www.sqlalchemy.org/trac/ticket/13779)
- **[orm] [bug]**

  [`Mapper.polymorphic_load`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper")가 `"selectin"`으로 설정된 서브클래스가 있을 때, 문이 기본 클래스에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 또는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소에서 선택하거나 다른 엔티티를 포함하면서 그 구성 요소나 엔티티에 대한 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 또는 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 로더 옵션을 함께 사용하면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생하던 문제를 수정했습니다. 이제 서브클래스의 자동 로드는 이를 둘러싼 문에서 이미 적용된, 다른 엔티티를 참조하는 로더 옵션을 제외합니다.

  This change is also **backported** to: 2.0.58

  참고: [#13780](https://www.sqlalchemy.org/trac/ticket/13780)
- **[orm] [bug]**

  LIMIT, OFFSET, DISTINCT를 사용할 때처럼 문을 서브쿼리로 감싸는 조인 즉시 로딩이, 문이 동일한 서브클래스의 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에도 조인하고 ORDER BY 등에서 그 열을 참조할 때, 주 엔티티가 로드한 조인 상속 서브클래스 객체를 다른 행의 열 값으로 채우던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13798](https://www.sqlalchemy.org/trac/ticket/13798)
- **[orm] [bug] [regression]**

  상관된 LATERAL 서브쿼리에 대한 별칭 클래스와의 관계를 DISTINCT나 GROUP BY가 포함된 쿼리에서 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")로 로드할 때, LATERAL이 상관관계 없이 렌더링되어 잘못된 행을 반환하던 [#11226](https://www.sqlalchemy.org/trac/ticket/11226)으로 인한 회귀를 수정했습니다. 이제 쿼리가 서브쿼리로 감싸질 때 LATERAL 안의 상관 요소가 즉시 로딩 조인의 나머지 부분과 함께 조정됩니다.

  참고: [#13783](https://www.sqlalchemy.org/trac/ticket/13783)
- **[orm] [bug]**

  상관된 LATERAL 서브쿼리에 대한 별칭 클래스와의 관계를 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload"), [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 또는 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload")로 로드하거나, [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 부모로부터 조인 또는 조인 즉시 로딩할 때, LATERAL이 상관관계 없이 렌더링되어 잘못된 행을 반환하던 문제를 수정했습니다. 이제 이 각각의 경우에 LATERAL 안의 상관 요소가 부모에 맞게 조정됩니다.

  참고: [#13786](https://www.sqlalchemy.org/trac/ticket/13786)
- **[orm] [bug] [regression]**

  [`orm_insert_sentinel()`](../orm/mapping_api.md#sqlalchemy.orm.orm_insert_sentinel "sqlalchemy.orm.orm_insert_sentinel")을 사용하는 열이나 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")에 [`ColumnDefault`](../core/defaults.md#sqlalchemy.schema.ColumnDefault "sqlalchemy.schema.ColumnDefault") 또는 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체를 지정한 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 포함하는 ORM 매핑 데이터클래스가, 기본값 객체 자체가 INSERT 문에 매개변수 값으로 전달되어 플러시에 실패하던 [#13748](https://www.sqlalchemy.org/trac/ticket/13748)로 인한 회귀를 수정했습니다. 이제 이러한 객체는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에만 적용되고 어트리뷰트의 Python 측 기본값으로는 더 이상 사용되지 않으며, 어트리뷰트는 객체가 플러시될 때까지 `None`으로 유지됩니다.

  참고: [#13788](https://www.sqlalchemy.org/trac/ticket/13788)

### engine

- **[engine] [performance]**

  Cython 확장을 사용할 때 [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings")와 [`AsyncResult.mappings()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.mappings "sqlalchemy.ext.asyncio.AsyncResult.mappings")의 성능을 개선했습니다. 이제 각 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")으로 변환하는 작업이 [`Row._mapping`](../core/connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트에 대한 Python 수준의 접근을 거치지 않고 컴파일된 확장 안에서 수행되어, 행을 매핑으로 가져올 때 행당 오버헤드가 크게 줄어듭니다.

  참고: [#13769](https://www.sqlalchemy.org/trac/ticket/13769)
- **[engine] [bug]**

  문자열 시퀀스를 값으로 가진 키가 반복되면 [`URL.update_query_pairs()`](../core/engines.md#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")가 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")에 중첩 튜플을 생성하여 URL을 문자열로 렌더링하지 못하던 문제를 수정했습니다. 타입 어노테이션에는 표시되었지만 문서화되지 않았던, 문자열 시퀀스를 값으로 전달하는 방법이 이제 문서화되었으며, [`URL.update_query_pairs()`](../core/engines.md#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")와 [`URL.update_query_dict()`](../core/engines.md#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")의 어노테이션은 리스트만이 아니라 모든 문자열 시퀀스를 받도록 수정되었습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13770](https://www.sqlalchemy.org/trac/ticket/13770)

### sql

- **[sql] [bug]**

  `None`을 사용해 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")나 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")를 호출해도 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 캐시 키가 변경되지 않던 캐시 키 생성 문제를 수정했습니다. 이 때문에 상관관계를 비활성화하거나 모든 FROM 객체를 바깥쪽 SELECT와 상관시키는 문이, 그 외에는 동일하지만 기본 자동 상관 동작을 사용하는 문과 캐시된 SQL 문자열을 공유하여, 두 번째로 실행된 문에 대해 잘못된 SQL을 내보낼 수 있었습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13767](https://www.sqlalchemy.org/trac/ticket/13767)
- **[sql] [bug]**

  [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 안에서만, [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")의 왼쪽으로만, 또는 뒤에 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")가 이어지는 조인 안에서만 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 참조하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 [`Select.params()`](../core/selectable.md#sqlalchemy.sql.expression.Select.params "sqlalchemy.sql.expression.Select.params")나 [`cloned_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse")에 의해 올바르게 복사되지 않아, 컴파일된 캐시를 사용해 문을 호출할 때 새 매개변수 값이 무시되고 원래 값이 대신 사용될 수 있던 문제를 수정했습니다. [`Select.params()`](../core/selectable.md#sqlalchemy.sql.expression.Select.params "sqlalchemy.sql.expression.Select.params")가 더 이상 문을 복사하지 않는 2.1 시리즈에서도 이 문제는 여전히 [`cloned_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse")와 유사한 순회에 해당됩니다.

  또한 [`replacement_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse") 같은 순회가 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 또는 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")의 대상을 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")으로 교체하면, 결과 문의 FROM 절에 그 조인이 두 번 렌더링되던 관련 문제도 수정했습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13791](https://www.sqlalchemy.org/trac/ticket/13791)
- **[sql] [bug]**

  [`OperatorClass.COMPARISON`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.COMPARISON "sqlalchemy.sql.expression.OperatorClass.COMPARISON")을 동등 연산자와 순서 연산자([`OperatorClass.EQUALITY`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.EQUALITY "sqlalchemy.sql.expression.OperatorClass.EQUALITY") 및 [`OperatorClass.ORDERING`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.ORDERING "sqlalchemy.sql.expression.OperatorClass.ORDERING"))로 분리했습니다. [`HSTORE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 타입과 [`FunctionElement.table_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.table_valued "sqlalchemy.sql.functions.FunctionElement.table_valued")가 사용하는 타입은 이제 [`OperatorClass.EQUALITY`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.EQUALITY "sqlalchemy.sql.expression.OperatorClass.EQUALITY") 연산자 클래스를 가집니다.

  참고: [#13781](https://www.sqlalchemy.org/trac/ticket/13781)

### asyncio

- **[asyncio] [bug]**

  anyio에서 취소된 태스크에 자주 발생하지만 그럼에도 연결은 성공적으로 종료되는 `asyncio.CancelledError`를 이제 연결 풀이 ERROR가 아닌 DEBUG 수준으로 로깅합니다.

  This change is also **backported** to: 2.0.58

  참고: [#13772](https://www.sqlalchemy.org/trac/ticket/13772)

### postgresql

- **[postgresql] [bug]**

  [`TSQUERY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TSQUERY "sqlalchemy.dialects.postgresql.TSQUERY")와 [`REGCONFIG`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.REGCONFIG "sqlalchemy.dialects.postgresql.REGCONFIG") 타입이 PostgreSQL 방언에서 제공되는데도, `tsquery` 또는 `regconfig` 타입의 PostgreSQL 열을 리플렉션하면 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")을 반환하고 경고를 내보내던 문제를 수정했습니다. 이제 이 타입들은 [`TSVECTOR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TSVECTOR "sqlalchemy.dialects.postgresql.TSVECTOR")와 같은 방식으로 리플렉션을 위해 매핑됩니다. Lushiyao5님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.58

  참고: [#13762](https://www.sqlalchemy.org/trac/ticket/13762)

### mssql

- **[mssql] [bug] [reflection]**

  SQL Server에서 테이블의 기본 키 제약 조건에 대한 리플렉션이, 트랜잭션 안에서 기본 키가 있는 테이블을 생성 중인 다른 세션에 의해 블로킹되거나 교착 상태에 빠질 수 있던 문제를 일반 테이블과 임시 테이블 모두에 대해 수정했습니다. 이제 기본 키 리플렉션에 사용되는 카탈로그 쿼리는 다른 세션이 잠근 행을 건너뜁니다.

  참고: [#13789](https://www.sqlalchemy.org/trac/ticket/13789)

## 2.1.8

릴리스: November 3, 2026

### general

- **[general] [change]**

  이제 소스 배포판과 모든 휠을 포함하여 릴리스를 위해 PyPI에 게시되는 모든 파일은 SQLAlchemy의 GitHub Actions 워크플로에서 PyPI의 신뢰할 수 있는 게시(trusted publishing) 메커니즘을 사용해 업로드되고 [**PEP 740**](https://peps.python.org/pep-0740/) 증명을 포함하므로, 릴리스의 모든 파일이 출처 정보를 가집니다. 이전에는 소스 배포판과 일부 휠이 증명 없이 업로드되어, PyPI가 최근 릴리스에 대해 출처 경고를 표시했습니다.

  This change is also **backported** to: 2.0.57

  참고: [#13759](https://www.sqlalchemy.org/trac/ticket/13759)

## 2.1.7

릴리스: November 3, 2026

### orm

- **[orm] [feature]**

  새 연결을 획득하지 않고 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 이미 획득한 연결을 반환하는 [`SessionTransaction.connections`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction.connections "sqlalchemy.orm.SessionTransaction.connections")와 [`SessionTransaction.bound_connection()`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction.bound_connection "sqlalchemy.orm.SessionTransaction.bound_connection")을 추가했습니다. 예를 들어 추가 SQL을 내보내기 전에 트랜잭션의 연결 중 무효화된 것이 있는지 확인할 수 있습니다. [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")가 반환하는 SAVEPOINT 트랜잭션은 해당 SAVEPOINT 안에서 사용된 연결만 보고하며, [`Session.get_transaction()`](../orm/session_api.md#sqlalchemy.orm.Session.get_transaction "sqlalchemy.orm.Session.get_transaction")이 반환하는 루트 트랜잭션은 모든 연결을 보고합니다. 동일한 접근자를 [`AsyncSessionTransaction`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSessionTransaction "sqlalchemy.ext.asyncio.AsyncSessionTransaction")에서도 사용할 수 있으며, 이 경우 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체를 반환합니다. Artur Shiriev님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`SessionTransaction.connections`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction.connections "sqlalchemy.orm.SessionTransaction.connections")

  [`SessionTransaction.bound_connection()`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction.bound_connection "sqlalchemy.orm.SessionTransaction.bound_connection")

  참고: [#13685](https://www.sqlalchemy.org/trac/ticket/13685)
- **[orm] [bug]**

  서로 다른 서브클래스에 대한 두 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소처럼, 서로 다른 클래스의 대상을 사용해 동일한 관계를 따라 둘 이상의 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 로더 옵션을 적용하면 이제 유용한 정보를 담은 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이전에는 컴파일 중에 메시지 없는 `AssertionError`로 실패했습니다. 각 대상이 기본 테이블의 자체 별칭 복사본을 가져오므로 이 옵션들은 조합할 수 없습니다. 하나의 관계를 따라 여러 서브클래스를 로드하려면 모든 대상 클래스를 포함하는 단일 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 객체를 사용해야 합니다.

  This change is also **backported** to: 2.0.56

  참고: [#13751](https://www.sqlalchemy.org/trac/ticket/13751)
- **[orm] [bug]**

  바깥쪽 문이 컴파일된 캐시에서 조회될 때, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")로 관계에 적용한 조건이 관계의 조인 조건에 대해 괄호로 묶이지 않아, [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")로 구성된 조건이 `a = ? AND b = ? OR c = ?`로 렌더링되던 문제를 수정했습니다. [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")의 경우 이로 인해 다른 부모에 속한 행이 컬렉션에 로드될 수 있었습니다. 이 문제는 보통 다중 스레드 애플리케이션에서 경쟁 조건으로 나타났지만, 문이 실행되는 순서에 따라 단일 스레드 안에서도 발생할 수 있었습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13753](https://www.sqlalchemy.org/trac/ticket/13753)
- **[orm] [bug] [regression]**

  서로 다른 엔티티에 대해 둘 이상의 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 사용하고, [`Comparator.any()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")와 [`Comparator.has()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")를 사용하는 등으로 각 옵션의 조건이 상대 엔티티를 참조할 때, 컴파일 시 `RecursionError`로 실패하던 [#13070](https://www.sqlalchemy.org/trac/ticket/13070)으로 인한 회귀를 수정했습니다. 이제 로더 조건 옵션은 자신의 조건 안에 어떤 수준으로든 중첩된 SELECT에는 더 이상 적용되지 않습니다. 이전에는 조건 바로 안에 있는 SELECT에 대해서만 이를 확인했습니다. 이로써 명시적 서브쿼리를 사용해 서로를 참조하는 조건에서 발생하던 동일한 `RecursionError`도 해결되며, 이 문제는 2.0 시리즈에도 존재합니다. 흔치 않은 사용 사례이므로 현재로서는 백포트할 계획이 없습니다.

  참고: [#13714](https://www.sqlalchemy.org/trac/ticket/13714)
- **[orm] [bug]**

  [`Session.merge_all()`](../orm/session_api.md#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all")이 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")와 달리 병합하는 동안 autoflush를 비활성화하지 않아, 병합 캐스케이드 중에 내보낸 지연 로드가 부분적으로 병합된 객체를 autoflush하여 무결성 오류나 다른 실패로 이어질 수 있던 문제를 수정했습니다.

  참고: [#13715](https://www.sqlalchemy.org/trac/ticket/13715)
- **[orm] [bug] [regression]**

  [#12168](https://www.sqlalchemy.org/trac/ticket/12168)로 인한 회귀를 수정했습니다. [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능과 [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict") 같은 사용자 지정 [`relationship.collection_class`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")를 사용하는 컬렉션 기반 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서, [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")에 `default_factory=dict`를 지정하는 것처럼 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")를 컬렉션 클래스의 기반이 되는 일반 `dict`, `list` 또는 `set` 타입으로 설정하면 오류가 발생했습니다. 이제 정확한 컬렉션 클래스 외에 일반 컬렉션 타입도 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")로 허용됩니다.

  참고: [#13718](https://www.sqlalchemy.org/trac/ticket/13718)
- **[orm] [bug] [regression]**

  단일 상속 서브클래스나 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소와 함께 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하는 경우처럼 별칭이 지정된 대상에 대해 다대다 관계를 로드할 때, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 전략이 연관 테이블과 별칭 대상 사이의 조인을 별칭이 없는 테이블 이름으로 렌더링하여 잘못된 SQL을 생성하던 [#5987](https://www.sqlalchemy.org/trac/ticket/5987)로 인한 회귀를 수정했습니다.

  참고: [#13726](https://www.sqlalchemy.org/trac/ticket/13726)
- **[orm] [bug] [regression]**

  [`Session.begin_nested()`](../orm/session_api.md#sqlalchemy.orm.Session.begin_nested "sqlalchemy.orm.Session.begin_nested")로 시작한 SAVEPOINT가 연결에 실행 옵션을 두 번째로 적용하여 `isolation_level` 같은 옵션이 예외를 발생시키던 문제를 수정했습니다. 또한 SAVEPOINT 안에서 [`Session.connection()`](../orm/session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")에 전달한 실행 옵션은, 연결이 이미 존재하면 이제 문서화된 대로 경고와 함께 무시됩니다. 이전에는 적용되었습니다.

  참고: [#13744](https://www.sqlalchemy.org/trac/ticket/13744), [#13745](https://www.sqlalchemy.org/trac/ticket/13745)
- **[orm] [bug] [regression]**

  [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 매핑에서 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")와 함께 [`mapped_column.use_existing_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column")을 사용하는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 지정된 기본값을 저장하지 않던 [#12168](https://www.sqlalchemy.org/trac/ticket/12168)로 인한 회귀를 수정했습니다. 이 경우 슈퍼클래스 테이블의 기존 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 매핑되므로, 기본값이 INSERT에 적용되지 않고 슈퍼클래스 열의 기본값이 있으면 그것이 대신 사용되었습니다. 이제 작업 단위(unit of work)는 매핑된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 동일한 기본값을 제공하지 않는 경우, 설정된 적 없는 어트리뷰트의 데이터클래스 기본값을 INSERT 문에 전달합니다. 어트리뷰트는 객체가 플러시될 때까지 계속 설정되지 않은 상태로 남으므로 [#12168](https://www.sqlalchemy.org/trac/ticket/12168)에서 확립된 동작은 유지됩니다.

  여기에는 명시적으로 `None`으로 설정된 어트리뷰트에 대한 동작 변경이 포함됩니다. ORM은 [기본값이 있는 열에 NULL 강제하기](../orm/persistence_techniques.md#session-forcing-null)에 설명된 대로 기본값이 있는 열에 대해 이를 기본값 사용 사례로 취급합니다. 이제 이러한 어트리뷰트는 설정된 적 없는 어트리뷰트와 일관되게 서브클래스의 데이터클래스 기본값을 받습니다. 이전에는 슈퍼클래스 열의 기본값이 적용되었습니다.

  참고: [#13748](https://www.sqlalchemy.org/trac/ticket/13748)

### engine

- **[engine] [bug]**

  미리 실행되는 SQL 표현식 열 기본값처럼 주 문과 별도로 실행되는 “부수” 문의 바인드 매개변수를 로깅할 때 [`create_engine.hide_parameters`](../core/engines.md#sqlalchemy.create_engine.params.hide_parameters "sqlalchemy.create_engine") 매개변수가 지켜지지 않아 매개변수 값이 평문으로 로그에 기록되던 문제를 수정했습니다. 이제 이러한 매개변수는 주 문의 매개변수와 같은 방식으로 숨겨집니다.

  This change is also **backported** to: 2.0.56

  참고: [#13724](https://www.sqlalchemy.org/trac/ticket/13724)
- **[engine] [bug]**

  [`ConnectionEvents.before_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute")처럼 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 클래스 자체에 설정된 이벤트 리스너가, 연결된 이벤트 리스너가 없는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 얻은 연결에 대해 호출되지 않던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13743](https://www.sqlalchemy.org/trac/ticket/13743)
- **[engine] [bug]**

  제너레이터나 다른 일회용 이터러블을 전달하면 이터러블이 내부에서 두 번 소비되어 [`URL.difference_update_query()`](../core/engines.md#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query")가 매개변수를 전혀 제거하지 않던 문제를 수정했습니다. Huang-404-Q님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13757](https://www.sqlalchemy.org/trac/ticket/13757)
- **[engine] [bug] [regression]**

  체크아웃된 풀 연결이 참조 순환의 일부로 가비지 컬렉션될 때 Python 3.15에서 풀로 반환되지 않아 풀의 슬롯을 영구적으로 차지하던 회귀를 수정했습니다. 이는 Python 3.15에서 약한 참조 콜백이 실행된 후에야 콜백이 없는 약한 참조를 지우도록 가비지 컬렉터가 변경되어, 2.1.0rc2에서 도입된 풀의 `weakref.finalize()` 기반 정리를 방해했기 때문에 발생했습니다. 트랜잭션 중에 닫지 않고 버려진 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 영향을 받았습니다.

  참고: [#13738](https://www.sqlalchemy.org/trac/ticket/13738)

### sql

- **[sql] [bug] [oracle] [postgresql]**

  [`ForeignKeyConstraint.ondelete`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.ondelete "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKeyConstraint.onupdate`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.onupdate "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKeyConstraint.initially`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.initially "sqlalchemy.schema.ForeignKeyConstraint") 및 [`ForeignKeyConstraint.match`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.match "sqlalchemy.schema.ForeignKeyConstraint") 매개변수가 받는 키워드 구문에 적용되는 유효성 검사를 모든 백엔드에 일관되게 적용되도록 재작업했습니다. 이전에는 일부 구문이 고정된 키워드 목록과 대조되어 백엔드별 구문이 거부되었고, 모든 백엔드의 `MATCH`, Oracle 방언의 `ON DELETE`, PostgreSQL이 `SET NULL` / `SET DEFAULT`에 허용하는 열 목록을 포함한 다른 구문은 전혀 검사되지 않아 임의의 텍스트가 DDL에 렌더링될 수 있었습니다. 이제 이 구문들은 임의의 SQL 키워드 시퀀스로 허용되고 키워드가 유효한지는 데이터베이스가 판단하도록 맡기며, 구두점이나 따옴표 같은 다른 문자가 포함된 구문에는 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. PostgreSQL에서 `SET NULL` / `SET DEFAULT`의 열 목록은 일반 또는 큰따옴표로 묶인 열 이름의 쉼표로 구분된 목록으로 허용됩니다. basavaraj-sm05님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13727](https://www.sqlalchemy.org/trac/ticket/13727)
- **[sql] [bug] [regression]**

  [`ColumnOperators.is_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")와 [`ColumnOperators.is_not()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 연산자가 모든 데이터 타입에 존재하지는 않는 [`OperatorClass.COMPARISON`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.COMPARISON "sqlalchemy.sql.expression.OperatorClass.COMPARISON") 연산자 클래스에 할당되던 [#12736](https://www.sqlalchemy.org/trac/ticket/12736)으로 인한 회귀를 수정했습니다. 이 연산자들은 모든 SQL 데이터 타입에 유효하므로 이제 [`OperatorClass.BASE`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")의 일부이며, `hstore_column.is_not(None)` 같은 표현식이 더 이상 사용 중단 경고를 내보내지 않습니다.

  참고: [#13719](https://www.sqlalchemy.org/trac/ticket/13719)

### typing

- **[typing] [bug]**

  SQL 타입 인수에서 Python 타입을 추론하는 구성 요소를 `x: Column[int | None] = Column(Integer)`나 `x: ColumnElement[int | None] = cast(expr, Integer)`처럼 더 넓게 선언된 타입에 할당할 수 없어, mypy에서는 호환되지 않는 인수 오류가, pyright에서는 호환되지 않는 할당 오류가 발생하던 타이핑 문제를 수정했습니다. 이 구성 요소는 여전히 주어진 SQL 타입에서 타입을 추론하며 `Column(Integer)`는 `Column[int]`로 타입이 지정됩니다. 이제 이 타입은 선언된 타입에 의해 넓혀질 수 있으며, null 허용 여부도 그곳에서 표시됩니다. 이는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast"), [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast"), [`type_coerce()`](../core/sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce"), [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam"), [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal"), [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column"), [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column"), [`label()`](../core/sqlelement.md#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label"), [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast"), [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function"), [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 및 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY")에 적용되며, 이들을 더 넓은 `Mapped[]` 어노테이션에 할당되는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred"), [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 같은 ORM 구성 요소에 전달하는 경우도 포함됩니다.

  여기에는 `x: Named[int | None] = Column(SmallInteger)`처럼 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 클래스 안에서 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 더 넓은 [`Named`](../core/metadata.md#sqlalchemy.schema.Named "sqlalchemy.schema.Named") 어노테이션에 할당하는 것이 포함되며, 이를 위해 [`Named`](../core/metadata.md#sqlalchemy.schema.Named "sqlalchemy.schema.Named")는 이제 공변적(covariant)입니다.

  참고: [#13654](https://www.sqlalchemy.org/trac/ticket/13654)

### asyncio

- **[asyncio] [bug]**

  Python 3.11에서 태스크가 취소된 것과 같은 이벤트 루프 반복에서 연결이 풀로 반환되면, [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")에서 연결을 기다리는 태스크에 전달된 asyncio 취소가 유실되던 문제를 수정했습니다. 태스크는 연결을 받고 취소되지 않은 것처럼 계속 실행되었습니다. 이는 Python 3.12에서 수정된 `asyncio.wait_for()`의 알려진 문제 때문이었습니다. 이제 Python 3.11에서 풀은 연결을 기다릴 때 `asyncio.wait_for()` 대신 `asyncio.timeout()`을 사용합니다. `asyncio.timeout()`을 사용할 수 없는 Python 3.10 및 이전 버전에서는 이 문제가 남아 있습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13749](https://www.sqlalchemy.org/trac/ticket/13749)

### mssql

- **[mssql] [bug] [reflection]**

  `#tmp` 같은 SQL Server 로컬 임시 테이블의 리플렉션은 이제 여러 세션에 같은 이름의 테이블이 동시에 존재하는 경우를 지원하며, 각 세션은 자신의 테이블을 리플렉션합니다. 이전에는 조회를 현재 세션으로 제한하는 역할을 하는 `object_id()` 함수를 사용하지 않고 테이블을 찾았으므로, 다른 세션에 있는 같은 이름의 테이블이 리플렉션을 방해했습니다. 이 변경은 다른 세션이 트랜잭션 안에서 비슷한 이름의 임시 테이블을 생성하는 동안 임시 테이블을 리플렉션할 때 발생할 수 있던 블로킹과 교착 상태도 제거합니다.

  This change is also **backported** to: 2.0.56

  참고: [#13754](https://www.sqlalchemy.org/trac/ticket/13754)

## 2.1.6

릴리스: October 21, 2026

### orm

- **[orm] [bug]**

  동일성 맵(identity map)에 있는 만료된 객체를 동일한 기본 키를 가진 새로 플러시된 객체로 교체하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 플러시가, 오로지 “Identity map already had an identity” 경고를 내보낼지 판단하기 위해 만료된 객체를 새로 고치는 SELECT를 내보내던 문제를 수정했습니다. 이는 트랜잭션 안에서 로드된 행이 롤백되고 그 기본 키 값이 이후 재사용될 때 발생할 수 있었으며, 그 로드 중에 만료된 객체가 가비지 컬렉션되면 `AttributeError`로 이어질 수 있었습니다. 이제 이 검사는 SQL을 내보내지 않으며, 이런 방식으로 교체된 만료된 객체 때문에 더 이상 경고를 내보내지 않습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13711](https://www.sqlalchemy.org/trac/ticket/13711)
- **[orm] [bug] [regression]**

  동일한 엔티티에 대해 둘 이상의 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 사용하고 조건이 해당 엔티티를 참조하는 상관 서브쿼리를 사용할 때, 컴파일 시 `RecursionError`로 실패하던 [#13070](https://www.sqlalchemy.org/trac/ticket/13070)으로 인한 회귀를 수정했습니다.

  참고: [#13701](https://www.sqlalchemy.org/trac/ticket/13701)
- **[orm] [bug] [regression]**

  [#7066](https://www.sqlalchemy.org/trac/ticket/7066)에서 도입된 문에 대한 `.params()`의 새 구현으로 인한 회귀를 수정했습니다. [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")로 만든 ORM 문의 `.params()` 메서드에 전달된 매개변수 값이, 캐시가 비활성화되었거나 문을 직접 문자열화하는 경우처럼 컴파일된 문 캐시 없이 문이 컴파일될 때 적용되지 않아, 바인드 매개변수에 값이 필요하다는 오류로 이어졌습니다.

  참고: [#13709](https://www.sqlalchemy.org/trac/ticket/13709)

### orm extensions

- **[bug] [orm extensions]**

  [대안적 클래스 계측](../orm/extensions/instrumentation.md#instrumentation-toplevel) 확장에서 서로 다른 계측 구현을 사용할 때 `typing.Generic`을 상속하는 관련 없는 클래스들이 잘못 `TypeError`를 발생시킬 수 있던 문제를 수정했습니다. TomasCaruso10님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13680](https://www.sqlalchemy.org/trac/ticket/13680)

### engine

- **[engine] [usecase]**

  True로 설정하면 `key=`처럼 값이 비어 있는 쿼리 문자열 매개변수를 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리에 빈 문자열로 유지하는 [`make_url.keep_blank_values`](../core/engines.md#sqlalchemy.engine.make_url.params.keep_blank_values "sqlalchemy.engine.make_url") 및 [`URL.update_query_string.keep_blank_values`](../core/engines.md#sqlalchemy.engine.URL.update_query_string.params.keep_blank_values "sqlalchemy.engine.URL.update_query_string") 매개변수를 추가했습니다. 이를 통해 빈 문자열 쿼리 값을 가진 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")이 [`URL.render_as_string()`](../core/engines.md#sqlalchemy.engine.URL.render_as_string "sqlalchemy.engine.URL.render_as_string")과 [`make_url()`](../core/engines.md#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url")을 거쳐 왕복 변환될 수 있습니다. 다른 타입으로 변환되는 쿼리 매개변수에 대해 방언이 빈 문자열을 허용하지 않을 수 있으므로, 빈 값을 생략하는 기본 동작은 변경되지 않았습니다.

  참고: [#13697](https://www.sqlalchemy.org/trac/ticket/13697)

### sql

- **[sql] [bug]**

  DML 구성 요소 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")와 관련된 캐시 키 생성 문제를 수정했습니다. [`Insert.from_select.include_defaults`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select.params.include_defaults "sqlalchemy.sql.expression.Insert.from_select"), [`UpdateBase.return_defaults()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 및 [`UpdateBase.return_defaults.supplemental_cols`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults.params.supplemental_cols "sqlalchemy.sql.expression.UpdateBase.return_defaults") 매개변수/어트리뷰트가 이제 캐시 키의 일부로 간주됩니다.

  This change is also **backported** to: 2.0.56

  참고: [#13686](https://www.sqlalchemy.org/trac/ticket/13686), [#13687](https://www.sqlalchemy.org/trac/ticket/13687)
- **[sql] [bug]**

  IN 표현식의 매개변수처럼 “확장(expanding)” 매개변수에 대해 문 실행 시점에 생성되는 개별 바인드 매개변수가 같은 문에 있는 다른 바인드 매개변수와 동일한 이름을 가질 수 있어, 다른 매개변수의 값이 IN 목록의 요소 값으로 조용히 바뀌던 문제를 수정했습니다. 이제 이 시나리오에서 이름이 서로 구별되도록 처리됩니다.

  This change is also **backported** to: 2.0.56

  참고: [#13695](https://www.sqlalchemy.org/trac/ticket/13695)

### asyncio

- **[asyncio] [bug]**

  [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에서 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique") 또는 [`AsyncResult.columns()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.columns "sqlalchemy.ext.asyncio.AsyncResult.columns")를 호출해도 이후의 [`AsyncResult.scalars()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars") 또는 [`AsyncResult.mappings()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.mappings "sqlalchemy.ext.asyncio.AsyncResult.mappings") 호출에 아무런 영향을 주지 않던 문제를 수정했습니다. 결과로 만들어지는 [`AsyncScalarResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 또는 [`AsyncMappingResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")가 그러한 수정이 포함되지 않은 내부의 동기 결과로부터 만들어졌기 때문입니다. 이제 중복 제거 필터링과 열 선택이 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 및 [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings")에서와 같은 방식으로 이어집니다. 이를 통해 무엇보다도 컬렉션에 대한 조인 즉시 로딩과 함께 [`AsyncSession.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream")을 사용한 다음 `.unique().scalars()`를 호출할 수 있습니다. 이전에는 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")를 호출해야 한다는 오류가 발생했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13688](https://www.sqlalchemy.org/trac/ticket/13688)
- **[asyncio] [bug]**

  [`AsyncResult.freeze()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.freeze "sqlalchemy.ext.asyncio.AsyncResult.freeze") 메서드가 결과에서 행을 가져오지 못해, Core 결과의 경우 호출하면 `TypeError`를 발생시키는 [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 생성하고, 행마다 단일 엔티티를 반환하는 ORM 결과의 경우 즉시 `AttributeError`를 발생시키던 문제를 수정했습니다. 이제 이 메서드는 동기 [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드와 같은 방식으로 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")와 [`AsyncResult.columns()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.columns "sqlalchemy.ext.asyncio.AsyncResult.columns")를 따르면서 비동기 커서에서 모든 행을 완전히 가져옵니다.

  This change is also **backported** to: 2.0.56

  참고: [#13689](https://www.sqlalchemy.org/trac/ticket/13689)
- **[asyncio] [bug]**

  [`AsyncConnection.close()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.close "sqlalchemy.ext.asyncio.AsyncConnection.close")가 받은 취소가 제대로 처리되지 않아, 이후 풀에서 체크아웃되는 연결을 방해할 수 있는 일관되지 않은 상태로 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 남던 [#12710](https://www.sqlalchemy.org/trac/ticket/12710)으로 인한 회귀를 수정했습니다. 이제 이 경우 연결이 완전히 닫힙니다.

  This change is also **backported** to: 2.0.56

  참고: [#13699](https://www.sqlalchemy.org/trac/ticket/13699)

### mysql

- **[mysql] [bug]**

  [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM") 또는 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 타입의 값에 있는 백슬래시가 DDL에 렌더링될 때 이스케이프되지 않아, MySQL의 기본 `sql_mode`에서 잘못된 값이나 잘못된 형식의 문으로 이어지던 문제를 수정했습니다. 이제 `NO_BACKSLASH_ESCAPES`가 적용되어 있지 않는 한, 백슬래시는 다른 문자열 리터럴과 같은 방식으로 이스케이프됩니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.56

  참고: [#13466](https://www.sqlalchemy.org/trac/ticket/13466)

## 2.1.5

릴리스: October 16, 2026

### orm

- **[orm] [feature]**

  [`Unmapped`](../orm/mapping_api.md#sqlalchemy.orm.Unmapped "sqlalchemy.orm.Unmapped") 어노테이션과 [`unmapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column") 구성 요소를 추가하여, Declarative 모델에서 “제외된” 열, 즉 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 일부이지만 매핑되지 않는 열을 두는 declarative 호환 방식을 제공합니다. 이는 Declarative 매핑을 사용할 때 이 목적으로 [`Mapper.exclude_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper")를 사용하던 것을 대체합니다.

  더 보기

  [테이블에 속하지만 매핑되지 않는 열](../orm/declarative_tables.md#orm-declarative-unmapped-column)

  참고: [#13650](https://www.sqlalchemy.org/trac/ticket/13650)
- **[orm] [bug] [regression]**

  버전 2.0.36의 [#11917](https://www.sqlalchemy.org/trac/ticket/11917)로 인한 회귀를 수정했습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있는 둘 이상의 객체와 일치하는 WHERE 조건을 사용하는 ORM 지원 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")가, 서버 측 onupdate 열과 SQL 표현식으로 SET된 열을 일치하는 객체 중 하나에서만 만료시켜, 나머지 객체에는 해당 어트리뷰트의 오래된 값이 남았습니다. 이제 일치하는 모든 객체에서 이 열들이 만료됩니다.

  This change is also **backported** to: 2.0.55

  참고: [#13675](https://www.sqlalchemy.org/trac/ticket/13675)
- **[orm] [deprecated]**

  Declarative 매핑에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 등으로 클래스에 선언된 어트리뷰트를 제외하기 위해 [`Mapper.exclude_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.exclude_properties "sqlalchemy.orm.Mapper")나 [`Mapper.include_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.include_properties "sqlalchemy.orm.Mapper") 매개변수를 사용하는 것은 사용 중단되었으며 이제 사용 중단 경고를 내보냅니다. 이 사용법은 지원된 적이 없으며, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")에 전달된 인수에 따라 어트리뷰트가 그대로 매핑된 상태로 남을 수 있었습니다. 특히 2.1부터는 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")가 있는 ORM 매핑 데이터클래스가 여기에 포함됩니다. 대신 새로운 [`unmapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_column "sqlalchemy.orm.unmapped_column") 구성 요소를 사용해야 합니다. `__table__`, `__table_args__` 또는 테이블 리플렉션에서 온 열처럼 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에만 존재하는 열을 제외하는 것은 영향을 받지 않습니다.

  참고: [#13650](https://www.sqlalchemy.org/trac/ticket/13650)

### schema

- **[schema] [bug]**

  `postgresql_not_valid`처럼 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 또는 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")에 설정된 방언별 키워드 인수가 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 생성하는 제약 조건의 복사본으로 전달되지 않아, 복사된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 이 옵션 없이 DDL을 생성하던 문제를 수정했습니다. [#5276](https://www.sqlalchemy.org/trac/ticket/5276)의 수정은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")에 대해서만 이 동작을 확립했습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13677](https://www.sqlalchemy.org/trac/ticket/13677)

### asyncio

- **[asyncio] [bug]**

  문이 실행되는 동안 받은 것과 같은 첫 번째 취소로 무효화된 asyncio 연결을 연결 풀이 닫는 동안 태스크가 두 번째로 취소되면, 닫힌 연결이 풀에 그대로 남아 다음 체크아웃에 제공되고 처음 사용할 때 실패하던 문제를 수정했습니다. 이제 풀은 닫기를 시도한 후에는 모든 경우에 연결을 버립니다. 이 상황은 태스크가 스코프를 벗어날 때까지 취소를 반복해서 전달하는 AnyIO 취소 스코프로 취소된 태스크에서 무조건 발생합니다.

  This change is also **backported** to: 2.0.55

  참고: [#13673](https://www.sqlalchemy.org/trac/ticket/13673)
- **[asyncio] [bug]**

  [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 핸들러 안에서 발생한 예외로 고립된 연결을 풀이 닫는 동안 전달된 asyncio 취소가 억제되고 그 자리에 원래 예외가 발생하던 [#13548](https://www.sqlalchemy.org/trac/ticket/13548)로 인한 회귀를 수정했습니다. 그 결과 태스크는 취소된 상태로 끝나지 않았고, 재시도하기 위해 일반 예외를 포착하는 코드는 취소된 후에도 계속 실행되었습니다. 이제 `CancelledError`가 전파됩니다.

  이 변경의 일부로, 그 밖의 다양한 취소 시나리오도 찾아내어 수정했습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13678](https://www.sqlalchemy.org/trac/ticket/13678)

## 2.1.4

릴리스: October 7, 2026

### orm

- **[orm] [bug] [regression]**

  매핑된 Declarative 클래스의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 것이 아닌 다른 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 두기 위해 그 클래스의 `metadata` 어트리뷰트에 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 할당하면, 어트리뷰트 이름 `metadata`는 예약된 상태로 두어야 한다는 경고를 내보내던 [#13333](https://www.sqlalchemy.org/trac/ticket/13333)으로 인한 회귀를 수정했습니다. 이제 이 경고는 `metadata` 어트리뷰트에 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 아닌 객체를 할당할 때만 내보냅니다.

  참고: [#13659](https://www.sqlalchemy.org/trac/ticket/13659)

### orm extensions

- **[bug] [orm extensions]**

  [변경 추적](../orm/extensions/mutable.md#mutable-toplevel) 확장에서 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 제자리 `|=` 연산자와 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 제자리 `*=` 연산자가 변경 이벤트를 내보내지 않아, 수정이 감지되지 않고 다음 플러시에서 저장되지 않던 문제를 수정했습니다. 이제 이 연산자들은 [`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")의 제자리 집합 연산자 및 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 `+=` 연산자와 같은 방식으로 [`Mutable.changed()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.changed "sqlalchemy.ext.mutable.Mutable.changed")를 호출합니다.

  This change is also **backported** to: 2.0.55

  참고: [#13643](https://www.sqlalchemy.org/trac/ticket/13643)

### engine

- **[engine] [bug] [regression]**

  행을 반환하지 않는 컴파일된 문에 사용된 DBAPI 커서가 실행 후 닫히지 않고 가비지 컬렉션될 때 해제되도록 방치되던 1.4 시리즈의 회귀를 수정했습니다. 이러한 문에는 [`CreateTable`](../core/ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 및 [`DropTable`](../core/ddl.md#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable") 같은 DDL 구성 요소와 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")가 내보내는 SAVEPOINT, ROLLBACK TO SAVEPOINT, RELEASE SAVEPOINT 문이 포함됩니다. 이제 커서는 1.3에서 그랬고 INSERT, UPDATE, DELETE, [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 문에서 이미 그러한 것처럼 즉시 닫힙니다.

  This change is also **backported** to: 2.0.55

  참고: [#13640](https://www.sqlalchemy.org/trac/ticket/13640)
- **[engine] [bug]**

  [`Connection.execution_options.logging_token`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options") 옵션에서, 새로 체크아웃된 연결, 옵션이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준에서 설정된 경우, 토큰을 두 번 이상 `None`으로 재설정한 경우처럼 해당 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 로깅 토큰이 아직 설정되지 않은 상태에서 값을 `None`이나 다른 거짓 값으로 설정하면 `AttributeError`가 발생하던 문제를 수정했습니다. 이 회귀는 2.0.30에서 [#11210](https://www.sqlalchemy.org/trac/ticket/11210)의 일부로 도입되었습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13641](https://www.sqlalchemy.org/trac/ticket/13641)
- **[engine] [bug] [regression]**

  [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 직접 반복하면 참조 순환이 만들어져 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")와 DBAPI 커서가 즉시 해제되지 못하고 순환 GC에 의존해 해제되던 회귀를 수정했습니다. 또한 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars")처럼 스칼라를 반환하는 메서드를 사용할 때의 유사한 문제도 수정했습니다. 이 문제들은 2.1에서 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 Cython 코드로 리팩터링하면서 도입되었습니다.

  참고: [#13639](https://www.sqlalchemy.org/trac/ticket/13639)
- **[engine] [bug]**

  [`Connection.close()`](../core/connections.md#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 안에서 수행된 롤백이 연결 끊김으로 분류되지 않는 예외를 발생시키면, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 열린 채로, 풀링된 DBAPI 연결이 체크아웃된 채로 남아 나중에 가비지 컬렉션될 때 경고를 내보내던 문제를 수정했습니다. asyncio 드라이버의 경우 그 시점에 연결을 닫을 수 없어 연결이 누수되었습니다. 이제 DBAPI 연결은 풀로 반환되고, 풀은 평소처럼 연결을 재설정하되 그 재설정도 실패하면 연결을 무효화하며, 원래 예외가 발생합니다.

  참고: [#13657](https://www.sqlalchemy.org/trac/ticket/13657)

### sql

- **[sql] [bug]**

  [`UpdateBase.return_defaults()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")의 [`UpdateBase.return_defaults.supplemental_cols`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults.params.supplemental_cols "sqlalchemy.sql.expression.UpdateBase.return_defaults") 매개변수가 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소의 캐시 키에 포함되지 않아, 이 매개변수를 사용하는 문이 이를 사용하지 않거나 다른 보충 열을 사용하는 그 외에는 동일한 문과 캐시된 컴파일 형태를 공유하던 문제를 수정했습니다. 이로 인해 어떤 형태의 문이 먼저 컴파일되었는지에 따라 보충 RETURNING 행이 누락되거나 잘못되었습니다.

  This change is also **backported** to: 2.0.55
- **[sql] [bug] [regression]**

  `str()` 등을 통해 [`aggregate_strings`](../core/functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings") 함수가 포함된 문을 문자열화하면 `TypeError`가 발생하던 회귀를 수정했습니다. 또한 기본 방언이나 이 함수에 대한 자체 렌더링을 제공하지 않는 서드파티 방언으로 함수를 컴파일하면 이제 `TypeError` 대신 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다.

  참고: [#13642](https://www.sqlalchemy.org/trac/ticket/13642)

### postgresql

- **[postgresql] [bug]**

  `TypeEngine.copy()`나 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용하거나 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")을 참조하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 declarative 믹스인에 배치할 때처럼 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 데이터 타입을 복사하면, [`DOMAIN.collation`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.default`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.default "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.constraint_name`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.constraint_name "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.not_null`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.not_null "sqlalchemy.dialects.postgresql.DOMAIN") 및 [`DOMAIN.check`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.check "sqlalchemy.dialects.postgresql.DOMAIN") 매개변수가 누락되어, 복사된 타입에 대해 내보낸 `CREATE DOMAIN` 문에서 이 요소들이 빠지던 회귀를 수정했습니다. 이 회귀는 버전 2.0.42에서 도입되었습니다.

  또한 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")의 복사본은 이제 [`Enum.sort_key_function`](../core/type_basics.md#sqlalchemy.types.Enum.params.sort_key_function "sqlalchemy.types.Enum"), [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 및 [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 매개변수를 유지하며, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 복사본은 이제 [`Enum.sort_key_function`](../core/type_basics.md#sqlalchemy.types.Enum.params.sort_key_function "sqlalchemy.types.Enum") 매개변수를 유지합니다. 이전에는 이들이 모두 기본값으로 재설정되었습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13644](https://www.sqlalchemy.org/trac/ticket/13644)
- **[postgresql] [bug] [regression]**

  asyncpg 연결을 생성된 것과 다른 이벤트 루프에서 사용하는 경우처럼 트랜잭션 시작에 실패했을 때, asyncpg 방언이 실패한 asyncpg 트랜잭션을 그대로 남겨 두어 이후의 롤백이 원래 오류를 가리는 `InterfaceError`를 발생시키던 회귀를 수정했습니다.

  참고: [#13657](https://www.sqlalchemy.org/trac/ticket/13657)

### mssql

- **[mssql] [bug]**

  알려진 반환 타입이 없는 `NULLIF()` 같은 SQL 함수를 사용하는 경우처럼 제수의 타입이 숫자가 아닐 때, SQL Server에서 Python 실수 나눗셈 연산자 `/`가 제수의 소수 부분을 잘라내던 문제를 수정했습니다. 제수는 `CAST(... AS NUMERIC)`으로 렌더링되었는데, SQL Server에서 이는 스케일 0을 의미합니다. 이제 제수는 SQLite 방언에서 사용하는 것과 같은 방식인 `(... + 0.0)`으로 렌더링되며, 이는 잘라내지 않고 값을 decimal로 승격합니다. James Guthrie님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13631](https://www.sqlalchemy.org/trac/ticket/13631)

## 2.1.3

릴리스: October 2, 2026

### orm

- **[orm] [bug] [regression]**

  매핑되지 않은 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인이나 [`unmapped_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass")로 데코레이트된 클래스에서 매핑된 클래스로 전달된 열이, 믹스인에 선언된 순서대로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 배치되지 않던 회귀를 수정했습니다. [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")가 없는 기본 키 열처럼 데이터클래스 기본값이 없거나 [`mapped_column.default_factory`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column")를 사용하는 열이 믹스인의 나머지 열 뒤로 옮겨졌습니다.

  참고: [#13634](https://www.sqlalchemy.org/trac/ticket/13634)

### sql

- **[sql] [bug] [regression]**

  [`ExecutableStatement.params()`](../core/selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params")의 새 구현으로 인해, `literal_binds` 컴파일러 옵션으로 문을 컴파일할 때 이 메서드로 설정한 매개변수 값이 렌더링되지 않고 대신 경고와 함께 NULL이 렌더링되던 회귀를 수정했습니다.

  참고: [#13635](https://www.sqlalchemy.org/trac/ticket/13635)

## 2.1.2

릴리스: October 2, 2026

### orm

- **[orm] [bug] [regression]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 전략이 다대다 관계의 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship")에 있는, 연관 테이블이나 부모 테이블의 열에 대한 비교 같은 추가 조건을 무시하여 제외되었어야 할 관련 행을 로드하던 [#5987](https://www.sqlalchemy.org/trac/ticket/5987)로 인한 회귀를 수정했습니다. 다대다 관계에 대한 `omit_join` 최적화는 이제 primaryjoin이 부모의 기본 키 열과 연관 테이블 사이의 비교로만 구성된 경우에만 사용됩니다.

  참고: [#13626](https://www.sqlalchemy.org/trac/ticket/13626)

### engine

- **[engine] [bug] [regression]**

  Cython 확장을 사용할 때 DBAPI가 `tuple`의 서브클래스로 전달한 결과 행을 처리하지 못하고 `TypeError: Expected tuple`이 발생하던 회귀를 수정했습니다. 이러한 행은 이제 2.0에서와 같이 일반 `tuple`로 변환됩니다. 일반 `tuple`로 전달된 행이나 asyncpg의 `Record`처럼 `tuple`이 전혀 아닌 시퀀스로 전달된 행은 영향을 받지 않았습니다. Databricks SQL 커넥터 같은 드라이버는 `tuple` 서브클래스인 행을 반환합니다.

  참고: [#13619](https://www.sqlalchemy.org/trac/ticket/13619)

### sql

- **[sql] [performance]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스의 “비교기 팩토리” 메서드에 인스턴스 수준 캐싱을 추가했습니다. 이 어트리뷰트는 대부분의 SQL 비교 연산에서 사용되며, 호출될 때마다 즉석에서 새 클래스를 생성하고 있었습니다. [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 자체의 피클링을 계속 허용하면서 이 클래스를 캐시할 수 있도록 특별한 조치를 취했습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13617](https://www.sqlalchemy.org/trac/ticket/13617)
- **[sql] [bug]**

  [#12302](https://www.sqlalchemy.org/trac/ticket/12302)의 일부로 수정된 것과 관련된 추가 경쟁 조건을 수정했습니다. 새로 생성된 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 또는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")의 [`FromClause.primary_key`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.primary_key "sqlalchemy.sql.expression.FromClause.primary_key") 또는 [`FromClause.foreign_keys`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.foreign_keys "sqlalchemy.sql.expression.FromClause.foreign_keys") 컬렉션에 동시에 접근할 때 다른 스레드가 이 컬렉션을 생성하는 중이면 `AssertionError`가 발생할 수 있었습니다.

  This change is also **backported** to: 2.0.55

  참고: [#12302](https://www.sqlalchemy.org/trac/ticket/12302)
- **[sql] [bug]**

  `%(name)s`처럼 `pyformat` 바인드 매개변수와 비슷한 SQL 문 안의 리터럴 텍스트가 `qmark`, `format`, `numeric`, `numeric_dollar` 같은 위치 기반 paramstyle을 사용하는 방언용으로 컴파일될 때 바인드 매개변수 자리 표시자로 다시 작성되던 문제를 수정했습니다. 이는 `literal_binds` 컴파일러 옵션으로 렌더링된 문자열 값과 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 또는 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소 안의 리터럴 텍스트에서 발생하여, 조용히 다른 값과 비교하는 SQL 문으로 이어지거나 numeric paramstyle에서 `KeyError`를 발생시켰습니다. 이는 위치 기반 paramstyle의 문을 먼저 이름 있는 매개변수로 컴파일한 다음 위치 기반 자리 표시자로 변환하도록 한 2.0 시리즈의 변경으로 인한 회귀였습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13609](https://www.sqlalchemy.org/trac/ticket/13609)
- **[sql] [bug]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소 안의 바인드 매개변수 렌더링은 더 이상 `$` 문자를 바인드 매개변수 이름의 일부로 간주하지 않으며, 이는 구성 요소가 생성될 때 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 자체가 이미 수행하는 파싱과 일치합니다. 이전에는 `:foo$bar` 같은 문자열이 `foo$bar`라는 이름의 단일 바인드 매개변수로 렌더링되었으며, 이 매개변수에는 값을 전달할 수 없어 실행하면 실패했습니다. 이제 이 문자열은 바인드 매개변수 `foo`와 그 뒤의 리터럴 텍스트 `$bar`로 렌더링됩니다. 또한 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")는 문자열 `:this:that`의 `thi`나 문자열 `:val::int`의 `va`처럼 바로 뒤에 콜론이 오는 이름에서 더 이상 가짜 바인드 매개변수를 설정하지 않습니다. 이러한 문자열은 바인드 매개변수로 렌더링되지 않으며, 이제 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")는 이를 판단하는 데 컴파일러와 동일한 파싱을 사용합니다.

  This change is also **backported** to: 2.0.55

  참고: [#13609](https://www.sqlalchemy.org/trac/ticket/13609)
- **[sql] [bug]**

  [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 구성 요소의 일반 문자열 부분은 더 이상 `:name` 형식의 바인드 매개변수 이름을 찾기 위해 스캔되지 않으며, `\:` 이스케이프 시퀀스도 더 이상 해석하지 않습니다. 이제 텍스트는 주어진 그대로 렌더링됩니다. 이전에는 각 문자열 부분이 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")와 같은 방식으로 파싱되어, `'time is :now'`처럼 따옴표로 묶인 SQL 문자열 안의 콜론이 바인드 매개변수로 렌더링되고 실행 시점에 실패했습니다.

  이 변경은 새로 도입된 [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 기능의 동작에 대한 호환성을 깨는 변경입니다. 이전에 `text()`를 사용한 것이 의도하지 않은 동작을 우연히 제공했기 때문입니다. [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring")이 생성하는 SQL에 명시적 매개변수를 포함하려면 `tstring(t"SELECT {bindparam('p')}")`처럼 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 직접 사용할 수 있습니다.

  참고: [#13616](https://www.sqlalchemy.org/trac/ticket/13616)

### schema

- **[schema] [bug] [regression]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum"), [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 및 다른 [`SchemaType`](../core/type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType") 타입이 방언별 구현으로 조정될 때 만들어지는 내부 복사본이, 원래 타입에 더해 [`MetaData.get_schema_objects()`](../core/metadata.md#sqlalchemy.schema.MetaData.get_schema_objects "sqlalchemy.schema.MetaData.get_schema_objects")가 조회하는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 자신을 등록하던 문제를 수정했습니다. [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")을 사용하는 열을 참조하는 문에 대해 `str()`을 호출할 때마다 그러하듯 새 [`Dialect`](../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 인스턴스마다 새로운 방언 수준 복사본이 만들어지므로, 컬렉션이 한없이 커져 과도한 메모리 사용으로 이어졌습니다. 이제 사용자가 생성한 타입만 등록됩니다.

  참고: [#13625](https://www.sqlalchemy.org/trac/ticket/13625)

### asyncio

- **[asyncio] [bug]**

  [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이나 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 같은 asyncio 컨텍스트 관리자가 종료 시 닫히는 동안 태스크를 취소하면, 닫기가 백그라운드에서 계속되는 채로 태스크가 완료되던 문제를 수정했습니다. 종료 시 흔히 그러하듯 그 시점에 엔진을 폐기한 애플리케이션에서는, 이후 연결이 폐기된 풀로 반환되어 아무도 그 연결을 닫지 않았습니다. 이제 컨텍스트 관리자는 닫기가 완료될 때까지 기다린 다음 취소를 전파합니다.

  또한 풀로 반환될 때 연결이 재설정되는 동안 받은 취소나, 체크아웃 중 첫 번째 취소 후 풀이 정리하는 동안 받은 두 번째 취소로 인해 연결의 슬롯이 풀로 반환되지 못하던 연결 풀의 관련 문제도 수정했습니다. 이 때문에 연결 객체가 가비지 컬렉션될 때까지, 후자의 경우에는 영구적으로 풀의 용량이 줄어들었습니다.

  This change is also **backported** to: 2.0.55

  참고: [#12710](https://www.sqlalchemy.org/trac/ticket/12710), [#13622](https://www.sqlalchemy.org/trac/ticket/13622)

### postgresql

- **[postgresql] [bug] [reflection]**

  PostgreSQL 리플렉션에서 복합 기본 키나 고유 제약 조건이 일부 열이 누락된 채 리플렉션되고 그 열들이 대신 `postgresql_include` 열로 보고되어, 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 키가 잘못될 수 있던 문제를 수정했습니다. 외래 키와 체크 제약 조건이 두 번 이상 리플렉션될 수도 있었습니다. 이 문제는 `pg_upgrade`를 사용해 업그레이드된 데이터베이스처럼 다른 객체에 주석이 있는 데이터베이스에서 발생할 수 있었습니다. 패치를 제공한 공로는 Kirill Kozahenko님에게 있습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13615](https://www.sqlalchemy.org/trac/ticket/13615)

### mssql

- **[mssql] [bug]**

  SQL Server용 pyodbc 방언에서, [`DateTime.timezone`](../core/type_basics.md#sqlalchemy.types.DateTime.params.timezone "sqlalchemy.types.DateTime")이 설정된 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 열이나 [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 열로 전송된 시간대 인식 datetime 값이, 3.14 이전의 Python 버전에서 Linux 같은 일부 플랫폼의 경우 연도에 0을 채우지 않고 렌더링되어, 1000년 이전의 연도가 실패하거나 1년이 조용히 다른 날짜로 저장되던 문제를 수정했습니다. 이제 이 값은 `datetime.isoformat()`을 사용해 렌더링됩니다.

  This change is also **backported** to: 2.0.55

  참고: [#13610](https://www.sqlalchemy.org/trac/ticket/13610)

## 2.1.1

릴리스: September 25, 2026

### platform

- **[platform] [bug]**

  `pyproject.toml`에서 `mssql_pymssql`, `postgresql_psycopg` 같은 밑줄로 구분된 레거시 extra 이름을 제거했습니다. 이들은 기존의 대시로 구분된 extra와 동일한 이름으로 정규화되는데, 이는 [**PEP 685**](https://peps.python.org/pep-0685/)에서 허용되지 않으며, uv처럼 이 규칙을 강제하는 설치 프로그램에서 2.1.0 소스 배포판의 빌드가 실패하는 원인이 되었습니다. 설치 프로그램은 extra 이름을 일치시키기 전에 정규화하므로, 설치할 때 밑줄 표기는 계속 동작합니다.

  참고: [#13604](https://www.sqlalchemy.org/trac/ticket/13604)

## 2.1.0

릴리스: September 24, 2026

### orm

- **[orm] [feature]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")에 [`composite.column_template`](../orm/composites.md#sqlalchemy.orm.composite.params.column_template "sqlalchemy.orm.composite") 매개변수를 추가했습니다. composite 클래스가 데이터클래스일 때 이 매개변수는 정확히 하나의 `%s` 자리 표시자를 포함하는 `"person_%s"` 같은 문자열 템플릿을 받으며, 별도의 명시적 이름이 없는 데이터클래스 필드에 대해 필드 이름을 그대로 쓰는 대신 이 템플릿으로 열 이름을 생성합니다. 이를 통해 동일한 composite 데이터클래스를 서로 다른 열 이름 접두사로 같은 클래스에 여러 번 매핑할 때 각 필드마다 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 직접 작성할 필요가 없어집니다. Leonardo Rosa님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [템플릿으로 복합 열 이름 지정하기](../orm/composites.md#composite-column-template)

  참고: [#12575](https://www.sqlalchemy.org/trac/ticket/12575)
- **[orm] [bug]**

  Annotated Declarative에서 정의되지 않은 심볼을 지정하고 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")로 감싸지 않은 어노테이션이, `from __future__ import annotations`가 적용되지 않은 Python 3.14에서 실행될 때 예상되는 [`MappedAnnotationError`](../orm/exceptions.md#sqlalchemy.orm.exc.MappedAnnotationError "sqlalchemy.orm.exc.MappedAnnotationError") 대신 `TypeError`를 발생시키던 문제를 수정했습니다. [**PEP 649**](https://peps.python.org/pep-0649/)에서는 이러한 어노테이션이 문자열이 아니라 `ForwardRef`로 전달되는데, 해석할 수 없는 어노테이션이 매핑을 의도한 것인지 판단하는 검사가 이 형태를 수용하지 못했습니다.

  This change is also **backported** to: 2.0.55

  참고: [#13602](https://www.sqlalchemy.org/trac/ticket/13602)
- **[orm] [bug]**

  [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션을 사용할 때처럼 인스턴스 수준 지연 로더가 설정된 ORM 객체를 피클링하면, 그 객체 자체가 이전 직렬화에서 언피클된 것일 경우 로더에 추가 조건이 포함되어 있다는 가짜 경고를 내보내던 문제를 수정했습니다. 이는 multiprocessing을 사용할 때처럼 둘 이상의 직렬화 경계를 넘는 객체에서 발생했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13574](https://www.sqlalchemy.org/trac/ticket/13574)
- **[orm] [bug]**

  명시적 selectable을 전달하지 않고 기존 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에 대해 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 호출하면, 기존 구성 요소의 selectable이 테이블이나 일반 서브쿼리가 아닌 경우 그 selectable을 무시하고 대신 매핑된 테이블의 별칭을 생성하여, 잘못된 결과나 동작하지 않는 쿼리로 이어지던 문제를 수정했습니다.

  여기에는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")가 포함됩니다. 이전에는 다형성 selectable과 추가 매퍼를 버리고 기본 매핑 클래스의 별칭만 생성했습니다. 이제 새 구성 요소가 이를 유지하므로, 서브클래스 어트리뷰트에 대한 조건과 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")의 `innerjoin` 및 `selectable` 매개변수가 적용되며, 서브클래스 열이 미리 로드됩니다. 이제 이 구성 요소에 대해 렌더링되는 SQL에는 다형성 selectable이 포함됩니다.

  This change is also **backported** to: 2.0.53

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583), [#13584](https://www.sqlalchemy.org/trac/ticket/13584)
- **[orm] [bug]**

  익명으로 이름이 지정된 별칭을 포함하는 조인에 매핑된 엔티티에 대해 [`aliased.name`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased")과 [`aliased.flat`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased") 매개변수를 모두 지정하여 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하면, 조인의 각 요소에 대해 생성된 이름 안에 익명 이름 심볼이 포함되어 사용할 수 없는 SQL이 생성되던 문제를 수정했습니다. 이제 조인에서 익명으로 이름이 지정된 요소는 익명으로 별칭이 지정됩니다.

  This change is also **backported** to: 2.0.53

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583)

### sql

- **[sql] [bug]**

  그 자체가 [`CTE.alias()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.alias "sqlalchemy.sql.expression.CTE.alias")로 생성된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")에 대해 [`CTE.alias()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.alias "sqlalchemy.sql.expression.CTE.alias")를 호출하면, 원본 CTE의 이름이 아니라 WITH 절에 존재하지 않는 중간 별칭의 이름을 참조하는 SQL이 렌더링되어 잘못된 SQL이 생성되던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583)

### postgresql

- **[postgresql] [usecase]**

  이제 PostgreSQL 인덱스 리플렉션은 이른바 “유효하지 않은(invalid)” 인덱스를 Inspector의 `dialect_options`에 `postgresql_invalid=True`로 보고합니다. 리플렉션된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체는 이 상태를 DDL 옵션과는 별도인 새로운 읽기 전용 [`Index.reflect_only_elements`](../core/constraints.md#sqlalchemy.schema.Index.reflect_only_elements "sqlalchemy.schema.Index.reflect_only_elements") 매핑으로 노출합니다. 서드파티 방언이 [`DefaultDialect.construct_arguments`](../core/internals.md#sqlalchemy.engine.default.DefaultDialect.construct_arguments "sqlalchemy.engine.default.DefaultDialect.construct_arguments") 레지스트리 안에서 유사한 기능에 사용할 수 있는 새로운 마커 [`DialectKWArgConst.REFLECTED_ONLY`](../core/foundation.md#sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY "sqlalchemy.sql.base.DialectKWArgConst.REFLECTED_ONLY")를 추가했습니다. Max Azatian님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [유효하지 않은 인덱스](../dialects/postgresql.md#postgresql-invalid-index-reflection)

  참고: [#13577](https://www.sqlalchemy.org/trac/ticket/13577)

### mssql

- **[mssql] [bug]**

  이제 모든 Python `Decimal` 값을 `SQL_NUMERIC`으로 바인딩하는 mssql-python 버전 1.15에 맞춰 `mssql+mssqlpython` 방언을 조정했습니다. pyodbc 방언에서 가져온, 매우 크거나 매우 작은 `Decimal` 값을 문자열로 변환하는 처리는 이 버전의 드라이버에 더 이상 적용되지 않습니다. 그렇지 않으면 여러 행 INSERT 안에서처럼 문자열 값이 SQL Server에 의해 같은 문에 있는 다른 `Decimal` 값의 더 좁은 숫자 타입으로 변환되어 산술 오버플로 오류가 발생하기 때문입니다.

  참고: [#13585](https://www.sqlalchemy.org/trac/ticket/13585)
- **[mssql] [bug]**

  버전을 `__version__`이 아니라 `mssql_python` 모듈에 존재하지 않는 `version` 어트리뷰트로 조회하여, `mssql+mssqlpython` 방언에서 [`Dialect.dbapi_version`](../core/internals.md#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")이 `AttributeError`를 발생시키던 문제를 수정했습니다.

  참고: [#13585](https://www.sqlalchemy.org/trac/ticket/13585)

### oracle

- **[oracle] [usecase]**

  연결의 상태가 이벤트 루프를 벗어나 가비지 컬렉션되어야 하는 asyncio 환경에서 Oracle 데이터베이스 연결을 깔끔하게 종료할 수 있게 하는 oracledb의 새로운 `terminate()` 기능에 대한 지원을 추가했습니다. 이 기능은 oracledb 26.0.0 이상을 사용하면 자동으로 활성화됩니다.

  This change is also **backported** to: 2.0.53

  참고: [#13578](https://www.sqlalchemy.org/trac/ticket/13578)

## 2.1.0rc2

릴리스: September 8, 2026

### orm

- **[orm] [usecase]**

  [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.params.binds "sqlalchemy.orm.Session") 매개변수와 [`Session.bind_mapper()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_mapper "sqlalchemy.orm.Session.bind_mapper") 및 [`Session.bind_table()`](../orm/session_api.md#sqlalchemy.orm.Session.bind_table "sqlalchemy.orm.Session.bind_table") 메서드로 설정된 매퍼별/테이블별 바인드 컬렉션을 이제 [`Session.binds`](../orm/session_api.md#sqlalchemy.orm.Session.binds "sqlalchemy.orm.Session.binds")로 공개적으로 사용할 수 있습니다. 이 컬렉션은 이전에는 이름이 맹글링된 비공개 어트리뷰트에 저장되었습니다. 이 컬렉션은 불변 딕셔너리이며 새 바인드가 추가되면 변경되지 않고 교체되므로, 이에 대한 참조는 이후의 변경을 볼 수 없습니다. 이 컬렉션은 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoping.scoped_session")에서도 프록시됩니다.

  더 보기

  [Session.binds와 AsyncSession.binds가 공개 컬렉션이 됨](migration_21.md#change-13563)

  참고: [#13563](https://www.sqlalchemy.org/trac/ticket/13563)
- **[orm] [bug]**

  두 번째 쿼리를 내보내는 관계 로더, 즉 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 또는 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload")로 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 어트리뷰트를 로드할 때, 상관된 [`exists()`](../core/selectable.md#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")처럼 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 내장한 표현식을 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")에 전달하면, 그 외에는 동일한 문의 두 번째 이후 실행에서 어트리뷰트가 올바르게 채워지지 않던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13560](https://www.sqlalchemy.org/trac/ticket/13560)
- **[orm] [bug]**

  매핑된 클래스와 그 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가, 이들이 매핑된 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 폐기되고 참조가 해제된 후에도 가비지 컬렉션되지 않던 메모리 문제를 수정했습니다. 이 문제는 ORM 어노테이션이 있는 표현식에 대해 설정된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 같은 구성 요소와 함께 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하는 매핑에서 발생했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13566](https://www.sqlalchemy.org/trac/ticket/13566)

### orm declarative

- **[bug] [orm declarative]**

  `__declare_first__()` 또는 `__declare_last__()` 훅을 사용하는 declarative 클래스가 가비지 컬렉션될 수 없던 메모리 문제를 수정했습니다. 이러한 각 클래스가 자신을 참조하는 영구적인 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 전체 범위의 이벤트 리스너를 설정했기 때문입니다. 이제 이 훅은 클래스를 약하게 참조하는 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 로컬 [`RegistryEvents`](../orm/events.md#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents") 리스너에 의해 호출되며, 구성 중인 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 대해서만 호출됩니다. 이제 훅은 클래스가 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에 추가될 때 찾아지므로, [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")를 사용해 매핑된 클래스에도 적용됩니다.

  더 보기

  [Declarative의 __declare_first__()와 __declare_last__()가 레지스트리 이벤트를 사용함](migration_21.md#change-9147)

  참고: [#9147](https://www.sqlalchemy.org/trac/ticket/9147)

### engine

- **[engine] [changed]**

  명시적으로 닫히지 않은, 분리되지 않은 풀링된 연결의 GC 정리를 처리하는 데 `weakref.ref()` 종료자(finalizer) 대신 `weakref.finalize()`를 사용하도록 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 구현을 개선했습니다.

### asyncio

- **[asyncio] [usecase]**

  [`AsyncSession.bind`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind "sqlalchemy.ext.asyncio.AsyncSession.bind")와 [`AsyncSession.binds`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.binds "sqlalchemy.ext.asyncio.AsyncSession.binds")는 이제 항상 존재하며, 내부의 [`AsyncSession.sync_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.sync_session "sqlalchemy.ext.asyncio.AsyncSession.sync_session")에서 파생되어 asyncio에 해당하는 객체로 다시 변환됩니다. 같은 이름의 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드에 대응하는 asyncio용 메서드로 [`AsyncSession.get_async_bind()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind"), [`AsyncSession.bind_mapper()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind_mapper "sqlalchemy.ext.asyncio.AsyncSession.bind_mapper") 및 [`AsyncSession.bind_table()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.bind_table "sqlalchemy.ext.asyncio.AsyncSession.bind_table")을 추가했습니다. 두 어트리뷰트와 [`AsyncSession.get_async_bind()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_async_bind "sqlalchemy.ext.asyncio.AsyncSession.get_async_bind")는 [`async_scoped_session`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_scoped_session "sqlalchemy.ext.asyncio.async_scoped_session")에서 프록시됩니다.

  더 보기

  [Session.binds와 AsyncSession.binds가 공개 컬렉션이 됨](migration_21.md#change-13563)

  참고: [#13563](https://www.sqlalchemy.org/trac/ticket/13563)

### sqlite

- **[sqlite] [usecase] [reflection]**

  이전에 `NotImplementedError`를 발생시키던 `Inspector.get_table_options()`를 SQLite 방언에 구현했습니다. 이 메서드는 `WITHOUT ROWID` 및/또는 `STRICT` 키워드를 사용해 생성된 테이블에 대해 `sqlite_with_rowid`와 `sqlite_strict` 방언 옵션을 반환합니다. 그 결과 autoload를 사용해 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.kwargs`](../core/metadata.md#sqlalchemy.schema.Table.kwargs "sqlalchemy.schema.Table.kwargs")에도 이제 이 키워드가 존재하므로, Alembic의 배치 마이그레이션 모드처럼 리플렉션된 형태에서 다시 생성되는 테이블은 이 키워드를 조용히 누락하지 않고 다시 렌더링합니다.

  This change is also **backported** to: 2.0.53

  참고: [#13543](https://www.sqlalchemy.org/trac/ticket/13543)
- **[sqlite] [bug] [reflection]**

  SQLite `CREATE TABLE` 리플렉션 중에 `FOREIGN KEY` 제약 조건을 파싱하는 정규 표현식을 재작업하여, 참조되는 열 목록이 모호하지 않게 일치되도록 하고 지수적으로 늘어날 수 있는 백트래킹을 피했습니다. Javid Khan님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13530](https://www.sqlalchemy.org/trac/ticket/13530)

## 2.1.0rc1

릴리스: August 31, 2026

### platform

- **[platform] [change]**

  이제 Python 3.11 이상이 필요합니다. 2.1.0b1에서 Python 3.9, 3.8, 3.7 버전 지원이 중단된 데 이어 Python 3.10 지원도 중단되었습니다. Python 3.10은 2026년 10월에 EOL에 도달하므로, 지금 지원을 중단하면 SQLAlchemy 2.1 시리즈가 현행 Python 버전을 유지할 수 있는 기간이 1년 더 늘어납니다.

  더 보기

  [Python 버전 호환성은 버전 3.11부터 시작](migration_21.md#change-python-versions)
- **[platform] [bug]**

  완전한 호환성을 위한 최소한의 변경을 포함하여 Python 3.15 지원이 추가되고 테스트되었습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13477](https://www.sqlalchemy.org/trac/ticket/13477)

### orm

- **[orm] [usecase]**

  예외로 인해 트랜잭션이 롤백된 후 컨텍스트 관리자 안에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용할 때 발생하는 오류 메시지를 개선했습니다. 이제 `InvalidRequestError`에 롤백을 유발한 원래 예외가 포함되어, 트랜잭션이 더 이상 활성 상태가 아닌 이유가 더 명확해집니다. Ilan Keshet님이 풀 리퀘스트를 제공했습니다.

  참고: [#11297](https://www.sqlalchemy.org/trac/ticket/11297)
- **[orm] [usecase]**

  ORM 로더 전략 옵션을 쿼리에 적용할 수 없을 때 발생하는 오류 메시지를 개선했습니다. 이제 메시지는 내부 클래스와 경로 표현을 노출하는 대신 문제가 된 옵션을 `joinedload(User.orders)`처럼 사용자 친화적인 형태로 렌더링하며, “does not apply to root entities” 메시지에는 이제 오류를 유발한 옵션이 포함됩니다. 동일한 사용자 친화적 렌더링이 “conflicting loader strategy” 메시지와 “does not link” 메시지의 `of_type()` 표현에도 적용됩니다. 최초의 풀 리퀘스트는 Jan Vollmer님이 제공했습니다.

  참고: [#12398](https://www.sqlalchemy.org/trac/ticket/12398)
- **[orm] [usecase]**

  런타임에 생성된 Python 소스는 이제 `linecache` 모듈에 등록되는 설명적인 파일 이름으로 컴파일되므로, 스택 트레이스에 나타나는 생성된 함수가 불투명한 `File "<string>"` 프레임이 아니라 소스와 함께 렌더링됩니다. 이를 통해 `pdb`나 `inspect.getsource()` 같은 도구도 이렇게 생성된 소스 블록에서 동작할 수 있습니다. 이 새 기능은 ORM 객체의 `__init__` 메서드에 적용되는 계측과 내부적으로 계측되는 SQLAlchemy 함수 전반에 적용됩니다.

  참고: [#13505](https://www.sqlalchemy.org/trac/ticket/13505)
- **[orm] [usecase]**

  서브클래스가 부모 클래스와 같은 메서드 이름을 사용해 [`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 메서드를 재정의하면, 이제 서브클래스의 인스턴스에 대해 서브클래스 검증기만 호출됩니다. 서브클래스 검증기는 `super()`를 호출하여 부모 클래스 검증기도 호출할 수 있습니다. 이전에는 서브클래스가 재정의를 제공했는지와 관계없이 항상 부모 검증기가 사용되었습니다. Indivar Mishra님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [서브클래스에서 검증기 재정의하기](../orm/mapped_attributes.md#validators-subclass-override)

  참고: [#2943](https://www.sqlalchemy.org/trac/ticket/2943)
- **[orm] [bug]**

  명시적으로, 또는 문이 암묵적으로 이를 선택하는 CTE 같은 구성 요소를 사용하여 `synchronize_session="fetch"`가 사용되는 ORM 지원 UPDATE 문에서 결과 열이 어긋나는 버그를 수정했습니다. `.returning()`이 반환하는 행의 열이 잘못된 키로 반환될 수 있었으며(예: `row[SomeClass.a]`가 다른 열의 값을 반환), 이 문제는 동시 워크로드에서 나타날 가능성이 가장 높았습니다. ORM DELETE 문은 영향을 받지 않았습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13439](https://www.sqlalchemy.org/trac/ticket/13439)
- **[orm] [bug]**

  이전 플러시로 인해 롤백이 필요한 상태가 되어 트랜잭션을 시작할 수 없는 경우처럼 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings"), [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 또는 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects") 호출이 실패하면, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 영구적으로 “flushing” 상태로 남을 수 있던 버그를 수정했습니다. [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")와 달리 대량 메서드는 내부 플러시 플래그를 재설정하는 `try`/`finally` 블록 밖에서 플래그를 설정하고 트랜잭션을 시작했으므로, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")도 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")도 플래그를 지우지 못했고, 이후의 모든 플러시가 `InvalidRequestError: Session is already flushing`을 발생시켰습니다. Hamody We님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13485](https://www.sqlalchemy.org/trac/ticket/13485)
- **[orm] [bug]**

  `"*"`를 사용한 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")나 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")처럼 와일드카드 토큰을 사용하는 로더 옵션으로 로드된 ORM 객체를 언피클할 때, 언피클하는 프로세스가 동일한 토큰을 사용하는 로더 경로를 아직 구성하지 않았으면 `KeyError` 또는 `IndexError`로 실패하던 문제를 수정했습니다. 이는 보통 `spawn`이나 `forkserver` multiprocessing 시작 방식을 사용하는 경우처럼 객체를 별도의 프로세스에서 언피클할 때 나타났으며, 후자는 Python 3.14부터 POSIX 플랫폼의 기본값이 되었습니다. 이제 이 토큰들의 내부 컬렉션이 미리 설정되므로 모든 프로세스에서 동일합니다.

  This change is also **backported** to: 2.0.52

  참고: [#13493](https://www.sqlalchemy.org/trac/ticket/13493)
- **[orm] [bug]**

  `Load(A).joinedload("bs.*")`처럼 `"*"`로 끝나는 문자열을 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 전략 메서드에 전달하면, 로더 옵션에서 문자열 어트리뷰트 이름을 거부하는 검사를 우회하여 아무것도 일치하지 않는 로더 경로를 조용히 생성하던 문제를 수정했습니다. 이제 이러한 문자열은 다른 문자열 어트리뷰트 이름에 대해 제공되는 것과 같은 메시지와 함께 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킵니다. `Load(A).lazyload("*")`에서와 같은 단독 와일드카드 `"*"`는 계속 허용됩니다.

  This change is also **backported** to: 2.0.52

  참고: [#13493](https://www.sqlalchemy.org/trac/ticket/13493)
- **[orm] [bug]**

  이전에는 `.mapper` 어트리뷰트가 없다는 이해하기 어려운 `AttributeError`로 실패하던, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") / [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 구성 요소에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 호출이 이제 SQLAlchemy 2.1에서는 예외를 발생시키고, SQLAlchemy 2.0에서는 대신 구성 요소를 서브쿼리로 강제 변환하면서 사용 중단 경고를 내보냅니다. 이는 SELECT에서 FROM으로의 다른 유사한 암묵적 강제 변환의 동작과 일치합니다. Rens Groothuijsen님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#6274](https://www.sqlalchemy.org/trac/ticket/6274)
- **[orm] [bug] [regression]**

  [`WriteOnlyMapped`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 또는 [`DynamicMapped`](../orm/large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어노테이션을 사용하는 관계에 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")를 `list`로 전달하면, 이러한 관계에는 `collection_class`가 없어 매퍼 구성 시점에 오류가 발생하던 [#12168](https://www.sqlalchemy.org/trac/ticket/12168)의 데이터클래스 변경으로 인한 회귀를 수정했습니다. 이제 이러한 관계에도 `list`가 허용되며, 이 점에서 일반 컬렉션과 똑같이 동작합니다. 팩토리 자체는 호출되지 않으며, 새로 생성된 객체는 빈 컬렉션으로 시작합니다. ORM 매핑 데이터클래스에서 쓰기 전용 및 동적 관계를 사용하는 방법을 보여 주는 문서가 [ORM 데이터클래스에서 쓰기 전용 관계 사용하기](../orm/large_collections.md#write-only-dataclasses)에 추가되었습니다.

  참고: [#13227](https://www.sqlalchemy.org/trac/ticket/13227)
- **[orm] [bug]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션 체인이 쿼리의 최상위 수준에서도 로드된 엔티티로 되돌아가는 경우처럼 하나의 쿼리 안에서 둘 이상의 경로로 로드된 객체가, 쿼리가 우연히 마지막에 본 경로의 로더 옵션을 유지하고 그 경로가 사용 중인 로더 전략에 따라 달라지던 오래된 문제를 수정했습니다. 객체가 유지하는 옵션은 해당 객체의 모든 형태의 [lazy loading](../glossary.md#term-lazy-loading)에 적용되므로, 그 외에는 동일한 옵션 집합이 로더 전략에 따라 다르게 동작할 수 있었습니다. 이제 결정적인 가장 얕은 경로가 우선됩니다.

  더 보기

  [더 깊은 경로의 로더 옵션이 최상위에서 로드된 객체에 더 이상 적용되지 않음](migration_21.md#change-13507)

  참고: [#13507](https://www.sqlalchemy.org/trac/ticket/13507)

### engine

- **[engine] [bug] [asyncio] [pool]**

  [`Dialect.initialize()`](../core/internals.md#sqlalchemy.engine.Dialect.initialize "sqlalchemy.engine.Dialect.initialize")가 실행되는 위치인 [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 또는 [`PoolEvents.first_connect()`](../core/events.md#sqlalchemy.events.PoolEvents.first_connect "sqlalchemy.events.PoolEvents.first_connect") 이벤트 핸들러 안에서 예외가 발생하면, DBAPI 연결이 열린 채 접근할 수 없는 상태로 남던 문제를 수정했습니다. 연결은 생성되었지만 이를 닫을 수 있는 어떤 것과도 아직 연결되지 않았으므로 풀로 반환되지도 닫히지도 않았습니다. 특히 asyncio 드라이버의 경우, 가비지 컬렉터는 이벤트 루프가 필요한 연결을 닫을 수 없으므로 프로세스가 살아 있는 동안 서버 측 세션이 누수될 수 있었습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13548](https://www.sqlalchemy.org/trac/ticket/13548)

### sql

- **[sql] [usecase]**

  [`Select.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_hint "sqlalchemy.sql.expression.Select.with_hint") 및 [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint")와 같은 방식으로 EXISTS 표현식으로 감싸진 SELECT 문에 테이블 힌트나 문 힌트를 적용하는 새 메서드 [`Exists.with_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Exists.with_hint "sqlalchemy.sql.expression.Exists.with_hint")와 [`Exists.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Exists.with_statement_hint "sqlalchemy.sql.expression.Exists.with_statement_hint")를 추가했습니다. [`PropComparator.any()`](../orm/internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any")와 [`PropComparator.has()`](../orm/internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has") 같은 ORM 구성 요소는 [`Exists`](../core/selectable.md#sqlalchemy.sql.expression.Exists "sqlalchemy.sql.expression.Exists") 객체를 생성하므로, 이제 이러한 구성 요소가 생성하는 서브쿼리에 힌트를 적용할 수 있습니다. Abhinav Gorrepati님이 풀 리퀘스트를 제공했습니다.

  참고: [#8311](https://www.sqlalchemy.org/trac/ticket/8311)
- **[sql] [performance]**

  순회를 Cython 확장 모듈로 옮겨 SQL 캐시 키 생성 성능을 개선했습니다. 특정 구성 요소의 캐시 키에 참여하는 어트리뷰트 집합과 각 어트리뷰트에 적용되는 핸들러는 이제 클래스 설정 시점에 한 번만, 컴파일된 순회가 직접 소비하는 구조로 해석됩니다. 따라서 이전에 캐시 키마다, 어트리뷰트마다 이를 다시 알아내던 일련의 동일성 비교가 더 이상 전혀 실행되지 않습니다. 다양한 Core 및 ORM 문에 대한 벤치마크에서 캐시 키 생성은 Cython 확장이 컴파일된 빌드에서 약 1.5~2.2배, 순수 Python 빌드에서 약 1.05~1.2배 빨라졌으며, 생성되는 캐시 키 자체는 변경되지 않았습니다.

  참고: [#13506](https://www.sqlalchemy.org/trac/ticket/13506)
- **[sql] [bug]**

  DBAPI가 네이티브 decimal 객체를 지원하지 않을 때(즉, `dialect.supports_native_decimal`이 `False`일 때) [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")에서 [`Numeric.decimal_return_scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.decimal_return_scale "sqlalchemy.types.Numeric") 매개변수가 무시되던 문제를 수정했습니다. 이 경로에서 결과 처리기는 [`Numeric.decimal_return_scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.decimal_return_scale "sqlalchemy.types.Numeric")을 완전히 우회하고 [`Numeric.scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.scale "sqlalchemy.types.Numeric")에서 직접 변환 스케일을 계산하고 있었습니다. 이제 동작은 이미 올바른 `_effective_decimal_return_scale` 프로퍼티를 사용하던 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")와 일치합니다. Kadir Can Ozden님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13424](https://www.sqlalchemy.org/trac/ticket/13424)
- **[sql] [bug]**

  문자열 입력이 적절히 거부되거나 올바르게 이스케이프되는지 확인하기 위해, 모든 데이터 타입과 방언에 걸쳐 리터럴 실행 처리기를 실행하는 감사를 테스트 스위트에 추가했습니다. 리터럴 실행 처리기는 명시적 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 객체와 함께 [`bindparam.literal_execute`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.literal_execute "sqlalchemy.sql.expression.bindparam") 매개변수를 사용할 때 호출되며, DBAPI 네이티브 바인드 처리를 재정의하여 값을 문에 인라인으로 렌더링합니다. 업데이트된 데이터 타입에는 이제 올바르게 이스케이프하는, 최초에 보고된 SQL Server `Uuid` / `UNIQUEIDENTIFIER` 렌더링, 현재 PostgreSQL 전용인 [`JSONPATH`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONPATH "sqlalchemy.dialects.postgresql.JSONPATH") 타입, 그리고 이제 값을 숫자로 강제 변환하고 숫자가 아닌 입력을 거부하는 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 및 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 기반의 숫자 타입 계열 전체가 포함됩니다. 문제를 찾는 데 도움을 주신 Javid Khan님께 감사드립니다.

  This change is also **backported** to: 2.0.52

  참고: [#13448](https://www.sqlalchemy.org/trac/ticket/13448)
- **[sql] [bug]**

  `"a.b"`와 `"a_b"`라는 이름의 열에 대해 생성된 것처럼 [`SQLCompiler.bindname_escape_characters`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.bindname_escape_characters "sqlalchemy.sql.compiler.SQLCompiler.bindname_escape_characters")에 나열된 문자만 이름이 다른 두 바인드 매개변수가, 매개변수가 렌더링될 때에야 해당 문자가 이스케이프되기 때문에 컴파일된 문에서 같은 이름으로 렌더링되던 문제를 수정했습니다. 그 결과 두 매개변수 중 하나의 값이 조용히 둘 모두에 사용되어, SELECT 조건뿐 아니라 INSERT 및 UPDATE 문의 VALUES 절과 SET 절에도 영향을 미쳤으며, 값이 잘못된 열에 기록될 수 있었습니다. 이제 이스케이프된 매개변수 이름은 이미 사용 중인 이름과 구별되도록 처리됩니다. 각 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")의 `.key`는 영향을 받지 않으므로, 호출자가 전달하는 매개변수 딕셔너리는 계속 이전과 같은 키를 사용합니다.

  참고: [#13534](https://www.sqlalchemy.org/trac/ticket/13534)
- **[sql] [bug]**

  빈 이름으로 생성된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 이름처럼 [`IdentifierPreparer.quote()`](../core/internals.md#sqlalchemy.sql.compiler.IdentifierPreparer.quote "sqlalchemy.sql.compiler.IdentifierPreparer.quote")에 빈 문자열을 전달하면 렌더링되지 않고 `IndexError`가 발생하던 문제를 수정했습니다. 이제 빈 식별자는 항상 따옴표로 묶입니다. 빈 이름은 대부분의 백엔드에서 유효한 식별자가 아니지만 SQLite는 이를 허용하므로, 이러한 테이블이 리플렉션으로 전달될 수 있습니다. 이제 이름이 빈 테이블을 SELECT, INSERT, UPDATE, DELETE 및 DDL 문에서 사용할 수 있습니다.

  참고: [#13535](https://www.sqlalchemy.org/trac/ticket/13535)

### schema

- **[schema] [usecase]**

  [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")는 이제 `FOREIGN KEY (a, a) REFERENCES r (b, c)`처럼 동일한 로컬 열을 두 번 이상 지정하는 제약 조건을 허용합니다. 이 형태는 유효한 SQL이며 참조되는 행의 두 열이 같도록 제약합니다. 이전에는 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생했습니다. 이제 이러한 제약 조건은 다른 복합 외래 키와 마찬가지로 내보내고 리플렉션되며, [#13525](https://www.sqlalchemy.org/trac/ticket/13525)를 위해 2.0에 추가되었던, 리플렉션 중 이러한 제약 조건을 건너뛰는 임시 해결책은 더 이상 필요하지 않으므로 제거되었습니다. 이 변경의 일부로, 제약되는 열의 수가 참조되는 열의 수와 일치하는지 확인할 때 더 이상 서로 다른 열 이름의 개수를 세지 않으므로, 이전에는 허용되고 열 하나가 조용히 누락되던 `ForeignKeyConstraint(["x", "x"], ["r.b"])` 같은 실제 불일치가 이제 거부됩니다.

  더 보기

  [외래 키 제약 조건이 같은 로컬 열을 두 번 이상 지정할 수 있음](migration_21.md#change-13526)

  참고: [#13526](https://www.sqlalchemy.org/trac/ticket/13526)
- **[schema] [usecase]**

  새로운 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 접근자 [`ForeignKey.target_tokens`](../core/constraints.md#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens"), [`ForeignKey.target_column`](../core/constraints.md#sqlalchemy.schema.ForeignKey.target_column "sqlalchemy.schema.ForeignKey.target_column") 및 [`ForeignKey.target_table_key`](../core/constraints.md#sqlalchemy.schema.ForeignKey.target_table_key "sqlalchemy.schema.ForeignKey.target_table_key")와 ForeignKey 관련 새 자료 구조 [`ForeignKeyTarget`](../core/constraints.md#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")을 추가했습니다. [`ForeignKeyTarget`](../core/constraints.md#sqlalchemy.schema.ForeignKeyTarget "sqlalchemy.schema.ForeignKeyTarget")은 이제 생성자 인수로도 허용됩니다. 새 데이터 멤버와 사용 패턴은 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")를 참조하십시오.

  참고: [#13538](https://www.sqlalchemy.org/trac/ticket/13538)
- **[schema] [usecase]**

  데이터베이스 서버를 가리키는 [`Dialect.server_version_info`](../core/internals.md#sqlalchemy.engine.Dialect.server_version_info "sqlalchemy.engine.Dialect.server_version_info")와 달리, 방언이 사용 중인 DBAPI 모듈의 버전에 대한 표준화된 접근자인 [`Dialect.dbapi_version`](../core/internals.md#sqlalchemy.engine.Dialect.dbapi_version "sqlalchemy.engine.Dialect.dbapi_version")을 추가했습니다. [`DefaultDialect`](../core/internals.md#sqlalchemy.engine.default.DefaultDialect "sqlalchemy.engine.default.DefaultDialect")의 구현은 새로운 방언별 메서드 [`Dialect.retrieve_dbapi_version()`](../core/internals.md#sqlalchemy.engine.Dialect.retrieve_dbapi_version "sqlalchemy.engine.Dialect.retrieve_dbapi_version")을 사용해 DBAPI 모듈에서 버전을 가져와, 추가 프로퍼티가 있는 튜플 서브클래스인 `VersionInfo` 객체로 반환합니다. 서드파티 방언도 [`Dialect.retrieve_dbapi_version()`](../core/internals.md#sqlalchemy.engine.Dialect.retrieve_dbapi_version "sqlalchemy.engine.Dialect.retrieve_dbapi_version") 메서드를 구현해야 합니다.
- **[schema] [performance]**

  여러 테이블의 존재 여부를 한 번에 확인하는 새로운 리플렉션 메서드 [`Inspector.has_multi_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_multi_table "sqlalchemy.engine.reflection.Inspector.has_multi_table")을 만들어, 많은 테이블을 확인할 때 더 나은 성능을 낼 수 있게 했습니다. 다른 “multi” 리플렉션 메서드와 마찬가지로 기본 방언은 단일 메서드를 반복문으로 호출하기만 하는 기본 구현을 제공합니다. 이 새 메서드를 활용하려는 백엔드는 자신의 방언에서 이를 구현할 수 있습니다. PostgreSQL, Oracle 및 SQL Server 방언은 이 새 메서드를 사용하도록 업데이트되었습니다. [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all")의 구현은 이 새 메서드를 사용해 테이블의 존재 여부를 확인하도록 업데이트되어, 많은 테이블을 생성할 때 데이터베이스와의 왕복 횟수가 줄어듭니다.

  참고: [#13311](https://www.sqlalchemy.org/trac/ticket/13311)
- **[schema] [bug]**

  [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 열 기본값 및 on-update 객체를 재사용하여, 원본 열의 기본값이 복사된 열을 참조하게 되던 문제를 수정했습니다. 이제 시퀀스를 포함한 기본값 생성기와 서버 측 기본값이 복사되며, 각각의 열 및 메타데이터 컬렉션과 연결된 상태로 유지됩니다. 이 객체들을 검사하던 애플리케이션은 이제 원본 테이블이 소유한 객체 대신 복사된 테이블의 별개 기본값을 보게 됩니다. Goutam Adwant님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13481](https://www.sqlalchemy.org/trac/ticket/13481)
- **[schema] [bug]**

  이름에 점이 포함된 테이블이나 열을 참조하는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")가, 점으로 구분된 문자열 형태의 대상에서는 그 점을 스키마, 테이블, 열 이름 사이의 구분자와 구별할 수 없어 잘못 해석되던 문제를 수정했습니다. 이제 외래 키 대상은 전 과정에서 개별 스키마, 테이블, 열 이름으로 추적되며, 더 이상 점으로 구분된 문자열을 분할하여 도출되지 않습니다.

  참고: [#13538](https://www.sqlalchemy.org/trac/ticket/13538)
- **[schema] [deprecated]**

  [`ForeignKey.target_fullname`](../core/constraints.md#sqlalchemy.schema.ForeignKey.target_fullname "sqlalchemy.schema.ForeignKey.target_fullname")은 이제 레거시 접근자이며, 대상에 모호하지 않은 점 구분 문자열 형태가 없으면 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 대상 테이블이나 열 이름에 점이 포함된 경우나 열 이름 없이 스키마 이름만 있는 경우가 이에 해당합니다. SQLAlchemy 내부에서는 더 이상 이 어트리뷰트를 사용하지 않으며, 새 코드는 [`ForeignKey.target_tokens`](../core/constraints.md#sqlalchemy.schema.ForeignKey.target_tokens "sqlalchemy.schema.ForeignKey.target_tokens")를 사용해야 합니다.

  참고: [#13538](https://www.sqlalchemy.org/trac/ticket/13538)

### postgresql

- **[postgresql] [usecase]**

  `security_invoker`, `security_barrier`, `check_option` 같은 PostgreSQL 뷰 옵션을 지정할 수 있도록 [`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")에 `postgresql_with` 지원을 추가했습니다. 이 옵션은 뷰 이름과 `AS` 키워드 사이에 `WITH (...)` 절로 렌더링됩니다. 또한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")가 받는 `postgresql_with` 매개변수는 이제 Python 불리언 값을 `true`/`false`(소문자)로, `None` 값을 `= value` 부분 없이 매개변수 이름만으로 올바르게 렌더링합니다. alphavector님이 풀 리퀘스트를 제공했습니다.

  참고: [#11122](https://www.sqlalchemy.org/trac/ticket/11122), [#13432](https://www.sqlalchemy.org/trac/ticket/13432)
- **[postgresql] [usecase]**

  PostgreSQL 방언은 이제 스키마로 한정된 열 또는 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 콜레이션의 스키마를 리플렉션하여, 리플렉션된 DDL이 정확히 왕복 변환되도록 새로운 [`String.collation_schema`](../core/type_basics.md#sqlalchemy.types.String.params.collation_schema "sqlalchemy.types.String") / [`DOMAIN.collation_schema`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation_schema "sqlalchemy.dialects.postgresql.DOMAIN") 매개변수를 채웁니다. 콜레이션이 현재 `search_path`에서 한정 없이 보이는 경우에는 리플렉션된 값에서 스키마가 생략됩니다.

  더 보기

  [스키마로 한정된 콜레이션](../dialects/postgresql.md#postgresql-collation)

  참고: [#6511](https://www.sqlalchemy.org/trac/ticket/6511)
- **[postgresql] [usecase]**

  새 매개변수 [`String.collation_schema`](../core/type_basics.md#sqlalchemy.types.String.params.collation_schema "sqlalchemy.types.String")와 [`DOMAIN.collation_schema`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation_schema "sqlalchemy.dialects.postgresql.DOMAIN") 및 [`ColumnOperators.collate.collation_schema`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate.params.collation_schema "sqlalchemy.sql.expression.ColumnOperators.collate")를 추가했습니다. 이를 통해 이전에 잘못 렌더링되던 방식인 `collation` 문자열 자체에 스키마 이름을 포함하는 대신, PostgreSQL의 스키마로 한정된 콜레이션 이름을 명시적으로 지정할 수 있습니다. 이 변경의 일부로 DDL과 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 구성 요소 전반의 콜레이션 이름 렌더링은 이제 따옴표를 직접 처리하던 서로 일관되지 않은 여러 코드 경로 대신 방언의 식별자 준비기(preparer)를 일관되게 사용해 따옴표를 처리합니다. 그 부수 효과로 `"utf8"` 같은 단순한 소문자 콜레이션 이름은 생성된 DDL에서 더 이상 무조건 따옴표로 묶이지 않습니다.

  더 보기

  [스키마로 한정된 콜레이션](../dialects/postgresql.md#postgresql-collation)

  참고: [#9693](https://www.sqlalchemy.org/trac/ticket/9693)
- **[postgresql] [bug]**

  시스템 스키마를 제외하는 데 사용되는 쿼리가 `NOT LIKE 'pg_%'`에 의존하던 PostgreSQL용 [`Inspector.get_schema_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_schema_names "sqlalchemy.engine.reflection.Inspector.get_schema_names")의 버그를 수정했습니다. 이 식은 밑줄을 리터럴 문자가 아니라 SQL `LIKE` 와일드카드로 취급합니다. 이 때문에 `pgsql`이나 `pgstats`처럼 우연히 “pg” 뒤에 다른 문자가 이어지는 이름으로 시작하는 사용자 생성 스키마가 `pg_catalog` 같은 실제 시스템 스키마와 함께 조용히 제외되었습니다. Evan Rusackas님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13472](https://www.sqlalchemy.org/trac/ticket/13472)
- **[postgresql] [bug] [reflection]**

  `(x IS NULL OR y IS NULL) AND (x IS NULL OR y IS NULL)`처럼 괄호로 묶인 여러 하위 표현식으로 이루어진 표현식에서 맨 앞과 맨 뒤의 괄호가 잘못 제거되어, 괄호 짝이 맞지 않고 구문상 유효하지 않은 표현식이 리플렉션되던 PostgreSQL CHECK 제약 조건의 리플렉션을 수정했습니다. Shaurya Singh님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13157](https://www.sqlalchemy.org/trac/ticket/13157)
- **[postgresql] [bug]**

  `schema_translate_map`이나 명시적 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 통해 제공된 것처럼 시퀀스, 테이블 또는 스키마 이름에 작은따옴표가 있으면 PostgreSQL 방언에서 잘못된 형식의 `nextval()` 문이 만들어질 수 있던 버그를 수정했습니다. 이제 따옴표가 올바르게 이스케이프됩니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13429](https://www.sqlalchemy.org/trac/ticket/13429)
- **[postgresql] [bug]**

  버전을 `asyncpg` 모듈 자체가 아니라 방언의 DBAPI 래퍼 모듈에서 조회하여, asyncpg 방언에서 `asyncpg` DBAPI의 버전이 항상 `(99, 99, 99)`로 보고되던 문제를 수정했습니다.

### mysql

- **[mysql] [bug]**

  MySQL 및 MariaDB 방언의 CREATE TABLE DDL 문이 테이블 옵션을 결정적인 순서로 렌더링하도록 했습니다. 이전에는 Python 시드에 따라 순서가 바뀔 수 있었습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13523](https://www.sqlalchemy.org/trac/ticket/13523)
- **[mysql] [bug]**

  mysqldb 및 pymysql 방언이 보고하는 DBAPI 버전이 올바르지 않던 문제를 수정했습니다. 현재 mysqlclient 릴리스는 `MySQLdb.version_info`만 게시하고 버전 문자열은 전혀 게시하지 않으므로 버전이 보고되지 않았습니다. pymysql은 `__version__`과 `version_info`를 mysqlclient 호환 값으로 게시하므로, pymysql에 대해 보고된 버전은 `(1, 2, 0)`이 아니라 `(2, 2, 8)`처럼 pymysql이 에뮬레이션하는 mysqlclient 릴리스의 버전이었습니다.

### sqlite

- **[sqlite] [usecase]**

  SQLite [`insert()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.insert "sqlalchemy.dialects.sqlite.insert") 구성 요소에서 하나의 문 안에 여러 `ON CONFLICT` 절을 사용할 수 있는 지원을 추가했습니다. [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")와 [`Insert.on_conflict_do_nothing()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") 메서드를 이제 동일한 구성 요소에 대해 각각 두 번 이상 호출할 수 있으며, 절은 설정된 순서대로 렌더링되고 SQLite가 그 순서대로 평가합니다. SQLite는 마지막 `ON CONFLICT` 절에서만 충돌 대상의 생략을 허용하므로, [`Insert.on_conflict_do_nothing.index_elements`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing.params.index_elements "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing")를 생략한 [`Insert.on_conflict_do_nothing()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_nothing") 호출은 마지막으로 설정되는 절이어야 합니다. 문서가 [여러 ON CONFLICT 절 지정하기](../dialects/sqlite.md#sqlite-on-conflict-multiple)에 추가되었습니다. Diemid Berozkin님이 풀 리퀘스트를 제공했습니다.

  참고: [#13113](https://www.sqlalchemy.org/trac/ticket/13113)
- **[sqlite] [bug] [reflection]**

  SQLite 리플렉션에서 `CONSTRAINT <name>` 절과 그 뒤의 키워드가 공백이 아닌 줄바꿈으로 구분된 경우, `PRIMARY KEY`, `UNIQUE` 또는 `FOREIGN KEY` 제약 조건의 이름이 `None`으로 리플렉션되던 문제를 수정했습니다. SQLite는 `CREATE TABLE` 문을 처음 입력된 그대로 저장하므로, 여러 줄에 걸쳐 직접 작성한 DDL로 생성된 테이블이 영향을 받았습니다. 제약 조건 이름과 외래 키 제약 조건의 `ON UPDATE` / `ON DELETE`, `DEFERRABLE`, `INITIALLY` 옵션을 복원하는 데 사용되는 정규 표현식은 이제 토큰 사이의 모든 공백 문자를 허용합니다.

  This change is also **backported** to: 2.0.53

  참고: [#13528](https://www.sqlalchemy.org/trac/ticket/13528)
- **[sqlite] [bug]**

  SQLite `CREATE TABLE` 리플렉션 중에 인라인 `UNIQUE` 열 제약 조건을 감지하는 정규 표현식을 재작업하여, 열의 타입과 그 뒤의 절을 구분하는 공백 문자가 모호하지 않게 일치되도록 했습니다. 이전 패턴에는 각각 공백 문자를 소비할 수 있는 겹치는 수량자가 세 개 있어, 저장된 스키마에 긴 공백이 있는 열 정의가 있으면 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")가 반환되기 전에 백트래킹에 세제곱 시간을 소비했습니다. Javid Khan님이 수정을 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13419](https://www.sqlalchemy.org/trac/ticket/13419)
- **[sqlite] [bug]**

  `uri=true` 인수 없이 SQLite URL에 전달되었고 `sqlite3` 드라이버 자체도 받지 않는 쿼리 문자열 인수에 대한 경고를 추가했습니다. `mode`나 `cache` 같은 SQLite URI 인수는 URI 모드를 사용할 때만 효력이 있습니다. URI 모드가 아니면 이전에는 이 인수들이 조용히 버려져, `sqlite:///file:mydb?mode=memory` 같은 URL이 `file:mydb`라는 이름의 디스크 파일에 연결되었습니다. 드라이버 자체를 위한 인수는 [`create_engine.connect_args`](../core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 매개변수를 사용해 전달할 수 있습니다.

  참고: [#13433](https://www.sqlalchemy.org/trac/ticket/13433)
- **[sqlite] [bug] [documentation]**

  공유 캐시 메모리 데이터베이스에 관한 SQLite 문서를 바로잡았습니다. 이 문서는 이름이 있는 형태인 `sqlite:///file:mydb?mode=memory&cache=shared&uri=true`가 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용한다고 잘못 설명했으나, 이 형태에는 단일 연결 풀이 사용됩니다. 또한 공유 캐시 데이터베이스는 그에 대한 연결이 하나 이상 열려 있는 동안에만 존재하므로, [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")나 [`create_engine.pool_recycle`](../core/engines.md#sqlalchemy.create_engine.params.pool_recycle "sqlalchemy.create_engine") 사용 같은 일반적인 풀 작업이 그 내용을 버리게 된다는 문서도 추가했습니다.

  참고: [#13433](https://www.sqlalchemy.org/trac/ticket/13433)
- **[sqlite] [deprecated]**

  SQLite URL에 `mode=memory` 쿼리 문자열 인수가 있는지에 따라 단일 연결 풀 클래스, 즉 pysqlite의 경우 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool"), aiosqlite의 경우 [`StaticPool`](../core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")을 선택하는 동작을 사용 중단했습니다. SQLite의 풀 선택은 데이터베이스 이름만을 기준으로 하도록 의도되었으며, `:memory:`나 빈 데이터베이스 이름만이 메모리 데이터베이스를 나타냅니다. 쿼리 문자열까지 해석하려면 결과 데이터베이스를 여러 연결이 공유할 수 있는지 여부를 추가로 가정해야 합니다. 향후 릴리스에서 이러한 URL은 다른 URL과 마찬가지로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 또는 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 사용하게 됩니다. 특히 공유 캐시 형태인 `sqlite:///file:mydb?mode=memory&cache=shared&uri=true`가 여기에 포함되는데, 공유 캐시 데이터베이스는 여러 동시 연결을 지원하는 반면 단일 연결 풀은 그러한 연결이 하나의 트랜잭션 상태를 공유하게 만들기 때문에, 이 형태에는 사실 큐 풀이 적절한 클래스입니다. 현재 동작에 의존하는 애플리케이션은 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수를 사용해 의도한 풀을 지정해야 합니다. Itachi-0xAI님이 풀 리퀘스트를 제공했습니다.

  참고: [#13433](https://www.sqlalchemy.org/trac/ticket/13433)

### mssql

- **[mssql] [bug] [reflection]**

  SQL Server 리플렉션에서 `TEXT`와 `NTEXT` 열이 각각 16과 8이라는 잘못된 길이로 리플렉션되던 문제를 수정했습니다. 이들은 길이가 없는 LOB 데이터 타입입니다. 이 값은 이러한 타입에 대해 문자 길이가 아니라 행 내부 LOB 포인터의 크기를 보고하는 `sys.columns.max_length` 열에서 온 것입니다. 이제 리플렉션된 `TEXT`와 [`NTEXT`](../dialects/mssql.md#sqlalchemy.dialects.mssql.NTEXT "sqlalchemy.dialects.mssql.NTEXT") 타입의 `length`는 `None`이므로, 리플렉션된 테이블을 다시 생성할 때 유효한 DDL을 내보냅니다. 이전에는 “Cannot specify a column width on data type text”로 실패했습니다. Sam Debruyn님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13451](https://www.sqlalchemy.org/trac/ticket/13451)
- **[mssql] [bug]**

  `mssql+mssqlpython` 방언의 연결 끊김 감지를 개선했습니다. 네트워크 연결이 끊기거나 재설정되는 것과 같은 연결 수준의 실패는 이제 이미 있던 메시지 기반 검사에 더해 예외의 `driver_error` 어트리뷰트를 참조하여 인식되므로, 영향을 받은 연결이 무효화되고 풀의 “pre ping” 기능이 이를 재활용할 수 있습니다. Sam Debruyn님이 풀 리퀘스트를 제공했습니다.

  참고: [#13441](https://www.sqlalchemy.org/trac/ticket/13441)

### oracle

- **[oracle] [bug]**

  비동기 커서 어댑터가 내부 커서에서 `__aenter__()`가 아니라 `__enter__()`를 호출하던 oracledb 비동기 방언을 업데이트했습니다. 이 둘은 oracledb 자체에서는 동등하지만, 정확성을 위해 이제 올바른 비동기 형태를 사용합니다. `AsyncCursor.__aenter__()`는 oracledb 2.0.1에서 추가되었으므로, 지원되는 최소 oracledb 버전은 이제 2.0.1이며 `oracle-oracledb` extra를 통해 선언됩니다. AVRC26님이 풀 리퀘스트를 제공했습니다.

  참고: [#13420](https://www.sqlalchemy.org/trac/ticket/13420)
- **[oracle] [bug]**

  Oracle 방언에서 바인드 매개변수처럼 JSON 열이 아닌 JSON 표현식과, [`TextClause.columns()`](../core/sqlelement.md#sqlalchemy.sql.expression.TextClause.columns "sqlalchemy.sql.expression.TextClause.columns")와 결합한 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")처럼 위치 기반 열을 가진 텍스트 구성 요소에 대해 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 값이 디코딩되지 않은 문자열로 반환되던 문제를 수정했습니다.

  참고: [#13479](https://www.sqlalchemy.org/trac/ticket/13479)

### tests

- **[tests] [usecase]**

  `testing.fails_if("+asyncmy<0.2.13")` 같은 테스트 제외 규칙에 사용되는 버전 사양이 이제 드라이버 이름을 지원하며, 이 경우 데이터베이스 서버의 버전이 아니라 DBAPI의 버전과 비교합니다. 이전에는 이 형태가 `AssertionError: DBAPI version specs not supported yet`을 발생시켰습니다.
- **[tests] [bug]**

  방언 리플렉션 테스트 `test_check_constraint_parenthesized_expressions()`가 리플렉션된 제약 조건을 소문자로 변환하지 않도록 변경했습니다. 이 변환은 일부 서드파티 방언이 리플렉션된 체크 제약 조건을 표현하는 방식을 방해합니다.

  This change is also **backported** to: 2.0.53

  참고: [#13521](https://www.sqlalchemy.org/trac/ticket/13521)

### misc

- **[bug] [installation]**

  이전에는 `LICENSE` 파일만 있던, 빌드된 휠에 포함되는 라이선스 파일 집합에 `AUTHORS` 파일을 추가했습니다. `LICENSE`의 본문은 저작권자 목록에 대해 `AUTHORS`를 참조하므로, 설치된 배포판을 검사하는 도구에서 이 참조가 해석되지 않았습니다.

  This change is also **backported** to: 2.0.53

  참고: [#13518](https://www.sqlalchemy.org/trac/ticket/13518)
- **[misc] [bug]**

  검사(inspection) 레지스트리가 기존 등록을 같은 모듈과 이름에서 다시 로드된 콜러블로 교체할 수 있게 했습니다. 이를 통해 충돌하는 등록은 여전히 거부하면서도, SQLAlchemy 모듈을 언로드하고 다시 로드하는 도구에서 단언문 실패가 발생하지 않습니다. w-Jessamine님이 풀 리퀘스트를 제공했습니다.

  참고: [#10748](https://www.sqlalchemy.org/trac/ticket/10748)

## 2.1.0b3

릴리스: June 27, 2026

### orm

- **[orm] [feature]**

  관계를 로드할 때 IN 절마다 전송되는 기본 키의 개수를 사용자가 구성할 수 있도록 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")에 [`selectinload.chunksize`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.selectinload.params.chunksize "sqlalchemy.orm.Load.selectinload") 매개변수를 추가했습니다. bekapono님이 풀 리퀘스트를 제공했습니다.

  참고: [#11450](https://www.sqlalchemy.org/trac/ticket/11450)
- **[orm] [usecase]**

  이제 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드와 다른 종류의 세션에 있는 유사한 메서드에서, `populate_existing` 실행 옵션이 [`Session.get.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.get.params.execution_options "sqlalchemy.orm.Session.get") 딕셔너리로 전달되면 이를 따릅니다. 기존 [`Session.get.populate_existing`](../orm/session_api.md#sqlalchemy.orm.Session.get.params.populate_existing "sqlalchemy.orm.Session.get") 매개변수가 지정된 경우에는 이 매개변수가 우선하여 실행 옵션의 값을 재정의합니다.

  참고: [#10610](https://www.sqlalchemy.org/trac/ticket/10610)
- **[orm] [usecase]**

  [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 또는 [`Query.with_entities()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_entities "sqlalchemy.orm.Query.with_entities")를 호출하기 전에 문에 추가된 옵션을 포함하도록 [`ORMExecuteState.user_defined_options`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.user_defined_options "sqlalchemy.orm.ORMExecuteState.user_defined_options") 어트리뷰트를 업데이트했습니다.

  참고: [#13309](https://www.sqlalchemy.org/trac/ticket/13309)
- **[orm] [usecase] [performance]**

  컬렉션에 대한 중첩된 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")가 없을 때 내부 결과 집합에 대한 `.unique()` 호출을 건너뛰도록 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 최적화했습니다. 중복 제거 단계는 일대다 또는 다대다 JOIN으로 인해 조인 즉시 로딩이 행을 늘릴 때만 필요합니다. 일반적인 말단 selectin 로드에서는 행이 구조상 이미 고유하므로 행당 해싱 오버헤드를 피할 수 있습니다. 부수 효과로, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 관계 로드에 대한 `do_orm_execute` 이벤트에서 설정한 `yield_per`는 중첩된 컬렉션 joinedload가 적용되지 않을 때 더 이상 `InvalidRequestError`를 발생시키지 않습니다. 해당 경로에서 `.unique()`가 더 이상 호출되지 않기 때문입니다. Oliver Parker님이 풀 리퀘스트를 제공했습니다.

  참고: [#13339](https://www.sqlalchemy.org/trac/ticket/13339)
- **[orm] [usecase]**

  세션 수준의 [`Session.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session")는 이제 ORM 문 실행에서의 기존 사용에 더해, 작업 단위(unit of work) 연산이 내보내는 Core 수준 SQL에도 적용됩니다. 이는 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 같은 Core 옵션을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 전체에 적용할 수 있도록 하기 위한 것입니다.

  더 보기

  [세션 수준 실행 옵션 추가](migration_21.md#change-13346)

  참고: [#13346](https://www.sqlalchemy.org/trac/ticket/13346)
- **[orm] [performance]**

  ORM 로더는 위치 기반 접근을 사용하고 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 인터페이스가 필요하지 않으므로, ORM 결과 행 가져오기는 이제 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 생성하는 대신 행을 일반 튜플로 처리합니다. 엔진 수준 디버그 로깅이 활성화된 경우에는 개별 행을 로깅할 수 있도록 여전히 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 생성합니다. 벤치마크에서 쿼리 형태에 따라 ORM 엔티티 로드 시간이 3~16% 개선되었습니다. Oliver Parker님이 풀 리퀘스트를 제공했습니다.

  참고: [#13363](https://www.sqlalchemy.org/trac/ticket/13363)
- **[orm] [performance]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")의 결과 처리 성능을 개선했습니다:

  - selectinloader에서 관련 행을 연관 짓는 데 사용되는 기본 키 열은 이제 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")로 감싸지 않고 직접 선택되며, 각 결과 행의 위치 기반 슬라이스에서 읽습니다. 이로써 일반적인 단일 열 기본 키의 경우를 포함하여 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")이 유발하던 행당 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 생성이 제거됩니다.
  - subqueryloader에서 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체에 대해 `groupby()` + `lambda`를 사용하던 것을 제거했습니다. 행은 일반 튜플로 변환되고 결과 리스트는 `append()`로 구성됩니다.
  - 다대일 selectinload는 외래 키 값이 부모 인스턴스 딕셔너리에 있으면 거기서 직접 읽고, 만료되었거나 지연된 어트리뷰트에 대해서만 어트리뷰트 수준 접근으로 대체합니다.

  Oliver Parker님이 풀 리퀘스트를 제공했습니다.

  참고: [#13363](https://www.sqlalchemy.org/trac/ticket/13363)
- **[orm] [performance]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 전략은 이제 자기 참조가 아닌 다대다 관계에 대해 `omit_join` 최적화를 선택하여, 부모 엔티티로 다시 조인하는 대신 secondary 테이블에서 직접 선택함으로써 두 번째 SELECT의 조인 수를 줄입니다. `omit_join`은 조인 조건에서 secondary 테이블의 외래 키가 부모의 기본 키를 완전히 포함한다고 판단되면 자동으로 활성화됩니다. 언제나처럼 [`relationship.omit_join`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.omit_join "sqlalchemy.orm.relationship")을 `False`로 설정하여 `omit_join`을 비활성화할 수 있습니다. bekapono님이 풀 리퀘스트를 제공했습니다.

  참고: [#5987](https://www.sqlalchemy.org/trac/ticket/5987)
- **[orm] [bug]**

  [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 및 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")와 결합한 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")가 추가 필터 조건을 조용히 누락하여, 필터와 일치하는 객체만이 아니라 모든 관련 객체가 로드되던 문제를 수정했습니다. `LoaderCriteriaOption`이 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")이 나타내는 실제 엔티티가 아니라 기본 엔티티에 대해 구성되고 있었습니다. Arya Rizky님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.51

  참고: [#13207](https://www.sqlalchemy.org/trac/ticket/13207)
- **[orm] [bug]**

  2단계 세션의 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 안에서 `tpc_prepare()` 중에 실패하면 원래의 데이터베이스 예외 대신 [`IllegalStateChangeError`](../core/exceptions.md#sqlalchemy.exc.IllegalStateChangeError "sqlalchemy.exc.IllegalStateChangeError")가 발생하던 버그를 수정했습니다. 내부 `_prepare_impl()` 메서드의 오류 핸들러가 상태 변경 가드 때문에 `SessionTransaction.rollback()`을 호출할 수 없어, 제대로 정리되지 못하고 근본적인 오류가 가려졌습니다.

  This change is also **backported** to: 2.0.51

  참고: [#13356](https://www.sqlalchemy.org/trac/ticket/13356)
- **[orm] [bug]**

  조인 테이블 서브클래스를 대상으로 하는 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 그 서브클래스의 열을 참조하는 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 함께 결합하여 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 사용하면, 서브클래스 열이 서브쿼리 별칭에 맞게 조정되지 않아 잘못된 SQL이 생성되던 문제를 수정했습니다. Joaquin Hui Gomez님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13203](https://www.sqlalchemy.org/trac/ticket/13203)
- **[orm] [bug]**

  [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅이 있으면 `yield_per` 같은 내부 실행 옵션과 첫 번째 `orm_pre_session_exec` 단계의 로더별 상태가 두 번째 단계로 누출되어, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 같은 관계 로더를 사용할 때 오류로 이어지던 문제를 수정했습니다. 이제 두 번째 컴파일 단계에 전달되는 실행 옵션은 원래 옵션에 이벤트 훅 안에서 [`ORMExecuteState.update_execution_options()`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.update_execution_options "sqlalchemy.orm.ORMExecuteState.update_execution_options")를 통해 이루어진 명시적 업데이트만 더한 것을 기반으로 합니다.

  This change is also **backported** to: 2.0.50

  참고: [#13301](https://www.sqlalchemy.org/trac/ticket/13301)
- **[orm] [bug]**

  말단 클래스(더 이상의 하위 클래스가 없는 서브클래스)나 상속되지 않는 클래스에 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 사용하면, [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")가 암묵적으로 실행되지 않아 ORM 문에서 사용할 때 `AttributeError`로 실패하던 문제를 수정했습니다. 이 수정으로 [`AliasedInsp`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")가 `_post_inspect` 훅에 참여하여, ORM 문을 컴파일하는 동안 매퍼 구성이 실행됩니다.

  This change is also **backported** to: 2.0.50

  참고: [#13319](https://www.sqlalchemy.org/trac/ticket/13319)
- **[orm] [bug]**

  declarative 클래스 레지스트리가 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성에서 문자열 기반 테이블 참조를 해석할 때, 추상 믹스인 클래스에 설정된 클래스 수준 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체를 고려하지 않던 문제를 수정했습니다. 이제 레지스트리는 테이블 생성과 동일한 메타데이터 해석 로직을 사용하여, 먼저 클래스별 `metadata` 어트리뷰트를 확인한 다음 `registry.metadata`로 대체합니다.

  참고: [#13291](https://www.sqlalchemy.org/trac/ticket/13291)
- **[orm] [bug]**

  `result.unique().yield_per(N)`이나 `result.yield_per(N).unique()`처럼 둘 다 결과 객체의 메서드로 호출될 때, [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 필터가 [`Result.yield_per()`](../core/connections.md#sqlalchemy.engine.Result.yield_per "sqlalchemy.engine.Result.yield_per") 메서드에 대해 제대로 유효성 검사되지 않던 문제를 수정했습니다. 이전에는 `yield_per`가 [`Connection.execution_options.yield_per`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.yield_per "sqlalchemy.engine.Connection.execution_options")를 통해 설정된 경우에만 중복 제거 필터를 검사했습니다. 이 두 기능은 ORM 결과에 대해 근본적으로 호환되지 않으므로, 이제 모든 경우에 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다.

  참고: [#13293](https://www.sqlalchemy.org/trac/ticket/13293)
- **[orm] [bug]**

  이제 Declarative 어트리뷰트 이름이 `metadata` 또는 `registry`이면 경고를 내보냅니다. 이전에는 `registry`에 대해 경고를 내보내지 않았고, `metadata`라는 이름을 사용하면 InvalidRequestError가 발생했습니다. 이 이름들은 backref로 매핑되거나 명령형 매핑을 사용하는 어트리뷰트에 사용할 수 있으므로, Declarative에서의 `metadata` 사용 제한이 완화되었습니다. 다만 두 이름 모두 Declarative 예약 이름과 의도치 않게 상호작용할 수 있으므로 경고를 내보냅니다.

  참고: [#13333](https://www.sqlalchemy.org/trac/ticket/13333)
- **[orm] [bug]**

  declarative 클래스 해석기가 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수의 문자열 테이블 이름과 문자열 기반 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 및 [`relationship.secondaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 표현식 안의 문자열 테이블 이름을 해석할 때 [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 기본 스키마를 고려하지 않던 문제를 수정했습니다. 이제 해석 방식은 한정되지 않은 테이블 이름이 암묵적으로 기본 스키마 아래에서 해석되는 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")의 동작과 일치합니다. 기본 스키마가 설정된 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 한정되지 않은 이름이 `BLANK_SCHEMA` 테이블로 해석되면 사용 중단 경고를 내보냅니다. 이 암묵적 해석은 향후 버전에서 변경될 예정이기 때문입니다.

  참고: [#8068](https://www.sqlalchemy.org/trac/ticket/8068)

### orm declarative

- **[bug] [orm declarative]**

  `Annotated[SomeTypeAlias, mapped_column()]`처럼 [**PEP 695**](https://peps.python.org/pep-0695/) `type` 별칭을 감싸는 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated`를 사용하면 `AttributeError: __value__`로 비정상 종료되던 문제를 수정했습니다. `Annotated.__origin__`이 `Annotated` 자체가 아니라 첫 번째 타입 인수를 반환하는 특이점 때문에, 내부 `is_pep695()` 검사가 `Annotated` 타입을 PEP 695 타입 별칭으로 잘못 식별했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13386](https://www.sqlalchemy.org/trac/ticket/13386)

### engine

- **[engine] [bug]**

  [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze")가 원본 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에 있는 모호한 열 이름을 추적하지 못하여, 해동된(thawed) 결과에 대한 키 기반 접근이 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시키지 않고 조용히 값을 반환하던 문제를 수정했습니다. 이제 `SimpleResultMetaData`는 모호한 키 정보를 받아 전파하므로, 고정된(frozen) 결과, 해동된 결과, 피클링된 결과가 중복된 열 이름에 대해 일관되게 예외를 발생시킵니다. Saurabh Kohli님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.51

  참고: [#9427](https://www.sqlalchemy.org/trac/ticket/9427)
- **[engine] [bug]**

  try/except 오류 처리를 확장하여 [`ConnectionEvents.before_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 및 [`ConnectionEvents.after_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute") 이벤트 훅을 포함하도록 했습니다. 따라서 `asyncio.CancelledError` 같은 `BaseException` 서브클래스를 포함해 이 훅 안에서 발생한 예외가 DBAPI 오류에 사용되는 오류 처리 경로를 통해 올바르게 처리됩니다. 이를 통해 이벤트 훅에서 종료 유형의 예외가 발생할 때 연결 무효화와 풀 알림이 올바르게 이루어집니다. 이 변경의 일부로, 이러한 이벤트 훅 안에서 발생한 DBAPI 오류는 이제 SQLAlchemy 예외로 감싸집니다.

  더 보기

  [before_cursor_execute/after_cursor_execute 이벤트 훅의 DBAPI 커서 작업까지 오류 처리 확장](migration_21.md#change-13381)

  참고: [#13381](https://www.sqlalchemy.org/trac/ticket/13381)
- **[engine] [reflection]**

  일부 방언의 인덱스 리플렉션 메서드가 반환하는 딕셔너리에서 레거시 `include_columns` 키를 제거했습니다. 이 정보는 이제 `postgresql_include`나 `mssql_include`처럼 `{dialect_name}_include` 키로 `dialect_options` 딕셔너리에 포함됩니다.

  참고: [#13350](https://www.sqlalchemy.org/trac/ticket/13350)

### sql

- **[sql] [usecase]**

  조인 같은 명시적 FROM 표현식을 MySQL/MariaDB의 `DELETE .. USING`을 포함한 백엔드별 다중 테이블 DELETE 형태로 렌더링할 수 있는 [`Delete.using()`](../core/dml.md#sqlalchemy.sql.expression.Delete.using "sqlalchemy.sql.expression.Delete.using")을 추가했습니다. cjc0013님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [DELETE에 대한 명시적 USING 지원(MySQL, PostgreSQL)](migration_21.md#change-8130)

  참고: [#8130](https://www.sqlalchemy.org/trac/ticket/8130)
- **[sql] [bug]**

  문이 [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")의 PostgreSQL 전용 표현식 인수를 사용할 때 [`Select.get_final_froms()`](../core/selectable.md#sqlalchemy.sql.expression.Select.get_final_froms "sqlalchemy.sql.expression.Select.get_final_froms")가 사용 중단 경고를 내보내던 문제를 수정했습니다. PostgreSQL 방언을 명시적으로 사용하지 않고 이러한 문을 문자열화할 때도 동일한 가짜 경고를 내보냈습니다. 이 수정으로 1.4 시대의 이 경고가 2.0과 2.1 모두에서 억제됩니다.

  SQLAlchemy 2.1에서는 [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")에 표현식을 전달하는 것이 전반적으로 사용 중단되었으며, 새로운 PostgreSQL 전용 구성 요소로 대체되었다는 점에 유의하십시오([#12342](https://www.sqlalchemy.org/trac/ticket/12342) 참조).

  This change is also **backported** to: 2.0.52

  참고: [#13396](https://www.sqlalchemy.org/trac/ticket/13396)
- **[sql] [bug]**

  [`StatementLambdaElement`](../core/foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")가 어트리뷰트 접근을 해석된 표현식이 아니라 캐시된 “예상” 표현식을 통해 프록시하여, 추가 `.where()` 절 같은 lambda가 아닌 조건으로 lambda 문을 확장할 때 클로저에 바인딩된 오래된 매개변수 값이 사용되던 문제를 수정했습니다. cjc0013님 제공.

  This change is also **backported** to: 2.0.51

  참고: [#10827](https://www.sqlalchemy.org/trac/ticket/10827)
- **[sql] [bug]**

  [`Dialect.div_is_floordiv`](../core/internals.md#sqlalchemy.engine.Dialect.div_is_floordiv "sqlalchemy.engine.Dialect.div_is_floordiv")가 `True`인 방언(PostgreSQL과 SQLite를 포함한 기본값)에서 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 또는 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 분자와 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 분모 사이의 내림 나눗셈(`//`)이 `FLOOR()` SQL 래퍼를 누락하던 문제를 수정했습니다. 이제 분모나 분자 중 하나라도 정수가 아니면 `FLOOR()`가 적용되므로, `float_col // int_col` 같은 표현식이 잘못된 `float_col / int_col` 대신 `FLOOR(float_col / int_col)`로 렌더링됩니다. r266-tech님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.50

  참고: [#10528](https://www.sqlalchemy.org/trac/ticket/10528)
- **[sql] [bug]**

  `func.any()`, `func.all()`, `func.some()` SQL 함수가 포함된 비교 표현식을 부정할 때, 표현식을 `NOT`으로 감싸지 않고 비교 연산자를 잘못 뒤집던(예: `=`를 `!=`로) 문제를 수정했습니다. 이 함수들은 이제 부정 시 연산자 뒤집기를 막는 컬렉션 집계 함수로 등록되어, 독립형 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 및 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 구성 요소의 동작과 일관됩니다.

  참고: [#13343](https://www.sqlalchemy.org/trac/ticket/13343)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 방언의 백슬래시 이스케이프 기본값을 `standard_conforming_strings=on` 기본값에 맞춰 `False`로 변경했습니다. 이 값은 최초 연결 시 드라이버 초기화 과정에서 설정되므로, 이 변경은 대부분의 사용자에게 영향을 주지 않을 것입니다.

  참고: [#13268](https://www.sqlalchemy.org/trac/ticket/13268)
- **[postgresql] [bug]**

  psycopg 연결의 `xid()` 메서드를 사용해 식별자를 생성할 때 2단계 트랜잭션 복구가 올바른 트랜잭션 식별자를 반환하지 않던, [#13229](https://www.sqlalchemy.org/trac/ticket/13229)에서 도입된 버그를 수정했습니다.

  This change is also **backported** to: 2.0.51

  참고: [#13355](https://www.sqlalchemy.org/trac/ticket/13355)
- **[postgresql] [bug]**

  `use_native_hstore=False`가 설정된 경우 사용되는 순수 Python hstore 결과 처리기의 정규 표현식이, 백슬래시가 있는 종결되지 않은 따옴표 구간을 포함하는 잘못된 형식의 hstore 텍스트에서 멈출 수 있던 문제를 수정했습니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.51

  참고: [#13370](https://www.sqlalchemy.org/trac/ticket/13370)
- **[postgresql] [bug]**

  asyncpg 드라이버가 일부 상황에서 충분히 처리되지 않은 예외 `InternalClientError`를 발생시켜, 연결이 무효화된 것으로 제대로 표시되지 않을 수 있던 문제를 수정했습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13241](https://www.sqlalchemy.org/trac/ticket/13241)
- **[postgresql] [bug]**

  [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 구성 요소가 [`ExcludeConstraint.info`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint.params.info "sqlalchemy.dialects.postgresql.ExcludeConstraint") 매개변수를 슈퍼클래스에 올바르게 전달하지 않아 사용자 정의 메타데이터가 유실되던 문제를 수정했습니다. Wiktor Byrka님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13317](https://www.sqlalchemy.org/trac/ticket/13317)

### mysql

- **[mysql] [bug] [reflection]**

  MySQL 버그 [#88718](https://bugs.mysql.com/bug.php?id=88718) 및 [#96365](https://bugs.mysql.com/bug.php?id=96365)에 대한 내부 임시 해결책의 범위를 좁혀, 필요한 경우에만 적용되도록 했습니다. 즉 MySQL 8.0.1부터 8.0.13까지(버그 88718이 있는 버전)와 `lower_case_table_names=2`인 시스템(버그 96365가 해당되며 보통 macOS)에만 적용됩니다. 이전에는 이 임시 해결책이 모든 MySQL 8.0+ 버전에 무조건 적용되어, 데이터베이스 사용자에게 참조되는 테이블에 대한 SELECT 권한이 없으면 외래 키 리플렉션 중에 `KeyError`가 발생했습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13243](https://www.sqlalchemy.org/trac/ticket/13243)
- **[mysql] [bug]**

  pymysql 1.2.0을 사용할 때부터 나타나는 aiomysql 및 asyncmy 방언의 문제를 수정했습니다. 이 방언들은 [#10492](https://www.sqlalchemy.org/trac/ticket/10492)의 일부로 추가된, pymysql `ping()` 메서드의 인수 시그니처를 감지하는 로직을 제대로 고려하지 않고 있었습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13306](https://www.sqlalchemy.org/trac/ticket/13306)
- **[mysql] [bug]**

  MySQL `SHOW CREATE TABLE` 리플렉션에서 인덱스 `COMMENT` 절을 파싱하는 데 사용되는 정규 표현식이 모호하지 않은 작은따옴표 문자열 패턴을 사용하도록 개선했습니다. 이전 패턴은 이론적으로 잘못된 형식의 입력에서 백트래킹이 발생할 수 있었지만, MySQL 자체에서는 그러한 입력이 생성되지 않습니다. Javid Khan님이 수정을 제공했습니다.

  참고: [#13393](https://www.sqlalchemy.org/trac/ticket/13393)

### sqlite

- **[sqlite] [feature]**

  SQLite 버전 3.45.0부터 사용할 수 있는 SQLite의 바이너리 JSON 저장 형식을 위한 [`JSONB`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSONB "sqlalchemy.dialects.sqlite.JSONB") 타입을 추가했습니다. 값은 `jsonb()` SQL 함수로 저장되고 `json()`으로 조회되며, Python 측 동작은 [`JSON`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSON "sqlalchemy.dialects.sqlite.JSON")과 동일하게 유지됩니다. Shamil Abdulaev님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`JSONB`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.JSONB "sqlalchemy.dialects.sqlite.JSONB")

  참고: [#13260](https://www.sqlalchemy.org/trac/ticket/13260)

### mssql

- **[mssql] [performance] [reflection]**

  SQL Server 방언에 네이티브 다중 테이블 리플렉션 메서드를 구현하여 `MSDialect.get_multi_columns()`, `MSDialect.get_multi_pk_constraint()`, `MSDialect.get_multi_foreign_keys()`, `MSDialect.get_multi_indexes()` 및 `MSDialect.get_multi_table_comment()`를 제공합니다. 이전에 SQL Server 방언은 테이블별 메서드를 반복문으로 호출하는 기본 방언의 기본 구현에 의존했습니다. 새 구현은 `sys.*` 카탈로그 뷰에 대해 객체 유형별로 하나의 대량 쿼리를 실행하여 테이블별 왕복을 피합니다. 단일 테이블 리플렉션 메서드는 이제 다중 테이블 메서드를 얇게 감싼 래퍼이며, 이는 PostgreSQL 및 Oracle 방언에서 사용하는 패턴과 일치합니다. Gaurav Sharma님이 풀 리퀘스트를 제공했습니다.

  참고: [#8430](https://www.sqlalchemy.org/trac/ticket/8430)
- **[mssql] [bug]**

  pyodbc 커넥터(및 2.1의 mssql-python 커넥터)에서 ODBC 연결 문자열의 구성을 엄격하게 하여, 드라이버 이름, 그대로 전달되는 연결 매개변수의 이름, `}`가 포함된 값이 중괄호로 인용되도록 했습니다. 이전에는 드라이버 이름이나 그대로 전달되는 값의 `}`, 또는 그대로 전달되는 매개변수 이름의 `;`가 둘러싼 토큰을 일찍 닫아, 문자열의 나머지 부분이 추가 연결 어트리뷰트로 해석될 수 있었습니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.52

  참고: [#13380](https://www.sqlalchemy.org/trac/ticket/13380)

### tests

- **[tests] [bug]**

  `self`를 사용하는 인스턴스 메서드로 정의되어 있던 클래스 범위 pytest 픽스처를 수정했습니다. 이 방식은 pytest 9.1부터 사용 중단되었으며 pytest 10에서 제거될 예정입니다. 이제 픽스처는 호환성용 `@classmethod` 데코레이터로 데코레이트되며 첫 번째 매개변수로 `cls`를 사용합니다.

  This change is also **backported** to: 2.0.52

  참고: [#13392](https://www.sqlalchemy.org/trac/ticket/13392)

## 2.1.0b2

릴리스: April 16, 2026

### orm

- **[orm] [usecase]**

  이제 declarative 베이스의 `metadata`, `type_annotation_map` 또는 `registry`를 이전처럼 서브클래스에 직접 설정하는 방법뿐 아니라 믹스인 클래스를 통해서도 설정할 수 있습니다. declarative 클래스 설정은 이제 클래스의 `__dict__`에만 의존하지 않고 `getattr()`를 사용해 이 어트리뷰트들을 찾습니다.

  참고: [#13198](https://www.sqlalchemy.org/trac/ticket/13198)
- **[orm] [bug]**

  `with_for_update=False`를 전달하면 이를 기본값 `None`과 동등하게 취급하지 않고 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")이 동일성 맵을 우회하여 불필요한 SQL을 내보내던 문제를 수정했습니다. Joshua Swanson님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#13176](https://www.sqlalchemy.org/trac/ticket/13176)
- **[orm] [bug]**

  체인의 마지막 관계가 기본 매퍼에 선언되어 있고 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 쿼리에서 서브클래스 매퍼를 통해 접근될 때, 연결된 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션이 올바르게 적용되지 않던 문제를 수정했습니다. 이제 경로 레지스트리는 기본 클래스에 선언된 프로퍼티가 서브클래스 매퍼를 포함하는 경로를 통해 접근될 때 자연 경로를 올바르게 계산하여, 쿼리 컴파일 중에 로더 옵션을 찾을 수 있게 합니다.

  This change is also **backported** to: 2.0.49

  참고: [#13193](https://www.sqlalchemy.org/trac/ticket/13193)
- **[orm] [bug] [inheritance]**

  다형성 관계에 대해 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 함께 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")나 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 연결된 로더 옵션을 적용하기 위해 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 사용하면, 다형성 서브클래스에 필요한 절이 생성되지 않던 문제를 수정했습니다. 이제 `joinedload(A.b).options(joinedload(B.c.of_type(poly)))` 같은 호출을 사용할 때 다형성 로딩 전략이 올바르게 전파되어, `joinedload(A.b).joinedload(B.c.of_type(poly))` 같은 직접 연결의 동작과 일치합니다.

  This change is also **backported** to: 2.0.49

  참고: [#13202](https://www.sqlalchemy.org/trac/ticket/13202)
- **[orm] [bug] [inheritance]**

  다형성 관계에 대해 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하는 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 뒤에 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 연결된 로더 옵션을 사용하면, 연결된 로더 옵션이 제대로 적용되지 않던 문제를 수정했습니다. 이제 `joinedload(A.b.of_type(poly)).selectinload(poly.SubClass.c)` 같은 호출로 관련 객체를 즉시 로드할 때 로더 옵션이 올바르게 적용됩니다.

  This change is also **backported** to: 2.0.49

  참고: [#13209](https://www.sqlalchemy.org/trac/ticket/13209)
- **[orm] [bug]**

  ”future annotations”가 더 이상 필요하지 않은 Python 3.14의 [**PEP 649**](https://peps.python.org/pep-0649/) 기능과 함께 ORM 매핑을 사용할 때, 어노테이션에 존재하지 않는 식별자가 있으면 매핑된 클래스의 `__init__` 메서드에 대한 ORM의 인트로스펙션이 실패하던 문제를 수정했습니다. 존재하지 않는 이름을 해석하지 않도록, 내장(vendored)된 `getfullargspec()` 메서드가 Python 3.14에서 `Format.FORWARDREF`를 사용하도록 수정되었습니다.

  This change is also **backported** to: 2.0.47

  참고: [#13104](https://www.sqlalchemy.org/trac/ticket/13104)

### engine

- **[engine] [usecase]**

  [`Engine.raw_connection()`](../core/connections.md#sqlalchemy.engine.Engine.raw_connection "sqlalchemy.engine.Engine.raw_connection")이 반환하는 연결 객체가 이제 컨텍스트 관리자 프로토콜을 지원하여, 컨텍스트를 벗어날 때 자동으로 연결을 풀에 반환합니다.

  This change is also **backported** to: 2.0.47

  참고: [#13116](https://www.sqlalchemy.org/trac/ticket/13116)
- **[engine] [bug]**

  [`DialectEvents.do_connect()`](../core/events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 이벤트 리스너와 함께 생성된 연결이 연결 인수에 대해 공유되는 가변 컬렉션을 받아, 인수 목록이 무한히 커지거나 매개변수 딕셔너리 안의 요소가 동시 연결 호출 사이에 공유되는 등 다양한 문제로 이어질 수 있던 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 심각한 문제를 수정했습니다. 특히 이 문제는 복잡한 가변 인증 구조를 사용하는 do_connect 루틴에 영향을 줄 수 있었습니다.

  This change is also **backported** to: 2.0.48

  참고: [#13144](https://www.sqlalchemy.org/trac/ticket/13144)

### sql

- **[sql] [usecase]**

  [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")와 관련 메서드에 새 매개변수 [`over.exclude`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.exclude "sqlalchemy.sql.expression.over")를 추가하여, 윈도우 함수에서 SQL 표준 프레임 제외 절인 `EXCLUDE CURRENT ROW`, `EXCLUDE GROUP`, `EXCLUDE TIES`, `EXCLUDE NO OTHERS`를 사용할 수 있게 했습니다. Varun Chawla님이 풀 리퀘스트를 제공했습니다.

  참고: [#11671](https://www.sqlalchemy.org/trac/ticket/11671)
- **[sql] [usecase]**

  `add`, `remove`, `update`, `extend`, `clear` 같은 열 이름을 충돌 없이 사용할 수 있도록 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection") 클래스 계층 구조를 리팩터링했습니다. [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 이제 추상 기본 클래스이며, 변경 연산은 `WriteableColumnCollection` 및 `DedupeColumnCollection` 서브클래스로 옮겨졌습니다. [`Table.c`](../core/metadata.md#sqlalchemy.schema.Table.c "sqlalchemy.schema.Table.c") 같은 어트리뷰트로 노출되는 `ReadOnlyColumnCollection`에는 `NotImplementedError`를 발생시키던 변경 메서드가 더 이상 포함되지 않으므로, `table.c.add`, `table.c.remove`, `table.c.update`처럼 이러한 일반적인 열 이름에 자연스럽게 접근할 수 있습니다.
- **[sql] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 열 목록에서 독립형 [`distinct()`](../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 함수를 집계 함수 밖에서 사용하면 경고를 내보냅니다. 이 함수는 [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct") 사용을 대체하기 위한 것이 아닙니다. bekapono님이 풀 리퀘스트를 제공했습니다.

  참고: [#11526](https://www.sqlalchemy.org/trac/ticket/11526)
- **[sql] [bug]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 같은 “schema” 타입에 대해 올바른 `repr()`을 생성하는 능력을 개선했습니다. 이는 주로 사용자 지정 타입이 관련 인수를 포함하여 렌더링되도록 Alembic 자동 생성 사용 사례를 지원하기 위한 것입니다. [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")이 `repr()` 문자열을 생성하는 데 사용하는 아키텍처를 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 같은 복합 타입에 대해 더 모듈화되도록 개선했습니다.

  참고: [#13140](https://www.sqlalchemy.org/trac/ticket/13140)

### schema

- **[schema] [usecase]**

  이제 대부분의 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 서브클래스는 [`TypedColumns`](../core/metadata.md#sqlalchemy.schema.TypedColumns "sqlalchemy.schema.TypedColumns") 서브클래스에 대해 제네릭이며, 이를 사용해 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션의 타입을 지정할 수 있습니다. 이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join"), [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery"), [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 등에 적용되었습니다.

  더 보기

  [Table과 같은 Core FROM 절을 위한 새로운 타입 검사기 통합 구조](migration_21.md#change-13085)

  참고: [#13085](https://www.sqlalchemy.org/trac/ticket/13085)
- **[schema] [bug]**

  [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 `repr()` 출력에 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")가 표시되지 않도록 수정했습니다. 이는 마이그레이션 스크립트에서 부모 테이블의 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")를 상속해야 하는, Alembic이 자동 생성한 이 타입의 형태를 방해하기 때문입니다.

  참고: [#10604](https://www.sqlalchemy.org/trac/ticket/10604)

### typing

- **[typing] [bug]**

  [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")의 타입 지정된 멤버가 같은 이름의 해당 클래스를 반환하도록 되어 있어, 파일이 [**PEP 563**](https://peps.python.org/pep-0563/) 파일이라고 명시하더라도 [**PEP 749**](https://peps.python.org/pep-0749/) 방식의 타입 검사를 가정하는 Zuban과 pyrefly 같은 타입 검사기에서 문제가 되던 타이핑 문제를 수정했습니다. 이들은 반환된 이름을 클래스 객체가 아니라 메서드 객체를 나타내는 것으로 봅니다. 이 타입 검사기들은 실제로 이 경우에 무조건 [**PEP 749**](https://peps.python.org/pep-0749/) 방식의 이름 해석을 요구하는 곧 나올 테스트 하네스를 따르고 있습니다. 어차피 [**PEP 749**](https://peps.python.org/pep-0749/)가 앞으로의 방식이므로, 이러한 반환 타입에 대해 이름이 다른 타입 별칭을 추가했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#13167](https://www.sqlalchemy.org/trac/ticket/13167)
- **[typing] [bug]**

  결과 집합에 대한 새로운 [**PEP 646**](https://peps.python.org/pep-0646/) 지원에서, 원본 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 열이 `Any`로 타입 지정된 경우 mypy 타입 검사기의 문제로 인해 [`Connection.scalar()`](../core/connections.md#sqlalchemy.engine.Connection.scalar "sqlalchemy.engine.Connection.scalar"), [`Result.scalar()`](../core/connections.md#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar"), [`Session.scalar()`](../orm/session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar")를 포함한 “scalar” 메서드와 이들의 비동기 버전이 스칼라 결과 값에 올바른 타입을 적용하지 못하던 문제를 수정했습니다. Yurii Karabas님이 풀 리퀘스트를 제공했습니다.

  참고: [#13091](https://www.sqlalchemy.org/trac/ticket/13091)
- **[typing] [bug]**

  [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")과 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 같은 방언별 변형의 타이핑에 제네릭 기능을 포함하도록 개선하여, `JSONB[list[str]]()`처럼 예상되는 내용의 특정 타입을 나타내도록 타입을 매개변수화할 수 있습니다.

  참고: [#13131](https://www.sqlalchemy.org/trac/ticket/13131)

### postgresql

- **[postgresql] [bug]**

  사용자가 식별자를 제공할 때 PostgreSQL의 2단계 트랜잭션 식별자 처리를 개선했습니다. 이 변경의 일부로 psycopg 방언이 SQL을 직접 실행하는 대신 DBAPI 2단계 트랜잭션 API를 사용하도록 업데이트되었습니다.

  This change is also **backported** to: 2.0.50

  참고: [#13229](https://www.sqlalchemy.org/trac/ticket/13229)
- **[postgresql] [bug]**

  PostgreSQL에서 외래 키를 리플렉션할 때 사용되는 정규 표현식이 테이블 이름의 이스케이프된 따옴표를 지원하도록 수정했습니다. Austin Graham님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#10902](https://www.sqlalchemy.org/trac/ticket/10902)
- **[postgresql] [bug]**

  제약 조건 정의에서 `onupdate`와 `ondelete` 절이 예상과 다른 순서로 나타날 때, PostgreSQL 방언의 외래 키 제약 조건 리플렉션이 이 값들을 잘못 바꾸거나 캡처하지 못하던 문제를 수정했습니다. 이 문제는 주로 제약 조건 정의 문자열에서 `ON DELETE`를 `ON UPDATE`보다 먼저 반환할 수 있는 CockroachDB 같은 PostgreSQL 호환 데이터베이스에 영향을 주었습니다. 이제 리플렉션 로직은 순서와 관계없이 두 절을 모두 올바르게 파싱합니다.

  This change is also **backported** to: 2.0.47

  참고: [#13105](https://www.sqlalchemy.org/trac/ticket/13105)
- **[postgresql] [bug]**

  [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능에서, 삽입이 암묵적 센티널(서버 측 자동 증가 기본 키)을 사용할 때 [`Insert.returning.sort_by_parameter_order`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning")를 활성화한 상태로 PostgreSQL의 `ON CONFLICT` 절을 사용하면 잘못된 SQL이 생성되던 문제를 수정했습니다. 생성된 SQL은 `VALUES` 절에 대응하는 값을 제공하지 않으면서 `imp_sen` 테이블 별칭에 센티널 카운터 열을 잘못 선언하여, 열 개수 불일치를 나타내는 `ProgrammingError`로 이어졌습니다. 이 수정은 `embed_values_counter`가 활성화되어 있을 때 불필요하게 한 번에 한 행씩 실행하는 방식으로 낮추지 않고 배치 실행 모드를 허용합니다. 내장된 카운터가 upsert 동작에서도 필요한 정렬 기능을 제공하기 때문입니다.

  This change is also **backported** to: 2.0.47

  참고: [#13107](https://www.sqlalchemy.org/trac/ticket/13107)
- **[postgresql] [bug]**

  [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update") 매개변수가 `literal_binds=True` 같은 컴파일 옵션을 따르지 않던 문제를 수정했습니다. Loïc Simon님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.47

  참고: [#13110](https://www.sqlalchemy.org/trac/ticket/13110)
- **[postgresql] [bug]**

  `set_` 절에 매개변수화된 바인드 매개변수를 사용하는 [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")가 executemany 배치와 함께 사용될 때 실패하던 문제를 수정했습니다. `use_insertmanyvalues_wo_returning` 최적화를 사용하는 방언(psycopg2)에서는 이제 ON CONFLICT 절이 있으면 insertmanyvalues가 비활성화됩니다. RETURNING을 사용하는 경우, SET 절에 매개변수화된 bindparam(매개변수 딕셔너리에서 값을 받는 bindparam)이 포함되어 있으면 한 번에 한 행씩 처리하는 모드가 사용되어 각 행의 매개변수가 올바르게 적용됩니다. `excluded.<column>` 같은 표현식을 사용하는 ON CONFLICT 문은 계속 정상적으로 배치 처리됩니다.

  This change is also **backported** to: 2.0.47

  참고: [#13130](https://www.sqlalchemy.org/trac/ticket/13130)

### mysql

- **[mysql] [bug]**

  DDL 컴파일 옵션이 하드 코딩된 방언 이름 `mysql`에 등록되던 문제를 수정했습니다. 이 때문에 플랫폼마다 서로 다른 옵션 집합이 있을 때 MariaDB, StarRocks 등 MySQL 파생 방언이 이러한 옵션을 다루기가 불편했습니다. 이제 옵션은 실제 방언 이름으로 등록되며, 해당 방언에 옵션이 존재하지 않을 때 오류를 피하는 데 도움이 되도록 대체 동작이 추가되었습니다.

  하위 호환성을 유지하기 위해, 대응하는 `mariadb_` 접두사 옵션을 지정하지 않고 MariaDB 방언에서 `mysql_with_parser` 또는 `mysql_using` 옵션을 사용하면 사용 중단 경고를 내보냅니다. `mysql_` 접두사 옵션은 사용 중단 기간 동안 계속 동작합니다. 사용자는 `mariadb://` 방언을 사용할 때 `mariadb_with_parser`와 `mariadb_using`을 추가로 지정하도록 코드를 업데이트하거나, 두 방언을 모두 지원하려면 두 옵션을 모두 지정해야 합니다.

  Tiansu Yu님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.47

  참고: [#13134](https://www.sqlalchemy.org/trac/ticket/13134)

### sqlite

- **[sqlite] [bug]**

  pysqlcipher 방언을 사용할 때 키 및 pragma 값을 이스케이프합니다.

  This change is also **backported** to: 2.0.50

  참고: [#13230](https://www.sqlalchemy.org/trac/ticket/13230)
- **[sqlite] [bug]**

  [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수가 `literal_binds=True` 같은 컴파일 옵션을 따르지 않던 문제를 수정했습니다. Loïc Simon님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.47

  참고: [#13110](https://www.sqlalchemy.org/trac/ticket/13110)
- **[sqlite] [bug]**

  `set_` 절에 매개변수화된 바인드 매개변수를 사용하는 [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")가 executemany 배치와 함께 사용될 때 실패하던 문제를 수정했습니다. 이제 매개변수화된 bindparam이 포함된, RETURNING을 사용하는 ON CONFLICT 문에는 한 번에 한 행씩 처리하는 모드가 사용되어 각 행의 매개변수가 올바르게 적용됩니다. `excluded.<column>` 같은 표현식을 사용하는 ON CONFLICT 문은 계속 정상적으로 배치 처리됩니다.

  This change is also **backported** to: 2.0.47

  참고: [#13130](https://www.sqlalchemy.org/trac/ticket/13130)

### mssql

- **[mssql] [feature]**

  SQL Server용 Microsoft 공식 Python 드라이버인 `mssql-python` 드라이버에 대한 지원을 추가했습니다.

  더 보기

  [mssql-python](../dialects/mssql.md#mssql-python) - mssql-python 방언에 대한 문서

  참고: [#12869](https://www.sqlalchemy.org/trac/ticket/12869)
- **[mssql] [usecase]**

  pyodbc 커서의 `fast_executemany` 어트리뷰트를 노출하도록 `aioodbc` 방언을 개선했습니다. 이를 통해 `fast_executemany` 매개변수가 `mssql+aioodbc` 방언에서 동작할 수 있습니다. Georg Sieber님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#13152](https://www.sqlalchemy.org/trac/ticket/13152)
- **[mssql] [usecase]**

  새 버전이 감지될 때 표시되는 SQL Server 방언의 경고를 제거합니다. 이 경고는 원래 15년도 더 전에, 이전 버전의 FreeTDS를 사용할 때 예상치 못한 값이 반환되어 추가되었습니다. 그 이후로 문제가 해결되었다고 가정하고, SQL Server 방언이 버전 번호의 상한을 검사하지 않는 다른 방언처럼 동작하도록 합니다.

  This change is also **backported** to: 2.0.49

  참고: [#13185](https://www.sqlalchemy.org/trac/ticket/13185)
- **[mssql] [bug] [reflection]**

  [#12654](https://www.sqlalchemy.org/trac/ticket/12654)로 인한 버전 2.0.42의 회귀를 수정했습니다. 업데이트된 열 리플렉션 쿼리가 `sysname` 같은 특수 타입에 대해 SQL Server의 “타입 별칭” 이름을 받았습니다. 이전에는 기본 이름을 받았습니다(예: `sysname`의 경우 `nvarchar`). 이로 인해 이러한 타입을 리플렉션할 수 없다는 경고가 발생하고, `sysname` 같은 타입에 예상되는 `NVARCHAR` 대신 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")이 되었습니다. 이제 열 리플렉션 쿼리는 사용자 타입 이름이 `MSDialect.ischema_names`에 없을 때 기본 타입을 조회하기 위해 `sys.types`를 두 번째로 조인하며, 두 이름 모두 `MSDialect.ischema_names`에서 일치 여부를 확인합니다. Carlos Serrano님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#13181](https://www.sqlalchemy.org/trac/ticket/13181), [#13182](https://www.sqlalchemy.org/trac/ticket/13182)

### oracle

- **[oracle] [feature]**

  oracledb 방언으로 Oracle 데이터베이스를 사용할 때 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입에 대한 지원을 추가했습니다. JSON 값은 Oracle 21c부터 사용할 수 있는 Oracle의 네이티브 JSON 타입을 수용하는 구성 가능한 전략을 사용해 직렬화 및 역직렬화됩니다. Abdallah Alhadad님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [`JSON`](../dialects/oracle.md#sqlalchemy.dialects.oracle.JSON "sqlalchemy.dialects.oracle.JSON") - 구현 및 플랫폼 관련 참고 사항이 포함된 Oracle 전용 JSON 클래스입니다.

  [JSON 지원](../dialects/oracle.md#oracledb-json)

  참고: [#10375](https://www.sqlalchemy.org/trac/ticket/10375)
- **[oracle] [bug]**

  [`RAW`](../dialects/oracle.md#sqlalchemy.dialects.oracle.RAW "sqlalchemy.dialects.oracle.RAW") 데이터 타입이 길이 매개변수를 리플렉션하지 않던 Oracle 방언의 문제를 수정했습니다. Daniel Sullivan님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.49

  참고: [#13150](https://www.sqlalchemy.org/trac/ticket/13150)

## 2.1.0b1

릴리스: January 21, 2026

### platform

- **[platform] [feature]**

  이제 Pypi에 릴리스되는 휠에서 프리 스레드(free-threaded) Python 버전을 지원합니다. 이는 2.0 및 2.1 시리즈를 위해 [#12881](https://www.sqlalchemy.org/trac/ticket/12881)의 일부로 추가된 전반적인 프리 스레드 지원과 통합되며, 여기에는 새로운 테스트 스위트와 프리 스레딩에서 관찰된 경쟁 조건에 대한 몇 가지 개선이 포함됩니다.

  참고: [#12881](https://www.sqlalchemy.org/trac/ticket/12881)
- **[platform] [change]**

  asyncio 지원에 사용되는 `greenlet` 의존성은 더 이상 기본으로 설치되지 않습니다. 이 의존성은 모든 아키텍처에 대한 휠 파일을 게시하지 않으며, asyncio 기능을 사용하지 않는 애플리케이션에는 필요하지 않습니다. 이 의존성을 포함하려면 `sqlalchemy[asyncio]` 설치 대상을 사용하십시오.

  더 보기

  [asyncio의 “greenlet” 의존성은 더 이상 기본으로 설치되지 않음](migration_21.md#change-10197)

  참고: [#10197](https://www.sqlalchemy.org/trac/ticket/10197)
- **[platform] [change]**

  PEP 621을 준수하는 pyproject.toml을 사용하도록 설정 매니페스트 정의를 업데이트했습니다. 또한 PEP-685를 준수하도록 extra 설치 의존성을 업데이트했습니다. 이 변경에 도움을 주신 Matt Oberle님과 KOLANICH님께 감사드립니다.
- **[platform] [change]**

  이제 Python 3.10 이상이 필요합니다. Python 3.9, 3.8, 3.7은 EOL이므로 지원이 중단되었습니다.

  참고

  2.0.0rc1부터 3.10도 지원이 중단되었습니다.

  ..seealso:

  ```python
  :ref:`change_python_versions`
  ```

  참고: [#10357](https://www.sqlalchemy.org/trac/ticket/10357), [#12029](https://www.sqlalchemy.org/trac/ticket/12029), [#12819](https://www.sqlalchemy.org/trac/ticket/12819)

### orm

- **[orm] [feature]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 인수를 이제 Python 콜러블로 전달할 수 있으며, 이는 직접 연결된 ORM 어트리뷰트 또는 이전처럼 문자열 값으로 해석됩니다. ORM 어트리뷰트는 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")에서 직접 받기도 합니다. 이 변경을 통해 타입 검사기와 IDE가 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")의 인수가 유효한지 확인할 수 있습니다. 이 기능의 제안과 구현에 도움을 주신 Priyanshu Parikh님께 감사드립니다.

  더 보기

  [ORM Relationship의 back_populates에 콜러블 허용](migration_21.md#change-10050)

  참고: [#10050](https://www.sqlalchemy.org/trac/ticket/10050)
- **[orm] [feature]**

  대량 ORM 연산에서 [`hybrid_property.update_expression()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression")과 비슷한 방식으로 동작하는 새로운 하이브리드 메서드 [`hybrid_property.bulk_dml()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml")을 추가했습니다. 이제 사용자 정의 클래스 메서드가 원하는 하이브리드 메커니즘을 사용해 대량 삽입 매핑 딕셔너리를 채울 수 있습니다. 새로운 [`from_dml_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column") 구성 요소와 조합하는 경우를 포함하여 두 메서드를 사용하는 방법을 보여 주는 새 문서가 추가되었습니다.

  더 보기

  [새로운 하이브리드 DML 훅 기능](migration_21.md#change-12496)

  참고: [#12496](https://www.sqlalchemy.org/trac/ticket/12496)
- **[orm] [feature]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")에 새 매개변수 [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite")을 추가하여, 쿼리하거나 객체에서 직접 조회할 때 이 composite 어트리뷰트가 `None`으로 해석되어야 하는지와 그 시점을 제어할 수 있게 했습니다. 기본적으로 composite 객체는 대기(pending) 객체를 포함하여 어트리뷰트에 항상 존재하며, 이는 2.0에서 변경된 동작입니다. [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite")을 지정할 때는, 주어진 인수가 composite를 None으로 반환해야 함을 의미하는지를 나타내는 True 또는 False를 반환하는 콜러블을 전달합니다. ORM Annotated Declarative를 사용하면 이 매개변수가 자동으로 설정될 수도 있습니다. 어노테이션이 `Mapped[SomeClass|None]`으로 지정되면, 포함된 모든 열이 `None`일 때 `None`을 반환하는 [`composite.return_none_on`](../orm/composites.md#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") 규칙이 적용됩니다.

  더 보기

  [ORM Composite의 None 반환에 대한 새 규칙](migration_21.md#change-12570)

  참고: [#12570](https://www.sqlalchemy.org/trac/ticket/12570)
- **[orm] [feature]**

  세션 안에서 실행되는 모든 쿼리에 병합되는 세션별 실행 옵션에 대한 지원을 추가했습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker"), [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session"), [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 및 [`async_sessionmaker`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker") 생성자는 이제 해당 세션 인스턴스의 모든 명시적 쿼리 실행(예: [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute"), [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get"), [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") 사용)에 적용되는 [`Session.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.params.execution_options "sqlalchemy.orm.Session") 매개변수를 받습니다.

  더 보기

  [세션 수준 실행 옵션 추가](migration_21.md#change-12659)

  참고: [#12659](https://www.sqlalchemy.org/trac/ticket/12659)
- **[orm] [feature]**

  세션 autoflush 동작이 단순화되어, ORM 문이 실행되는지 Core 문이 실행되는지와 관계없이 실행이 일어날 때마다 무조건 세션을 플러시합니다. 이 변경은 ORM 관련 문이 감지될 때만 플러시하던 이전의 조건부 로직을 제거합니다. 이 로직은 Core와 ORM 실행 패턴을 모두 허용하는 통합 v2 구문에서 명확히 정의하기 어려워졌습니다. 이 변경으로 모든 유형의 SQL 실행에서 더 일관되고 예측 가능한 세션 동작을 제공합니다.

  더 보기

  [세션 자동 플러시 동작이 무조건 수행되도록 단순화됨](migration_21.md#change-9809)

  참고: [#9809](https://www.sqlalchemy.org/trac/ticket/9809)
- **[orm] [feature]**

  [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에 이벤트 리스너를 설정할 수 있는 [`RegistryEvents`](../orm/events.md#sqlalchemy.orm.RegistryEvents "sqlalchemy.orm.RegistryEvents") 이벤트 클래스를 추가했습니다. 새 클래스는 세 가지 이벤트를 제공합니다. [`RegistryEvents.resolve_type_annotation()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.resolve_type_annotation "sqlalchemy.orm.RegistryEvents.resolve_type_annotation")은 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 딕셔너리 사용을 보완하거나 대체할 수 있는 타입 어노테이션 해석의 사용자 지정을 허용하며, [**PEP 695**](https://peps.python.org/pep-0695/)의 타입 같은 복잡한 타입을 사용자 지정 방식으로 해석하는 데도 도움이 됩니다. [`RegistryEvents.before_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.before_configured "sqlalchemy.orm.RegistryEvents.before_configured")와 [`RegistryEvents.after_configured()`](../orm/events.md#sqlalchemy.orm.RegistryEvents.after_configured "sqlalchemy.orm.RegistryEvents.after_configured")는 매퍼 전체 범위 훅의 레지스트리 로컬 형태입니다.

  더 보기

  [ORM 매핑 사용자 정의를 위한 새로운 RegistryEvents 시스템](migration_21.md#change-9832)

  참고: [#9832](https://www.sqlalchemy.org/trac/ticket/9832)
- **[orm] [usecase]**

  [`Session.flush.objects`](../orm/session_api.md#sqlalchemy.orm.Session.flush.params.objects "sqlalchemy.orm.Session.flush") 매개변수는 이제 사용 중단되었습니다.

  참고: [#10816](https://www.sqlalchemy.org/trac/ticket/10816)
- **[orm] [usecase]**

  인스턴스 컬렉션에 대해 동작하는 유틸리티 메서드 [`Session.merge_all()`](../orm/session_api.md#sqlalchemy.orm.Session.merge_all "sqlalchemy.orm.Session.merge_all")과 [`Session.delete_all()`](../orm/session_api.md#sqlalchemy.orm.Session.delete_all "sqlalchemy.orm.Session.delete_all")을 추가했습니다.

  참고: [#11776](https://www.sqlalchemy.org/trac/ticket/11776)
- **[orm] [usecase]**

  `polymorphic_on` 판별자 열로도 구성된 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 어트리뷰트를 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 사용해 채우는 기능에 대한 지원을 추가했습니다. 이제 ORM은 쿼리 표현식 열이 다형성 판별자로 사용되고 있음을 감지하고, [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 통해 제공된 열을 사용하도록 이를 업데이트하여 이 시나리오에서 다형성 로딩이 올바르게 동작하게 합니다. 이를 통해 판별자 값이 관련 테이블에서 계산되는 것과 같은 패턴이 가능합니다.

  참고: [#12631](https://www.sqlalchemy.org/trac/ticket/12631)
- **[orm] [usecase]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 어트리뷰트에 [`ColumnOperators.desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.desc "sqlalchemy.sql.expression.ColumnOperators.desc"), [`ColumnOperators.asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.asc "sqlalchemy.sql.expression.ColumnOperators.asc"), [`ColumnOperators.nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.nulls_first "sqlalchemy.sql.expression.ColumnOperators.nulls_first"), [`ColumnOperators.nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.nulls_last "sqlalchemy.sql.expression.ColumnOperators.nulls_last")의 기본 구현을 추가했습니다. 기본적으로 포함된 모든 열에 수정자를 적용합니다. 사용자 지정 비교기를 사용해 재정의할 수 있습니다.

  참고: [#12769](https://www.sqlalchemy.org/trac/ticket/12769)
- **[orm] [usecase]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")가 일반 매핑 테이블과 다른 FROM 절(예: 서브쿼리)에 대한 것인 경우, 대상 selectable에서 찾을 수 없는 어트리뷰트에 별칭 클래스를 통해 접근하면 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체가 이제 경고를 내보냅니다. 이는 별칭 클래스와 내부 selectable 사이에 열 이름이 일치하지 않는 경우를 사용자가 식별하는 데 도움이 됩니다. [`aliased.adapt_on_names`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.adapt_on_names "sqlalchemy.orm.aliased")가 `True`이면 경고는 열 이름을 확인하도록 제안하고, `False`이면 이름 기반 일치를 위해 `adapt_on_names` 매개변수를 사용하도록 제안합니다.

  참고: [#12838](https://www.sqlalchemy.org/trac/ticket/12838)
- **[orm] [usecase]**

  매핑되지 않은 중간 클래스와 함께 [Declarative 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)을 사용하는 사용 사례를 개선했습니다. 기존 동작과 마찬가지로, 클래스는 declarative 베이스 없이 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")만 서브클래싱하여 믹스인 역할을 하거나, declarative 베이스 및 `__abstract__ = True`와 함께 서브클래싱하여 추상 베이스를 정의할 수 있습니다. 다만 개선된 동작은 이 경우 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 같은 ORM 어트리뷰트를 스캔하여 그 인수를 바탕으로 올바른 `dataclasses.field()` 구성 요소를 만들므로, 데이터클래스 오류 없이 필드를 더 자연스러운 순서로 배치할 수 있습니다. 또한 새로운 [`unmapped_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass") 데코레이터 함수를 추가했습니다. 이 함수는 `mapped_dataclass()` 데코레이터로 매핑된 데이터클래스를 만드는 매핑 계층 구조에서 매핑되지 않은 믹스인을 만드는 데 사용할 수 있습니다.

  더 보기

  [믹스인과 추상 슈퍼클래스 사용하기](../orm/dataclasses.md#orm-declarative-dc-mixins)

  참고: [#12854](https://www.sqlalchemy.org/trac/ticket/12854)
- **[orm] [usecase]**

  `dict` 객체를 반환하는 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 서브클래스로 [`DictBundle`](../orm/queryguide/api.md#sqlalchemy.orm.DictBundle "sqlalchemy.orm.DictBundle")을 추가했습니다.

  참고: [#12960](https://www.sqlalchemy.org/trac/ticket/12960)
- **[orm] [change]**

  ORM의 클래스와 함수 이름을 전반적으로 정비하여, 공개를 의도하지 않은 많은 클래스와 함수의 이름을 밑줄이 붙도록 변경했습니다. 이는 어떤 API가 서드파티 애플리케이션과 확장의 사용을 의도한 것인지에 대한 모호함을 줄이기 위한 것입니다. 서드파티에서는 비공개로 명확해진 API를 대체할 필요가 있는 경우 Discussions에서 새로운 공개 API를 제안해 주시기 바랍니다.

  참고: [#10497](https://www.sqlalchemy.org/trac/ticket/10497)
- **[orm] [change]**

  `first_init` ORM 이벤트가 제거되었습니다. 이 이벤트는 1.4 및 2.0 시리즈 내내 동작하지 않았고 내부 오류 없이는 호출할 수 없었으므로, 이 이벤트 훅의 실제 사용 사례는 없을 것으로 예상됩니다.

  참고: [#10500](https://www.sqlalchemy.org/trac/ticket/10500)
- **[orm] [change]**

  [`SessionEvents.after_bulk_update()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_bulk_update "sqlalchemy.orm.SessionEvents.after_bulk_update")와 [`SessionEvents.after_bulk_delete()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_bulk_delete "sqlalchemy.orm.SessionEvents.after_bulk_delete")에서 0.9 릴리스까지 거슬러 올라가는 레거시 시그니처를 제거했습니다.

  참고: [#10721](https://www.sqlalchemy.org/trac/ticket/10721)
- **[orm] [changed]**

  버전 1.3부터 SQLAlchemy에서 오랫동안 사용 중단 상태였던 “non primary” 매퍼 기능이 제거되었습니다. “non primary” 매퍼의 유일한 사용 사례는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용해 다른 selectable에 대해 매핑된 클래스에 연결하는 것이었습니다. 이 사용 사례에는 이제 [별칭 클래스에 대한 관계](../orm/join_conditions.md#relationship-aliased-class) 기능이 적합합니다.

  참고: [#12437](https://www.sqlalchemy.org/trac/ticket/12437)
- **[orm] [bug]**

  [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 매개변수는 더 이상 주어진 문자열을 평가하는 데 Python `eval()`을 사용하지 않습니다. 이 매개변수에 문자열을 전달하면 로컬 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 존재하는 테이블 이름으로만 해석되어야 하며, 그 외 어떤 종류의 Python 표현식일 필요도 없습니다. 아직 로컬에 존재하지 않을 수 있는 이름을 기반으로 실제 지연 콜러블을 사용하려면 대신 lambda를 사용하십시오.

  참고: [#10564](https://www.sqlalchemy.org/trac/ticket/10564)
- **[orm] [bug]**

  추가되는 즉시 조인이 다대일인 경우, GROUP BY나 DISTINCT가 있어도 조인 즉시 로딩이 쿼리의 “nested” 형태를 사용하지 못해 columns 절에 추가 열이 들어가고 그로 인해 오류가 발생하던 문제를 수정했습니다. 이제 “nested” 검사는 다대일 조인 즉시 로더에 대해서도 이러한 쿼리에서 활성화되도록 조정되었으며, “일대다인 경우에만 nested를 수행”하는 측면은 이제 쿼리에 LIMIT나 OFFSET만 추가된 경우로 국한됩니다.

  참고: [#11226](https://www.sqlalchemy.org/trac/ticket/11226)
- **[orm] [bug]**

  연관 프록시 `set()` 인터페이스의 집합 “이항” 연산자를 수정하여, `|`, `&`, `^`, `-` 연산자와 이 메서드들의 제자리 변경 버전을 잘못 사용하면 표준 Python `set()` 및 SQLAlchemy ORM의 “계측된” set 구현의 동작과 일치하도록 `TypeError`를 올바르게 발생시킵니다.

  참고: [#11349](https://www.sqlalchemy.org/trac/ticket/11349)
- **[orm] [bug]**

  2.0에서 도입된 SQLAlchemy의 [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능과 함께 사용할 때, [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 및 [`relationship.default`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default "sqlalchemy.orm.relationship") 매개변수와 컬렉션 기반 관계의 [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship") 매개변수의 동작이 크게 변경되었습니다. 주어진 값([`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column")의 경우 불변 스칼라 값, [`relationship.default_factory`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.default_factory "sqlalchemy.orm.relationship")의 경우 단순 컬렉션 클래스로 가정)은 더 이상 실제 기본값으로 `@dataclass` API에 전달되지 않습니다. 대신 디스크립터 수준의 기본값과 함께, 객체의 `__dict__`에서 값을 설정되지 않은 상태로 두는 토큰이 사용됩니다. 이를 통해 관계 / 외래 키 할당 패턴이나 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge") 시나리오 등에서, 설정되지 않은 기본값이 다른 곳에서 실제로 설정된 기본값을 덮어쓰는 것을 막습니다. 필요한 경우 2.0 버전의 동작을 다시 활성화하는 방법에 대한 안내를 포함한 전체 설명은 [SQLAlchemy 2.1의 새로운 기능](migration_21.md#migration-21-toplevel) 문서를 참조하십시오.

  더 보기

  [ORM 매핑 데이터클래스가 더 이상 암시적 default와 컬렉션 기반 default_factory를 __dict__에 채우지 않음](migration_21.md#change-12168)

  참고: [#12168](https://www.sqlalchemy.org/trac/ticket/12168)
- **[orm] [bug]**

  단일 상속 매핑과 함께 사용할 때 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")의 동작이 동등한 조인 상속 매핑의 동작과 최대한 가깝게 일치하도록 변경되었습니다. 구체적으로는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소에 지정된 기본 클래스가 로드되는 가장 기본적인 클래스가 되며, 그 클래스의 모든 하위 클래스도 함께 로드된다는 의미입니다. 이 변경에 따라 지정된 하위 클래스만 “WHERE polymorphic_col IN” 조건에 배타적으로 표시되는 일은 더 이상 없으며, 대신 주어진 가장 기본적인 클래스부터 시작하는 전체 계층 구조가 로드됩니다. 행이 다형성 계층 구조 안의 특정 서브클래스의 인스턴스여야만 한다고 쿼리에 지정된 경우, 결과에 호환되지 않는 슈퍼클래스가 로드되면 요청된 클래스와 일치시킬 수 없으므로 오류가 발생합니다. 이 동작은 조인 상속이 수년간 해 온 것과 같습니다. 이 변경으로 단일 결과 집합에 여러 형제 클래스의 열 수준 결과를 한 번에 포함할 수도 있게 되었는데, 이는 이전에 단일 테이블 상속에서는 불가능했습니다.

  참고: [#12395](https://www.sqlalchemy.org/trac/ticket/12395)
- **[orm] [bug]**

  [`desc()`](../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc"), [`asc()`](../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc"), [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 등 독립형 “연산자”의 동작을 개선하여, 주어진 표현식 객체가 ORM 어트리뷰트인 경우처럼 그 자체로 `ClauseElement`가 아니더라도 해당 연산자를 재정의하는 메서드가 있는지 객체에 확인하도록 했습니다. 이를 통해 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 등을 위한 사용자 지정 비교기가 `desc()`, `asc()` 같은 메서드의 사용자 지정 구현을 제공할 수 있습니다.

  참고: [#12769](https://www.sqlalchemy.org/trac/ticket/12769)
- **[orm] [bug]**

  이제 ORM 엔티티 정보가 암묵적으로 제거되지 않은 채 [`relationship.primaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 및 [`relationship.secondaryjoin`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondaryjoin "sqlalchemy.orm.relationship") 매개변수에 사용되는 SQL 표현식 안에 ORM 엔티티를 포함할 수 있으므로, 서브쿼리의 단일 상속 조건 같은 ORM 고유 기능이 이 맥락에서 사용될 때도 계속 동작합니다. 이는 2.0 시리즈에서 이루어진 전반적인 ORM 단순화 덕분에 가능합니다. 이번 변경은 특정 쿼리 컴파일 시나리오에서 성능 향상(최대 20%)도 제공합니다.

  참고: [#12843](https://www.sqlalchemy.org/trac/ticket/12843)
- **[orm] [bug]**

  `SessionEvents.do_orm_execute()` 이벤트는 이제 [`ORMExecuteState.parameters`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.parameters "sqlalchemy.orm.ORMExecuteState.parameters") 딕셔너리 또는 리스트를 직접 변경하거나 교체할 수 있게 하며, 이는 문이 실행될 때 적용됩니다. 이전에는 이벤트 훅이 이 컬렉션에 대한 변경을 수용하지 않았습니다. Shamil님이 풀 리퀘스트를 제공했습니다.

  참고: [#12921](https://www.sqlalchemy.org/trac/ticket/12921)
- **[orm] [bug]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 또는 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")를 사용하는 클래스에 Python 데이터클래스를 적용하는 방식을 변경했습니다. 주어진 원래의 `__annotations__`와 가능한 한 동일하면서도 SQLAlchemy가 데이터클래스 `__annotations__`의 일부로 간주하는 어트리뷰트를 추가한 `__annotations__`를 적용한 다음, 이전 어노테이션을 원래와 정확히 같은 형식으로 복원하며, [**PEP 649**](https://peps.python.org/pep-0649/)와 가능한 한 가깝게 동작하는 패턴을 사용합니다.

  참고: [#13021](https://www.sqlalchemy.org/trac/ticket/13021)
- **[orm] [bug]**

  [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")과 `"selectin"`으로 설정된 [`Mapper.polymorphic_load`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수가 생성하는 쿼리에서 `ORDER BY` 절을 제거했습니다. 이 `ORDER BY` 절은 불필요한 구현상의 잔재였던 것으로 보입니다.

  참고: [#13060](https://www.sqlalchemy.org/trac/ticket/13060)
- **[orm] [bug]**

  [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")와 단일 테이블 상속 모두에 관련된 ORM 메커니즘을 크게 변경하여, 사용자 지정 조건이나 단일 테이블 상속 조건으로 보강되어야 하는 WHERE 조건을 더 적극적으로 찾습니다. 이제 columns 절이나 명시적 FROM에 엔티티를 포함하지 않지만 WHERE 절 안에서 엔티티를 참조하는 SELECT 문도 대상에 포함됩니다. 특히 이를 통해 [`Comparator.any()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.any "sqlalchemy.orm.RelationshipProperty.Comparator.any")와 [`Comparator.has()`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty.Comparator.has "sqlalchemy.orm.RelationshipProperty.Comparator.has")가 렌더링하는 것과 같은 `EXISTS (SELECT 1)`을 사용하는 서브쿼리가 지원됩니다.

  참고: [#13070](https://www.sqlalchemy.org/trac/ticket/13070)
- **[orm]**

  [`noload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.noload "sqlalchemy.orm.noload") 관계 로더 옵션과 관련 `lazy='noload'` 설정은 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 이 옵션은 원래 최신 SQLAlchemy에서는 더 이상 해당되지 않는 사용자 지정 로더 패턴을 위한 것이었습니다.

  참고: [#11045](https://www.sqlalchemy.org/trac/ticket/11045)
- **[orm]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 제공된 바인드가 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이면 모든 경우에 [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")를 무시합니다. 이전에는 `ConnectionEvents.engine_connect()`처럼 세션 로직보다 먼저 실행된 이벤트가 연결을 활성 트랜잭션이 있는 상태로 남기면, [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session") 동작이 일어나 예상치 못한 동작으로 이어졌습니다.

  참고: [#11163](https://www.sqlalchemy.org/trac/ticket/11163)

### engine

- **[engine] [usecase]**

  새로운 실행 옵션 [`Connection.execution_options.driver_column_names`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.driver_column_names "sqlalchemy.engine.Connection.execution_options")를 추가했습니다. 이 옵션은 Oracle처럼 대문자가 기본인 백엔드에서 DBAPI `cursor.description`에 대해 수행되는 “이름 정규화” 단계를 비활성화하며, 결과 집합의 키(예: 명명된 튜플 이름, [`Row._mapping`](../core/connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping")의 딕셔너리 키 등)가 cursor.description으로 전달된 것과 정확히 같아지게 합니다. 이는 주로 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")나 [`Connection.exec_driver_sql()`](../core/connections.md#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하는 일반 텍스트 문에 유용합니다.

  참고: [#10789](https://www.sqlalchemy.org/trac/ticket/10789)
- **[engine] [change]**

  `execute()` 메서드에 빈 시퀀스를 전달하면 이제 사용 중단 경고가 발생합니다. 그러한 executemany는 유효하지 않기 때문입니다. Carlos Sousa님이 풀 리퀘스트를 제공했습니다.

  참고: [#9647](https://www.sqlalchemy.org/trac/ticket/9647)
- **[engine] [change]**

  비공개 메서드 `Connection._execute_compiled`가 제거되었습니다. 이 메서드는 일부 특수한 목적으로 사용되었을 수 있으나, [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 객체에는 execute 호출을 위해 설정해야 하는 특수한 상태가 많으며 이를 지원하지 않습니다.
- **[engine] [bug]**

  ”insertmanyvalues” 기능에서, 결과를 추적하기 위해 센티널 열도 사용하는 INSERT..RETURNING이 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")로 결과 집합의 중복을 제거할 때 추가 열을 걸러내지 못하던 문제를 수정했습니다.

  참고: [#10802](https://www.sqlalchemy.org/trac/ticket/10802)
- **[engine] [bug]**

  URL의 “database” 부분에 url 인용 처리를 적용하도록 URL 파싱과 문자열화를 조정했습니다. 이를 통해 “database” 부분에 물음표 같은 특수 문자가 포함된 URL을 수용할 수 있습니다.

  더 보기

  [URL 문자열화와 파싱이 이제 “database” 부분의 URL 이스케이프를 지원함](migration_21.md#change-11234)

  참고: [#11234](https://www.sqlalchemy.org/trac/ticket/11234)
- **[engine] [bug]**

  [`ConnectionEvents.after_cursor_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute") 메서드에서, “insertmanyvalues” 작업에 대해 이벤트로 전송되는 SQL 문과 매개변수 목록이 방금 커서에서 내보낸 실제 SQL / 매개변수가 아니라, 배치 문을 생성하는 템플릿으로 사용되는 배치되지 않은 형태의 문이던 문제를 수정했습니다.

  참고: [#13018](https://www.sqlalchemy.org/trac/ticket/13018)

### sql

- **[sql] [feature]**

  [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select"), [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 또는 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")의 생성 코드나 컴파일 코드를 직접 수정할 필요 없이 SELECT, INSERT, UPDATE, DELETE 문 안에 새로운 절을 정의할 수 있는 사용자 지정 SQL 구성 요소를 만드는 기능을 추가했습니다. 캐싱 지원을 포함하여 이러한 구성 요소를 테스트하기 위한 지원이 예제 테스트 스위트와 함께 제공됩니다. 이러한 구성 요소의 사용 사례는 분석용 SQL(이른바 NewSQL)이나 이러한 문에 새로운 절을 도입하는 다른 새로운 스타일의 데이터베이스를 위한 서드파티 방언일 것으로 예상됩니다. 여러 NewSQL 데이터베이스에서 사용하는 `QUALIFY` SQL 구성 요소를 보여 주는 새 예제 스위트가 포함되어 있으며, 여기에는 캐시 가능한 구현과 테스트 스위트가 들어 있습니다.

  더 보기

  [SELECT, INSERT 등의 문 확장하기](../orm/examples.md#examples-syntax-extensions)

  [Core를 위한 새로운 문법 확장 기능](migration_21.md#change-new-syntax-ext)

  참고: [#12195](https://www.sqlalchemy.org/trac/ticket/12195)
- **[sql] [feature] [core]**

  > 이제 Core 연산자 시스템에 선택적 연산자로 `matmul` 연산자, 즉 Python의 `@` 연산자가 포함됩니다. `__matmul__` 및 `__rmatmul__` 연산자 지원에 더해, 이 변경은 누락되어 있던 `__rrshift__`와 `__rlshift__`도 추가합니다. Aramís Segovia님이 풀 리퀘스트를 제공했습니다.

  참고: [#12479](https://www.sqlalchemy.org/trac/ticket/12479)
- **[sql] [feature]**

  INSERT나 UPDATE를 위한 `UpdateBase.values()` 안의 표현식에서 사용할 수 있는 새로운 Core 기능 [`from_dml_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column")을 추가했습니다. 이 구성 요소는 문에서 주어진 대상 열에 사용되는 SQL 표현식이 무엇이든 이를 복사하여 추가 열에 사용할 수 있게 합니다. 이 구성 요소는 주로 DML 훅 안에서 ORM [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")와 함께 쓰는 도우미로 의도되었습니다.

  참고: [#12496](https://www.sqlalchemy.org/trac/ticket/12496)
- **[sql] [feature]**

  새로운 [`tstring()`](../core/sqlelement.md#sqlalchemy.sql.expression.tstring "sqlalchemy.sql.expression.tstring") 구성 요소를 통해 Python 3.14+ 템플릿 문자열(t-문자열)에 대한 지원을 추가했습니다. 이 기능은 [**PEP 750**](https://peps.python.org/pep-0750/)에 정의된 Python 3.14 템플릿 문자열을 사용하며, 템플릿 문자열 안의 Python 값과 SQLAlchemy 표현식을 자동으로 보간하여 SQL 문을 편리하게 구성할 수 있게 합니다.

  더 보기

  [Python 3.14 이상의 템플릿 문자열(t-string) 지원](migration_21.md#change-12548) - [SQLAlchemy 2.1의 새로운 기능](migration_21.md#migration-21-toplevel) 내

  참고: [#12548](https://www.sqlalchemy.org/trac/ticket/12548)
- **[sql] [usecase]**

  [`aggregate_order_by()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.aggregate_order_by "sqlalchemy.sql.functions.FunctionElement.aggregate_order_by") 메서드를 통해 함수에 일반화된 새로운 집계 함수 정렬 기능을 추가했습니다. 이 메서드는 표현식을 받아 백엔드 데이터베이스에 따라 적절한 내장 “ORDER BY” 또는 “WITHIN GROUP (ORDER BY)” 구문을 생성합니다. 이 새 함수는 하위 호환성을 위해 계속 남아 있는 PostgreSQL [`aggregate_order_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.aggregate_order_by "sqlalchemy.dialects.postgresql.aggregate_order_by") 함수의 사용을 대체합니다. 새 매개변수를 보완하기 위해, 포함된 모든 백엔드에서 동작하는 방언 독립적인 [`aggregate_strings`](../core/functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings") 함수에 ORDER BY 기능을 더하는 [`aggregate_strings.order_by`](../core/functions.md#sqlalchemy.sql.functions.aggregate_strings.params.order_by "sqlalchemy.sql.functions.aggregate_strings")도 추가했습니다. 이 패치에 도움을 주신 Reuven Starodubski님께 깊이 감사드립니다.

  참고: [#12853](https://www.sqlalchemy.org/trac/ticket/12853)
- **[sql] [usecase]**

  [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")이 내보내는 ORM 쿼리와 다대일 지연 로드 쿼리의 스타일을 변경하여, 보통 SELECT 문의 열에 레이블을 적용하지 않는 기본 레이블 스타일 [`SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY`](../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_DISAMBIGUATE_ONLY")를 사용하도록 했습니다. 이전에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와의 호환성을 유지하기 위해, 열에 <tablename>_<columname> 형태로 레이블을 붙이는 이전 스타일 [`SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL`](../core/selectable.md#sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL "sqlalchemy.sql.expression.SelectLabelStyle.LABEL_STYLE_TABLENAME_PLUS_COL")이 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")에 사용되었습니다. 이 변경으로 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 사용을 제외한 모든 경우에 ORM 쿼리의 문자열 표현이 덜 장황해집니다. Inada Naoki님이 풀 리퀘스트를 제공했습니다.

  참고: [#12932](https://www.sqlalchemy.org/trac/ticket/12932)
- **[sql] [usecase]**

  [`TableClause.append_column()`](../core/selectable.md#sqlalchemy.sql.expression.TableClause.append_column "sqlalchemy.sql.expression.TableClause.append_column")을 보완하는 [`TableClause.insert_column()`](../core/selectable.md#sqlalchemy.sql.expression.TableClause.insert_column "sqlalchemy.sql.expression.TableClause.insert_column") 메서드를 추가했습니다. 이 메서드는 주어진 열을 특정 인덱스에 삽입하며, 테이블 앞에 기본 키 열을 추가하는 등의 작업에 유용할 수 있습니다.

  참고: [#7910](https://www.sqlalchemy.org/trac/ticket/7910)
- **[sql] [usecase]**

  거듭제곱 연산자(`**`)에 대한 지원을 추가했으며, 기본 SQL 구현은 `POW()` 함수입니다. Oracle Database, PostgreSQL 및 MSSQL에서는 `POWER()`로 렌더링됩니다. 이 변경의 일부로, 이 연산자는 새로운 일급 `func` 멤버 [`pow`](../core/functions.md#sqlalchemy.sql.functions.pow "sqlalchemy.sql.functions.pow")를 거치며, 이는 Oracle Database, PostgreSQL 및 MSSQL에서 `POWER()`로 렌더링됩니다.

  참고: [#8579](https://www.sqlalchemy.org/trac/ticket/8579)
- **[sql] [usecase] [orm]**

  이제 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by"), [`Update.filter_by()`](../core/dml.md#sqlalchemy.sql.expression.Update.filter_by "sqlalchemy.sql.expression.Update.filter_by") 및 [`Delete.filter_by()`](../core/dml.md#sqlalchemy.sql.expression.Delete.filter_by "sqlalchemy.sql.expression.Delete.filter_by") 메서드는 마지막으로 조인된 엔티티나 첫 번째 FROM 엔티티로만 검색을 제한하지 않고 문에 있는 모든 엔티티를 검색합니다. 이를 통해 이 메서드들은 조인된 여러 테이블에서 어트리뷰트를 모호하지 않게 찾을 수 있으며, [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 같은 연산의 순서를 바꾸면 메서드가 실패하던 문제가 해결됩니다.

  어트리뷰트 이름이 둘 이상의 FROM 절 엔티티에 존재하면 이제 [`AmbiguousColumnError`](../core/exceptions.md#sqlalchemy.exc.AmbiguousColumnError "sqlalchemy.exc.AmbiguousColumnError")가 발생하여, 테이블로 한정된 명시적 열 참조와 함께 [`Select.filter()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter")(또는 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where"))를 대신 사용해야 함을 알립니다.

  더 보기

  [filter_by()가 이제 모든 FROM 절 엔터티를 검색함](migration_21.md#change-8601) - 마이그레이션 참고 사항

  참고: [#8601](https://www.sqlalchemy.org/trac/ticket/8601)
- **[sql] [change]**

  [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 인스턴스가 아닌 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 및 [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 구성 요소의 `.c`와 `.columns` 어트리뷰트가 완전히 제거되었습니다. 또한 `.select()` 메서드와, [`Select.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.Select.subquery "sqlalchemy.sql.expression.Select.subquery") 메서드를 명시적으로 호출하지 않아도 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에서 암묵적으로 서브쿼리를 생성하던 다른 코드 경로도 제거되었습니다.

  `.c`와 `.columns`의 경우, 이 어트리뷰트들은 실제로 유용했던 적이 없고 많은 혼란을 일으켰으므로 버전 1.4에서 사용 중단되었으며, 그 버전부터 경고를 내보냈습니다. [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에 고유한 열에는 [`Select.selected_columns`](../core/selectable.md#sqlalchemy.sql.expression.Select.selected_columns "sqlalchemy.sql.expression.Select.selected_columns") 어트리뷰트를 통해 접근합니다. 이 어트리뷰트는 사용자들이 흔히 `.c`가 해 주리라 기대했던 사용 사례에 맞춰 버전 1.4에서 추가되었습니다. 더 넓은 의미에서, 서브쿼리를 암묵적으로 생성하는 것은 SQL 구조를 최대한 명시적으로 만들려는 SQLAlchemy의 현대적 방식에 어긋납니다.

  이는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 같은 객체에 공통적인 일반적인 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 및 [`FromClause.columns`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.columns "sqlalchemy.sql.expression.FromClause.columns") 어트리뷰트와는 **관련이 없으며**, 이들은 이 변경의 영향을 받지 않는다는 점에 유의하십시오.

  더 보기

  [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](migration_14.md#change-4617) - SQLAlchemy 1.4의 원래 참고 사항

  참고: [#10236](https://www.sqlalchemy.org/trac/ticket/10236)
- **[sql] [change]**

  [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") SQL 타입이 분리되어 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")는 더 이상 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")을 상속하지 않으며, 대신 둘 다 공통 믹스인 [`NumericCommon`](../core/type_basics.md#sqlalchemy.types.NumericCommon "sqlalchemy.types.NumericCommon")을 확장합니다. 이는 numeric과 float 타입이 일반적으로 별개라는 점에서 일부 아키텍처상의 결함을 바로잡고, 역시 별개의 타입인 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")와 더 일관되게 합니다. 이 변경은 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 데이터 타입을 검사하기 위해 `isinstance()`를 사용하는 코드를 제외하면 최종 사용자에게 영향이 없을 것입니다. numeric 및/또는 float에 대해 특정 구현 타입에 의존하는 서드파티 방언도 호환성을 유지하려면 조정이 필요할 수 있습니다.

  참고: [#5252](https://www.sqlalchemy.org/trac/ticket/5252)
- **[sql] [change]**

  [`Select.params()`](../core/selectable.md#sqlalchemy.sql.expression.Select.params "sqlalchemy.sql.expression.Select.params") 메서드와 유사한 문의 메서드에 새로운 구현을 추가했습니다. 문 전용의 새로운 [`ExecutableStatement.params()`](../core/selectable.md#sqlalchemy.sql.expression.ExecutableStatement.params "sqlalchemy.sql.expression.ExecutableStatement.params") 메서드는 문을 복제하고 바인드 매개변수를 다시 작성하는 대신 주어진 매개변수 딕셔너리를 문 전체에 연결하여, [`ClauseElement`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")에서 제공되던 이전 구현보다 더 효율적이고 정확하게 동작합니다. [`ExecutableStatement`](../core/selectable.md#sqlalchemy.sql.expression.ExecutableStatement "sqlalchemy.sql.expression.ExecutableStatement")를 구현하지 않는 객체에서 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params")와 [`ClauseElement.unique_params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.unique_params "sqlalchemy.sql.expression.ClauseElement.unique_params") 메서드를 호출하면 객체를 복제하는 이전 방식으로 계속 동작하며 사용 중단 경고를 내보냅니다. 이 이슈는 [#7066](https://www.sqlalchemy.org/trac/ticket/7066)의 아키텍처 / 성능 문제를 해결할 뿐 아니라, [#12915](https://www.sqlalchemy.org/trac/ticket/12915)에서 보고된 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 같은 함수에 대해 올바른 ORM 호환성도 제공합니다.

  더 보기

  [실행 가능한 문에 대한 params() 구현 개선](migration_21.md#change-7066)

  참고: [#12915](https://www.sqlalchemy.org/trac/ticket/12915), [#7066](https://www.sqlalchemy.org/trac/ticket/7066)
- **[sql] [bug]**

  바인드 매개변수로 전송될 리터럴 값으로 Python float 값이 감지되면, 이제 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 타입 대신 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double") 타입이 사용됩니다. [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")은 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")와 구현이 같지만, CAST에서 렌더링될 때 `FLOAT`가 아니라 `DOUBLE` 또는 `DOUBLE PRECISION`을 생성합니다. 전자가 8바이트 배정밀도 저장소를 사용하는 Python의 `float` 데이터 타입에 더 잘 맞습니다. [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double") 타입을 직접 지원하지 않는 서드파티 방언은 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double") 데이터 타입을 만났을 때 적절한 키워드(예: `FLOAT`)를 렌더링하도록 조정이 필요할 수 있습니다.

  더 보기

  [Python float 리터럴이 이제 CAST 표현식에서 DOUBLE로 렌더링됨](migration_21.md#change-10300)

  참고: [#10300](https://www.sqlalchemy.org/trac/ticket/10300)
- **[sql] [bug]**

  이름 정규화(예: Oracle 같은 “대문자” 백엔드)에서, [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")에 대문자 이름을 명시적으로 가진 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 포함되어 있는데도 [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect")를 사용하면 대문자로 인용된 열 이름이 대문자로 제대로 유지되지 않던 문제를 수정했습니다.

  참고: [#10788](https://www.sqlalchemy.org/trac/ticket/10788)
- **[sql] [bug]**

  [`over.rows`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.rows "sqlalchemy.sql.expression.over")와 [`over.range`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range "sqlalchemy.sql.expression.over")의 캐싱 구조를 개선하여, 내부 SQL이 실제로 변경되지 않는 한도에서 rows / range 필드의 서로 다른 숫자 값이 동일한 캐시 키로 캐시되도록 했습니다(즉, “unbounded”, “current row”, 음수/양수 상태는 여전히 캐시 키를 변경합니다). 이를 통해 그 외에는 동일한 쿼리에 여러 가지 숫자 range/rows 값을 사용하여 SQL 캐시가 가득 차는 것을 방지합니다.

  이 수정으로 반비공개 컴파일러 메서드 `_format_frame_clause()`가 제거되고 새로운 메서드 `visit_frame_clause()`로 대체되었다는 점에 유의하십시오. 이 메서드를 참조했을 수 있는 서드파티 방언은 이름을 변경하고 해당 방언에 맞는 올바른 SQL을 렌더링하는 방식을 수정해야 합니다.

  참고: [#11515](https://www.sqlalchemy.org/trac/ticket/11515)
- **[sql] [bug]**

  [`over.range_`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.range_ "sqlalchemy.sql.expression.over") 절에 정수가 아닌 값을 허용하도록 [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over") 절을 업데이트했습니다. 이전에는 정수 값만 허용되었고 다른 값은 실패로 이어졌습니다. 정수가 아닌 값을 지정하려면 새로운 [`FrameClause`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClause "sqlalchemy.sql.expression.FrameClause") 구성 요소를 새로운 [`FrameClauseType`](../core/sqlelement.md#sqlalchemy.sql.expression.FrameClauseType "sqlalchemy.sql.expression.FrameClauseType") enum과 함께 사용하여 프레임 경계를 지정하십시오. 예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import FrameClause, FrameClauseType

  select(
      func.sum(table.c.value).over(
          range_=FrameClause(
              3.14,
              2.71,
              FrameClauseType.PRECEDING,
              FrameClauseType.FOLLOWING,
          )
      )
  )
  ```

  더 보기

  [정수가 아닌 RANGE 윈도우 프레임 절 지원](migration_21.md#change-12596) - [마이그레이션 가이드](migration_21.md#migration-21-toplevel) 내

  참고: [#12596](https://www.sqlalchemy.org/trac/ticket/12596)
- **[sql] [bug]**

  SQLAlchemy가 지원하는 SQL 연산자에 “연산자 클래스”라는 새로운 개념을 추가했으며, 이는 enum [`OperatorClass`](../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로 표현됩니다. 이 구조의 목적은 특정 종류의 SQL 연산이 특정 데이터 타입에 사용될 때 추가적인 유효성 검사 계층을 제공하여, 사용 중인 데이터 타입과 관련이 없는 연산자의 사용을 조기에 잡아내는 것입니다. 간단한 예로 정수 또는 숫자 열에 “문자열 일치” 연산자를 사용하는 경우가 있습니다.

  더 보기

  [데이터 타입에 대한 연산자 사용을 검증하는 연산자 클래스 추가](migration_21.md#change-12736)

  참고: [#12736](https://www.sqlalchemy.org/trac/ticket/12736)
- **[sql] [bug]**

  [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")에서, 메서드 호출에 지정된 왼쪽 테이블과 오른쪽 테이블 사이의 조인 조건이 바로 그 왼쪽 인수와 오른쪽 인수 사이의 외래 키를 일치시키는 대신, FROM 절에 이미 있는 중간 테이블을 기반으로 잘못 결정될 수 있던 문제를 수정했습니다. 이제 조인 조건은 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")에 명시적으로 전달된 두 테이블 사이의 기본 키를 일치시켜 결정되므로, 조인 연산의 순서나 쿼리에 있는 다른 테이블과 관계없이 일관되고 예측 가능한 조인 동작이 보장됩니다. 이 수정은 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")의 Core 구현과 ORM 구현 모두에 적용됩니다.

  참고: [#12931](https://www.sqlalchemy.org/trac/ticket/12931)
- **[sql] [bug]**

  복잡한 쿼리를 컴파일하는 동안 Python의 가비지 컬렉터가 메모리 주소를 재사용할 때, [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소에 대한 익명 레이블 생성이 이름 충돌을 일으킬 수 있던 문제를 수정했습니다. [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")와 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias"), [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery") 등 다른 별칭 구성 요소의 익명 이름 생성은 이제 객체의 `id()`에 의존하는 대신 `os.urandom()`을 사용해 고유 식별자를 생성하므로, 적극적인 가비지 컬렉션과 메모리 재사용이 일어나는 경우에도 고유성이 보장됩니다.

  참고: [#12990](https://www.sqlalchemy.org/trac/ticket/12990)
- **[sql]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 같은 실행 가능 객체를 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달할 때 수행되던 자동 강제 변환을 제거했습니다. 이 사용법은 1.4 시리즈부터 사용 중단 경고를 발생시켰습니다.

  참고: [#12218](https://www.sqlalchemy.org/trac/ticket/12218)

### schema

- **[schema] [feature]**

  새로운 [`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView") DDL 클래스를 통해 SQL `CREATE VIEW` 문에 대한 지원을 추가했습니다. 새 클래스를 사용하면 SELECT 문에서 데이터베이스 뷰를 생성할 수 있으며, 대상 데이터베이스가 지원하는 경우 `TEMPORARY`, `IF NOT EXISTS`, `MATERIALIZED` 같은 옵션도 지원합니다. [`CreateView`](../core/metadata.md#sqlalchemy.schema.CreateView "sqlalchemy.schema.CreateView")로 정의된 뷰는 자동화된 DDL 생성을 위해 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 통합되며, 쿼리를 위한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 제공합니다.

  더 보기

  [CREATE VIEW와 CREATE TABLE AS SELECT 지원](migration_21.md#change-4950)

  참고: [#181](https://www.sqlalchemy.org/trac/ticket/181)
- **[schema] [feature]**

  새로운 [`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs") DDL 구성 요소와 [`Select.into()`](../core/selectable.md#sqlalchemy.sql.expression.Select.into "sqlalchemy.sql.expression.Select.into") 메서드를 통해 SQL `CREATE TABLE ... AS SELECT` 구문에 대한 지원을 추가했습니다. 새 구성 요소를 사용하면 SELECT 문의 결과에서 직접 테이블을 생성할 수 있으며, 대상 데이터베이스가 지원하는 경우 `TEMPORARY`, `IF NOT EXISTS` 같은 옵션도 지원합니다. [`CreateTableAs`](../core/metadata.md#sqlalchemy.schema.CreateTableAs "sqlalchemy.schema.CreateTableAs")로 정의된 테이블은 자동화된 DDL 생성을 위해 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 통합되며, 쿼리를 위한 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 제공합니다. Greg Jarzab님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [CREATE VIEW와 CREATE TABLE AS SELECT 지원](migration_21.md#change-4950)

  참고: [#4950](https://www.sqlalchemy.org/trac/ticket/4950)
- **[schema] [usecase]**

  [`DropConstraint.isolate_from_table`](../core/ddl.md#sqlalchemy.schema.DropConstraint.params.isolate_from_table "sqlalchemy.schema.DropConstraint") 매개변수는 테이블 삭제 동작에 아무런 영향을 주지 않으므로 사용 중단되었습니다. 기본값도 `False`로 변경되었습니다.

  참고: [#13006](https://www.sqlalchemy.org/trac/ticket/13006)
- **[schema] [bug]**

  기본 키의 일부인 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에서 [`Column.autoincrement`](../core/metadata.md#sqlalchemy.schema.Column.params.autoincrement "sqlalchemy.schema.Column") 매개변수를 기본값 `"auto"`로 두었을 때, [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 및 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입은 더 이상 자동으로 자동 증가 열로 간주되지 않습니다. 매개변수를 `True`로 설정하면 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입이 기본 키 열의 자동 증가 데이터 타입으로 허용되지만, 스케일이 명시적으로 0으로 지정된 경우에만 허용되며 그렇지 않으면 오류가 발생합니다. 이는 부동 소수점을 포함한 모든 숫자 타입이 기본 키 열에서 자동으로 “autoincrement”로 간주되던 2.0에서 변경된 것입니다.

  참고: [#11811](https://www.sqlalchemy.org/trac/ticket/11811)
- **[schema]**

  Oracle 전용 매개변수인 [`Sequence.order`](../core/defaults.md#sqlalchemy.schema.Sequence.params.order "sqlalchemy.schema.Sequence"), [`Identity.order`](../core/defaults.md#sqlalchemy.schema.Identity.params.order "sqlalchemy.schema.Identity") 및 [`Identity.on_null`](../core/defaults.md#sqlalchemy.schema.Identity.params.on_null "sqlalchemy.schema.Identity")을 사용 중단했습니다. 이들은 방언 kwargs인 `oracle_order`와 `oracle_on_null`을 사용해 구성해야 합니다.

  참고: [#10247](https://www.sqlalchemy.org/trac/ticket/10247)

### typing

- **[typing] [feature]**

  [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 이제 개별 요소 타입을 나타내기 위해 중간 `Tuple`을 더 이상 사용하지 않습니다. 대신 최신 버전의 Mypy에서 사용할 수 있게 된 새로운 [**PEP 646**](https://peps.python.org/pep-0646/) 통합을 통해 개별 요소 타입이 직접 존재합니다. 이제 문, 결과, 행의 타입이 올바르게 지정되려면 Mypy 1.7 이상이 필요합니다. Yurii Karabas님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [Row가 이제 Tuple 없이 개별 열 타입을 직접 나타냄](migration_21.md#change-10635)

  참고: [#10635](https://www.sqlalchemy.org/trac/ticket/10635)
- **[typing] [bug]**

  ORM 매핑 클래스와 별칭 엔티티를 결과 행 매핑의 키나 select 문의 조인 대상으로 사용할 수 없던 타이핑 문제를 수정했습니다. `row._mapping[User]`, `row._mapping[aliased(User)]`, `row._mapping[with_polymorphic(...)]`(mypy와 Pylance 모두 거부) 및 `.join(aliased(User))`(Pylance가 거부) 같은 패턴은 문서화되어 있고 런타임에 완전히 지원되지만, 이전에는 타입 검사기가 거부했습니다. `_KeyType`과 `_FromClauseArgument`의 타입 정의가 이러한 ORM 엔티티 타입을 받도록 업데이트되었습니다.

  This change is also **backported** to: 2.0.46

  참고: [#13075](https://www.sqlalchemy.org/trac/ticket/13075)
- **[typing]**

  [`TypeEngine.python_type`](../core/type_api.md#sqlalchemy.types.TypeEngine.python_type "sqlalchemy.types.TypeEngine.python_type")의 기본 구현은 이제 `NotImplementedError` 대신 `object`를 반환합니다. Python3에서는 이것이 모든 타입의 기반이기 때문입니다. [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON")의 `python_type`은 더 이상 `dict`를 반환하지 않고 일반 구현으로 대체됩니다.

  참고: [#10646](https://www.sqlalchemy.org/trac/ticket/10646)
- **[typing] [orm]**

  사용 중단된 mypy 플러그인을 제거했습니다. 이 플러그인은 최신 버전의 mypy에서 동작하지 않았으며, 현대적인 SQLAlchemy declarative 스타일에서는 더 이상 필요하지 않습니다.

  참고: [#12293](https://www.sqlalchemy.org/trac/ticket/12293)
- **[typing] [orm]**

  `declarative_mixin` 데코레이터는 이제 제거된 mypy 플러그인에서만 사용되었으므로 사용 중단했습니다.

  참고: [#12346](https://www.sqlalchemy.org/trac/ticket/12346)

### asyncio

- **[asyncio] [feature]**

  asyncpg, aiomysql, aioodbc 등 asyncio 드라이버를 위한 “에뮬레이션된” 예외 계층 구조가 공통 기본 클래스 [`EmulatedDBAPIException`](../core/exceptions.md#sqlalchemy.exc.EmulatedDBAPIException "sqlalchemy.exc.EmulatedDBAPIException")으로 표준화되었으며, 이제 SQLAlchemy [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError") 객체의 `StatementException.orig` 어트리뷰트에서 이를 사용할 수 있습니다. [`EmulatedDBAPIException`](../core/exceptions.md#sqlalchemy.exc.EmulatedDBAPIException "sqlalchemy.exc.EmulatedDBAPIException")과 그 계층 구조의 서브클래스에서는 이제 `EmulatedDBAPIException.orig` 어트리뷰트를 통해 원래의 드라이버 수준 예외도 사용할 수 있으며, [`DBAPIError.driver_exception`](../core/exceptions.md#sqlalchemy.exc.DBAPIError.driver_exception "sqlalchemy.exc.DBAPIError.driver_exception") 어트리뷰트를 사용해 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")에서 직접 접근할 수도 있습니다.

  참고: [#8047](https://www.sqlalchemy.org/trac/ticket/8047)
- **[asyncio] [change]**

  asyncio 확장이 처음 임포트될 때만 `greenlet`이 임포트되도록 `sqlalchemy.ext.asyncio` 임포트에 초기화 단계를 추가했습니다. 또한 SQLAlchemy asyncio 확장을 직접 사용하지 않는 사용 사례를 지원하기 위해 `greenlet` 라이브러리는 여전히 처음 사용할 때 지연 임포트됩니다.

  참고: [#10296](https://www.sqlalchemy.org/trac/ticket/10296)
- **[asyncio] [change]**

  aiosqlite, aiomysql, asyncmy, psycopg, asyncpg를 포함한 모든 asyncio 방언을 [#6521](https://www.sqlalchemy.org/trac/ticket/6521)에서 aioodbc DBAPI를 위해 처음 추가된 일반 asyncio 연결 어댑터를 사용하도록 조정하여, 이 방언들이 공통 프레임워크를 활용할 수 있게 했습니다.

  참고: [#10415](https://www.sqlalchemy.org/trac/ticket/10415)
- **[asyncio] [change]**

  비동기 방언의 호환성용 `async_fallback` 모드는 더 이상 SQLAlchemy 테스트에서 사용되지 않으므로 제거했습니다. 또한 내부 함수 `await_fallback()`을 제거하고 내부 함수 `await_only()`의 이름을 `await_()`로 변경했습니다. 사용자 코드에는 변경이 없을 것으로 예상됩니다.
- **[asyncio] [bug]**

  연결 시도 실패 시 발생하는 예외가 SQLAlchemy 예외 객체로 적절히 감싸지도록 모든 asyncio 방언을 리팩터링하여, 일관된 오류 처리가 가능해졌습니다.

  참고: [#11956](https://www.sqlalchemy.org/trac/ticket/11956)

### postgresql

- **[postgresql] [feature]**

  Python에서 PostgreSQL 비트 문자열을 나타내는 새로운 `str` 서브클래스 [`BitString`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BitString "sqlalchemy.dialects.postgresql.BitString")을 추가합니다. 이 클래스에는 비트를 다루기 위한 유틸리티 메서드와 연산자의 구현 외에 `int` 및 `bytes`와 상호 변환하는 기능이 포함되어 있습니다.

  이 새 클래스는 `postgresql.BIT` 타입에서 자동으로 반환됩니다.

  더 보기

  [postgresql BIT 열을 처리하는 BitString 서브클래스 추가](migration_21.md#change-10556)

  참고: [#10556](https://www.sqlalchemy.org/trac/ticket/10556)
- **[postgresql] [feature]**

  `CREATE TABLE`에서 `WITH` 절을 사용하는 저장소 매개변수에 대한 지원이 추가되었습니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 `postgresql_with` 방언 옵션은 키/값 옵션의 매핑을 받습니다.

  더 보기

  [WITH](../dialects/postgresql.md#postgresql-table-options-with) - PostgreSQL 방언 문서 내

  참고: [#10909](https://www.sqlalchemy.org/trac/ticket/10909)
- **[postgresql] [feature]**

  `DISTINCT ON` 절을 작성하기 위한 구문 확장 [`distinct_on()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.distinct_on "sqlalchemy.dialects.postgresql.distinct_on")을 추가했습니다. [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")에 열을 전달하던 이전 api는 이제 사용 중단되었습니다.

  참고: [#12342](https://www.sqlalchemy.org/trac/ticket/12342)
- **[postgresql] [feature]**

  PostgreSQL 18 이상에서 `VIRTUAL` 계산 열에 대한 지원이 추가되었습니다. [`Computed.persisted`](../core/defaults.md#sqlalchemy.schema.Computed.params.persisted "sqlalchemy.schema.Computed")를 지정하지 않았을 때의 기본 동작이 PostgreSQL 18의 기본값인 `VIRTUAL`에 맞춰 변경되었습니다. [`Computed.persisted`](../core/defaults.md#sqlalchemy.schema.Computed.params.persisted "sqlalchemy.schema.Computed")를 지정하지 않으면 PostgreSQL 18 이상에서는 키워드가 렌더링되지 않으며, 이전 버전에서는 경고를 내보내고 `STORED`를 기본값으로 사용합니다. 모든 PostgreSQL 버전에서 `STORED` 동작을 명시적으로 요청하려면 `persisted=True`를 지정하십시오.

  참고: [#12866](https://www.sqlalchemy.org/trac/ticket/12866)
- **[postgresql] [feature] [sql]**

  PostgreSQL 18의 `uuidv7()` 같은 단조 증가하는 서버 측 함수가 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능과 함께 동작하도록 지원을 추가했습니다. [`Function`](../core/functions.md#sqlalchemy.sql.functions.Function "sqlalchemy.sql.functions.Function")에 `monotonic=True`를 전달하면 RETURNING을 사용하는 배치 INSERT 작업에서 행 순서를 추적하는 센티널로 그 함수를 사용할 수 있으며, 이를 통해 ORM과 Core는 결정적인 행 순서를 유지하면서 INSERT 문을 효율적으로 배치 처리할 수 있습니다.

  더 보기

  [배치 INSERT 작업에서 uuidv7()과 같은 서버 측 단조 함수 지원](migration_21.md#change-13014-postgresql)

  [UUIDV7 같은 단조 함수 구성하기](../core/connections.md#engine-insertmanyvalues-monotonic-functions)

  [PostgreSQL 18 이상에서 서버 기본값으로 uuidv7을 사용하는 UUID](../dialects/postgresql.md#postgresql-monotonic-functions)

  참고: [#13014](https://www.sqlalchemy.org/trac/ticket/13014)
- **[postgresql] [feature]**

  `RestrictViolationError`, `NotNullViolationError`, `ForeignKeyViolationError`, `UniqueViolationError` `CheckViolationError`, `ExclusionViolationError`를 포함한 `asyncpg.exception.IntegrityError`의 서브클래스에 대한 추가 에뮬레이션 오류 클래스를 추가했습니다. 이 예외들은 SQLAlchemy의 asyncio 에뮬레이션에서 직접 발생하지는 않지만, [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")를 포착했을 때 새로 추가된 [`DBAPIError.driver_exception`](../core/exceptions.md#sqlalchemy.exc.DBAPIError.driver_exception "sqlalchemy.exc.DBAPIError.driver_exception") 어트리뷰트에서 사용할 수 있습니다.

  참고: [#8047](https://www.sqlalchemy.org/trac/ticket/8047)
- **[postgresql] [usecase]**

  Core [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 클래스에 새 매개변수 [`Enum.create_type`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_type "sqlalchemy.types.Enum")을 추가했습니다. 이 매개변수는 DDL 작업 중에 대응하는 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 네이티브 타입으로 자동 전달되며, 본래 테이블만을 대상으로 하는 DDL 작업 안에서 PostgreSQL ENUM 타입을 암묵적으로 생성하거나 삭제할지 제어할 수 있게 합니다. 이를 통해 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 객체를 명시적으로 만들지 않고도 [`ENUM.create_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM.params.create_type "sqlalchemy.dialects.postgresql.ENUM") 동작을 제어할 수 있습니다.

  참고: [#10604](https://www.sqlalchemy.org/trac/ticket/10604)
- **[postgresql] [usecase]**

  이제 PostgreSQL 방언은 저장소 매개변수, 테이블 접근 방식, 테이블스페이스를 포함한 테이블 옵션의 리플렉션을 지원합니다. 이 옵션들은 테이블을 자동 로드할 때 자동으로 리플렉션되며, `Inspector.get_table_options()` 및 `Inspector.get_multi_table_optionsmethod()` 메서드를 통해서도 사용할 수 있습니다.

  참고: [#10909](https://www.sqlalchemy.org/trac/ticket/10909)
- **[postgresql] [usecase]**

  PostgreSQL 14+ HSTORE 첨자 구문에 대한 지원을 추가했습니다. PostgreSQL 14 이상에 연결되면, HSTORE 열은 이제 읽기와 쓰기 작업 모두에서 화살표 연산자 `hstore_col -> 'key'` 대신 네이티브 첨자 표기법 `hstore_col['key']`를 자동으로 사용합니다. 이를 통해 이전 PostgreSQL 버전과의 하위 호환성을 유지하면서 PostgreSQL의 네이티브 HSTORE 첨자 기능과의 호환성이 향상됩니다.

  경고

  기존 PostgreSQL 데이터베이스에서 HSTORE 첨자 표현식에 대해 만든 인덱스는 새 SQL 구문과 일치하도록 업데이트해야 합니다.

  더 보기

  [HSTORE 첨자 접근이 이제 PostgreSQL 14 이상의 네이티브 문법을 사용함](migration_21.md#change-12948) - [마이그레이션 가이드](migration_21.md#migration-21-toplevel) 내

  참고: [#12948](https://www.sqlalchemy.org/trac/ticket/12948)
- **[postgresql] [usecase]**

  PostgreSQL 방언의 기본 DBAPI 드라이버가 `psycopg2` 대신 `psycopg`(psycopg 버전 3)로 변경되었습니다. `psycopg2` 드라이버는 계속 완전히 지원되며, `postgresql+psycopg2://`를 사용해 연결 URL에 명시적으로 지정할 수 있습니다.

  `psycopg`(버전 3) 드라이버에는 C 확장을 사용할 때의 더 나은 성능과 비동기 작업에 대한 네이티브 지원을 포함하여 `psycopg2`보다 개선된 점이 들어 있습니다.

  더 보기

  [기본 PostgreSQL 드라이버가 psycopg(psycopg 3)로 변경됨](migration_21.md#change-13010-postgresql)

  참고: [#13010](https://www.sqlalchemy.org/trac/ticket/13010)
- **[postgresql] [change]**

  [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입의 [`Comparator.any()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 및 [`Comparator.all()`](../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드는 이제 제거 예정으로 사용 중단되었습니다. 이 두 메서드는 [`Any()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Any "sqlalchemy.dialects.postgresql.Any") 및 [`All()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.All "sqlalchemy.dialects.postgresql.All")과 함께, 더 직관적으로 사용할 수 있는 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 및 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 함수로 대체되어 한동안 레거시 상태였습니다.

  참고: [#10821](https://www.sqlalchemy.org/trac/ticket/10821)
- **[postgresql] [change]**

  [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")과 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 같은 명명된 타입(방언 독립적인 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 버전 포함)은 이제 테이블 계층 구조의 최상위에 있는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 더 강하게 연결되며, 이들이 속할 수 있는 특정 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과의 연결은 해제되었습니다. 이는 PostgreSQL의 명명된 타입이 특정 테이블과 독립적으로 존재하며 여러 테이블에서 동시에 사용될 수 있다는 점을 더 잘 나타냅니다. 이 변경은 명명된 타입의 “기본 스키마” 동작과, [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 및 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소와 관련된 CREATE/DROP 동작에 영향을 줍니다. 또한 이 변경에는 DDL 작업 중의 “확인” 쿼리를 세밀하게 제어할 수 있는 새로운 [`CheckFirst`](../core/ddl.md#sqlalchemy.schema.CheckFirst "sqlalchemy.schema.CheckFirst") 열거형이 포함되며, [`SchemaType.inherit_schema`](../core/type_basics.md#sqlalchemy.types.SchemaType.params.inherit_schema "sqlalchemy.types.SchemaType") 매개변수는 사용 중단되어 사용 시 사용 중단 경고를 내보냅니다. 전체 세부 사항은 마이그레이션 참고 사항을 참조하십시오.

  더 보기

  [PostgreSQL의 이름 있는 타입 처리 변경](migration_21.md#change-10594-postgresql) - PostgreSQL 명명된 타입 변경에 대한 전체 세부 사항

  참고: [#10594](https://www.sqlalchemy.org/trac/ticket/10594), [#12690](https://www.sqlalchemy.org/trac/ticket/12690)
- **[postgresql] [bug]**

  PostgreSQL JSONB 연산자 [`Comparator.path_match()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match")와 [`Comparator.path_exists()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists")가 psycopg 같은 최신 PostgreSQL 드라이버와 함께 사용될 때 오른쪽 피연산자에 잘못된 `VARCHAR` 캐스트를 적용하던 문제를 수정했습니다. 이제 이 연산자들은 오른쪽 타입을 `JSONPATH`로 표시합니다. 현재는 그 결과 캐스팅이 일어나지 않지만, 나중에 구현에서 필요해지면 명시적 캐스트와도 호환됩니다.

  This change is also **backported** to: 2.0.46

  참고: [#13059](https://www.sqlalchemy.org/trac/ticket/13059)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 JSONB 첨자 구문이 JSONB를 반환하는 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 표현식에 대해 잘못된 SQL을 생성하여 구문 오류를 일으키던 회귀를 수정했습니다. 이제 방언은 `[]` 첨자 구문을 사용할 때 캐스트 표현식을 괄호로 올바르게 감싸, PostgreSQL 구문 요구 사항을 준수하도록 `CAST(...)[index]` 대신 `(CAST(...))[index]`를 생성합니다. 이는 함수 호출에 대한 동일한 문제를 해결한 [#12778](https://www.sqlalchemy.org/trac/ticket/12778)의 수정을 확장한 것입니다.

  This change is also **backported** to: 2.0.46

  참고: [#13067](https://www.sqlalchemy.org/trac/ticket/13067)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 사용하는 외래 키 리플렉션 정규 표현식 패턴이 식별자 문자를 더 관대하게 일치시키도록 개선하여, 테이블 및 열 이름의 유니코드 문자를 올바르게 처리할 수 있게 했습니다. 이 변경은 식별자의 유니코드 문자와 함께 다른 따옴표 패턴을 사용할 수 있는 CockroachDB 같은 PostgreSQL 변형과의 호환성을 개선합니다. Gord Thompson님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.46
- **[postgresql] [bug]**

  알려진 pg_catalog 데이터 타입 이름과 일치하는 이름을 사용해 PostgreSQL [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 또는 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 데이터 타입을 생성하려고 하면서 기본 스키마를 지정하지 않으면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. 이러한 타입은 내장 pg_catalog 타입과 구별되도록 스키마 안에 명시적으로 있어야 합니다. 여기서 “public”이나 다른 기본 스키마는 기본적으로 선택되지 않습니다. 이 타입은 명시적인 스키마 이름을 사용해야만 다시 리플렉션할 수 있기 때문입니다(그렇지 않으면 pg_catalog 이름 때문에 보이지 않습니다). Kapil Dagur님이 풀 리퀘스트를 제공했습니다.

  참고: [#12761](https://www.sqlalchemy.org/trac/ticket/12761)

### mysql

- **[mysql] [feature]**

  [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")에 적용하여 UPDATE와 DELETE에 LIMIT 키워드를 제공할 수 있는 새로운 구성 요소 [`limit()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.limit "sqlalchemy.dialects.mysql.limit")를 추가했습니다. 이 새 구성 요소는 “mysql_limit” 방언 키워드 인수의 사용을 대체합니다.
- **[mysql] [mariadb] [reflection]**

  `get_indexes` 메서드가 반환하는 `ReflectedIndex` 딕셔너리에 문서화되지 않은 `type` 키를 설정하지 않도록 MariaDB 및 MySQL 방언의 인덱스 리플렉션 로직을 업데이트했습니다.

  참고: [#12240](https://www.sqlalchemy.org/trac/ticket/12240)

### mariadb

- **[mariadb] [usecase]**

  MariaDB >= 10.7에서 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입을 사용하면서 [`Uuid.native_uuid`](../core/type_basics.md#sqlalchemy.types.Uuid.params.native_uuid "sqlalchemy.types.Uuid") 매개변수를 기본값인 True로 두면, 이전처럼 `CHAR(32)`(비네이티브 UUID 타입)가 아니라 네이티브 `UUID` 데이터 타입이 DDL에 렌더링되고 데이터베이스 통신에 사용되도록 MariaDB 방언을 수정했습니다. 이는 일반 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입이 모든 MySQL 및 MariaDB 변형에 `CHAR(32)`를 제공하던 2.0에서 변경된 동작입니다. 기본 키의 UUID 값이 여러 방식으로 생성되는 덜 일반적인 “insertmanyvalues” 시나리오에 대한 지원을 포함하여, 모든 주요 DBAPI에 대한 지원이 구현되었습니다. PR을 제공해 주신 Volodymyr Kochetkov님께 깊이 감사드립니다.

  참고: [#10339](https://www.sqlalchemy.org/trac/ticket/10339)
- **[mariadb] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에서 [`Sequence.cycle`](../core/defaults.md#sqlalchemy.schema.Sequence.params.cycle "sqlalchemy.schema.Sequence") 매개변수가 False로 설정되었을 때 내보내야 하는 mariadb 시퀀스 “NOCYCLE” 키워드의 SQL 컴파일을 수정했습니다. Diego Dupin님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.46

  참고: [#13070](https://www.sqlalchemy.org/trac/ticket/13070)
- **[mariadb] [bug]**

  백엔드 데이터베이스가 실제로 mariadb 데이터베이스이면 `mysql://` URL을 사용하는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서도 [`INET4`](../dialects/mysql.md#sqlalchemy.dialects.mysql.INET4 "sqlalchemy.dialects.mysql.mariadb.INET4") 및 [`INET6`](../dialects/mysql.md#sqlalchemy.dialects.mysql.INET6 "sqlalchemy.dialects.mysql.mariadb.INET6") 데이터 타입 같은 mariadb 고유 기능을 사용할 수 있도록 MySQL/MariaDB 방언을 수정했습니다. 이전에는 `mariadb://` URL 대신 `mysql://` URL을 사용할 때 MariaDB 기능에 대한 지원이 임시방편적이었습니다. 이 이슈의 해결로 이제 URL이 어떤 방식으로 제시되었는지와 관계없이 스키마 / 컴파일러 / 타입 기능 전체를 사용할 수 있습니다.

  참고: [#13076](https://www.sqlalchemy.org/trac/ticket/13076)

### sqlite

- **[sqlite] [bug]**

  버전 0.22.0에서 aiosqlite 아키텍처가 워커 스레드의 위치를 옮긴 탓에, SQLAlchemy가 aiosqlite의 워커 스레드를 “daemon”으로 설정하는 것이 동작하지 않게 된 aiosqlite 드라이버의 문제를 수정했습니다. 이 “daemon” 플래그는 SQLite 연결 자체가 명시적으로 닫히지 않은 경우에도 프로그램이 종료될 수 있도록 하는 데 필요하며, SQLAlchemy는 SQLite 연결을 연결 풀에 유지하므로 그런 상황이 특히 일어나기 쉽습니다. 프로그램이 종료되기 전에 [`AsyncEngine.dispose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose")를 호출하는 것은 전혀 문제가 없지만, 관계형 데이터베이스의 주요 기능이 내구성이므로 역사적으로나 기술적으로나 알려진 어떤 백엔드의 드라이버에도 필요한 일은 아닙니다. 또한 이 변경은 동기 `.stop()` 메서드를 구현하는 버전 0.22.1 이상을 사용할 때 aiosqlite의 “terminate”에 대한 지원도 구현합니다.

  This change is also **backported** to: 2.0.46

  참고: [#13039](https://www.sqlalchemy.org/trac/ticket/13039)
- **[sqlite] [bug]**

  JSON 접근자 [`Comparator.as_string()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_string "sqlalchemy.types.JSON.Comparator.as_string"), [`Comparator.as_boolean()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_boolean "sqlalchemy.types.JSON.Comparator.as_boolean"), [`Comparator.as_float()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_float "sqlalchemy.types.JSON.Comparator.as_float"), [`Comparator.as_integer()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_integer "sqlalchemy.types.JSON.Comparator.as_integer")가 PostgreSQL, MySQL 및 SQL Server 방언과 비슷한 방식으로 CAST를 사용하도록 동작을 개선하여, 예상되는 Python 타입이 반환되도록 강제하는 데 도움을 줍니다.

  참고: [#11074](https://www.sqlalchemy.org/trac/ticket/11074)

### mssql

- **[mssql] [usecase]**

  SQL Server 2016(13.x) 이상 버전에서 인덱스를 삭제할 때 `IF EXISTS` 절에 대한 지원을 추가했습니다. 이제 SQL Server 방언이 [`DropIndex.if_exists`](../core/ddl.md#sqlalchemy.schema.DropIndex.params.if_exists "sqlalchemy.schema.DropIndex") 매개변수를 따르므로, 인덱스가 존재하지 않아도 오류를 발생시키지 않는 조건부 인덱스 삭제가 가능합니다. Edgar Ramírez Mondragón님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 2.0.46

  참고: [#13045](https://www.sqlalchemy.org/trac/ticket/13045)
- **[mssql] [bug]**

  SQL Server에서 JSON 값에 사용되는 [`Comparator.as_boolean()`](../core/type_basics.md#sqlalchemy.types.JSON.Comparator.as_boolean "sqlalchemy.types.JSON.Comparator.as_boolean") 메서드는 이제 단순한 true/false JSON 리터럴이 아닌 값에 대해 강제로 캐스트를 수행하여, SQL Server가 주어진 값을 1/0 BIT로 해석하도록 시도하게 하고, 불가능하면 오류를 발생시킵니다. 이전에는 이 표현식이 NULL을 반환했습니다.

  참고: [#11074](https://www.sqlalchemy.org/trac/ticket/11074)
- **[mssql] [bug]**

  이미 인용이 해제된 `odbc_connect=`(원시 DBAPI) 연결 문자열의 유효한 더하기 기호가 공백으로 바뀌던 mssql+pyodbc 문제를 수정합니다.

  pyodbc 커넥터는 필요하지 않은 경우에도 무조건 odbc_connect 값을 unquote_plus()에 전달했습니다. 따라서 (인용되지 않은) odbc_connect 값에 `PWD=pass+word`가 포함되어 있으면 `PWD=pass word`로 바뀌어 로그인이 실패했습니다. 한 가지 임시 해결책은 더하기 기호만 인용(`PWD=pass%2Bword`)하는 것이었으며, 그러면 인용이 해제되어 `PWD=pass+word`가 되었습니다.

  참고: [#11250](https://www.sqlalchemy.org/trac/ticket/11250)

### oracle

- **[oracle] [feature]**

  Oracle Database 23c 이상에서 네이티브 BOOLEAN에 대한 지원을 추가했습니다. 23c 이상을 사용하는 경우, Oracle 방언은 이제 DDL에 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")이 사용되면 자동으로 `BOOLEAN`을 렌더링하며, [`BOOLEAN`](../core/type_basics.md#sqlalchemy.types.BOOLEAN "sqlalchemy.types.BOOLEAN") 데이터 타입의 직접 사용도 지원합니다. 23c 이전의 Oracle 버전에서는 불리언 값이 이전과 같이 계속 SMALLINT를 사용해 에뮬레이션됩니다. 또한 Oracle Database 23c 이상에서 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입으로 해석되는 SMALLINT가 계속 bool 값을 반환하도록 하는 특수 처리도 있습니다. Yeongbae Jeon님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [불리언 지원](../dialects/oracle.md#oracle-boolean-support)

  참고: [#11633](https://www.sqlalchemy.org/trac/ticket/11633)
- **[oracle] [usecase]**

  Oracle Database 방언의 기본 DBAPI 드라이버가 `cx_oracle` 대신 `oracledb`로 변경되었습니다. `cx_oracle` 드라이버는 계속 완전히 지원되며, `oracle+cx_oracle://`을 사용해 연결 URL에 명시적으로 지정할 수 있습니다.

  `oracledb` 드라이버는 더 나은 성능 특성을 갖추고 Oracle에서 활발히 개발을 이어 가고 있는 `cx_oracle`의 현대화된 버전입니다.

  더 보기

  [기본 Oracle 드라이버가 python-oracledb로 변경됨](migration_21.md#change-13010-oracle)

  참고: [#13010](https://www.sqlalchemy.org/trac/ticket/13010)

### tests

- **[tests] [change]**

  최상위 테스트 실행기가 `nox`를 사용하도록 변경되어 `noxfile.py`와 몇 가지 포함 모듈이 추가되었습니다. `tox.ini` 파일은 그대로 남아 있어 당분간 `tox` 실행은 계속 동작하지만, 결국에는 제거될 것이며 앞으로의 개선과 유지 관리는 `noxfile.py`에 대해서만 이루어집니다.

### misc

- **[misc] [changed]**

  1.3 시리즈 및 그 이전에 사용 중단된 여러 api를 제거했습니다. 제거된 기능 목록은 다음과 같습니다:

  - `IdentifierPreparer.quote`와 `IdentifierPreparer.quote_schema`의 `force` 매개변수;
  - cx-Oracle 방언의 `threaded` 매개변수;
  - SQLite 방언의 `_json_serializer` 및 `_json_deserializer` 매개변수;
  - `collection.converter` 데코레이터;
  - `Mapper.mapped_table` 프로퍼티;
  - `Session.close_all` 메서드;
  - [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")와 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")의 다중 인수 지원.

  참고: [#12441](https://www.sqlalchemy.org/trac/ticket/12441)
