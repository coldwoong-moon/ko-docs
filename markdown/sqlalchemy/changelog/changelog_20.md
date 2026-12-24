<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/changelog_20.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 2.0 변경 이력

## 2.0.60

릴리스 날짜 없음

## 2.0.59

릴리스: December 4, 2026

### orm

- **[orm] [bug]**

  `synchronize_session="evaluate"`를 사용하거나 SET 값에 대해 `"fetch"`를 사용하는 ORM 지원 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 데이터베이스와 일치하지 않는 값을 가진 객체를 남기던 여러 문제를 수정했습니다:

  - SET 대상인 다른 열을 읽는 SET 표현식은 이제 SQL에서와 같이 UPDATE 이전의 값을 봅니다.
  - 만료된 어트리뷰트를 읽는 SET 표현식은 이제 내부 자리 표시자 객체를 값으로 저장하지 않고 대상 어트리뷰트를 만료시킵니다.
  - WHERE 조건에 필요한 어트리뷰트가 만료된 객체는, 행이 일치했는지와 관계없이 새 값을 받는 대신, DELETE에서 이미 그랬던 것처럼 이제 UPDATE에 의해 전체가 만료됩니다.
  - WHERE 및 SET 표현식의 Python 평가는 이제 목록 안의 NULL 값, 빈 `IN` 목록, NULL이 포함된 튜플을 포함하여 `AND`, `IN`, `NOT IN`에 대한 SQL의 NULL 처리를 따릅니다.
  - Python 평가의 정수 나머지 연산은 이제 SQL에서와 같이 피제수의 부호를 따릅니다.

  참고: [#13793](https://www.sqlalchemy.org/trac/ticket/13793)

### engine

- **[engine] [bug]**

  이벤트 리스너를 대상과 연결하는 동안 가비지 컬렉션이 발생하면 이벤트 레지스트리의 내부 리스너 관리 정보가 일관되지 않은 상태로 남아, 나중에 리스너의 대상이 가비지 컬렉션될 때 약한 참조 콜백 안에서 “Exception ignored while calling weakref callback”으로 보고되는 `KeyError`가 발생할 수 있던 문제를 수정했습니다. 이 문제는 [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")가 호출될 때처럼 다시 생성되는 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 적용된 리스너에서 간헐적으로 발생할 수 있었습니다.

  문제와 수정 방법을 찾아낸 공로는 Tommaso Movis님에게 있습니다.

  참고: [#13805](https://www.sqlalchemy.org/trac/ticket/13805)

### sql

- **[sql] [bug]**

  레이블, 열, 테이블 이름 같은 식별자나 문에 인라인으로 렌더링된 문자열 값에 `__[POSTCOMPILE_name]`이나 `__[SCHEMA_name]`처럼 SQLAlchemy가 내부적으로 사용하는 자리 표시자 토큰과 같은 텍스트가 들어 있으면, 문이 실행될 때 그 텍스트가 치환되어 식별자나 문자열의 따옴표 처리가 깨지던 문제를 수정했습니다. 그러한 이름이나 값을 신뢰할 수 없는 입력에서 가져온 경우, 문에 SQL이 주입될 수 있었습니다. 이제 `__[` 시퀀스 뒤에 대문자 단어와 밑줄이 이어지는 식별자와 인라인 리터럴 값은 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")로 거부됩니다. 기본 방식인 바인드 매개변수로 전달된 값은 영향을 받지 않습니다.

  참고: [#13830](https://www.sqlalchemy.org/trac/ticket/13830)

### postgresql

- **[postgresql] [bug]**

  asyncpg 방언이 대부분의 PostgreSQL 오류에 대해 오류의 SQLSTATE 클래스와 일치하는 [**PEP 249**](https://peps.python.org/pep-0249/) 서브클래스 대신 일반 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")를 발생시키던 문제를 수정했습니다. 이제 각 SQLSTATE 클래스는 psycopg에서 사용하는 것과 같은 예외 클래스에 매핑됩니다. 예를 들어 데이터 예외(클래스 22)는 [`DataError`](../core/exceptions.md#sqlalchemy.exc.DataError "sqlalchemy.exc.DataError")를, 교착 상태나 직렬화 실패(클래스 40)는 [`OperationalError`](../core/exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError")를 발생시키며, 달리 매핑되지 않은 오류는 [`DatabaseError`](../core/exceptions.md#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")를 발생시킵니다. 이들은 모두 여전히 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")의 서브클래스이므로 [`DBAPIError`](../core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")를 포착하는 코드는 영향을 받지 않습니다. 그러나 [`OperationalError`](../core/exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError")나 [`DatabaseError`](../core/exceptions.md#sqlalchemy.exc.DatabaseError "sqlalchemy.exc.DatabaseError")를 포착하는 asyncpg 애플리케이션은 이제 그 핸들러에서 교착 상태, 직렬화 실패, 문 타임아웃 같은 오류를 받을 수 있습니다. Max Azatian님이 풀 리퀘스트를 제공했습니다.

  참고: [#13636](https://www.sqlalchemy.org/trac/ticket/13636)

### mysql

- **[mysql] [bug]**

  PyMySQL, aiomysql 및 asyncmy 드라이버가 발생시키는 “Packet sequence number wrong” 오류가 연결 끊김으로 간주되지 않아, [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 사용할 때 연결이 교체되지 않고 오류가 발생하던 문제를 수정했습니다. 이 오류는 서버나 MySQL Router 같은 프록시가 풀에서 유휴 상태인 연결로 오류를 보낼 때 발생할 수 있습니다.

  참고: [#13827](https://www.sqlalchemy.org/trac/ticket/13827)

### sqlite

- **[sqlite] [bug] [asyncio]**

  aiosqlite 방언에서 문의 실행을 기다리는 태스크를 취소하면 연결이 무효화된 후에도 데이터베이스 파일이 잠긴 상태로 남아, 버려진 커서가 가비지 컬렉션될 때까지 다른 연결의 커밋이 “database is locked”로 실패하던 문제를 수정했습니다. 이는 연결이 닫힐 때 `sqlite3` 모듈이 더 이상 미완료 문을 마무리하지 않는 Python 3.11 이상에서 발생합니다. 이제 이렇게 실행이 중단되면 커서가 닫힙니다.

  참고: [#13831](https://www.sqlalchemy.org/trac/ticket/13831)

### mssql

- **[mssql] [bug]**

  새로 생성된 기본 키를 가져오기 위해 `scope_identity()` 또는 `@@identity`에 의존하는 SQL Server의 INSERT가, `IGNORE_DUP_KEY`를 사용하는 인덱스에 의해 모든 행이 버려지거나 테이블에 `INSTEAD OF` 트리거가 있는 경우처럼 데이터베이스가 이 값에 대해 NULL을 반환하면 `TypeError`를 발생시키던 문제를 수정했습니다. 이제 이 값은 `None`으로 반환됩니다.

  문제와 수정 방법을 찾아낸 공로는 George Margaritis님에게 있습니다.

  참고: [#13824](https://www.sqlalchemy.org/trac/ticket/13824)

## 2.0.58

릴리스: November 16, 2026

### orm

- **[orm] [bug]**

  양방향 `post_update` 관계의 일대다 쪽처럼 [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship")로 구성된 일대다 관계의 부모 객체를 삭제하면, 남아 있는 관련 객체의 외래 키를 NULL로 설정하는 UPDATE를 해당 객체에 대한 일반 UPDATE에서 한 번, post-update로 다시 한 번, 총 두 번 내보내던 문제를 수정했습니다. 이제 post-update UPDATE만 내보내며, 부모 행의 DELETE보다 먼저 실행되도록 순서가 명시적으로 지정됩니다. 수정 방식은 18Abhinav07님이 제공했으며, 초기 분석을 해 주신 canblmz1님께 감사드립니다.

  참고: [#10936](https://www.sqlalchemy.org/trac/ticket/10936)
- **[orm] [bug]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")로 관계에 적용한 조건이, 로더 옵션의 부모 엔티티이기도 한 서브쿼리에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 참조할 때, 문이 컴파일된 캐시에서 조회된 이후에는 문의 첫 번째 실행에서 온 해당 서브쿼리 안의 바인드 매개변수 값을 사용하여 관련 컬렉션을 로드하던 문제를 수정했습니다.

  참고: [#13766](https://www.sqlalchemy.org/trac/ticket/13766)
- **[orm] [bug]**

  서브클래스별 관계에 대한 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")처럼 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션 아래에 중첩된 로더 옵션이, 이를 둘러싼 관계 로드가 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 생성한 것과 같은 별칭 엔티티에 대한 것이고, 동일한 로더 옵션을 사용하는 구조가 다른 부모 문이 이전에 실행되어 캐시되어 있으면, 조용히 건너뛰어지던 문제를 수정했습니다. 이제 selectin polymorphic 로더는 selectin 관계 로더가 이미 하고 있는 것과 같은 방식으로 캐시된 문의 옵션을 사용합니다.

  참고: [#13777](https://www.sqlalchemy.org/trac/ticket/13777)
- **[orm] [bug]**

  `subqueryload(A.bs.of_type(aliased(B)))`처럼 별칭 엔티티에 대한 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션 아래에 중첩된 로더 옵션이, 문이 컴파일된 캐시에서 제공되고 함수 안에서 문을 작성할 때 흔히 그러하듯 새로운 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 또는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 객체를 사용해 만들어진 경우, 조용히 건너뛰어지던 문제를 수정했습니다. [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only"), [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer"), [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 중첩 옵션은 문이 처음 실행될 때만 적용되었습니다. 이제 subquery 로더는 selectin 관계 로더와 같은 방식으로 캐시된 문의 옵션을 사용합니다.

  참고: [#13779](https://www.sqlalchemy.org/trac/ticket/13779)
- **[orm] [bug]**

  [`Mapper.polymorphic_load`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper")가 `"selectin"`으로 설정된 서브클래스가 있을 때, 문이 기본 클래스에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 또는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소에서 선택하거나 다른 엔티티를 포함하면서 그 구성 요소나 엔티티에 대한 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 또는 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 로더 옵션을 함께 사용하면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생하던 문제를 수정했습니다. 이제 서브클래스의 자동 로드는 이를 둘러싼 문에서 이미 적용된, 다른 엔티티를 참조하는 로더 옵션을 제외합니다.

  참고: [#13780](https://www.sqlalchemy.org/trac/ticket/13780)
- **[orm] [bug]**

  LIMIT, OFFSET, DISTINCT를 사용할 때처럼 문을 서브쿼리로 감싸는 조인 즉시 로딩이, 문이 동일한 서브클래스의 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에도 조인하고 ORDER BY 등에서 그 열을 참조할 때, 주 엔티티가 로드한 조인 상속 서브클래스 객체를 다른 행의 열 값으로 채우던 문제를 수정했습니다.

  참고: [#13798](https://www.sqlalchemy.org/trac/ticket/13798)

### engine

- **[engine] [bug]**

  문자열 시퀀스를 값으로 가진 키가 반복되면 [`URL.update_query_pairs()`](../core/engines.md#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")가 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query")에 중첩 튜플을 생성하여 URL을 문자열로 렌더링하지 못하던 문제를 수정했습니다. 타입 어노테이션에는 표시되었지만 문서화되지 않았던, 문자열 시퀀스를 값으로 전달하는 방법이 이제 문서화되었으며, [`URL.update_query_pairs()`](../core/engines.md#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs")와 [`URL.update_query_dict()`](../core/engines.md#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict")의 어노테이션은 리스트만이 아니라 모든 문자열 시퀀스를 받도록 수정되었습니다.

  참고: [#13770](https://www.sqlalchemy.org/trac/ticket/13770)

### sql

- **[sql] [bug]**

  `None`을 사용해 [`Select.correlate()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate "sqlalchemy.sql.expression.Select.correlate")나 [`Select.correlate_except()`](../core/selectable.md#sqlalchemy.sql.expression.Select.correlate_except "sqlalchemy.sql.expression.Select.correlate_except")를 호출해도 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 캐시 키가 변경되지 않던 캐시 키 생성 문제를 수정했습니다. 이 때문에 상관관계를 비활성화하거나 모든 FROM 객체를 바깥쪽 SELECT와 상관시키는 문이, 그 외에는 동일하지만 기본 자동 상관 동작을 사용하는 문과 캐시된 SQL 문자열을 공유하여, 두 번째로 실행된 문에 대해 잘못된 SQL을 내보낼 수 있었습니다.

  참고: [#13767](https://www.sqlalchemy.org/trac/ticket/13767)
- **[sql] [bug]**

  [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 안에서만, [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")의 왼쪽으로만, 또는 뒤에 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")가 이어지는 조인 안에서만 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 참조하는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 [`Select.params()`](../core/selectable.md#sqlalchemy.sql.expression.Select.params "sqlalchemy.sql.expression.Select.params")나 [`cloned_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse")에 의해 올바르게 복사되지 않아, 컴파일된 캐시를 사용해 문을 호출할 때 새 매개변수 값이 무시되고 원래 값이 대신 사용될 수 있던 문제를 수정했습니다. [`Select.params()`](../core/selectable.md#sqlalchemy.sql.expression.Select.params "sqlalchemy.sql.expression.Select.params")가 더 이상 문을 복사하지 않는 2.1 시리즈에서도 이 문제는 여전히 [`cloned_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.cloned_traverse "sqlalchemy.sql.visitors.cloned_traverse")와 유사한 순회에 해당됩니다.

  또한 [`replacement_traverse()`](../core/visitors.md#sqlalchemy.sql.visitors.replacement_traverse "sqlalchemy.sql.visitors.replacement_traverse") 같은 순회가 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 또는 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")의 대상을 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")으로 교체하면, 결과 문의 FROM 절에 그 조인이 두 번 렌더링되던 관련 문제도 수정했습니다.

  참고: [#13791](https://www.sqlalchemy.org/trac/ticket/13791)

### asyncio

- **[asyncio] [bug]**

  anyio에서 취소된 태스크에 자주 발생하지만 그럼에도 연결은 성공적으로 종료되는 `asyncio.CancelledError`를 이제 연결 풀이 ERROR가 아닌 DEBUG 수준으로 로깅합니다.

  참고: [#13772](https://www.sqlalchemy.org/trac/ticket/13772)

### postgresql

- **[postgresql] [bug]**

  [`TSQUERY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TSQUERY "sqlalchemy.dialects.postgresql.TSQUERY")와 [`REGCONFIG`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.REGCONFIG "sqlalchemy.dialects.postgresql.REGCONFIG") 타입이 PostgreSQL 방언에서 제공되는데도, `tsquery` 또는 `regconfig` 타입의 PostgreSQL 열을 리플렉션하면 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")을 반환하고 경고를 내보내던 문제를 수정했습니다. 이제 이 타입들은 [`TSVECTOR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.TSVECTOR "sqlalchemy.dialects.postgresql.TSVECTOR")와 같은 방식으로 리플렉션을 위해 매핑됩니다. Lushiyao5님이 풀 리퀘스트를 제공했습니다.

  참고: [#13762](https://www.sqlalchemy.org/trac/ticket/13762)

## 2.0.57

릴리스: November 3, 2026

### general

- **[general] [change]**

  이제 소스 배포판과 모든 휠을 포함하여 릴리스를 위해 PyPI에 게시되는 모든 파일은 SQLAlchemy의 GitHub Actions 워크플로에서 PyPI의 신뢰할 수 있는 게시(trusted publishing) 메커니즘을 사용해 업로드되고 [**PEP 740**](https://peps.python.org/pep-0740/) 증명을 포함하므로, 릴리스의 모든 파일이 출처 정보를 가집니다. 이전에는 소스 배포판과 일부 휠이 증명 없이 업로드되어, PyPI가 최근 릴리스에 대해 출처 경고를 표시했습니다.

  참고: [#13759](https://www.sqlalchemy.org/trac/ticket/13759)

## 2.0.56

릴리스: November 3, 2026

### orm

- **[orm] [bug]**

  동일성 맵(identity map)에 있는 만료된 객체를 동일한 기본 키를 가진 새로 플러시된 객체로 교체하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 플러시가, 오로지 “Identity map already had an identity” 경고를 내보낼지 판단하기 위해 만료된 객체를 새로 고치는 SELECT를 내보내던 문제를 수정했습니다. 이는 트랜잭션 안에서 로드된 행이 롤백되고 그 기본 키 값이 이후 재사용될 때 발생할 수 있었으며, 그 로드 중에 만료된 객체가 가비지 컬렉션되면 `AttributeError`로 이어질 수 있었습니다. 이제 이 검사는 SQL을 내보내지 않으며, 이런 방식으로 교체된 만료된 객체 때문에 더 이상 경고를 내보내지 않습니다.

  참고: [#13711](https://www.sqlalchemy.org/trac/ticket/13711)
- **[orm] [bug]**

  서로 다른 서브클래스에 대한 두 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소처럼, 서로 다른 클래스의 대상을 사용해 동일한 관계를 따라 둘 이상의 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 로더 옵션을 적용하면 이제 유용한 정보를 담은 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생합니다. 이전에는 컴파일 중에 메시지 없는 `AssertionError`로 실패했습니다. 각 대상이 기본 테이블의 자체 별칭 복사본을 가져오므로 이 옵션들은 조합할 수 없습니다. 하나의 관계를 따라 여러 서브클래스를 로드하려면 모든 대상 클래스를 포함하는 단일 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 객체를 사용해야 합니다.

  참고: [#13751](https://www.sqlalchemy.org/trac/ticket/13751)
- **[orm] [bug]**

  바깥쪽 문이 컴파일된 캐시에서 조회될 때, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")로 관계에 적용한 조건이 관계의 조인 조건에 대해 괄호로 묶이지 않아, [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")로 구성된 조건이 `a = ? AND b = ? OR c = ?`로 렌더링되던 문제를 수정했습니다. [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")의 경우 이로 인해 다른 부모에 속한 행이 컬렉션에 로드될 수 있었습니다. 이 문제는 보통 다중 스레드 애플리케이션에서 경쟁 조건으로 나타났지만, 문이 실행되는 순서에 따라 단일 스레드 안에서도 발생할 수 있었습니다.

  참고: [#13753](https://www.sqlalchemy.org/trac/ticket/13753)

### orm extensions

- **[bug] [orm extensions]**

  [대안적 클래스 계측](../orm/extensions/instrumentation.md#instrumentation-toplevel) 확장에서 서로 다른 계측 구현을 사용할 때 `typing.Generic`을 상속하는 관련 없는 클래스들이 잘못 `TypeError`를 발생시킬 수 있던 문제를 수정했습니다. TomasCaruso10님이 풀 리퀘스트를 제공했습니다.

  참고: [#13680](https://www.sqlalchemy.org/trac/ticket/13680)

### engine

- **[engine] [bug]**

  미리 실행되는 SQL 표현식 열 기본값처럼 주 문과 별도로 실행되는 “부수” 문의 바인드 매개변수를 로깅할 때 [`create_engine.hide_parameters`](../core/engines.md#sqlalchemy.create_engine.params.hide_parameters "sqlalchemy.create_engine") 매개변수가 지켜지지 않아 매개변수 값이 평문으로 로그에 기록되던 문제를 수정했습니다. 이제 이러한 매개변수는 주 문의 매개변수와 같은 방식으로 숨겨집니다.

  참고: [#13724](https://www.sqlalchemy.org/trac/ticket/13724)
- **[engine] [bug]**

  [`ConnectionEvents.before_execute()`](../core/events.md#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute")처럼 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 클래스 자체에 설정된 이벤트 리스너가, 연결된 이벤트 리스너가 없는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 얻은 연결에 대해 호출되지 않던 문제를 수정했습니다.

  참고: [#13743](https://www.sqlalchemy.org/trac/ticket/13743)
- **[engine] [bug]**

  제너레이터나 다른 일회용 이터러블을 전달하면 이터러블이 내부에서 두 번 소비되어 [`URL.difference_update_query()`](../core/engines.md#sqlalchemy.engine.URL.difference_update_query "sqlalchemy.engine.URL.difference_update_query")가 매개변수를 전혀 제거하지 않던 문제를 수정했습니다. Huang-404-Q님이 풀 리퀘스트를 제공했습니다.

  참고: [#13757](https://www.sqlalchemy.org/trac/ticket/13757)

### sql

- **[sql] [bug]**

  DML 구성 요소 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert"), [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update"), [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")와 관련된 캐시 키 생성 문제를 수정했습니다. [`Insert.from_select.include_defaults`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select.params.include_defaults "sqlalchemy.sql.expression.Insert.from_select"), [`UpdateBase.return_defaults()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 및 [`UpdateBase.return_defaults.supplemental_cols`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults.params.supplemental_cols "sqlalchemy.sql.expression.UpdateBase.return_defaults") 매개변수/어트리뷰트가 이제 캐시 키의 일부로 간주됩니다.

  참고: [#13686](https://www.sqlalchemy.org/trac/ticket/13686), [#13687](https://www.sqlalchemy.org/trac/ticket/13687)
- **[sql] [bug]**

  IN 표현식의 매개변수처럼 “확장(expanding)” 매개변수에 대해 문 실행 시점에 생성되는 개별 바인드 매개변수가 같은 문에 있는 다른 바인드 매개변수와 동일한 이름을 가질 수 있어, 다른 매개변수의 값이 IN 목록의 요소 값으로 조용히 바뀌던 문제를 수정했습니다. 이제 이 시나리오에서 이름이 서로 구별되도록 처리됩니다.

  참고: [#13695](https://www.sqlalchemy.org/trac/ticket/13695)
- **[sql] [bug] [oracle] [postgresql]**

  [`ForeignKeyConstraint.ondelete`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.ondelete "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKeyConstraint.onupdate`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.onupdate "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKeyConstraint.initially`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.initially "sqlalchemy.schema.ForeignKeyConstraint") 및 [`ForeignKeyConstraint.match`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.match "sqlalchemy.schema.ForeignKeyConstraint") 매개변수가 받는 키워드 구문에 적용되는 유효성 검사를 모든 백엔드에 일관되게 적용되도록 재작업했습니다. 이전에는 일부 구문이 고정된 키워드 목록과 대조되어 백엔드별 구문이 거부되었고, 모든 백엔드의 `MATCH`, Oracle 방언의 `ON DELETE`, PostgreSQL이 `SET NULL` / `SET DEFAULT`에 허용하는 열 목록을 포함한 다른 구문은 전혀 검사되지 않아 임의의 텍스트가 DDL에 렌더링될 수 있었습니다. 이제 이 구문들은 임의의 SQL 키워드 시퀀스로 허용되고 키워드가 유효한지는 데이터베이스가 판단하도록 맡기며, 구두점이나 따옴표 같은 다른 문자가 포함된 구문에는 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. PostgreSQL에서 `SET NULL` / `SET DEFAULT`의 열 목록은 일반 또는 큰따옴표로 묶인 열 이름의 쉼표로 구분된 목록으로 허용됩니다. basavaraj-sm05님이 풀 리퀘스트를 제공했습니다.

  참고: [#13727](https://www.sqlalchemy.org/trac/ticket/13727)

### asyncio

- **[asyncio] [bug]**

  [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에서 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique") 또는 [`AsyncResult.columns()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.columns "sqlalchemy.ext.asyncio.AsyncResult.columns")를 호출해도 이후의 [`AsyncResult.scalars()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.scalars "sqlalchemy.ext.asyncio.AsyncResult.scalars") 또는 [`AsyncResult.mappings()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.mappings "sqlalchemy.ext.asyncio.AsyncResult.mappings") 호출에 아무런 영향을 주지 않던 문제를 수정했습니다. 결과로 만들어지는 [`AsyncScalarResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult") 또는 [`AsyncMappingResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult")가 그러한 수정이 포함되지 않은 내부의 동기 결과로부터 만들어졌기 때문입니다. 이제 중복 제거 필터링과 열 선택이 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 및 [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings")에서와 같은 방식으로 이어집니다. 이를 통해 무엇보다도 컬렉션에 대한 조인 즉시 로딩과 함께 [`AsyncSession.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream")을 사용한 다음 `.unique().scalars()`를 호출할 수 있습니다. 이전에는 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")를 호출해야 한다는 오류가 발생했습니다.

  참고: [#13688](https://www.sqlalchemy.org/trac/ticket/13688)
- **[asyncio] [bug]**

  [`AsyncResult.freeze()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.freeze "sqlalchemy.ext.asyncio.AsyncResult.freeze") 메서드가 결과에서 행을 가져오지 못해, Core 결과의 경우 호출하면 `TypeError`를 발생시키는 [`FrozenResult`](../core/connections.md#sqlalchemy.engine.FrozenResult "sqlalchemy.engine.FrozenResult")를 생성하고, 행마다 단일 엔티티를 반환하는 ORM 결과의 경우 즉시 `AttributeError`를 발생시키던 문제를 수정했습니다. 이제 이 메서드는 동기 [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드와 같은 방식으로 [`AsyncResult.unique()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.unique "sqlalchemy.ext.asyncio.AsyncResult.unique")와 [`AsyncResult.columns()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.columns "sqlalchemy.ext.asyncio.AsyncResult.columns")를 따르면서 비동기 커서에서 모든 행을 완전히 가져옵니다.

  참고: [#13689](https://www.sqlalchemy.org/trac/ticket/13689)
- **[asyncio] [bug]**

  [`AsyncConnection.close()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.close "sqlalchemy.ext.asyncio.AsyncConnection.close")가 받은 취소가 제대로 처리되지 않아, 이후 풀에서 체크아웃되는 연결을 방해할 수 있는 일관되지 않은 상태로 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 남던 [#12710](https://www.sqlalchemy.org/trac/ticket/12710)으로 인한 회귀를 수정했습니다. 이제 이 경우 연결이 완전히 닫힙니다.

  참고: [#13699](https://www.sqlalchemy.org/trac/ticket/13699)
- **[asyncio] [bug]**

  Python 3.11에서 태스크가 취소된 것과 같은 이벤트 루프 반복에서 연결이 풀로 반환되면, [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")에서 연결을 기다리는 태스크에 전달된 asyncio 취소가 유실되던 문제를 수정했습니다. 태스크는 연결을 받고 취소되지 않은 것처럼 계속 실행되었습니다. 이는 Python 3.12에서 수정된 `asyncio.wait_for()`의 알려진 문제 때문이었습니다. 이제 Python 3.11에서 풀은 연결을 기다릴 때 `asyncio.wait_for()` 대신 `asyncio.timeout()`을 사용합니다. `asyncio.timeout()`을 사용할 수 없는 Python 3.10 및 이전 버전에서는 이 문제가 남아 있습니다.

  참고: [#13749](https://www.sqlalchemy.org/trac/ticket/13749)

### mysql

- **[mysql] [bug]**

  [`ENUM`](../dialects/mysql.md#sqlalchemy.dialects.mysql.ENUM "sqlalchemy.dialects.mysql.ENUM") 또는 [`SET`](../dialects/mysql.md#sqlalchemy.dialects.mysql.SET "sqlalchemy.dialects.mysql.SET") 타입의 값에 있는 백슬래시가 DDL에 렌더링될 때 이스케이프되지 않아, MySQL의 기본 `sql_mode`에서 잘못된 값이나 잘못된 형식의 문으로 이어지던 문제를 수정했습니다. 이제 `NO_BACKSLASH_ESCAPES`가 적용되어 있지 않는 한, 백슬래시는 다른 문자열 리터럴과 같은 방식으로 이스케이프됩니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  참고: [#13466](https://www.sqlalchemy.org/trac/ticket/13466)

### mssql

- **[mssql] [bug] [reflection]**

  `#tmp` 같은 SQL Server 로컬 임시 테이블의 리플렉션은 이제 여러 세션에 같은 이름의 테이블이 동시에 존재하는 경우를 지원하며, 각 세션은 자신의 테이블을 리플렉션합니다. 이전에는 조회를 현재 세션으로 제한하는 역할을 하는 `object_id()` 함수를 사용하지 않고 테이블을 찾았으므로, 다른 세션에 있는 같은 이름의 테이블이 리플렉션을 방해했습니다. 이 변경은 다른 세션이 트랜잭션 안에서 비슷한 이름의 임시 테이블을 생성하는 동안 임시 테이블을 리플렉션할 때 발생할 수 있던 블로킹과 교착 상태도 제거합니다.

  참고: [#13754](https://www.sqlalchemy.org/trac/ticket/13754)

## 2.0.55

릴리스: October 16, 2026

### orm

- **[orm] [bug]**

  Annotated Declarative에서 정의되지 않은 심볼을 지정하고 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")로 감싸지 않은 어노테이션이, `from __future__ import annotations`가 적용되지 않은 Python 3.14에서 실행될 때 예상되는 [`MappedAnnotationError`](../orm/exceptions.md#sqlalchemy.orm.exc.MappedAnnotationError "sqlalchemy.orm.exc.MappedAnnotationError") 대신 `TypeError`를 발생시키던 문제를 수정했습니다. [**PEP 649**](https://peps.python.org/pep-0649/)에서는 이러한 어노테이션이 문자열이 아니라 `ForwardRef`로 전달되는데, 해석할 수 없는 어노테이션이 매핑을 의도한 것인지 판단하는 검사가 이 형태를 수용하지 못했습니다.

  참고: [#13602](https://www.sqlalchemy.org/trac/ticket/13602)
- **[orm] [bug] [regression]**

  버전 2.0.36의 [#11917](https://www.sqlalchemy.org/trac/ticket/11917)로 인한 회귀를 수정했습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있는 둘 이상의 객체와 일치하는 WHERE 조건을 사용하는 ORM 지원 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")가, 서버 측 onupdate 열과 SQL 표현식으로 SET된 열을 일치하는 객체 중 하나에서만 만료시켜, 나머지 객체에는 해당 어트리뷰트의 오래된 값이 남았습니다. 이제 일치하는 모든 객체에서 이 열들이 만료됩니다.

  참고: [#13675](https://www.sqlalchemy.org/trac/ticket/13675)

### orm extensions

- **[bug] [orm extensions]**

  [변경 추적](../orm/extensions/mutable.md#mutable-toplevel) 확장에서 [`MutableDict`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 제자리 `|=` 연산자와 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 제자리 `*=` 연산자가 변경 이벤트를 내보내지 않아, 수정이 감지되지 않고 다음 플러시에서 저장되지 않던 문제를 수정했습니다. 이제 이 연산자들은 [`MutableSet`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")의 제자리 집합 연산자 및 [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 `+=` 연산자와 같은 방식으로 [`Mutable.changed()`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable.changed "sqlalchemy.ext.mutable.Mutable.changed")를 호출합니다.

  참고: [#13643](https://www.sqlalchemy.org/trac/ticket/13643)

### engine

- **[engine] [bug] [regression]**

  행을 반환하지 않는 컴파일된 문에 사용된 DBAPI 커서가 실행 후 닫히지 않고 가비지 컬렉션될 때 해제되도록 방치되던 1.4 시리즈의 회귀를 수정했습니다. 이러한 문에는 [`CreateTable`](../core/ddl.md#sqlalchemy.schema.CreateTable "sqlalchemy.schema.CreateTable") 및 [`DropTable`](../core/ddl.md#sqlalchemy.schema.DropTable "sqlalchemy.schema.DropTable") 같은 DDL 구성 요소와 [`Connection.begin_nested()`](../core/connections.md#sqlalchemy.engine.Connection.begin_nested "sqlalchemy.engine.Connection.begin_nested")가 내보내는 SAVEPOINT, ROLLBACK TO SAVEPOINT, RELEASE SAVEPOINT 문이 포함됩니다. 이제 커서는 1.3에서 그랬고 INSERT, UPDATE, DELETE, [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 문에서 이미 그러한 것처럼 즉시 닫힙니다.

  참고: [#13640](https://www.sqlalchemy.org/trac/ticket/13640)
- **[engine] [bug]**

  [`Connection.execution_options.logging_token`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options") 옵션에서, 새로 체크아웃된 연결, 옵션이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 수준에서 설정된 경우, 토큰을 두 번 이상 `None`으로 재설정한 경우처럼 해당 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 로깅 토큰이 아직 설정되지 않은 상태에서 값을 `None`이나 다른 거짓 값으로 설정하면 `AttributeError`가 발생하던 문제를 수정했습니다. 이 회귀는 2.0.30에서 [#11210](https://www.sqlalchemy.org/trac/ticket/11210)의 일부로 도입되었습니다.

  참고: [#13641](https://www.sqlalchemy.org/trac/ticket/13641)

### sql

- **[sql] [performance]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스의 “비교기 팩토리” 메서드에 인스턴스 수준 캐싱을 추가했습니다. 이 어트리뷰트는 대부분의 SQL 비교 연산에서 사용되며, 호출될 때마다 즉석에서 새 클래스를 생성하고 있었습니다. [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 자체의 피클링을 계속 허용하면서 이 클래스를 캐시할 수 있도록 특별한 조치를 취했습니다.

  참고: [#13617](https://www.sqlalchemy.org/trac/ticket/13617)
- **[sql] [bug]**

  [#12302](https://www.sqlalchemy.org/trac/ticket/12302)의 일부로 수정된 것과 관련된 추가 경쟁 조건을 수정했습니다. 새로 생성된 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 또는 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")의 [`FromClause.primary_key`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.primary_key "sqlalchemy.sql.expression.FromClause.primary_key") 또는 [`FromClause.foreign_keys`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.foreign_keys "sqlalchemy.sql.expression.FromClause.foreign_keys") 컬렉션에 동시에 접근할 때 다른 스레드가 이 컬렉션을 생성하는 중이면 `AssertionError`가 발생할 수 있었습니다.

  참고: [#12302](https://www.sqlalchemy.org/trac/ticket/12302)
- **[sql] [bug]**

  `%(name)s`처럼 `pyformat` 바인드 매개변수와 비슷한 SQL 문 안의 리터럴 텍스트가 `qmark`, `format`, `numeric`, `numeric_dollar` 같은 위치 기반 paramstyle을 사용하는 방언용으로 컴파일될 때 바인드 매개변수 자리 표시자로 다시 작성되던 문제를 수정했습니다. 이는 `literal_binds` 컴파일러 옵션으로 렌더링된 문자열 값과 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 또는 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소 안의 리터럴 텍스트에서 발생하여, 조용히 다른 값과 비교하는 SQL 문으로 이어지거나 numeric paramstyle에서 `KeyError`를 발생시켰습니다. 이는 위치 기반 paramstyle의 문을 먼저 이름 있는 매개변수로 컴파일한 다음 위치 기반 자리 표시자로 변환하도록 한 2.0 시리즈의 변경으로 인한 회귀였습니다.

  참고: [#13609](https://www.sqlalchemy.org/trac/ticket/13609)
- **[sql] [bug]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구성 요소 안의 바인드 매개변수 렌더링은 더 이상 `$` 문자를 바인드 매개변수 이름의 일부로 간주하지 않으며, 이는 구성 요소가 생성될 때 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 자체가 이미 수행하는 파싱과 일치합니다. 이전에는 `:foo$bar` 같은 문자열이 `foo$bar`라는 이름의 단일 바인드 매개변수로 렌더링되었으며, 이 매개변수에는 값을 전달할 수 없어 실행하면 실패했습니다. 이제 이 문자열은 바인드 매개변수 `foo`와 그 뒤의 리터럴 텍스트 `$bar`로 렌더링됩니다. 또한 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")는 문자열 `:this:that`의 `thi`나 문자열 `:val::int`의 `va`처럼 바로 뒤에 콜론이 오는 이름에서 더 이상 가짜 바인드 매개변수를 설정하지 않습니다. 이러한 문자열은 바인드 매개변수로 렌더링되지 않으며, 이제 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")는 이를 판단하는 데 컴파일러와 동일한 파싱을 사용합니다.

  참고: [#13609](https://www.sqlalchemy.org/trac/ticket/13609)
- **[sql] [bug]**

  [`UpdateBase.return_defaults()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults")의 [`UpdateBase.return_defaults.supplemental_cols`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults.params.supplemental_cols "sqlalchemy.sql.expression.UpdateBase.return_defaults") 매개변수가 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 또는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소의 캐시 키에 포함되지 않아, 이 매개변수를 사용하는 문이 이를 사용하지 않거나 다른 보충 열을 사용하는 그 외에는 동일한 문과 캐시된 컴파일 형태를 공유하던 문제를 수정했습니다. 이로 인해 어떤 형태의 문이 먼저 컴파일되었는지에 따라 보충 RETURNING 행이 누락되거나 잘못되었습니다.

### schema

- **[schema] [bug]**

  `postgresql_not_valid`처럼 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 또는 [`CheckConstraint`](../core/constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")에 설정된 방언별 키워드 인수가 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 생성하는 제약 조건의 복사본으로 전달되지 않아, 복사된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 이 옵션 없이 DDL을 생성하던 문제를 수정했습니다. [#5276](https://www.sqlalchemy.org/trac/ticket/5276)의 수정은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")에 대해서만 이 동작을 확립했습니다.

  참고: [#13677](https://www.sqlalchemy.org/trac/ticket/13677)

### asyncio

- **[asyncio] [bug]**

  [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이나 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 같은 asyncio 컨텍스트 관리자가 종료 시 닫히는 동안 태스크를 취소하면, 닫기가 백그라운드에서 계속되는 채로 태스크가 완료되던 문제를 수정했습니다. 종료 시 흔히 그러하듯 그 시점에 엔진을 폐기한 애플리케이션에서는, 이후 연결이 폐기된 풀로 반환되어 아무도 그 연결을 닫지 않았습니다. 이제 컨텍스트 관리자는 닫기가 완료될 때까지 기다린 다음 취소를 전파합니다.

  또한 풀로 반환될 때 연결이 재설정되는 동안 받은 취소나, 체크아웃 중 첫 번째 취소 후 풀이 정리하는 동안 받은 두 번째 취소로 인해 연결의 슬롯이 풀로 반환되지 못하던 연결 풀의 관련 문제도 수정했습니다. 이 때문에 연결 객체가 가비지 컬렉션될 때까지, 후자의 경우에는 영구적으로 풀의 용량이 줄어들었습니다.

  참고: [#12710](https://www.sqlalchemy.org/trac/ticket/12710), [#13622](https://www.sqlalchemy.org/trac/ticket/13622)
- **[asyncio] [bug]**

  문이 실행되는 동안 받은 것과 같은 첫 번째 취소로 무효화된 asyncio 연결을 연결 풀이 닫는 동안 태스크가 두 번째로 취소되면, 닫힌 연결이 풀에 그대로 남아 다음 체크아웃에 제공되고 처음 사용할 때 실패하던 문제를 수정했습니다. 이제 풀은 닫기를 시도한 후에는 모든 경우에 연결을 버립니다. 이 상황은 태스크가 스코프를 벗어날 때까지 취소를 반복해서 전달하는 AnyIO 취소 스코프로 취소된 태스크에서 무조건 발생합니다.

  참고: [#13673](https://www.sqlalchemy.org/trac/ticket/13673)
- **[asyncio] [bug]**

  [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 이벤트 핸들러 안에서 발생한 예외로 고립된 연결을 풀이 닫는 동안 전달된 asyncio 취소가 억제되고 그 자리에 원래 예외가 발생하던 [#13548](https://www.sqlalchemy.org/trac/ticket/13548)로 인한 회귀를 수정했습니다. 그 결과 태스크는 취소된 상태로 끝나지 않았고, 재시도하기 위해 일반 예외를 포착하는 코드는 취소된 후에도 계속 실행되었습니다. 이제 `CancelledError`가 전파됩니다.

  이 변경의 일부로, 그 밖의 다양한 취소 시나리오도 찾아내어 수정했습니다.

  참고: [#13678](https://www.sqlalchemy.org/trac/ticket/13678)

### postgresql

- **[postgresql] [bug] [reflection]**

  PostgreSQL 리플렉션에서 복합 기본 키나 고유 제약 조건이 일부 열이 누락된 채 리플렉션되고 그 열들이 대신 `postgresql_include` 열로 보고되어, 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 기본 키가 잘못될 수 있던 문제를 수정했습니다. 외래 키와 체크 제약 조건이 두 번 이상 리플렉션될 수도 있었습니다. 이 문제는 `pg_upgrade`를 사용해 업그레이드된 데이터베이스처럼 다른 객체에 주석이 있는 데이터베이스에서 발생할 수 있었습니다. 패치를 제공한 공로는 Kirill Kozahenko님에게 있습니다.

  참고: [#13615](https://www.sqlalchemy.org/trac/ticket/13615)
- **[postgresql] [bug]**

  `TypeEngine.copy()`나 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용하거나 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")을 참조하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 declarative 믹스인에 배치할 때처럼 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 데이터 타입을 복사하면, [`DOMAIN.collation`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.collation "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.default`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.default "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.constraint_name`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.constraint_name "sqlalchemy.dialects.postgresql.DOMAIN"), [`DOMAIN.not_null`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.not_null "sqlalchemy.dialects.postgresql.DOMAIN") 및 [`DOMAIN.check`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN.params.check "sqlalchemy.dialects.postgresql.DOMAIN") 매개변수가 누락되어, 복사된 타입에 대해 내보낸 `CREATE DOMAIN` 문에서 이 요소들이 빠지던 회귀를 수정했습니다. 이 회귀는 버전 2.0.42에서 도입되었습니다.

  또한 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")의 복사본은 이제 [`Enum.sort_key_function`](../core/type_basics.md#sqlalchemy.types.Enum.params.sort_key_function "sqlalchemy.types.Enum"), [`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 및 [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 매개변수를 유지하며, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 복사본은 이제 [`Enum.sort_key_function`](../core/type_basics.md#sqlalchemy.types.Enum.params.sort_key_function "sqlalchemy.types.Enum") 매개변수를 유지합니다. 이전에는 이들이 모두 기본값으로 재설정되었습니다.

  참고: [#13644](https://www.sqlalchemy.org/trac/ticket/13644)
- **[postgresql] [bug]**

  PostgreSQL 18 이상에서 `PERIOD` 키워드가 포함된 외래 키의 리플렉션이 실패하던 문제를 수정했습니다. 이 키워드를 사용하는 제약 조건은 현재 일반 외래 키로 리플렉션되며 `PERIOD` 지정은 버려집니다. `PERIOD` 지정 자체를 inspector 딕셔너리나 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 객체의 일부로 포함하는 것은 아직 지원되지 않지만 향후 릴리스에서 지원될 수 있습니다.

  참고: [#13664](https://www.sqlalchemy.org/trac/ticket/13664)

### mssql

- **[mssql] [bug]**

  SQL Server용 pyodbc 방언에서, [`DateTime.timezone`](../core/type_basics.md#sqlalchemy.types.DateTime.params.timezone "sqlalchemy.types.DateTime")이 설정된 [`DateTime`](../core/type_basics.md#sqlalchemy.types.DateTime "sqlalchemy.types.DateTime") 열이나 [`DATETIMEOFFSET`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DATETIMEOFFSET "sqlalchemy.dialects.mssql.DATETIMEOFFSET") 열로 전송된 시간대 인식 datetime 값이, 3.14 이전의 Python 버전에서 Linux 같은 일부 플랫폼의 경우 연도에 0을 채우지 않고 렌더링되어, 1000년 이전의 연도가 실패하거나 1년이 조용히 다른 날짜로 저장되던 문제를 수정했습니다. 이제 이 값은 `datetime.isoformat()`을 사용해 렌더링됩니다.

  참고: [#13610](https://www.sqlalchemy.org/trac/ticket/13610)
- **[mssql] [bug]**

  알려진 반환 타입이 없는 `NULLIF()` 같은 SQL 함수를 사용하는 경우처럼 제수의 타입이 숫자가 아닐 때, SQL Server에서 Python 실수 나눗셈 연산자 `/`가 제수의 소수 부분을 잘라내던 문제를 수정했습니다. 제수는 `CAST(... AS NUMERIC)`으로 렌더링되었는데, SQL Server에서 이는 스케일 0을 의미합니다. 이제 제수는 SQLite 방언에서 사용하는 것과 같은 방식인 `(... + 0.0)`으로 렌더링되며, 이는 잘라내지 않고 값을 decimal로 승격합니다. James Guthrie님이 풀 리퀘스트를 제공했습니다.

  참고: [#13631](https://www.sqlalchemy.org/trac/ticket/13631)

## 2.0.54

릴리스: September 15, 2026

### platform

- **[platform] [change]**

  바이너리 휠은 더 이상 Python 3.7용으로 빌드되지 않습니다. 이제 PyPI는 파일 이름이 정규화된 프로젝트 이름으로 시작하지 않는 휠 파일을 거부하는데, Python 3.7에 설치할 수 있는 패키징 도구는 그러한 파일 이름을 생성하지 않습니다. 그 결과 SQLAlchemy 2.0.44가 Python 3.7 휠을 PyPI에 게시한 마지막 릴리스였으며, 2.0.45 이후 릴리스는 Python 3.7에서 소스 배포판으로만 사용할 수 있었습니다. 이제 Python 3.7용 휠 빌드가 제거되었습니다. Python 3.7은 2.0 시리즈에서 계속 지원됩니다.
- **[platform] [bug]**

  Cython 확장이 `freethreading_compatible` 지시문 없이 컴파일되어 GIL 없이 실행해도 안전하다고 스스로 선언하지 않던 문제를 수정했습니다. Python 3.13t나 3.14t 같은 프리 스레드 Python 인터프리터에서 SQLAlchemy를 임포트하면 인터프리터가 GIL을 다시 활성화하고 `RuntimeWarning`을 내보냈습니다. 이제 Python 3.13 이상용으로 빌드할 때 이 지시문이 설정되며, 프리 스레드 빌드에서 SQLAlchemy를 임포트해도 GIL이 활성화되지 않음을 확인하는 테스트가 추가되었습니다.

  참고: [#13592](https://www.sqlalchemy.org/trac/ticket/13592)

## 2.0.53

릴리스: September 14, 2026

### orm

- **[orm] [bug]**

  두 번째 쿼리를 내보내는 관계 로더, 즉 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 또는 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload")로 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression") 어트리뷰트를 로드할 때, 상관된 [`exists()`](../core/selectable.md#sqlalchemy.sql.expression.exists "sqlalchemy.sql.expression.exists")처럼 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 내장한 표현식을 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")에 전달하면, 그 외에는 동일한 문의 두 번째 이후 실행에서 어트리뷰트가 올바르게 채워지지 않던 문제를 수정했습니다.

  참고: [#13560](https://www.sqlalchemy.org/trac/ticket/13560)
- **[orm] [bug]**

  매핑된 클래스와 그 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 및 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가, 이들이 매핑된 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")가 폐기되고 참조가 해제된 후에도 가비지 컬렉션되지 않던 메모리 문제를 수정했습니다. 이 문제는 ORM 어노테이션이 있는 표현식에 대해 설정된 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 같은 구성 요소와 함께 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하는 매핑에서 발생했습니다.

  참고: [#13566](https://www.sqlalchemy.org/trac/ticket/13566)
- **[orm] [bug]**

  [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션을 사용할 때처럼 인스턴스 수준 지연 로더가 설정된 ORM 객체를 피클링하면, 그 객체 자체가 이전 직렬화에서 언피클된 것일 경우 로더에 추가 조건이 포함되어 있다는 가짜 경고를 내보내던 문제를 수정했습니다. 이는 multiprocessing을 사용할 때처럼 둘 이상의 직렬화 경계를 넘는 객체에서 발생했습니다.

  참고: [#13574](https://www.sqlalchemy.org/trac/ticket/13574)
- **[orm] [bug]**

  명시적 selectable을 전달하지 않고 기존 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소에 대해 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 호출하면, 기존 구성 요소의 selectable이 테이블이나 일반 서브쿼리가 아닌 경우 그 selectable을 무시하고 대신 매핑된 테이블의 별칭을 생성하여, 잘못된 결과나 동작하지 않는 쿼리로 이어지던 문제를 수정했습니다.

  여기에는 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 구성 요소에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")가 포함됩니다. 이전에는 다형성 selectable과 추가 매퍼를 버리고 기본 매핑 클래스의 별칭만 생성했습니다. 이제 새 구성 요소가 이를 유지하므로, 서브클래스 어트리뷰트에 대한 조건과 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")의 `innerjoin` 및 `selectable` 매개변수가 적용되며, 서브클래스 열이 미리 로드됩니다. 이제 이 구성 요소에 대해 렌더링되는 SQL에는 다형성 selectable이 포함됩니다.

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583), [#13584](https://www.sqlalchemy.org/trac/ticket/13584)
- **[orm] [bug]**

  익명으로 이름이 지정된 별칭을 포함하는 조인에 매핑된 엔티티에 대해 [`aliased.name`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased")과 [`aliased.flat`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased") 매개변수를 모두 지정하여 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하면, 조인의 각 요소에 대해 생성된 이름 안에 익명 이름 심볼이 포함되어 사용할 수 없는 SQL이 생성되던 문제를 수정했습니다. 이제 조인에서 익명으로 이름이 지정된 요소는 익명으로 별칭이 지정됩니다.

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583)

### engine

- **[engine] [bug] [asyncio] [pool]**

  [`Dialect.initialize()`](../core/internals.md#sqlalchemy.engine.Dialect.initialize "sqlalchemy.engine.Dialect.initialize")가 실행되는 위치인 [`PoolEvents.connect()`](../core/events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 또는 [`PoolEvents.first_connect()`](../core/events.md#sqlalchemy.events.PoolEvents.first_connect "sqlalchemy.events.PoolEvents.first_connect") 이벤트 핸들러 안에서 예외가 발생하면, DBAPI 연결이 열린 채 접근할 수 없는 상태로 남던 문제를 수정했습니다. 연결은 생성되었지만 이를 닫을 수 있는 어떤 것과도 아직 연결되지 않았으므로 풀로 반환되지도 닫히지도 않았습니다. 특히 asyncio 드라이버의 경우, 가비지 컬렉터는 이벤트 루프가 필요한 연결을 닫을 수 없으므로 프로세스가 살아 있는 동안 서버 측 세션이 누수될 수 있었습니다.

  참고: [#13548](https://www.sqlalchemy.org/trac/ticket/13548)

### sql

- **[sql] [bug]**

  그 자체가 [`CTE.alias()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.alias "sqlalchemy.sql.expression.CTE.alias")로 생성된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")에 대해 [`CTE.alias()`](../core/selectable.md#sqlalchemy.sql.expression.CTE.alias "sqlalchemy.sql.expression.CTE.alias")를 호출하면, 원본 CTE의 이름이 아니라 WITH 절에 존재하지 않는 중간 별칭의 이름을 참조하는 SQL이 렌더링되어 잘못된 SQL이 생성되던 문제를 수정했습니다.

  참고: [#13583](https://www.sqlalchemy.org/trac/ticket/13583)

### schema

- **[schema] [bug]**

  PostgreSQL 같은 백엔드에서 허용하는 `FOREIGN KEY (a, a) REFERENCES r (b, c)`처럼 동일한 원본 열을 두 번 이상 지정하는 외래 키 제약 조건이 있는 테이블을 리플렉션하면 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생하여 테이블 전체의 리플렉션이 실패하던 문제를 수정했습니다. [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")에는 이 형태를 나타내는 방법이 없으므로, 이제 이 제약 조건은 테이블에 존재하지 않는 열을 지정하는 제약 조건과 같은 방식으로 경고와 함께 건너뛰며, 테이블의 나머지 부분은 계속 리플렉션됩니다.

  SQLAlchemy 2.1 시리즈에는 경고나 건너뛰기 없이 중복된 원본 열이 있는 외래 키 제약 조건을 리플렉션하고 구성하는 완전한 지원이 추가되었다는 점에 유의하십시오.

  참고: [#13525](https://www.sqlalchemy.org/trac/ticket/13525)

### postgresql

- **[postgresql] [bug]**

  시스템 스키마를 제외하는 데 사용되는 쿼리가 `NOT LIKE 'pg_%'`에 의존하던 PostgreSQL용 [`Inspector.get_schema_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_schema_names "sqlalchemy.engine.reflection.Inspector.get_schema_names")의 버그를 수정했습니다. 이 식은 밑줄을 리터럴 문자가 아니라 SQL `LIKE` 와일드카드로 취급합니다. 이 때문에 `pgsql`이나 `pgstats`처럼 우연히 “pg” 뒤에 다른 문자가 이어지는 이름으로 시작하는 사용자 생성 스키마가 `pg_catalog` 같은 실제 시스템 스키마와 함께 조용히 제외되었습니다. Evan Rusackas님이 풀 리퀘스트를 제공했습니다.

  참고: [#13472](https://www.sqlalchemy.org/trac/ticket/13472)

### mysql

- **[mysql] [bug]**

  MySQL 및 MariaDB 방언의 CREATE TABLE DDL 문이 테이블 옵션을 결정적인 순서로 렌더링하도록 했습니다. 이전에는 Python 시드에 따라 순서가 바뀔 수 있었습니다.

  참고: [#13523](https://www.sqlalchemy.org/trac/ticket/13523)

### sqlite

- **[sqlite] [usecase] [reflection]**

  이전에 `NotImplementedError`를 발생시키던 `Inspector.get_table_options()`를 SQLite 방언에 구현했습니다. 이 메서드는 `WITHOUT ROWID` 및/또는 `STRICT` 키워드를 사용해 생성된 테이블에 대해 `sqlite_with_rowid`와 `sqlite_strict` 방언 옵션을 반환합니다. 그 결과 autoload를 사용해 리플렉션된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 [`Table.kwargs`](../core/metadata.md#sqlalchemy.schema.Table.kwargs "sqlalchemy.schema.Table.kwargs")에도 이제 이 키워드가 존재하므로, Alembic의 배치 마이그레이션 모드처럼 리플렉션된 형태에서 다시 생성되는 테이블은 이 키워드를 조용히 누락하지 않고 다시 렌더링합니다.

  참고: [#13543](https://www.sqlalchemy.org/trac/ticket/13543)
- **[sqlite] [bug] [reflection]**

  SQLite 리플렉션에서 `CONSTRAINT <name>` 절과 그 뒤의 키워드가 공백이 아닌 줄바꿈으로 구분된 경우, `PRIMARY KEY`, `UNIQUE` 또는 `FOREIGN KEY` 제약 조건의 이름이 `None`으로 리플렉션되던 문제를 수정했습니다. SQLite는 `CREATE TABLE` 문을 처음 입력된 그대로 저장하므로, 여러 줄에 걸쳐 직접 작성한 DDL로 생성된 테이블이 영향을 받았습니다. 제약 조건 이름과 외래 키 제약 조건의 `ON UPDATE` / `ON DELETE`, `DEFERRABLE`, `INITIALLY` 옵션을 복원하는 데 사용되는 정규 표현식은 이제 토큰 사이의 모든 공백 문자를 허용합니다.

  참고: [#13528](https://www.sqlalchemy.org/trac/ticket/13528)
- **[sqlite] [bug] [reflection]**

  SQLite `CREATE TABLE` 리플렉션 중에 `FOREIGN KEY` 제약 조건을 파싱하는 정규 표현식을 재작업하여, 참조되는 열 목록이 모호하지 않게 일치되도록 하고 지수적으로 늘어날 수 있는 백트래킹을 피했습니다. Javid Khan님이 풀 리퀘스트를 제공했습니다.

  참고: [#13530](https://www.sqlalchemy.org/trac/ticket/13530)

### mssql

- **[mssql] [bug] [reflection]**

  SQL Server 리플렉션에서 `TEXT`와 `NTEXT` 열이 각각 16과 8이라는 잘못된 길이로 리플렉션되던 문제를 수정했습니다. 이들은 길이가 없는 LOB 데이터 타입입니다. 이 값은 이러한 타입에 대해 문자 길이가 아니라 행 내부 LOB 포인터의 크기를 보고하는 `sys.columns.max_length` 열에서 온 것입니다. 이제 리플렉션된 `TEXT`와 [`NTEXT`](../dialects/mssql.md#sqlalchemy.dialects.mssql.NTEXT "sqlalchemy.dialects.mssql.NTEXT") 타입의 `length`는 `None`이므로, 리플렉션된 테이블을 다시 생성할 때 유효한 DDL을 내보냅니다. 이전에는 “Cannot specify a column width on data type text”로 실패했습니다. Sam Debruyn님이 풀 리퀘스트를 제공했습니다.

  참고: [#13451](https://www.sqlalchemy.org/trac/ticket/13451)

### oracle

- **[oracle] [usecase]**

  연결의 상태가 이벤트 루프를 벗어나 가비지 컬렉션되어야 하는 asyncio 환경에서 Oracle 데이터베이스 연결을 깔끔하게 종료할 수 있게 하는 oracledb의 새로운 `terminate()` 기능에 대한 지원을 추가했습니다. 이 기능은 oracledb 26.0.0 이상을 사용하면 자동으로 활성화됩니다.

  참고: [#13578](https://www.sqlalchemy.org/trac/ticket/13578)

### tests

- **[tests] [bug]**

  방언 리플렉션 테스트 `test_check_constraint_parenthesized_expressions()`가 리플렉션된 제약 조건을 소문자로 변환하지 않도록 변경했습니다. 이 변환은 일부 서드파티 방언이 리플렉션된 체크 제약 조건을 표현하는 방식을 방해합니다.

  참고: [#13521](https://www.sqlalchemy.org/trac/ticket/13521)

### misc

- **[bug] [installation]**

  이전에는 `LICENSE` 파일만 있던, 빌드된 휠에 포함되는 라이선스 파일 집합에 `AUTHORS` 파일을 추가했습니다. `LICENSE`의 본문은 저작권자 목록에 대해 `AUTHORS`를 참조하므로, 설치된 배포판을 검사하는 도구에서 이 참조가 해석되지 않았습니다.

  참고: [#13518](https://www.sqlalchemy.org/trac/ticket/13518)

## 2.0.52

릴리스: August 11, 2026

### platform

- **[platform] [bug]**

  완전한 호환성을 위한 최소한의 변경을 포함하여 Python 3.15 지원이 추가되고 테스트되었습니다.

  참고: [#13477](https://www.sqlalchemy.org/trac/ticket/13477)

### orm

- **[orm] [bug]**

  명시적으로, 또는 문이 암묵적으로 이를 선택하는 CTE 같은 구성 요소를 사용하여 `synchronize_session="fetch"`가 사용되는 ORM 지원 UPDATE 문에서 결과 열이 어긋나는 버그를 수정했습니다. `.returning()`이 반환하는 행의 열이 잘못된 키로 반환될 수 있었으며(예: `row[SomeClass.a]`가 다른 열의 값을 반환), 이 문제는 동시 워크로드에서 나타날 가능성이 가장 높았습니다. ORM DELETE 문은 영향을 받지 않았습니다.

  참고: [#13439](https://www.sqlalchemy.org/trac/ticket/13439)
- **[orm] [bug]**

  이전 플러시로 인해 롤백이 필요한 상태가 되어 트랜잭션을 시작할 수 없는 경우처럼 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings"), [`Session.bulk_update_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_update_mappings "sqlalchemy.orm.Session.bulk_update_mappings") 또는 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects") 호출이 실패하면, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 영구적으로 “flushing” 상태로 남을 수 있던 버그를 수정했습니다. [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")와 달리 대량 메서드는 내부 플러시 플래그를 재설정하는 `try`/`finally` 블록 밖에서 플래그를 설정하고 트랜잭션을 시작했으므로, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")도 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")도 플래그를 지우지 못했고, 이후의 모든 플러시가 `InvalidRequestError: Session is already flushing`을 발생시켰습니다. Hamody We님이 풀 리퀘스트를 제공했습니다.

  참고: [#13485](https://www.sqlalchemy.org/trac/ticket/13485)
- **[orm] [bug]**

  `"*"`를 사용한 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")나 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")처럼 와일드카드 토큰을 사용하는 로더 옵션으로 로드된 ORM 객체를 언피클할 때, 언피클하는 프로세스가 동일한 토큰을 사용하는 로더 경로를 아직 구성하지 않았으면 `KeyError` 또는 `IndexError`로 실패하던 문제를 수정했습니다. 이는 보통 `spawn`이나 `forkserver` multiprocessing 시작 방식을 사용하는 경우처럼 객체를 별도의 프로세스에서 언피클할 때 나타났으며, 후자는 Python 3.14부터 POSIX 플랫폼의 기본값이 되었습니다. 이제 이 토큰들의 내부 컬렉션이 미리 설정되므로 모든 프로세스에서 동일합니다.

  참고: [#13493](https://www.sqlalchemy.org/trac/ticket/13493)
- **[orm] [bug]**

  `Load(A).joinedload("bs.*")`처럼 `"*"`로 끝나는 문자열을 [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 전략 메서드에 전달하면, 로더 옵션에서 문자열 어트리뷰트 이름을 거부하는 검사를 우회하여 아무것도 일치하지 않는 로더 경로를 조용히 생성하던 문제를 수정했습니다. 이제 이러한 문자열은 다른 문자열 어트리뷰트 이름에 대해 제공되는 것과 같은 메시지와 함께 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")를 발생시킵니다. `Load(A).lazyload("*")`에서와 같은 단독 와일드카드 `"*"`는 계속 허용됩니다.

  참고: [#13493](https://www.sqlalchemy.org/trac/ticket/13493)
- **[orm] [bug]**

  이전에는 `.mapper` 어트리뷰트가 없다는 이해하기 어려운 `AttributeError`로 실패하던, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") / [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 구성 요소에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 호출이 이제 SQLAlchemy 2.1에서는 예외를 발생시키고, SQLAlchemy 2.0에서는 대신 구성 요소를 서브쿼리로 강제 변환하면서 사용 중단 경고를 내보냅니다. 이는 SELECT에서 FROM으로의 다른 유사한 암묵적 강제 변환의 동작과 일치합니다. Rens Groothuijsen님이 풀 리퀘스트를 제공했습니다.

  참고: [#6274](https://www.sqlalchemy.org/trac/ticket/6274)

### orm declarative

- **[bug] [orm declarative]**

  `Annotated[SomeTypeAlias, mapped_column()]`처럼 [**PEP 695**](https://peps.python.org/pep-0695/) `type` 별칭을 감싸는 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated`를 사용하면 `AttributeError: __value__`로 비정상 종료되던 문제를 수정했습니다. `Annotated.__origin__`이 `Annotated` 자체가 아니라 첫 번째 타입 인수를 반환하는 특이점 때문에, 내부 `is_pep695()` 검사가 `Annotated` 타입을 PEP 695 타입 별칭으로 잘못 식별했습니다.

  참고: [#13386](https://www.sqlalchemy.org/trac/ticket/13386)

### sql

- **[sql] [bug]**

  문이 [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")의 PostgreSQL 전용 표현식 인수를 사용할 때 [`Select.get_final_froms()`](../core/selectable.md#sqlalchemy.sql.expression.Select.get_final_froms "sqlalchemy.sql.expression.Select.get_final_froms")가 사용 중단 경고를 내보내던 문제를 수정했습니다. PostgreSQL 방언을 명시적으로 사용하지 않고 이러한 문을 문자열화할 때도 동일한 가짜 경고를 내보냈습니다. 이 수정으로 1.4 시대의 이 경고가 2.0과 2.1 모두에서 억제됩니다.

  SQLAlchemy 2.1에서는 [`Select.distinct()`](../core/selectable.md#sqlalchemy.sql.expression.Select.distinct "sqlalchemy.sql.expression.Select.distinct")에 표현식을 전달하는 것이 전반적으로 사용 중단되었으며, 새로운 PostgreSQL 전용 구성 요소로 대체되었다는 점에 유의하십시오([#12342](https://www.sqlalchemy.org/trac/ticket/12342) 참조).

  참고: [#13396](https://www.sqlalchemy.org/trac/ticket/13396)
- **[sql] [bug]**

  DBAPI가 네이티브 decimal 객체를 지원하지 않을 때(즉, `dialect.supports_native_decimal`이 `False`일 때) [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")에서 [`Numeric.decimal_return_scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.decimal_return_scale "sqlalchemy.types.Numeric") 매개변수가 무시되던 문제를 수정했습니다. 이 경로에서 결과 처리기는 [`Numeric.decimal_return_scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.decimal_return_scale "sqlalchemy.types.Numeric")을 완전히 우회하고 [`Numeric.scale`](../core/type_basics.md#sqlalchemy.types.Numeric.params.scale "sqlalchemy.types.Numeric")에서 직접 변환 스케일을 계산하고 있었습니다. 이제 동작은 이미 올바른 `_effective_decimal_return_scale` 프로퍼티를 사용하던 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")와 일치합니다. Kadir Can Ozden님이 풀 리퀘스트를 제공했습니다.

  참고: [#13424](https://www.sqlalchemy.org/trac/ticket/13424)
- **[sql] [bug]**

  문자열 입력이 적절히 거부되거나 올바르게 이스케이프되는지 확인하기 위해, 모든 데이터 타입과 방언에 걸쳐 리터럴 실행 처리기를 실행하는 감사를 테스트 스위트에 추가했습니다. 리터럴 실행 처리기는 명시적 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 객체와 함께 [`bindparam.literal_execute`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.literal_execute "sqlalchemy.sql.expression.bindparam") 매개변수를 사용할 때 호출되며, DBAPI 네이티브 바인드 처리를 재정의하여 값을 문에 인라인으로 렌더링합니다. 업데이트된 데이터 타입에는 이제 올바르게 이스케이프하는, 최초에 보고된 SQL Server `Uuid` / `UNIQUEIDENTIFIER` 렌더링, 현재 PostgreSQL 전용인 [`JSONPATH`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONPATH "sqlalchemy.dialects.postgresql.JSONPATH") 타입, 그리고 이제 값을 숫자로 강제 변환하고 숫자가 아닌 입력을 거부하는 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 및 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 기반의 숫자 타입 계열 전체가 포함됩니다. 문제를 찾는 데 도움을 주신 Javid Khan님께 감사드립니다.

  참고: [#13448](https://www.sqlalchemy.org/trac/ticket/13448)

### schema

- **[schema] [bug]**

  [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")가 열 기본값 및 on-update 객체를 재사용하여, 원본 열의 기본값이 복사된 열을 참조하게 되던 문제를 수정했습니다. 이제 시퀀스를 포함한 기본값 생성기와 서버 측 기본값이 복사되며, 각각의 열 및 메타데이터 컬렉션과 연결된 상태로 유지됩니다. 이 객체들을 검사하던 애플리케이션은 이제 원본 테이블이 소유한 객체 대신 복사된 테이블의 별개 기본값을 보게 됩니다. Goutam Adwant님이 풀 리퀘스트를 제공했습니다.

  참고: [#13481](https://www.sqlalchemy.org/trac/ticket/13481)

### postgresql

- **[postgresql] [bug] [reflection]**

  `(x IS NULL OR y IS NULL) AND (x IS NULL OR y IS NULL)`처럼 괄호로 묶인 여러 하위 표현식으로 이루어진 표현식에서 맨 앞과 맨 뒤의 괄호가 잘못 제거되어, 괄호 짝이 맞지 않고 구문상 유효하지 않은 표현식이 리플렉션되던 PostgreSQL CHECK 제약 조건의 리플렉션을 수정했습니다. Shaurya Singh님이 풀 리퀘스트를 제공했습니다.

  참고: [#13157](https://www.sqlalchemy.org/trac/ticket/13157)
- **[postgresql] [bug]**

  `schema_translate_map`이나 명시적 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 통해 제공된 것처럼 시퀀스, 테이블 또는 스키마 이름에 작은따옴표가 있으면 PostgreSQL 방언에서 잘못된 형식의 `nextval()` 문이 만들어질 수 있던 버그를 수정했습니다. 이제 따옴표가 올바르게 이스케이프됩니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  참고: [#13429](https://www.sqlalchemy.org/trac/ticket/13429)

### sqlite

- **[sqlite] [bug]**

  SQLite `CREATE TABLE` 리플렉션 중에 인라인 `UNIQUE` 열 제약 조건을 감지하는 정규 표현식을 재작업하여, 열의 타입과 그 뒤의 절을 구분하는 공백 문자가 모호하지 않게 일치되도록 했습니다. 이전 패턴에는 각각 공백 문자를 소비할 수 있는 겹치는 수량자가 세 개 있어, 저장된 스키마에 긴 공백이 있는 열 정의가 있으면 [`Inspector.get_unique_constraints()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_unique_constraints "sqlalchemy.engine.reflection.Inspector.get_unique_constraints")가 반환되기 전에 백트래킹에 세제곱 시간을 소비했습니다. Javid Khan님이 수정을 제공했습니다.

  참고: [#13419](https://www.sqlalchemy.org/trac/ticket/13419)

### mssql

- **[mssql] [bug]**

  pyodbc 커넥터(및 2.1의 mssql-python 커넥터)에서 ODBC 연결 문자열의 구성을 엄격하게 하여, 드라이버 이름, 그대로 전달되는 연결 매개변수의 이름, `}`가 포함된 값이 중괄호로 인용되도록 했습니다. 이전에는 드라이버 이름이나 그대로 전달되는 값의 `}`, 또는 그대로 전달되는 매개변수 이름의 `;`가 둘러싼 토큰을 일찍 닫아, 문자열의 나머지 부분이 추가 연결 어트리뷰트로 해석될 수 있었습니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  참고: [#13380](https://www.sqlalchemy.org/trac/ticket/13380)

### tests

- **[tests] [bug]**

  `self`를 사용하는 인스턴스 메서드로 정의되어 있던 클래스 범위 pytest 픽스처를 수정했습니다. 이 방식은 pytest 9.1부터 사용 중단되었으며 pytest 10에서 제거될 예정입니다. 이제 픽스처는 호환성용 `@classmethod` 데코레이터로 데코레이트되며 첫 번째 매개변수로 `cls`를 사용합니다.

  참고: [#13392](https://www.sqlalchemy.org/trac/ticket/13392)

## 2.0.51

릴리스: June 15, 2026

### orm

- **[orm] [bug]**

  [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 및 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")와 결합한 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")가 추가 필터 조건을 조용히 누락하여, 필터와 일치하는 객체만이 아니라 모든 관련 객체가 로드되던 문제를 수정했습니다. `LoaderCriteriaOption`이 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")이 나타내는 실제 엔티티가 아니라 기본 엔티티에 대해 구성되고 있었습니다. Arya Rizky님이 풀 리퀘스트를 제공했습니다.

  참고: [#13207](https://www.sqlalchemy.org/trac/ticket/13207)
- **[orm] [bug]**

  2단계 세션의 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 안에서 `tpc_prepare()` 중에 실패하면 원래의 데이터베이스 예외 대신 [`IllegalStateChangeError`](../core/exceptions.md#sqlalchemy.exc.IllegalStateChangeError "sqlalchemy.exc.IllegalStateChangeError")가 발생하던 버그를 수정했습니다. 내부 `_prepare_impl()` 메서드의 오류 핸들러가 상태 변경 가드 때문에 `SessionTransaction.rollback()`을 호출할 수 없어, 제대로 정리되지 못하고 근본적인 오류가 가려졌습니다.

  참고: [#13356](https://www.sqlalchemy.org/trac/ticket/13356)

### engine

- **[engine] [bug]**

  [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze")가 원본 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에 있는 모호한 열 이름을 추적하지 못하여, 해동된(thawed) 결과에 대한 키 기반 접근이 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시키지 않고 조용히 값을 반환하던 문제를 수정했습니다. 이제 `SimpleResultMetaData`는 모호한 키 정보를 받아 전파하므로, 고정된(frozen) 결과, 해동된 결과, 피클링된 결과가 중복된 열 이름에 대해 일관되게 예외를 발생시킵니다. Saurabh Kohli님이 풀 리퀘스트를 제공했습니다.

  참고: [#9427](https://www.sqlalchemy.org/trac/ticket/9427)

### sql

- **[sql] [bug]**

  [`StatementLambdaElement`](../core/foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")가 어트리뷰트 접근을 해석된 표현식이 아니라 캐시된 “예상” 표현식을 통해 프록시하여, 추가 `.where()` 절 같은 lambda가 아닌 조건으로 lambda 문을 확장할 때 클로저에 바인딩된 오래된 매개변수 값이 사용되던 문제를 수정했습니다. cjc0013님 제공.

  참고: [#10827](https://www.sqlalchemy.org/trac/ticket/10827)

### postgresql

- **[postgresql] [bug]**

  psycopg 연결의 `xid()` 메서드를 사용해 식별자를 생성할 때 2단계 트랜잭션 복구가 올바른 트랜잭션 식별자를 반환하지 않던, [#13229](https://www.sqlalchemy.org/trac/ticket/13229)에서 도입된 버그를 수정했습니다.

  참고: [#13355](https://www.sqlalchemy.org/trac/ticket/13355)
- **[postgresql] [bug]**

  `use_native_hstore=False`가 설정된 경우 사용되는 순수 Python hstore 결과 처리기의 정규 표현식이, 백슬래시가 있는 종결되지 않은 따옴표 구간을 포함하는 잘못된 형식의 hstore 텍스트에서 멈출 수 있던 문제를 수정했습니다. dxbjavid님이 풀 리퀘스트를 제공했습니다.

  참고: [#13370](https://www.sqlalchemy.org/trac/ticket/13370)

## 2.0.50

릴리스: May 24, 2026

### orm

- **[orm] [bug]**

  조인 테이블 서브클래스를 대상으로 하는 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 그 서브클래스의 열을 참조하는 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 함께 결합하여 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 사용하면, 서브클래스 열이 서브쿼리 별칭에 맞게 조정되지 않아 잘못된 SQL이 생성되던 문제를 수정했습니다. Joaquin Hui Gomez님이 풀 리퀘스트를 제공했습니다.

  참고: [#13203](https://www.sqlalchemy.org/trac/ticket/13203)
- **[orm] [bug]**

  [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅이 있으면 `yield_per` 같은 내부 실행 옵션과 첫 번째 `orm_pre_session_exec` 단계의 로더별 상태가 두 번째 단계로 누출되어, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 같은 관계 로더를 사용할 때 오류로 이어지던 문제를 수정했습니다. 이제 두 번째 컴파일 단계에 전달되는 실행 옵션은 원래 옵션에 이벤트 훅 안에서 [`ORMExecuteState.update_execution_options()`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.update_execution_options "sqlalchemy.orm.ORMExecuteState.update_execution_options")를 통해 이루어진 명시적 업데이트만 더한 것을 기반으로 합니다.

  참고: [#13301](https://www.sqlalchemy.org/trac/ticket/13301)
- **[orm] [bug]**

  말단 클래스(더 이상의 하위 클래스가 없는 서브클래스)나 상속되지 않는 클래스에 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")을 사용하면, [`configure_mappers()`](../orm/mapping_api.md#sqlalchemy.orm.configure_mappers "sqlalchemy.orm.configure_mappers")가 암묵적으로 실행되지 않아 ORM 문에서 사용할 때 `AttributeError`로 실패하던 문제를 수정했습니다. 이 수정으로 [`AliasedInsp`](../orm/queryguide/api.md#sqlalchemy.orm.util.AliasedInsp "sqlalchemy.orm.util.AliasedInsp")가 `_post_inspect` 훅에 참여하여, ORM 문을 컴파일하는 동안 매퍼 구성이 실행됩니다.

  참고: [#13319](https://www.sqlalchemy.org/trac/ticket/13319)

### sql

- **[sql] [bug]**

  [`Dialect.div_is_floordiv`](../core/internals.md#sqlalchemy.engine.Dialect.div_is_floordiv "sqlalchemy.engine.Dialect.div_is_floordiv")가 `True`인 방언(PostgreSQL과 SQLite를 포함한 기본값)에서 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 또는 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 분자와 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 분모 사이의 내림 나눗셈(`//`)이 `FLOOR()` SQL 래퍼를 누락하던 문제를 수정했습니다. 이제 분모나 분자 중 하나라도 정수가 아니면 `FLOOR()`가 적용되므로, `float_col // int_col` 같은 표현식이 잘못된 `float_col / int_col` 대신 `FLOOR(float_col / int_col)`로 렌더링됩니다. r266-tech님이 풀 리퀘스트를 제공했습니다.

  참고: [#10528](https://www.sqlalchemy.org/trac/ticket/10528)

### postgresql

- **[postgresql] [bug]**

  사용자가 식별자를 제공할 때 PostgreSQL의 2단계 트랜잭션 식별자 처리를 개선했습니다. 이 변경의 일부로 psycopg 방언이 SQL을 직접 실행하는 대신 DBAPI 2단계 트랜잭션 API를 사용하도록 업데이트되었습니다.

  참고: [#13229](https://www.sqlalchemy.org/trac/ticket/13229)
- **[postgresql] [bug]**

  asyncpg 드라이버가 일부 상황에서 충분히 처리되지 않은 예외 `InternalClientError`를 발생시켜, 연결이 무효화된 것으로 제대로 표시되지 않을 수 있던 문제를 수정했습니다.

  참고: [#13241](https://www.sqlalchemy.org/trac/ticket/13241)
- **[postgresql] [bug]**

  [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 구성 요소가 [`ExcludeConstraint.info`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint.params.info "sqlalchemy.dialects.postgresql.ExcludeConstraint") 매개변수를 슈퍼클래스에 올바르게 전달하지 않아 사용자 정의 메타데이터가 유실되던 문제를 수정했습니다. Wiktor Byrka님이 풀 리퀘스트를 제공했습니다.

  참고: [#13317](https://www.sqlalchemy.org/trac/ticket/13317)

### mysql

- **[mysql] [bug] [reflection]**

  MySQL 버그 [#88718](https://bugs.mysql.com/bug.php?id=88718) 및 [#96365](https://bugs.mysql.com/bug.php?id=96365)에 대한 내부 임시 해결책의 범위를 좁혀, 필요한 경우에만 적용되도록 했습니다. 즉 MySQL 8.0.1부터 8.0.13까지(버그 88718이 있는 버전)와 `lower_case_table_names=2`인 시스템(버그 96365가 해당되며 보통 macOS)에만 적용됩니다. 이전에는 이 임시 해결책이 모든 MySQL 8.0+ 버전에 무조건 적용되어, 데이터베이스 사용자에게 참조되는 테이블에 대한 SELECT 권한이 없으면 외래 키 리플렉션 중에 `KeyError`가 발생했습니다.

  참고: [#13243](https://www.sqlalchemy.org/trac/ticket/13243)
- **[mysql] [bug]**

  pymysql 1.2.0을 사용할 때부터 나타나는 aiomysql 및 asyncmy 방언의 문제를 수정했습니다. 이 방언들은 [#10492](https://www.sqlalchemy.org/trac/ticket/10492)의 일부로 추가된, pymysql `ping()` 메서드의 인수 시그니처를 감지하는 로직을 제대로 고려하지 않고 있었습니다.

  참고: [#13306](https://www.sqlalchemy.org/trac/ticket/13306)

### sqlite

- **[sqlite] [bug]**

  pysqlcipher 방언을 사용할 때 키 및 pragma 값을 이스케이프합니다.

  참고: [#13230](https://www.sqlalchemy.org/trac/ticket/13230)

## 2.0.49

릴리스: April 3, 2026

### orm

- **[orm] [bug]**

  `with_for_update=False`를 전달하면 이를 기본값 `None`과 동등하게 취급하지 않고 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")이 동일성 맵을 우회하여 불필요한 SQL을 내보내던 문제를 수정했습니다. Joshua Swanson님이 풀 리퀘스트를 제공했습니다.

  참고: [#13176](https://www.sqlalchemy.org/trac/ticket/13176)
- **[orm] [bug]**

  체인의 마지막 관계가 기본 매퍼에 선언되어 있고 [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 쿼리에서 서브클래스 매퍼를 통해 접근될 때, 연결된 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션이 올바르게 적용되지 않던 문제를 수정했습니다. 이제 경로 레지스트리는 기본 클래스에 선언된 프로퍼티가 서브클래스 매퍼를 포함하는 경로를 통해 접근될 때 자연 경로를 올바르게 계산하여, 쿼리 컴파일 중에 로더 옵션을 찾을 수 있게 합니다.

  참고: [#13193](https://www.sqlalchemy.org/trac/ticket/13193)
- **[orm] [bug] [inheritance]**

  다형성 관계에 대해 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 함께 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")나 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 연결된 로더 옵션을 적용하기 위해 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 사용하면, 다형성 서브클래스에 필요한 절이 생성되지 않던 문제를 수정했습니다. 이제 `joinedload(A.b).options(joinedload(B.c.of_type(poly)))` 같은 호출을 사용할 때 다형성 로딩 전략이 올바르게 전파되어, `joinedload(A.b).joinedload(B.c.of_type(poly))` 같은 직접 연결의 동작과 일치합니다.

  참고: [#13202](https://www.sqlalchemy.org/trac/ticket/13202)
- **[orm] [bug] [inheritance]**

  다형성 관계에 대해 [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하는 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 뒤에 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 연결된 로더 옵션을 사용하면, 연결된 로더 옵션이 제대로 적용되지 않던 문제를 수정했습니다. 이제 `joinedload(A.b.of_type(poly)).selectinload(poly.SubClass.c)` 같은 호출로 관련 객체를 즉시 로드할 때 로더 옵션이 올바르게 적용됩니다.

  참고: [#13209](https://www.sqlalchemy.org/trac/ticket/13209)

### typing

- **[typing] [bug]**

  [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")의 타입 지정된 멤버가 같은 이름의 해당 클래스를 반환하도록 되어 있어, 파일이 [**PEP 563**](https://peps.python.org/pep-0563/) 파일이라고 명시하더라도 [**PEP 749**](https://peps.python.org/pep-0749/) 방식의 타입 검사를 가정하는 Zuban과 pyrefly 같은 타입 검사기에서 문제가 되던 타이핑 문제를 수정했습니다. 이들은 반환된 이름을 클래스 객체가 아니라 메서드 객체를 나타내는 것으로 봅니다. 이 타입 검사기들은 실제로 이 경우에 무조건 [**PEP 749**](https://peps.python.org/pep-0749/) 방식의 이름 해석을 요구하는 곧 나올 테스트 하네스를 따르고 있습니다. 어차피 [**PEP 749**](https://peps.python.org/pep-0749/)가 앞으로의 방식이므로, 이러한 반환 타입에 대해 이름이 다른 타입 별칭을 추가했습니다.

  참고: [#13167](https://www.sqlalchemy.org/trac/ticket/13167)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL에서 외래 키를 리플렉션할 때 사용되는 정규 표현식이 테이블 이름의 이스케이프된 따옴표를 지원하도록 수정했습니다. Austin Graham님이 풀 리퀘스트를 제공했습니다.

  참고: [#10902](https://www.sqlalchemy.org/trac/ticket/10902)

### mssql

- **[mssql] [usecase]**

  pyodbc 커서의 `fast_executemany` 어트리뷰트를 노출하도록 `aioodbc` 방언을 개선했습니다. 이를 통해 `fast_executemany` 매개변수가 `mssql+aioodbc` 방언에서 동작할 수 있습니다. Georg Sieber님이 풀 리퀘스트를 제공했습니다.

  참고: [#13152](https://www.sqlalchemy.org/trac/ticket/13152)
- **[mssql] [usecase]**

  새 버전이 감지될 때 표시되는 SQL Server 방언의 경고를 제거합니다. 이 경고는 원래 15년도 더 전에, 이전 버전의 FreeTDS를 사용할 때 예상치 못한 값이 반환되어 추가되었습니다. 그 이후로 문제가 해결되었다고 가정하고, SQL Server 방언이 버전 번호의 상한을 검사하지 않는 다른 방언처럼 동작하도록 합니다.

  참고: [#13185](https://www.sqlalchemy.org/trac/ticket/13185)
- **[mssql] [bug] [reflection]**

  [#12654](https://www.sqlalchemy.org/trac/ticket/12654)로 인한 버전 2.0.42의 회귀를 수정했습니다. 업데이트된 열 리플렉션 쿼리가 `sysname` 같은 특수 타입에 대해 SQL Server의 “타입 별칭” 이름을 받았습니다. 이전에는 기본 이름을 받았습니다(예: `sysname`의 경우 `nvarchar`). 이로 인해 이러한 타입을 리플렉션할 수 없다는 경고가 발생하고, `sysname` 같은 타입에 예상되는 `NVARCHAR` 대신 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")이 되었습니다. 이제 열 리플렉션 쿼리는 사용자 타입 이름이 `MSDialect.ischema_names`에 없을 때 기본 타입을 조회하기 위해 `sys.types`를 두 번째로 조인하며, 두 이름 모두 `MSDialect.ischema_names`에서 일치 여부를 확인합니다. Carlos Serrano님이 풀 리퀘스트를 제공했습니다.

  참고: [#13181](https://www.sqlalchemy.org/trac/ticket/13181), [#13182](https://www.sqlalchemy.org/trac/ticket/13182)

### oracle

- **[oracle] [bug]**

  [`RAW`](../dialects/oracle.md#sqlalchemy.dialects.oracle.RAW "sqlalchemy.dialects.oracle.RAW") 데이터 타입이 길이 매개변수를 리플렉션하지 않던 Oracle 방언의 문제를 수정했습니다. Daniel Sullivan님이 풀 리퀘스트를 제공했습니다.

  참고: [#13150](https://www.sqlalchemy.org/trac/ticket/13150)

## 2.0.48

릴리스: March 2, 2026

### engine

- **[engine] [bug]**

  [`DialectEvents.do_connect()`](../core/events.md#sqlalchemy.events.DialectEvents.do_connect "sqlalchemy.events.DialectEvents.do_connect") 이벤트 리스너와 함께 생성된 연결이 연결 인수에 대해 공유되는 가변 컬렉션을 받아, 인수 목록이 무한히 커지거나 매개변수 딕셔너리 안의 요소가 동시 연결 호출 사이에 공유되는 등 다양한 문제로 이어질 수 있던 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 심각한 문제를 수정했습니다. 특히 이 문제는 복잡한 가변 인증 구조를 사용하는 do_connect 루틴에 영향을 줄 수 있었습니다.

  참고: [#13144](https://www.sqlalchemy.org/trac/ticket/13144)

## 2.0.47

릴리스: February 24, 2026

### orm

- **[orm] [bug]**

  ”future annotations”가 더 이상 필요하지 않은 Python 3.14의 [**PEP 649**](https://peps.python.org/pep-0649/) 기능과 함께 ORM 매핑을 사용할 때, 어노테이션에 존재하지 않는 식별자가 있으면 매핑된 클래스의 `__init__` 메서드에 대한 ORM의 인트로스펙션이 실패하던 문제를 수정했습니다. 존재하지 않는 이름을 해석하지 않도록, 내장(vendored)된 `getfullargspec()` 메서드가 Python 3.14에서 `Format.FORWARDREF`를 사용하도록 수정되었습니다.

  참고: [#13104](https://www.sqlalchemy.org/trac/ticket/13104)

### engine

- **[engine] [usecase]**

  [`Engine.raw_connection()`](../core/connections.md#sqlalchemy.engine.Engine.raw_connection "sqlalchemy.engine.Engine.raw_connection")이 반환하는 연결 객체가 이제 컨텍스트 관리자 프로토콜을 지원하여, 컨텍스트를 벗어날 때 자동으로 연결을 풀에 반환합니다.

  참고: [#13116](https://www.sqlalchemy.org/trac/ticket/13116)

### postgresql

- **[postgresql] [bug]**

  제약 조건 정의에서 `onupdate`와 `ondelete` 절이 예상과 다른 순서로 나타날 때, PostgreSQL 방언의 외래 키 제약 조건 리플렉션이 이 값들을 잘못 바꾸거나 캡처하지 못하던 문제를 수정했습니다. 이 문제는 주로 제약 조건 정의 문자열에서 `ON DELETE`를 `ON UPDATE`보다 먼저 반환할 수 있는 CockroachDB 같은 PostgreSQL 호환 데이터베이스에 영향을 주었습니다. 이제 리플렉션 로직은 순서와 관계없이 두 절을 모두 올바르게 파싱합니다.

  참고: [#13105](https://www.sqlalchemy.org/trac/ticket/13105)
- **[postgresql] [bug]**

  [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능에서, 삽입이 암묵적 센티널(서버 측 자동 증가 기본 키)을 사용할 때 [`Insert.returning.sort_by_parameter_order`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning")를 활성화한 상태로 PostgreSQL의 `ON CONFLICT` 절을 사용하면 잘못된 SQL이 생성되던 문제를 수정했습니다. 생성된 SQL은 `VALUES` 절에 대응하는 값을 제공하지 않으면서 `imp_sen` 테이블 별칭에 센티널 카운터 열을 잘못 선언하여, 열 개수 불일치를 나타내는 `ProgrammingError`로 이어졌습니다. 이 수정은 `embed_values_counter`가 활성화되어 있을 때 불필요하게 한 번에 한 행씩 실행하는 방식으로 낮추지 않고 배치 실행 모드를 허용합니다. 내장된 카운터가 upsert 동작에서도 필요한 정렬 기능을 제공하기 때문입니다.

  참고: [#13107](https://www.sqlalchemy.org/trac/ticket/13107)
- **[postgresql] [bug]**

  [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update") 매개변수가 `literal_binds=True` 같은 컴파일 옵션을 따르지 않던 문제를 수정했습니다. Loïc Simon님이 풀 리퀘스트를 제공했습니다.

  참고: [#13110](https://www.sqlalchemy.org/trac/ticket/13110)
- **[postgresql] [bug]**

  `set_` 절에 매개변수화된 바인드 매개변수를 사용하는 [`Insert.on_conflict_do_update()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update")가 executemany 배치와 함께 사용될 때 실패하던 문제를 수정했습니다. `use_insertmanyvalues_wo_returning` 최적화를 사용하는 방언(psycopg2)에서는 이제 ON CONFLICT 절이 있으면 insertmanyvalues가 비활성화됩니다. RETURNING을 사용하는 경우, SET 절에 매개변수화된 bindparam(매개변수 딕셔너리에서 값을 받는 bindparam)이 포함되어 있으면 한 번에 한 행씩 처리하는 모드가 사용되어 각 행의 매개변수가 올바르게 적용됩니다. `excluded.<column>` 같은 표현식을 사용하는 ON CONFLICT 문은 계속 정상적으로 배치 처리됩니다.

  참고: [#13130](https://www.sqlalchemy.org/trac/ticket/13130)

### mysql

- **[mysql] [bug]**

  DDL 컴파일 옵션이 하드 코딩된 방언 이름 `mysql`에 등록되던 문제를 수정했습니다. 이 때문에 플랫폼마다 서로 다른 옵션 집합이 있을 때 MariaDB, StarRocks 등 MySQL 파생 방언이 이러한 옵션을 다루기가 불편했습니다. 이제 옵션은 실제 방언 이름으로 등록되며, 해당 방언에 옵션이 존재하지 않을 때 오류를 피하는 데 도움이 되도록 대체 동작이 추가되었습니다.

  하위 호환성을 유지하기 위해, 대응하는 `mariadb_` 접두사 옵션을 지정하지 않고 MariaDB 방언에서 `mysql_with_parser` 또는 `mysql_using` 옵션을 사용하면 사용 중단 경고를 내보냅니다. `mysql_` 접두사 옵션은 사용 중단 기간 동안 계속 동작합니다. 사용자는 `mariadb://` 방언을 사용할 때 `mariadb_with_parser`와 `mariadb_using`을 추가로 지정하도록 코드를 업데이트하거나, 두 방언을 모두 지원하려면 두 옵션을 모두 지정해야 합니다.

  Tiansu Yu님이 풀 리퀘스트를 제공했습니다.

  참고: [#13134](https://www.sqlalchemy.org/trac/ticket/13134)

### sqlite

- **[sqlite] [bug]**

  [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update") 매개변수가 `literal_binds=True` 같은 컴파일 옵션을 따르지 않던 문제를 수정했습니다. Loïc Simon님이 풀 리퀘스트를 제공했습니다.

  참고: [#13110](https://www.sqlalchemy.org/trac/ticket/13110)
- **[sqlite] [bug]**

  `set_` 절에 매개변수화된 바인드 매개변수를 사용하는 [`Insert.on_conflict_do_update()`](../dialects/sqlite.md#sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update "sqlalchemy.dialects.sqlite.Insert.on_conflict_do_update")가 executemany 배치와 함께 사용될 때 실패하던 문제를 수정했습니다. 이제 매개변수화된 bindparam이 포함된, RETURNING을 사용하는 ON CONFLICT 문에는 한 번에 한 행씩 처리하는 모드가 사용되어 각 행의 매개변수가 올바르게 적용됩니다. `excluded.<column>` 같은 표현식을 사용하는 ON CONFLICT 문은 계속 정상적으로 배치 처리됩니다.

  참고: [#13130](https://www.sqlalchemy.org/trac/ticket/13130)

## 2.0.46

릴리스: January 21, 2026

### typing

- **[typing] [bug]**

  ORM 매핑 클래스와 별칭 엔티티를 결과 행 매핑의 키나 select 문의 조인 대상으로 사용할 수 없던 타이핑 문제를 수정했습니다. `row._mapping[User]`, `row._mapping[aliased(User)]`, `row._mapping[with_polymorphic(...)]`(mypy와 Pylance 모두 거부) 및 `.join(aliased(User))`(Pylance가 거부) 같은 패턴은 문서화되어 있고 런타임에 완전히 지원되지만, 이전에는 타입 검사기가 거부했습니다. `_KeyType`과 `_FromClauseArgument`의 타입 정의가 이러한 ORM 엔티티 타입을 받도록 업데이트되었습니다.

  참고: [#13075](https://www.sqlalchemy.org/trac/ticket/13075)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL JSONB 연산자 [`Comparator.path_match()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match")와 [`Comparator.path_exists()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists")가 psycopg 같은 최신 PostgreSQL 드라이버와 함께 사용될 때 오른쪽 피연산자에 잘못된 `VARCHAR` 캐스트를 적용하던 문제를 수정했습니다. 이제 이 연산자들은 오른쪽 타입을 `JSONPATH`로 표시합니다. 현재는 그 결과 캐스팅이 일어나지 않지만, 나중에 구현에서 필요해지면 명시적 캐스트와도 호환됩니다.

  참고: [#13059](https://www.sqlalchemy.org/trac/ticket/13059)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 JSONB 첨자 구문이 JSONB를 반환하는 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 표현식에 대해 잘못된 SQL을 생성하여 구문 오류를 일으키던 회귀를 수정했습니다. 이제 방언은 `[]` 첨자 구문을 사용할 때 캐스트 표현식을 괄호로 올바르게 감싸, PostgreSQL 구문 요구 사항을 준수하도록 `CAST(...)[index]` 대신 `(CAST(...))[index]`를 생성합니다. 이는 함수 호출에 대한 동일한 문제를 해결한 [#12778](https://www.sqlalchemy.org/trac/ticket/12778)의 수정을 확장한 것입니다.

  참고: [#13067](https://www.sqlalchemy.org/trac/ticket/13067)
- **[postgresql] [bug]**

  PostgreSQL 방언에서 사용하는 외래 키 리플렉션 정규 표현식 패턴이 식별자 문자를 더 관대하게 일치시키도록 개선하여, 테이블 및 열 이름의 유니코드 문자를 올바르게 처리할 수 있게 했습니다. 이 변경은 식별자의 유니코드 문자와 함께 다른 따옴표 패턴을 사용할 수 있는 CockroachDB 같은 PostgreSQL 변형과의 호환성을 개선합니다. Gord Thompson님이 풀 리퀘스트를 제공했습니다.

### mariadb

- **[mariadb] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에서 [`Sequence.cycle`](../core/defaults.md#sqlalchemy.schema.Sequence.params.cycle "sqlalchemy.schema.Sequence") 매개변수가 False로 설정되었을 때 내보내야 하는 mariadb 시퀀스 “NOCYCLE” 키워드의 SQL 컴파일을 수정했습니다. Diego Dupin님이 풀 리퀘스트를 제공했습니다.

  참고: [#13070](https://www.sqlalchemy.org/trac/ticket/13070)

### sqlite

- **[sqlite] [bug]**

  버전 0.22.0에서 aiosqlite 아키텍처가 워커 스레드의 위치를 옮긴 탓에, SQLAlchemy가 aiosqlite의 워커 스레드를 “daemon”으로 설정하는 것이 동작하지 않게 된 aiosqlite 드라이버의 문제를 수정했습니다. 이 “daemon” 플래그는 SQLite 연결 자체가 명시적으로 닫히지 않은 경우에도 프로그램이 종료될 수 있도록 하는 데 필요하며, SQLAlchemy는 SQLite 연결을 연결 풀에 유지하므로 그런 상황이 특히 일어나기 쉽습니다. 프로그램이 종료되기 전에 [`AsyncEngine.dispose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose")를 호출하는 것은 전혀 문제가 없지만, 관계형 데이터베이스의 주요 기능이 내구성이므로 역사적으로나 기술적으로나 알려진 어떤 백엔드의 드라이버에도 필요한 일은 아닙니다. 또한 이 변경은 동기 `.stop()` 메서드를 구현하는 버전 0.22.1 이상을 사용할 때 aiosqlite의 “terminate”에 대한 지원도 구현합니다.

  참고: [#13039](https://www.sqlalchemy.org/trac/ticket/13039)

### mssql

- **[mssql] [usecase]**

  SQL Server 2016(13.x) 이상 버전에서 인덱스를 삭제할 때 `IF EXISTS` 절에 대한 지원을 추가했습니다. 이제 SQL Server 방언이 [`DropIndex.if_exists`](../core/ddl.md#sqlalchemy.schema.DropIndex.params.if_exists "sqlalchemy.schema.DropIndex") 매개변수를 따르므로, 인덱스가 존재하지 않아도 오류를 발생시키지 않는 조건부 인덱스 삭제가 가능합니다. Edgar Ramírez Mondragón님이 풀 리퀘스트를 제공했습니다.

  참고: [#13045](https://www.sqlalchemy.org/trac/ticket/13045)

## 2.0.45

릴리스: December 9, 2025

### orm

- **[orm] [bug]**

  [`MapperEvents.instrument_class()`](../orm/events.md#sqlalchemy.orm.MapperEvents.instrument_class "sqlalchemy.orm.MapperEvents.instrument_class"), [`MapperEvents.after_mapper_constructed()`](../orm/events.md#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed") 또는 [`MapperEvents.before_mapper_configured()`](../orm/events.md#sqlalchemy.orm.MapperEvents.before_mapper_configured "sqlalchemy.orm.MapperEvents.before_mapper_configured") 같은 매퍼 이벤트 훅 안에서 [`Mapper.add_property()`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.add_property "sqlalchemy.orm.Mapper.add_property")를 호출하면, 매퍼의 내부 프로퍼티 컬렉션이 아직 초기화되지 않아 `AttributeError`가 발생하던 문제를 수정했습니다. 이제 [`Mapper.add_property()`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.add_property "sqlalchemy.orm.Mapper.add_property") 메서드는 초기 단계의 프로퍼티 추가를 올바르게 처리하여, 열 프로퍼티, 지연 열, 관계를 포함한 프로퍼티를 매퍼 초기화 이벤트 중에 추가할 수 있습니다. G Allajmi님이 풀 리퀘스트를 제공했습니다.

  참고: [#12858](https://www.sqlalchemy.org/trac/ticket/12858)
- **[orm] [bug]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 매핑된 클래스에 런타임에 사용할 수 없는 클래스(예: `TYPE_CHECKING` 블록 안의 클래스)를 참조하는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 포함되어 있으면 데이터클래스 변환이 실패하던 Python 3.14의 문제를 수정했습니다. 이 문제는 `from __future__ import annotations` 지시문이 없을 때의 기본 동작인 Python 3.14의 [**PEP 649**](https://peps.python.org/pep-0649/) 지연 어노테이션 기능을 사용할 때 발생했습니다.

  참고: [#12952](https://www.sqlalchemy.org/trac/ticket/12952)

### examples

- **[examples] [bug]**

  모든 예제에서 캐시가 사용되어 캐시를 사용할 때와 사용하지 않을 때의 성능을 비교할 수 없던 “short_selects” 성능 예제를 수정했습니다. “lambdas”와 “baked queries” 같은 덜 중요한 비교는 제거했습니다.

### sql

- **[sql] [bug]**

  쿼리의 바인드 매개변수를 교체하는 [`ClauseElement.params()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.params "sqlalchemy.sql.expression.ClauseElement.params") 메서드를 일부 개선했습니다. 그러나 ORM [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 관련된 [#12915](https://www.sqlalchemy.org/trac/ticket/12915)의 근본적인 문제는 이 메서드가 Core의 복제 순회에 의존하지 않고 동작하도록 다시 작성되고 있는 2.1까지는 완전히 수정할 수 없습니다.

  참고: [#12915](https://www.sqlalchemy.org/trac/ticket/12915)
- **[sql] [bug]**

  중첩된 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 문(예: `UNION` 쿼리들의 `INTERSECT`)과 함께 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자를 사용할 때, 중첩된 복합 select가 바깥쪽 복합 select의 첫 번째 인수이면 `NotImplementedError`가 발생하던 문제를 수정했습니다. 이제 `_scalar_type()` 내부 메서드가 중첩된 복합 select를 올바르게 처리합니다.

  참고: [#12987](https://www.sqlalchemy.org/trac/ticket/12987)

### typing

- **[typing] [bug]**

  [`Select.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update "sqlalchemy.sql.expression.Select.with_for_update")가 [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update") 매개변수에서 ORM 엔티티나 다른 FROM 절의 리스트를 지원하지 않던 타이핑 문제를 수정했습니다. Shamil님이 풀 리퀘스트를 제공했습니다.

  참고: [#12730](https://www.sqlalchemy.org/trac/ticket/12730)
- **[typing] [bug]**

  [`coalesce`](../core/functions.md#sqlalchemy.sql.functions.coalesce "sqlalchemy.sql.functions.coalesce") 함수가 null일 수 있는 인수 중에서 null이 아닌 항목을 선택하기 위한 것인데도, 인수의 nullable 형태를 전달하면 올바른 반환 타입을 반환하지 않던 타이핑 문제를 수정했습니다. Yannick PÉROUX님이 풀 리퀘스트를 제공했습니다.

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 타입의 콜레이션 리플렉션에 대한 지원을 추가했습니다. `collation`은 타입의 기본 콜레이션과 다른 경우에만 설정됩니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  참고: [#6511](https://www.sqlalchemy.org/trac/ticket/6511)
- **[postgresql] [bug]**

  [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")와 [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")의 `postgresql_include` 같은 PostgreSQL 방언 옵션이, `deferrable=True` 같은 제약 조건 지연 옵션과 결합될 때 잘못된 위치에 렌더링되던 문제를 수정했습니다. G Allajmi님이 풀 리퀘스트를 제공했습니다.

  참고: [#12867](https://www.sqlalchemy.org/trac/ticket/12867)
- **[postgresql] [bug]**

  `nextval()`을 사용하는 명시적 시퀀스가 있을 때 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능에 사용되는 SQL 문자열의 구조를 수정했습니다. 시퀀스에 대한 SQL 함수 호출은 VALUES 안의 각 튜플에 인라인으로 렌더링되던 것에서, VALUES를 읽는 SELECT에 한 번만 렌더링되도록 옮겨졌습니다. 이 변경은 PostgreSQL이 VALUES 안의 인라인 함수 호출을 특정 순서로 실행할 것이라고 가정하는 대신, 행이 처리되는 올바른 순서로 함수가 호출되도록 보장합니다. 현재 PostgreSQL 버전은 이전 방식을 올바르게 처리하는 것으로 보이지만, 데이터베이스는 향후 버전에서 이 동작을 보장하지 않습니다.

  참고: [#13015](https://www.sqlalchemy.org/trac/ticket/13015)

### mysql

- **[mysql] [usecase]**

  [`Select.with_for_update()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update "sqlalchemy.sql.expression.Select.with_for_update") 메서드에 대해 MySQL 8.0.1 이상의 `FOR SHARE`를 내보내는 지원을 추가했습니다. 이는 `NOWAIT` 및 `SKIP LOCKED`와 호환됩니다. 새 구문은 MySQL에서 버전 8.0.1 이상이 감지될 때만 사용됩니다. JetDrag님이 풀 리퀘스트를 제공했습니다.

  참고: [#12964](https://www.sqlalchemy.org/trac/ticket/12964)

### sqlite

- **[sqlite] [bug] [reflection]**

  SQLite의 CHECK 제약 조건 리플렉션이 여러모로 개선되었습니다. 이제 리플렉션 로직은 문자열 “CHECK” 또는 “CONSTRAINT”가 포함된 테이블 이름을 올바르게 처리하고, 제약 조건 이름에 대해 SQLite의 네 가지 식별자 인용 스타일(큰따옴표, 작은따옴표, 대괄호, 백틱)을 모두 제대로 지원하며, 문자열 맥락을 추적하는 괄호 짝 맞추기를 사용해 문자열 리터럴 안에 괄호가 포함된 CHECK 제약 조건 표현식을 정확하게 파싱합니다. 새로운 테스트 케이스와 구현 아이디어를 제공해 주신 GruzdevAV님께 깊이 감사드립니다.

  참고: [#12924](https://www.sqlalchemy.org/trac/ticket/12924)
- **[sqlite] [bug]**

  SQLite 방언이 대문자나 따옴표가 필요한 다른 문자가 포함된 제약 조건 이름을 리플렉션하지 못하던 문제를 수정했습니다. `CREATE TABLE` 문에서 기본 키, 외래 키, 고유 제약 조건의 이름을 파싱하는 데 사용되는 정규 표현식이 따옴표로 묶인 제약 조건 이름과 묶이지 않은 제약 조건 이름을 모두 올바르게 처리하도록 업데이트되었습니다.

  참고: [#12954](https://www.sqlalchemy.org/trac/ticket/12954)

### tests

- **[tests] [change]**

  nox로 테스트할 수 있도록 noxfile.py가 추가되었습니다. 이는 2.1의 nox 전환을 그대로 포팅한 것이지만, tox.ini 파일은 그대로 두고 모든 테스트 문서도 tox 기준으로 유지합니다. 버전 2.1은 tox에 대한 사용 중단 경고와 새로운 테스트 문서를 포함하여 nox로 완전히 전환할 예정입니다.

## 2.0.44

릴리스: October 10, 2025

### platform

- **[platform] [bug]**

  이제 pypi에 python 3.14용 greenlet 휠이 있으므로, Python 3.14에서 greenlet 자동 설치를 막던 제한을 해제했습니다.

### orm

- **[orm] [usecase]**

  ORM Annotated Declarative가 `Mapped[]` 어노테이션의 Python [**PEP 695**](https://peps.python.org/pep-0695/) 타입 별칭을 해석하는 방식이 조회 체계를 확장하도록 개선되었습니다. 이제 [**PEP 695**](https://peps.python.org/pep-0695/) 타입은 해석을 위해 여러 [**PEP 695**](https://peps.python.org/pep-0695/) 타입에 걸친 재귀 조회가 필요하지 않은 한, [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 직접 존재하는지 또는 바로 해석된 값을 기준으로 해석될 수 있습니다. 이 변경은 [#11955](https://www.sqlalchemy.org/trac/ticket/11955)의 일부로 2.0.37에서 도입된 제한의 일부를 되돌립니다. 이 제한은 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 명시적으로 존재하지 않는 [**PEP 695**](https://peps.python.org/pep-0695/) 타입을 해석하는 기능을 사용 중단했고 2.1에서는 허용하지 않았습니다. [**PEP 695**](https://peps.python.org/pep-0695/) 타입의 재귀 조회는 2.0에서 여전히 사용 중단 상태이고 버전 2.1에서는 허용되지 않으며, [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 항목이 없는 `NewType` 타입의 암묵적 조회도 마찬가지입니다.

  또한 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성을 포함하는 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 구성 요소를 참조하는 제네릭 [**PEP 695**](https://peps.python.org/pep-0695/) 별칭에 대한 새로운 지원이 추가되었습니다. 예제는 아래 섹션을 참조하십시오.

  더 보기

  [타입 별칭 타입(PEP 695에서 정의)과 NewType 지원](../orm/declarative_tables.md#orm-declarative-type-map-pep695-types)

  [전체 열 선언을 제네릭 Python 타입에 매핑하기](../orm/declarative_tables.md#orm-declarative-mapped-column-generic-pep593)

  참고: [#12829](https://www.sqlalchemy.org/trac/ticket/12829)
- **[orm] [bug]**

  [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 같은 [`CompoundSelect`](../core/selectable.md#sqlalchemy.sql.expression.CompoundSelect "sqlalchemy.sql.expression.CompoundSelect") 구성 요소와 함께 사용할 때 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")가 캐시된 바인드 매개변수 값을 잘못 재사용하던 캐싱 문제를 수정했습니다. 이 문제는 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")가 조건을 동적으로 적용하는 데 사용하는, [`Executable`](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 기본 클래스의 일부인 실행 옵션이 복합 select의 캐시 키에 포함되지 않아 발생했습니다. 이 수정으로 복합 select와 다른 실행 가능 구성 요소의 캐시 키 순회에 실행 옵션이 올바르게 포함됩니다.

  참고: [#12905](https://www.sqlalchemy.org/trac/ticket/12905)

### engine

- **[engine] [bug]**

  새 테스트를 추가하고 테스트 실행에 Python 3.13t와 Python 3.14t를 포함하도록 테스트 하네스를 재작업하여, 프리 스레드 Python에 대한 초기 지원을 구현했습니다. 두 가지 동시성 문제가 식별되어 수정되었습니다. 첫 번째는 `FromClause`의 `.c` 컬렉션 초기화와 관련된 것으로 [#12302](https://www.sqlalchemy.org/trac/ticket/12302)의 연장이며, 프리 스레딩에서 선택적 뮤텍스가 추가되었습니다. 두 번째는 풀의 “first_connect” 이벤트 동기화와 관련된 것입니다. 이 이벤트는 [#2964](https://www.sqlalchemy.org/trac/ticket/2964)에서 처음 스레드 동기화가 적용되었지만, 프리 스레딩에서는 뮤텍스의 생성 자체가 동일한 프리 스레딩 뮤텍스 아래에서 실행됩니다. Pypi의 프리 스레드 휠에 대한 지원도 구현되었으나 2.1 시리즈에만 해당합니다. 최초의 풀 리퀘스트와 테스트 스위트는 Lysandros Nikolaou님이 제공했습니다.

  참고: [#12881](https://www.sqlalchemy.org/trac/ticket/12881)

### sql

- **[sql] [bug]**

  CTE 같은 파생 문의 `.c` 컬렉션을 설정할 때 더 견고한 로직을 사용하도록 [`UpdateBase.returning()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")의 구현을 개선했습니다. 이는 한정 레이블이 있거나 없는, 반환된 열을 기반으로 하는 표현식이 포함된 RETURNING 절과 관련된 문제를 수정합니다.

  참고: [#12271](https://www.sqlalchemy.org/trac/ticket/12271)

### schema

- **[schema] [bug]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")가 방언별 키워드 인수를 `Inspector` 메서드에 전달하지 않아, 리플렉션 중에 `oracle_resolve_synonyms` 같은 옵션이 무시되던 문제를 수정했습니다. 이제 이 메서드는 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")에 전달된 모든 추가 kwargs가 `Inspector.get_table_names()`와 관련 리플렉션 메서드에 전달되도록 합니다. Lukáš Kožušník님이 풀 리퀘스트를 제공했습니다.

  참고: [#12884](https://www.sqlalchemy.org/trac/ticket/12884)

### typing

- **[typing] [bug]**

  insert/update/delete 문이 주어지면 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드가 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 반환한다고 표시되어 있던 타이핑 버그를 수정했습니다. 여러 종류의 ORM insert/update는 실제로 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")를 생성하지 않으므로 이는 일반적인 경우가 아니며, 타이핑 오버로드 수준에서는 이를 구별할 수 없습니다. 따라서 이제 이 메서드는 모든 경우에 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환합니다. [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환되는 것으로 알려져 있고 `.rowcount` 어트리뷰트가 필요한 경우에는 `typing.cast()`를 사용하십시오.

  참고: [#12813](https://www.sqlalchemy.org/trac/ticket/12813)
- **[typing] [bug]**

  [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")의 함수 기반 형태인 새 데코레이터 [`mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass")를 추가했습니다. 메서드 형태인 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")는 최근 mypy 버전에서 [**PEP 681**](https://peps.python.org/pep-0681/)의 범위 안에서 올바르게 인식되지 않는 것으로 보입니다.

  참고: [#12855](https://www.sqlalchemy.org/trac/ticket/12855)

### asyncio

- **[asyncio] [usecase]**

  asyncpg 방언에서 사용하는 종료 로직을 일반화하여 aiomysql 및 asyncmy 방언 구현에서 재사용합니다.

  참고: [#12273](https://www.sqlalchemy.org/trac/ticket/12273)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 방언에서 NULL 값이 포함된 enum 배열 열을 선택하면 제대로 파싱되지 않던 문제를 수정했습니다. 이제 `_split_enum_values()` 함수는 NULL 항목을 Python `None` 값으로 변환하여 올바르게 처리합니다.

  참고: [#12847](https://www.sqlalchemy.org/trac/ticket/12847)
- **[postgresql] [bug]**

  비교되는 값이 단순한 int/str 등이 아니라 Python `Enum`이나 다른 사용자 지정 값인 경우, [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")와 [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 집계 연산자가 그 값의 데이터 타입을 올바르게 강제 변환하지 않던 문제를 수정했습니다. 이로 인해 이러한 값에서 실행 시점 오류가 발생했습니다. 이 문제는 이제는 레거시가 된 `ARRAY.any()`와 `ARRAY.all()` 메서드에 대한 [#6515](https://www.sqlalchemy.org/trac/ticket/6515)와 본질적으로 같습니다.

  참고: [#12874](https://www.sqlalchemy.org/trac/ticket/12874)

### sqlite

- **[sqlite] [bug]**

  테이블에 생성된 열(generated column)이 포함된 경우, `WITHOUT ROWID` 및/또는 `STRICT` 테이블 옵션을 사용하는 테이블에 대해 SQLite 테이블 리플렉션이 실패하던 문제를 수정했습니다. 생성된 열을 감지하기 위해 `CREATE TABLE` 문을 파싱하는 데 사용되는 정규 표현식이, 열 정의 뒤에 나타나는 이러한 SQLite 테이블 옵션을 올바르게 처리하도록 업데이트되었습니다. Tip ten Brink님이 풀 리퀘스트를 제공했습니다.

  참고: [#12864](https://www.sqlalchemy.org/trac/ticket/12864)

### mssql

- **[mssql] [bug]**

  asyncio 커서의 기본 구현을 개선하여, 메서드에 `await`를 사용하지 않는 일반 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 반환될 때, 닫기 과정을 완료하는 데 `await`가 필요한 경우 가비지 컬렉션에 의존해 커서를 “닫는” 대신 내부 드라이버의 커서를 능동적으로 닫는 옵션을 포함하도록 했습니다. gc에 의존하던 이전 방식은 MySQL과 SQLite 방언에서는 문제가 없었지만, SQL Server 위의 aioodbc 구현에서는 문제를 일으켰습니다. 새 옵션은 “await 가능한” `cursor.close()`가 있는 방언에 대해 활성화되며, 여기에는 aioodbc, aiomysql, asyncmy 방언이 포함됩니다(aiosqlite도 2.1에서만 수정되었습니다).

  참고: [#12798](https://www.sqlalchemy.org/trac/ticket/12798)
- **[mssql] [bug]**

  인덱스의 열 순서가 테이블의 열 순서와 일치하지 않을 때, SQL Server의 인덱스 리플렉션이 인덱스 안의 열 순서를 올바르게 반환하지 않던 문제를 수정했습니다. Allen Chen님이 풀 리퀘스트를 제공했습니다.

  참고: [#12894](https://www.sqlalchemy.org/trac/ticket/12894)
- **[mssql] [bug] [reflection]**

  외래 키 열과 그것이 참조하는 기본 키 열의 이름이 같고, 참조하는 테이블과 참조되는 테이블 모두에 같은 이름의 인덱스가 있을 때, MSSQL 방언의 외래 키 리플렉션 쿼리에서 중복된 행이 반환될 수 있던 문제를 수정했습니다. 그 결과 이러한 테이블을 리플렉션하려고 하면 “ForeignKeyConstraint with duplicate source column references are not supported” 오류가 발생했습니다. 외래 키가 참조하는 고유 인덱스를 찾을 때 자식 테이블의 인덱스를 제외하도록 쿼리가 수정되었습니다.

  참고: [#12907](https://www.sqlalchemy.org/trac/ticket/12907)

### misc

- **[bug] [ext]**

  [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList") 클래스에 타입을 지정하는 과정에서 의도치 않게 기능이 변경되어 발생한 문제를 수정했습니다. 이 변경은 동일한 변경에서 이루어진 다른 모든 기능 변경도 되돌립니다.

  참고: [#12802](https://www.sqlalchemy.org/trac/ticket/12802)

## 2.0.43

릴리스: August 11, 2025

### orm

- **[orm] [bug]**

  `post_update` 기능을 사용하면 여러 행 UPDATE 과정이 완료된 후 ORM 객체에 잘못된 “미리 가져온(pre-fetched)” 값이 적용되던 문제를 수정했습니다. 이러한 “미리 가져온” 값은 [`Column.onupdate`](../core/metadata.md#sqlalchemy.schema.Column.params.onupdate "sqlalchemy.schema.Column") 콜러블이 있는 열이나 [`Mapper.version_id_generator`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_generator "sqlalchemy.orm.Mapper")가 사용하는 버전 id 생성기에서 온 것입니다. 타임스탬프나 UUID 같은 임의의 식별자를 제공하는 버전 id 생성기의 경우, 이 잘못된 데이터로 인해 다음 단계에서 동일한 행에 대한 DELETE 문이 실패했습니다.

  참고: [#12748](https://www.sqlalchemy.org/trac/ticket/12748)
- **[orm] [bug]**

  다형성 상속 시나리오에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이 `Annotated` 타입 별칭 안에서 사용될 때, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 [`mapped_column.use_existing_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column") 매개변수가 동작하지 않던 문제를 수정했습니다. 이제 이 매개변수는 declarative 매핑 구성 중에 올바르게 인식되고 처리됩니다.

  참고: [#12787](https://www.sqlalchemy.org/trac/ticket/12787)
- **[orm] [bug]**

  [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 상속 로더 전략의 구현을 개선하여, [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 관계 로더 전략과 같은 방식으로 각각 500개 레코드의 묶음을 사용해 IN 표현식을 올바르게 렌더링하도록 했습니다. 이전에는 IN 표현식이 임의로 커질 수 있어, Oracle Database를 포함해 IN 표현식의 크기에 제한이 있는 데이터베이스에서 실패로 이어졌습니다.

  참고: [#12790](https://www.sqlalchemy.org/trac/ticket/12790)

### engine

- **[engine] [usecase]**

  연결이 “autocommit” 모드인 것으로 감지되면 어떤 상황에서도 DBAPI `.rollback()`이 호출되지 않도록 하는 방언별 기능을 제공하는 새 매개변수 [`create_engine.skip_autocommit_rollback`](../core/engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine")을 추가했습니다. 이는 autocommit 모드가 설정되어 있어도 `.rollback()` 호출의 네트워크 오버헤드가 여전히 지나치게 큰, MySQL 방언에서 확인된 심각한 성능 문제를 개선합니다.

  더 보기

  [자동 커밋에서 ROLLBACK 호출을 완전히 막기](../core/connections.md#dbapi-autocommit-skip-rollback)

  참고: [#12784](https://www.sqlalchemy.org/trac/ticket/12784)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL 방언에서 JSONB 첨자 구문이 JSONB를 반환하는 함수에 대해 잘못된 SQL을 생성하여 구문 오류를 일으키던 회귀를 수정했습니다. 이제 방언은 `[]` 첨자 구문을 사용할 때 함수 호출과 표현식을 괄호로 올바르게 감싸, PostgreSQL 구문 요구 사항을 준수하도록 `function_call[index]` 대신 `(function_call)[index]`를 생성합니다.

  참고: [#12778](https://www.sqlalchemy.org/trac/ticket/12778)

### oracle

- **[oracle] [usecase]**

  희소 벡터를 지원하도록 [`VECTOR`](../dialects/oracle.md#sqlalchemy.dialects.oracle.VECTOR "sqlalchemy.dialects.oracle.VECTOR")를 확장했습니다. 이 업데이트에서는 희소 저장소와 밀집 저장소 중 하나를 지정하는 [`VectorStorageType`](../dialects/oracle.md#sqlalchemy.dialects.oracle.VectorStorageType "sqlalchemy.dialects.oracle.VectorStorageType")을 도입하고 [`SparseVector`](../dialects/oracle.md#sqlalchemy.dialects.oracle.SparseVector "sqlalchemy.dialects.oracle.SparseVector")를 추가했습니다. Suraj Shaw님이 풀 리퀘스트를 제공했습니다.

  참고: [#12711](https://www.sqlalchemy.org/trac/ticket/12711)

## 2.0.42

릴리스: July 29, 2025

### orm

- **[orm] [usecase]**

  dataclass 매개변수를 받는 모든 ORM 어트리뷰트 생성자에 `dataclass_metadata` 인수를 추가했습니다. 예를 들면 [`mapped_column.dataclass_metadata`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.dataclass_metadata "sqlalchemy.orm.mapped_column"), [`relationship.dataclass_metadata`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.dataclass_metadata "sqlalchemy.orm.relationship") 등입니다. 이 값은 dataclass 필드의 내부 dataclass `metadata` 어트리뷰트로 전달됩니다. Sigmund Lahn님이 풀 리퀘스트를 제공했습니다.

  참고: [#10674](https://www.sqlalchemy.org/trac/ticket/10674)
- **[orm] [bug]**

  [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer"), [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer"), [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 로더 옵션이 복합 어트리뷰트에도 동작하도록 구현했습니다. 이전에는 한 번도 지원된 적이 없는 사용 사례입니다.

  참고: [#12593](https://www.sqlalchemy.org/trac/ticket/12593)
- **[orm] [bug]**

  [`ValuesBase.values()`](../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드 안의 키 이름을 문에 언급된 ORM 엔티티에서 찾을 수 있지만 그 ORM 엔티티가 문이 실제로 삽입하거나 갱신하는 테이블이 아닌 경우, ORM이 UPDATE에 잘못된 열을 가져오던 버그를 수정했습니다. 이 문제를 피하기 위해 이 예외적인 경우에 대한 추가 검사를 넣었습니다.

  참고: [#12692](https://www.sqlalchemy.org/trac/ticket/12692)

### engine

- **[engine]**

  [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 및 유사한 메서드에 전달되는 실행 매개변수의 유효성 검사를 개선하여, 튜플이 전달되었을 때 더 나은 오류를 제공합니다. 이전에는 이해하기 어려운 오류 메시지와 함께 실행이 실패했습니다.

### sql

- **[sql] [usecase]**

  [`values()`](../core/selectable.md#sqlalchemy.sql.expression.values "sqlalchemy.sql.expression.values") 구성 요소에 새 메서드 [`Values.cte()`](../core/selectable.md#sqlalchemy.sql.expression.Values.cte "sqlalchemy.sql.expression.Values.cte")가 추가되었습니다. 이 메서드로 이름 없는 `VALUES` 표현식에 대해 이름이 있고 열이 명시된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 만들 수 있으며, 최신 버전의 PostgreSQL, SQLite, MariaDB에서 `VALUES` 구성 요소로부터 열 중심으로 선택할 수 있는 구문이 생성됩니다.

  참고: [#12734](https://www.sqlalchemy.org/trac/ticket/12734)
- **[sql] [bug]**

  부정과 같은 단항 연산자가 적용된 독립적인 스칼라 표현식을 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 할 때, 단항 표현식에 올바른 타입이 유지되는데도 선택된 열에 결과 처리기가 적용되지 않던 문제를 수정했습니다.

  참고: [#12681](https://www.sqlalchemy.org/trac/ticket/12681)
- **[sql] [bug]**

  여러 테이블에 접근하는 UPDATE 문에 대한 컴파일러의 동작을 강화하여, SET 절에서 테이블이나 별칭을 참조할 때 더 구체적으로 보고하도록 했습니다. 백엔드가 SET 절에서 보조 테이블을 지원하지 않는 경우에는 명시적인 오류가 발생하며, 그러한 SET 절을 지원하는 MySQL 또는 유사한 백엔드에서는 제대로 포함되지 않은 테이블을 더 구체적으로 검사합니다. 전체적으로 이 변경은 이런 잘못된 형태의 UPDATE 문이 컴파일되는 것을 막습니다. 이전에는 데이터베이스가 오류를 발생시키는 데 의존했는데, 갱신되는 보조 테이블의 열과 같은 이름의 열이 부모 테이블에 포함된 경우가 있어 오류가 항상 발생하거나 모호하지 않다고 보장할 수 없었습니다.

  참고: [#12692](https://www.sqlalchemy.org/trac/ticket/12692)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 14+ [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 첨자 구문 지원을 추가했습니다. PostgreSQL 14 이상에 연결하면 JSONB 열은 이제 읽기와 쓰기 작업 모두에서 화살표 연산자 `jsonb_col -> 'key'` 대신 네이티브 첨자 표기법 `jsonb_col['key']`를 자동으로 사용합니다. 이는 이전 PostgreSQL 버전과의 하위 호환성을 유지하면서 PostgreSQL의 네이티브 JSONB 첨자 기능과의 호환성을 높입니다. JSON 열은 PostgreSQL 버전과 관계없이 계속 기존의 화살표 구문을 사용합니다.

  경고

  **JSONB 첨자 표현식에 대한 인덱스가 있는 애플리케이션의 경우**

  이 변경은 첨자 표기법을 사용하는 표현식(예: `Index("ix_entity_json_ab_text", data["a"]["b"].astext)`)에 대해 생성된 인덱스에 의도하지 않은 부작용을 일으켰습니다. 이러한 인덱스가 `((entity.data -> 'a') ->> 'b')`와 같은 이전 구문으로 생성되었다면, PostgreSQL 14 이상에서 SQLAlchemy 2.0.42 이상을 사용해 쿼리할 때 PostgreSQL 쿼리 플래너가 해당 인덱스를 사용하지 않습니다. 이는 새 텍스트가 `(entity.data['a'] ->> 'b')`와 비슷한 형태가 되어 PostgreSQL 쿼리 플래너가 요구하는 텍스트 구문의 정확한 일치를 만들어 내지 못하기 때문입니다. 따라서 SQLAlchemy 2.0.42 이상으로 업그레이드하는 사용자는 첨자를 사용하는 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 표현식에 대해 생성된 기존 인덱스가 새 쿼리 구문에서 동작하도록 인덱스를 삭제하고 다시 생성해야 합니다. 예를 들어 `((entity.data -> 'a') ->> 'b')`와 같은 표현식은 `(entity.data['a'] ->> 'b')`가 됩니다.

  더 보기

  [#12868](https://www.sqlalchemy.org/trac/ticket/12868) - 이 문제에 관한 논의

  참고: [#10927](https://www.sqlalchemy.org/trac/ticket/10927)
- **[postgresql] [usecase]**

  리플렉션된 딕셔너리의 `dialect_options` 항목에 `postgresql_ops` 키를 추가했습니다. 이 키는 인덱스에 사용된 열의 이름을 각각의 연산자 클래스에 매핑하며, 열의 데이터 타입에 대한 기본 연산자 클래스와 다른 경우에만 포함됩니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [연산자 클래스](../dialects/postgresql.md#postgresql-operator-classes)

  참고: [#8664](https://www.sqlalchemy.org/trac/ticket/8664)
- **[postgresql] [bug] [reflection]**

  [#10665](https://www.sqlalchemy.org/trac/ticket/10665)로 인해 새로 수정된 제약 조건 리플렉션 쿼리가 9.6과 같은 이전 버전의 PostgreSQL에서 실패하던 회귀를 수정했습니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  참고: [#12600](https://www.sqlalchemy.org/trac/ticket/12600)
- **[postgresql] [bug]**

  코드 실행이 멈출 가능성을 피하기 위해 asyncpg 방언의 terminate 메서드에서 잡은 `CancelledError`를 다시 발생시킵니다.

  참고: [#12728](https://www.sqlalchemy.org/trac/ticket/12728)
- **[postgresql] [bug] [reflection]**

  테이블을 리플렉션할 때 이름이 `interval`로 시작하는 도메인 또는 enum 타입을 `INTERVAL` 타입으로 잘못 해석하던 버그를 수정합니다.

  참고: [#12744](https://www.sqlalchemy.org/trac/ticket/12744)

### mysql

- **[mysql] [bug]**

  2.0.40의 DEFAULT 렌더링 변경 [#12425](https://www.sqlalchemy.org/trac/ticket/12425)로 인한 또 다른 회귀를 수정했습니다. [#12488](https://www.sqlalchemy.org/trac/ticket/12488)과 유사하며, 이번에는 텍스트 기본값 안에서 소수 초 부분이 있는 CURRENT_TIMESTAMP 함수를 사용할 때도 괄호가 없는 서버 기본값으로 인식되지 않던 문제입니다.

  참고: [#12648](https://www.sqlalchemy.org/trac/ticket/12648)

### mssql

- **[mssql] [bug]**

  SQL Server 열 리플렉션을 `information_schema.columns` 뷰가 아닌 `sys.columns` 테이블을 기반으로 하도록 재작업했습니다. SQL Server `object_id()` 함수를 선두로 올바르게 사용하고 이름이 아닌 object_id로 관련 테이블에 조인함으로써, 다음을 포함한 SQL Server 리플렉션의 다양한 문제를 해결합니다.

  - 테이블이 ALTER된 경우 리플렉션된 열 주석이 열 자체와 올바르게 맞지 않던 문제
  - 이름에 대괄호가 있는 것과 같이 까다로운 이름의 테이블을 올바르게 대상으로 지정합니다. 기본 테이블 / 열뿐만 아니라 이전에는 동작하지 않던 IDENTITY, 계산된 열, 주석을 포함한 확장 정보를 리플렉션할 때도 마찬가지입니다
  - 이전에는 동작하지 않던, 임시 테이블의 IDENTITY 및 계산된 열 상태를 올바르게 대상으로 지정합니다

  참고: [#12654](https://www.sqlalchemy.org/trac/ticket/12654)

## 2.0.41

릴리스: May 14, 2025

### platform

- **[platform] [bug]**

  Python 3.14의 정식 릴리스를 지원하기 위한 지속적인 노력의 일환으로, 현재의 Python 3.14 베타 릴리스(현재 3.14.0b1)에서 동작하도록 테스트 스위트와 ORM이 클래스에서 어노테이션을 스캔하는 방식을 조정했습니다. 이후 베타 릴리스에서도 Python이 어노테이션을 다루는 방식이 추가로 변경될 것으로 예상되며, 이에 따라 SQLAlchemy의 테스트 스위트도 추가로 조정해야 할 것입니다.

  참고: [#12405](https://www.sqlalchemy.org/trac/ticket/12405)

### engine

- **[engine] [bug]**

  URL을 파싱할 수 없을 때 출력되는 오류 메시지에 더 이상 URL 자체가 포함되지 않습니다.

  참고: [#12579](https://www.sqlalchemy.org/trac/ticket/12579)

### typing

- **[typing] [bug]**

  `sqlalchemy/__init__.py`에서 `__getattr__()` 규칙을 제거했습니다. 이 규칙은 임포트의 이전 오타를 바로잡으려던 것으로 보입니다. 이 규칙은 타입 검사를 방해하므로 제거되었습니다.

  참고: [#12588](https://www.sqlalchemy.org/trac/ticket/12588)

### postgresql

- **[postgresql] [usecase]**

  [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint")와 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint")에 `postgresql_include` 키워드 인수 지원을 추가했습니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 제약 조건 옵션](../dialects/postgresql.md#postgresql-constraint-options)

  참고: [#10665](https://www.sqlalchemy.org/trac/ticket/10665)

### mysql

- **[mysql] [bug]**

  [#12425](https://www.sqlalchemy.org/trac/ticket/12425)를 통한 2.0.40 버전의 DEFAULT 렌더링 변경으로 인한 회귀를 수정했습니다. MySQL 서버 기본값에 소문자 `on update`를 사용하면 괄호가 잘못 적용되어 MySQL이 렌더링된 DDL을 해석할 때 오류가 발생하던 문제입니다. Alexander Ruehe님이 풀 리퀘스트를 제공했습니다.

  참고: [#12488](https://www.sqlalchemy.org/trac/ticket/12488)

### sqlite

- **[sqlite] [bug]**

  컴파일러에 하드코딩된 일부 SQLite SQL 함수를 수정하고 테스트 지원을 추가했습니다. 특히 `localtimestamp` 함수가 잘못된 내부 따옴표 처리로 렌더링되던 문제가 대표적입니다.

  참고: [#12566](https://www.sqlalchemy.org/trac/ticket/12566)

### oracle

- **[oracle] [usecase]**

  Oracle Database에서 이 타입을 완전히 지원하기 위해 새 데이터 타입 [`VECTOR`](../dialects/oracle.md#sqlalchemy.dialects.oracle.VECTOR "sqlalchemy.dialects.oracle.VECTOR")와 이에 수반되는 DDL 및 DQL 지원을 추가했습니다. 이 변경에는 새로운 타입별 메서드 `l2_distance`, `cosine_distance`, `inner_product`를 추가하는 기본 [`VECTOR`](../dialects/oracle.md#sqlalchemy.dialects.oracle.VECTOR "sqlalchemy.dialects.oracle.VECTOR") 타입과, 벡터 인덱스를 구성할 수 있게 하는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소의 새 매개변수 `oracle_vector`, 그리고 [`Select.fetch()`](../core/selectable.md#sqlalchemy.sql.expression.Select.fetch "sqlalchemy.sql.expression.Select.fetch") 절의 `oracle_fetch_approximate`가 포함됩니다. Suraj Shaw님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [VECTOR 데이터 타입](../dialects/oracle.md#oracle-vector-datatype)

  참고: [#12317](https://www.sqlalchemy.org/trac/ticket/12317), [#12341](https://www.sqlalchemy.org/trac/ticket/12341)

### misc

- **[bug] [installation]**

  SQLAlchemy 2.0의 setup.cfg에서 “license classifier”를 제거하여, 패키지를 빌드할 때 나타나던 요란한 사용 중단 경고를 없앴습니다. SQLAlchemy 2.1은 pyproject.toml에서 완전한 [**PEP 639**](https://peps.python.org/pep-0639/) 구성을 사용하며, SQLAlchemy 2.0은 설정에 계속 `setup.cfg`를 사용합니다.

## 2.0.40

릴리스: March 27, 2025

### orm

- **[orm] [bug]**

  2.0.37부터 발생한 회귀를 수정했습니다. future annotations 모드가 활성화되지 않은 프로그램에서, 객체가 불리언 컨텍스트에서 SQL 표현식으로 해석되는 경우 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 안에 부적절한 타입이나 객체가 사용될 때 발생하는 검사된 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 “boolean value of this clause is not defined”라는 `TypeError`를 발생시키던 문제입니다. 이제 이 경우를 명시적으로 처리하며, 이 경우에 맞춘 새 오류 메시지도 마련했습니다. 또한 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소의 해석에는 서로 다른 오류 상황이 적어도 대여섯 가지 있으므로, 구체적인 메시지는 계속 구별되더라도 서로 다른 상황 사이에 어느 정도 연속성을 제공하기 위해 이 상황들을 모두 [`MappedAnnotationError`](../orm/exceptions.md#sqlalchemy.orm.exc.MappedAnnotationError "sqlalchemy.orm.exc.MappedAnnotationError")라는 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")의 새 서브클래스로 통합했습니다.

  참고: [#12329](https://www.sqlalchemy.org/trac/ticket/12329)
- **[orm] [bug]**

  `typing_extension==4.13.0`으로 인한 ORM Annotated Declarative 클래스 해석의 회귀를 수정했습니다. 이 버전은 `TypeAliasType`에 대해 다른 구현을 도입했는데, SQLAlchemy는 이것이 `typing` 버전과 동등하다고 가정했기 때문에 pep-695 타입 어노테이션이 예상대로 SQL 타입으로 해석되지 않았습니다.

  참고: [#12473](https://www.sqlalchemy.org/trac/ticket/12473)

### sql

- **[sql] [usecase]**

  [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over")와 [`FunctionElement.over()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.over "sqlalchemy.sql.functions.FunctionElement.over")에 [`over.groups`](../core/sqlelement.md#sqlalchemy.sql.expression.over.params.groups "sqlalchemy.sql.expression.over") 옵션을 추가하여 윈도 함수의 GROUPS 프레임 지정 지원을 구현했습니다. Kaan Dikmen님이 풀 리퀘스트를 제공했습니다.

  참고: [#12450](https://www.sqlalchemy.org/trac/ticket/12450)
- **[sql] [bug]**

  여러 VALUES 매개변수 집합이 있는 여러 DDL [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문을 포함하는 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소에서, 이 매개변수 집합들에 대해 생성된 바인드 매개변수 이름이 충돌하여 컴파일 시점 오류가 발생하던 문제를 수정했습니다.

  참고: [#12363](https://www.sqlalchemy.org/trac/ticket/12363)
- **[sql] [bug]**

  [#7471](https://www.sqlalchemy.org/trac/ticket/7471)로 인한 회귀를 수정했습니다. 테이블 별칭이 동시에 사용되는 상황에서 이름이 같은 두 FROM 절의 이름을 구별할 때, 이중 별칭 지정으로 인해 별칭이 지정된 테이블에 대해 FROM 절에 “AS” 절이 두 개 있는 유효하지 않은 SQL이 생성되던 SQL 컴파일 문제입니다.

  참고: [#12451](https://www.sqlalchemy.org/trac/ticket/12451)

### asyncio

- **[asyncio] [bug]**

  [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 사용하는 “프록시 트랜잭션”이 가비지 컬렉션되어 다시 생성해야 하는 경우 [`AsyncSession.get_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_transaction")과 [`AsyncSession.get_nested_transaction()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction "sqlalchemy.ext.asyncio.AsyncSession.get_nested_transaction")이 `NotImplementedError`로 실패하던 문제를 수정했습니다.

  참고: [#12471](https://www.sqlalchemy.org/trac/ticket/12471)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL에서 외래 키 정의의 `ON DELETE` 절에 있는 `SET NULL` 및 `SET DEFAULT` 동작에 열 목록을 지정하는 지원을 추가했습니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 제약 조건 옵션](../dialects/postgresql.md#postgresql-constraint-options)

  참고: [#11595](https://www.sqlalchemy.org/trac/ticket/11595)
- **[postgresql] [usecase]**

  빈 `clauses` 인수로 [`array`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array "sqlalchemy.dialects.postgresql.array")를 사용해 PostgreSQL `ARRAY` 리터럴을 만들 때, 이제 [`array.type_`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.array.params.type_ "sqlalchemy.dialects.postgresql.array") 매개변수가 의미를 가지며 결과 `ARRAY[]` SQL 표현식을 `ARRAY[]::INTEGER`와 같이 캐스트와 함께 렌더링하는 데 사용됩니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  참고: [#12432](https://www.sqlalchemy.org/trac/ticket/12432)

### mysql

- **[mysql] [bug]**

  `mysql+mysqlconnector://` URL 스킴을 사용하는 MySQL-Connector/Python DBAPI 지원을 다시 추가했습니다. 이 DBAPI는 이제 최신 MySQL 버전뿐만 아니라 MariaDB 버전에서도 동작합니다(후자의 경우 charset/collation을 명시적으로 전달해야 합니다). 다만 이 드라이버의 해결되지 않은 문제로 인해 서버 측 커서 지원은 비활성화되어 있습니다.

  참고: [#12332](https://www.sqlalchemy.org/trac/ticket/12332)
- **[mysql] [bug]**

  공백이 있는 기본값이 올바르게 리플렉션되지 않던 MySQL 서버 기본값 리플렉션 문제를 수정했습니다. 또한 DDL에서 서버 기본값에 괄호를 적용하는 시점에 대한 규칙을 확장하여, 공백이나 연산자와 같은 비단어 문자를 포함하면서 문자열 리터럴이 아닌 기본값 문자열의 일반적인 경우에 맞추었습니다.

  참고: [#12425](https://www.sqlalchemy.org/trac/ticket/12425)

### sqlite

- **[sqlite] [bug]**

  DDL에서 서버 기본값에 괄호를 적용하는 시점에 대한 규칙을 확장하여, 공백이나 연산자와 같은 비단어 문자를 포함하면서 문자열 리터럴이 아닌 기본값 문자열의 일반적인 경우에 맞추었습니다.

  참고: [#12425](https://www.sqlalchemy.org/trac/ticket/12425)

## 2.0.39

릴리스: March 11, 2025

### orm

- **[orm] [bug]**

  서브쿼리를 포함하는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 구성 요소가 있는 ORM 모델에 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning")과 같은 DML returning을 사용하면 내부 오류로 실패하던 버그를 수정했습니다.

  참고: [#12326](https://www.sqlalchemy.org/trac/ticket/12326)
- **[orm] [bug]**

  ORM 지원 UPDATE(이론적으로는 DELETE도)에서 다중 테이블 DML 문을 사용할 때, 주 UPDATE 매퍼가 아닌 다른 매퍼의 ORM 매핑 열을 RETURNING 절에 지정할 수 없던 버그를 수정했습니다. 해당 열은 지정되는 대신 누락되어 열을 찾을 수 없다는 예외를 일으켰습니다.

  참고: [#12328](https://www.sqlalchemy.org/trac/ticket/12328)
- **[orm] [bug]**

  `Cls.attr + Cls.attr + Cls.attr`와 같은 여러 부분으로 된 연산자 표현식만을 기반으로 할 때, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 또는 다른 ORM 문의 “is ORM” 플래그가 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 전파되지 않아 해당 문에 ORM 동작이 일어나지 않던 문제를 수정했습니다.

  참고: [#12357](https://www.sqlalchemy.org/trac/ticket/12357)
- **[orm] [bug]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소를 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")로 감쌀 때, 별칭이 지정된 해당 구성 요소가 하나의 문에 여러 번 나타나는 경우 부적절한 “duplicate CTE” 오류가 발생할 수 있던 문제를 수정했습니다.

  참고: [#12364](https://www.sqlalchemy.org/trac/ticket/12364)

### sql

- **[sql] [bug]**

  기본값이 True인 새 매개변수 [`AddConstraint.isolate_from_table`](../core/ddl.md#sqlalchemy.schema.AddConstraint.params.isolate_from_table "sqlalchemy.schema.AddConstraint")과 [`DropConstraint.isolate_from_table`](../core/ddl.md#sqlalchemy.schema.DropConstraint.params.isolate_from_table "sqlalchemy.schema.DropConstraint")을 추가했습니다. 이 두 구성 요소는 별도의 추가/삭제 지시문이 사용될 것이라는 가정하에, 주어진 제약 조건이 “CREATE TABLE” 시퀀스 안에 인라인으로 포함되는 것을 막는 동작을 오랫동안 해 왔습니다. 새 매개변수는 이 동작을 문서화하는 동시에 제어할 수 있게 합니다.

  참고: [#12382](https://www.sqlalchemy.org/trac/ticket/12382)

### typing

- **[typing] [usecase]**

  첫 번째 select의 타입을 반환하는, 복합 select([`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union"), [`union_all()`](../core/selectable.md#sqlalchemy.sql.expression.union_all "sqlalchemy.sql.expression.union_all"), [`Select.union()`](../core/selectable.md#sqlalchemy.sql.expression.Select.union "sqlalchemy.sql.expression.Select.union"), [`Select.union_all()`](../core/selectable.md#sqlalchemy.sql.expression.Select.union_all "sqlalchemy.sql.expression.Select.union_all") 등)의 제네릭 타입을 지원합니다. Mingyu Park님이 풀 리퀘스트를 제공했습니다.

  참고: [#11922](https://www.sqlalchemy.org/trac/ticket/11922)

### asyncio

- **[asyncio] [bug]**

  내부 어트리뷰트가 누락되어 [`AsyncResult.scalar()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.scalar "sqlalchemy.ext.asyncio.AsyncResult.scalar"), [`AsyncResult.scalar_one_or_none()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.scalar_one_or_none "sqlalchemy.ext.asyncio.AsyncResult.scalar_one_or_none"), [`AsyncResult.scalar_one()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.scalar_one "sqlalchemy.ext.asyncio.AsyncResult.scalar_one")이 `AttributeError`를 발생시키던 버그를 수정했습니다. Allen Ho님이 풀 리퀘스트를 제공했습니다.

  참고: [#12338](https://www.sqlalchemy.org/trac/ticket/12338)

### postgresql

- **[postgresql] [bug]**

  IDENTITY 열의 구조를 가져오는 데 사용하는 리플렉션 쿼리에 SQL 타입 지정을 추가했습니다. JSON을 네이티브로 지원하지 않는 특이한 PostgreSQL 드라이버 구성에 맞추어 쿼리에 명시적인 JSON 타입 지정을 추가합니다.

  참고: [#11751](https://www.sqlalchemy.org/trac/ticket/11751)
- **[postgresql] [bug]**

  PostgreSQL 17.3 이상에 영향을 주는 문제를 수정했습니다. 정의에 “NOT NULL”이 포함된 도메인을 리플렉션하면, `PGInspector.get_domains()`가 반환하는 데이터에 CHECK 제약 조건이 아닌 추가 “NOT NULL” 제약 조건에 해당하는 유효하지 않은 제약 조건 항목이 포함되던 문제입니다. 딕셔너리의 기존 `"nullable"` 항목이 이미 도메인에 “not null” 제약 조건이 포함되어 있는지 나타냅니다. 이러한 도메인은 PostgreSQL 측의 버그로 인해 PostgreSQL 17.0부터 17.2까지에서도 리플렉션할 수 없다는 점에 유의하세요. NOT NULL을 포함하는 도메인의 리플렉션에서 오류가 발생하면 PostgreSQL 서버 17.3 이상으로 업그레이드하세요.
- **[postgresql] [bug]**

  PostgreSQL 네트워크 타입 [`INET`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INET "sqlalchemy.dialects.postgresql.INET"), [`CIDR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CIDR "sqlalchemy.dialects.postgresql.CIDR"), [`MACADDR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.MACADDR "sqlalchemy.dialects.postgresql.MACADDR"), [`MACADDR8`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.MACADDR8 "sqlalchemy.dialects.postgresql.MACADDR8")에서, 이 타입들과 비교하기 위해 문자열 값을 보내면 VARCHAR로의 명시적 CAST가 렌더링되어 일부 SQL / 드라이버 조합이 실패하던 문제를 수정했습니다. Denis Laxalde님이 풀 리퀘스트를 제공했습니다.

  참고: [#12060](https://www.sqlalchemy.org/trac/ticket/12060)
- **[postgresql] [bug]**

  서브쿼리 안에서 “FOR UPDATE OF”를 사용할 때 잘못된 키워드가 전달되던 PostgreSQL 방언의 컴파일러 문제를 수정했습니다.

  참고: [#12417](https://www.sqlalchemy.org/trac/ticket/12417)

### sqlite

- **[sqlite] [bug]**

  [`Table.sqlite_with_rowid`](../core/metadata.md#sqlalchemy.schema.Table.params.sqlite_with_rowid "sqlalchemy.schema.Table")와 [`Table.sqlite_strict`](../core/metadata.md#sqlalchemy.schema.Table.params.sqlite_strict "sqlalchemy.schema.Table") 옵션이 동시에 기본값이 아닌 설정으로 구성되었을 때, 여러 SQLite 테이블 확장 절(현재 `WITH ROWID`와 `STRICT`) 사이의 쉼표가 누락되던 문제를 수정했습니다. david-fed님이 풀 리퀘스트를 제공했습니다.

  참고: [#12368](https://www.sqlalchemy.org/trac/ticket/12368)

## 2.0.38

릴리스: February 6, 2025

### engine

- **[engine] [bug]**

  `isolation_level`과 같이 이벤트를 등록하는 매개변수를 사용하면서 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")를 여러 번 호출하면 이벤트 등록과 관련된 내부 오류가 발생하던 이벤트 관련 문제를 수정했습니다.

  참고: [#12289](https://www.sqlalchemy.org/trac/ticket/12289)

### sql

- **[sql] [bug]**

  [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 `.c` 컬렉션이 생성되는 내부 구조를 재구성하여, 컬렉션에 동시에 접근하는 상황에도 견딜 수 있도록 했습니다. 예를 들면 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias")나 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")를 생성하고 모듈 수준 변수로 접근하는 경우입니다. 이는 이러한 모듈 수준 전역 별칭 객체를 사용하는 Oracle 방언에 영향을 주지만 일반적인 용도로도 유용합니다.

  참고: [#12302](https://www.sqlalchemy.org/trac/ticket/12302)
- **[sql] [bug]**

  `in_()` 표현식 안에 `None` 값을 사용하면, 적절한 캐싱이 이루어지게 하는 IN 구성 요소의 일반적인 “확장된 바인드 매개변수” 로직을 우회하여 캐싱에 영향을 주던 SQL 구성 버그를 수정했습니다.

  참고: [#12314](https://www.sqlalchemy.org/trac/ticket/12314)

### postgresql

- **[postgresql] [usecase] [asyncio]**

  anyio 동시성 라이브러리 환경에서 terminate가 완료되지 못하던 문제를 완화하기 위해, asyncpg 드라이버의 연결 terminate 과정에 `asyncio.shield()` 호출을 추가했습니다.

  참고: [#12077](https://www.sqlalchemy.org/trac/ticket/12077)
- **[postgresql] [bug]**

  asyncpg에 보내는 `connection.transaction()` 호출이 SQLAlchemy 방언/래퍼에 별도로 설정되지 않은 경우 `isolation_level`에 `None`을 보내도록 asyncpg 연결 래퍼를 조정했습니다. 이로써 클라이언트 수준 설정이 없을 때 asyncpg가 `isolation_level`에 대한 서버 수준 설정을 사용할 수 있습니다. 이전에는 하드코딩된 `read_committed` 때문에 asyncpg의 이 동작이 막혀 있었습니다.

  참고: [#12159](https://www.sqlalchemy.org/trac/ticket/12159)

### mariadb

- **[mariadb] [bug] [dml] [mysql]**

  [`Insert.on_duplicate_key_update()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")에 ORM 매핑 어트리뷰트(예: `InstrumentedAttribute` 객체)를 키로 포함하는 값이 전달된 경우 MySQL 문 컴파일러가 문을 제대로 컴파일하지 못하던 버그를 수정했습니다. mingyu님이 풀 리퀘스트를 제공했습니다.

  참고: [#12117](https://www.sqlalchemy.org/trac/ticket/12117)

### sqlite

- **[sqlite] [bug] [aiosqlite] [asyncio] [pool]**

  `aiosqlite` 방언이 사용하는 기본 연결 풀을 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")에서 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")로 변경했습니다. `pysqlite` 방언도 [SQLite 방언이 파일 기반 데이터베이스에 QueuePool을 사용함](whatsnew_20.md#change-7490)에 설명된 대로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용하도록 비슷하게 변경되었으므로, 이 변경은 2.0이 처음 릴리스될 때 이루어졌어야 했습니다.

  참고: [#12285](https://www.sqlalchemy.org/trac/ticket/12285)

## 2.0.37

릴리스: January 9, 2025

### orm

- **[orm] [bug]**

  [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 또는 선언적 기반 클래스의 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에 있는 `Union` 타입과 관련된 문제를 수정했습니다. 해당 `Union`에 있는 하위 타입 중 하나를 포함한 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 요소가 그 항목과 일치하는 것으로 처리되어, 정확히 일치하는 다른 항목을 무시할 수 있던 문제입니다. 이제 `Union` 타입은 그 자체로 완결된 타입이므로 항목이 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에서 정확히만 일치해야 한다는 올바른 동작이 이루어집니다. 예를 들어 `Mapped[float]`가 있는 어트리뷰트는 이전에 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 항목 `Union[float, Decimal]`과 일치했지만, 이제는 더 이상 일치하지 않고 `float`라고 명시한 항목에만 일치합니다. Frazer McLean님이 풀 리퀘스트를 제공했습니다.

  참고: [#11370](https://www.sqlalchemy.org/trac/ticket/11370)
- **[orm] [bug]**

  [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")과 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안에서 타입 유니언이 처리되는 방식의 버그를 수정했습니다. 이 버그로 인해 `a | b`의 조회 동작이 `Union[a, b]`의 조회 동작과 달랐습니다.

  참고: [#11944](https://www.sqlalchemy.org/trac/ticket/11944)
- **[orm] [bug]**

  참고

  이 변경은 2.0.44 버전에서 수정되었습니다. 타입 맵 항목이 없는 `TypeAliasType`의 단순 일치는 더 이상 사용 중단 대상이 아닙니다.

  python 3.12에 도입된 `type X = int` 구문으로 얻은 `TypeAliasType`(PEP 695에 정의됨)을 일관되게 처리합니다. 이제 모든 경우에 이러한 별칭을 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안에서 사용하려면 타입 맵에 명시적으로 추가해야 합니다. 이 변경은 [#11305](https://www.sqlalchemy.org/trac/ticket/11305)에서 추가된 접근 방식도 개정하여, 이제 `TypeAliasType`을 타입 맵에 추가하도록 요구합니다. SQLAlchemy가 유니언과 타입 별칭 타입을 처리하는 방식에 대한 문서를 문서의 [타입 맵 사용자 정의하기](../orm/declarative_tables.md#orm-declarative-mapped-column-type-map) 섹션에 추가했습니다.

  참고: [#11955](https://www.sqlalchemy.org/trac/ticket/11955)
- **[orm] [bug]**

  최근 Mypy 릴리스에 대응한 내부 코드 변경으로 인해, [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 ORM 매핑 어트리뷰트 표현식 목록을 전달하는 매우 드문 경우가 더 이상 허용되지 않던 회귀를 수정했습니다.

  참고: [#12019](https://www.sqlalchemy.org/trac/ticket/12019)
- **[orm] [bug]**

  [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 기능의 타입 처리 문제를 수정했습니다. future annotations 모드에서 pep-604 구문이나 `Union` 구문을 사용하면서 여러 제네릭 타입을 요소로 포함하는 유니언이 올바르게 해석되지 못하던 문제입니다.

  참고: [#12207](https://www.sqlalchemy.org/trac/ticket/12207)
- **[orm] [bug]**

  여러 클래스형 객체, 즉 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 서브클래스에 할당하는 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 또는 [`scoped_session`](../orm/contextual.md#sqlalchemy.orm.scoped_session "sqlalchemy.orm.scoped_session") 대상에 이벤트 리스너를 연결하고 분리할 수 없던 이벤트 시스템 문제를 수정했습니다.

  참고: [#12216](https://www.sqlalchemy.org/trac/ticket/12216)

### sql

- **[sql] [bug]**

  동일한 람다를 여러 엔진 인스턴스에 걸쳐 사용하거나 문 캐싱을 비활성화한 상태로 사용하는 경우를 포함하여, 동일한 람다가 여러 컴파일 단계에 걸쳐 평가되면 바인드 매개변수 추적이 손상될 수 있던 “lambda SQL” 기능의 문제를 수정했습니다.

  참고: [#12084](https://www.sqlalchemy.org/trac/ticket/12084)

### postgresql

- **[postgresql] [usecase]**

  이제 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 타입이 `Range.__contains__()`를 지원합니다. Frazer McLean님이 풀 리퀘스트를 제공했습니다.

  참고: [#12093](https://www.sqlalchemy.org/trac/ticket/12093)
- **[postgresql] [bug]**

  pgvecto.rs 확장의 벡터 인덱스와 함께 alembic을 사용하려고 할 때 오류가 발생하던 PostgreSQL 방언의 [`Dialect.get_multi_indexes()`](../core/internals.md#sqlalchemy.engine.Dialect.get_multi_indexes "sqlalchemy.engine.Dialect.get_multi_indexes") 문제를 수정합니다.

  참고: [#11724](https://www.sqlalchemy.org/trac/ticket/11724)
- **[postgresql] [bug]**

  asyncpg 드라이버를 사용하여 `SmallInteger` 기본 열이 있는 테이블을 생성하면 타입이 `SMALLSERIAL`이 아닌 `SERIAL`로 컴파일되던 문제를 수정했습니다.

  참고: [#12170](https://www.sqlalchemy.org/trac/ticket/12170)
- **[postgresql] [bug]**

  PostgreSQL 서버에서 유효한 빈 SQL 문자열을 [`Connection.exec_driver_sql()`](../core/connections.md#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하는 경우와 같이 방언 수준에서 성공적으로 처리할 수 있도록 asyncpg 방언을 조정했습니다. Andrew Jackson님이 풀 리퀘스트를 제공했습니다.

  참고: [#12220](https://www.sqlalchemy.org/trac/ticket/12220)

### mysql

- **[mysql] [usecase] [mariadb]**

  `UPDATE`에 이미 있는 옵션을 보완하기 위해 MySQL 및 MariaDB 방언에 `DELETE`와 함께 사용하는 `LIMIT` 절 지원을 추가했습니다. [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 구성 요소의 [`Delete.with_dialect_options()`](../core/dml.md#sqlalchemy.sql.expression.Delete.with_dialect_options "sqlalchemy.sql.expression.Delete.with_dialect_options") 메서드가 `mysql_limit`와 `mariadb_limit` 매개변수를 받으므로, 사용자가 삭제할 행 수의 제한을 지정할 수 있습니다. Pablo Nicolás Estevez님이 풀 리퀘스트를 제공했습니다.

  참고: [#11764](https://www.sqlalchemy.org/trac/ticket/11764)
- **[mysql] [bug] [mariadb]**

  [`Update.with_dialect_options()`](../core/dml.md#sqlalchemy.sql.expression.Update.with_dialect_options "sqlalchemy.sql.expression.Update.with_dialect_options")와 [`Delete.with_dialect_options()`](../core/dml.md#sqlalchemy.sql.expression.Delete.with_dialect_options "sqlalchemy.sql.expression.Delete.with_dialect_options")의 `mysql_limit` 및 `mariadb_limit` 매개변수가 문자열로 컴파일될 때, 매개변수가 정수로 전달된 경우에만 컴파일되도록 보장하는 로직을 추가했습니다. 그렇지 않으면 `ValueError`가 발생합니다.

### mariadb

- **[mariadb] [usecase]**

  MariaDB 방언에 sql 타입 `INET4`와 `INET6`을 추가했습니다. Adam Žurek님이 풀 리퀘스트를 제공했습니다.

  참고: [#10720](https://www.sqlalchemy.org/trac/ticket/10720)

### sqlite

- **[sqlite] [usecase]**

  `STRICT` 테이블을 활성화하는 SQLite 테이블 옵션을 추가했습니다. Guilherme Crocetti님이 풀 리퀘스트를 제공했습니다.

  참고: [#7398](https://www.sqlalchemy.org/trac/ticket/7398)

### oracle

- **[oracle] [feature]**

  Oracle에서 테이블을 생성할 때 `TABLESPACE` 옵션을 지정하는 새 테이블 옵션 `oracle_tablespace`를 추가했습니다. 이를 통해 사용자는 테이블을 생성할 테이블스페이스를 정의할 수 있습니다. Miguel Grillo님이 풀 리퀘스트를 제공했습니다.

  참고: [#12016](https://www.sqlalchemy.org/trac/ticket/12016)
- **[oracle] [usecase]**

  Oracle 방언에서 식별자 길이를 결정할 때 oracledb 버전 2.5부터 사용할 수 있는 연결 어트리뷰트 `max_identifier_length`를 사용합니다.

  참고: [#12032](https://www.sqlalchemy.org/trac/ticket/12032)
- **[oracle] [bug]**

  Oracle Database 방언에서 `FROM` 절에 사용된 `TABLE` 함수의 컴파일을 수정했습니다.

  참고: [#12100](https://www.sqlalchemy.org/trac/ticket/12100)
- **[oracle] [bug]**

  `CLOB`의 출력 타입 핸들러가 `VARCHAR`가 아닌 `NVARCHAR`로 라우팅되어 이중 변환이 일어나던 oracledb / cx_oracle 방언의 문제를 수정했습니다.

  참고: [#12150](https://www.sqlalchemy.org/trac/ticket/12150)

## 2.0.36

릴리스: October 15, 2024

### orm

- **[orm] [usecase]**

  [`sqlalchemy.orm.mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`sqlalchemy.orm.relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등의 ORM 구성 요소에 새 매개변수 [`mapped_column.hash`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.hash "sqlalchemy.orm.mapped_column")를 추가했습니다. 이 매개변수는 ORM 네이티브 Dataclass에서 다른 dataclass 전용 필드 매개변수와 같은 방식으로 해석됩니다.

  참고: [#11923](https://www.sqlalchemy.org/trac/ticket/11923)
- **[orm] [bug]**

  ORM 대량 update/delete에서 RETURNING을 `populate_existing`과 함께 사용하면 `populate_existing` 옵션이 반영되지 않던 버그를 수정했습니다.

  참고: [#11912](https://www.sqlalchemy.org/trac/ticket/11912)
- **[orm] [bug]**

  [#11912](https://www.sqlalchemy.org/trac/ticket/11912)에 이어, 이제 WHERE 조건이 있는 ORM 지원 UPDATE를 실행할 때 문이 RETURNING이나 `populate_existing`을 사용하지 않더라도 [`mapped_column.onupdate`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.onupdate "sqlalchemy.orm.mapped_column"), [`mapped_column.server_onupdate`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.server_onupdate "sqlalchemy.orm.mapped_column") 또는 [`Computed`](../core/defaults.md#sqlalchemy.schema.Computed "sqlalchemy.schema.Computed")로 표시된 열이 ORM 인스턴스에서 새로 고쳐집니다.

  참고: [#11917](https://www.sqlalchemy.org/trac/ticket/11917)
- **[orm] [bug]**

  2.0.31에 릴리스된 [#11449](https://www.sqlalchemy.org/trac/ticket/11449)의 조인 즉시 로딩 수정으로 인해 특정 joinedload 사례를 올바르게 단언할 수 없던 회귀를 수정했습니다. 이제 해당 사례의 예가 있으므로 이를 허용하도록 단언문을 고쳤습니다.

  참고: [#11965](https://www.sqlalchemy.org/trac/ticket/11965)
- **[orm] [bug]**

  `__table__` 어트리뷰트를 수동으로 제공하면서 클래스를 dataclass로 매핑하려고 할 때 출력되는 오류 메시지를 개선했습니다. 이 사용 방식은 현재 지원되지 않습니다.

  참고: [#11973](https://www.sqlalchemy.org/trac/ticket/11973)
- **[orm] [bug]**

  ORM 지연 로더가 “이 작업은 기본 키로 로드하려는 것이며 기본 키가 NULL이므로 로딩을 건너뛴다”를 감지하는 데 사용하는 검사를, [`Mapper.allow_partial_pks`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.allow_partial_pks "sqlalchemy.orm.Mapper") 매개변수의 현재 설정을 고려하도록 다듬었습니다. 이 매개변수가 `False`이면 일부 NULL 요소가 있는 복합 PK 값도 건너뛰어야 합니다. 이는 일부 겹치는 복합 외래 키 구성에 적용될 수 있습니다.

  참고: [#11995](https://www.sqlalchemy.org/trac/ticket/11995)
- **[orm] [bug]**

  ORM “WHERE 절이 있는 update” 기능에서, ORM 매핑 클래스의 기본 키 열이 RETURNING 안의 특정 위치에 있다는 가정 때문에 명시적인 `.returning()`이 “fetch” 동기화 전략을 방해하던 버그를 수정했습니다. 적절한 ORM 열 대상 지정을 사용하도록 수정했습니다.

  참고: [#11997](https://www.sqlalchemy.org/trac/ticket/11997)

### sql

- **[sql] [usecase]**

  [`VARBINARY`](../core/type_basics.md#sqlalchemy.types.VARBINARY "sqlalchemy.types.VARBINARY")와 같은 바이너리 기반 데이터 타입은 [`TypeEngine.as_generic()`](../core/type_api.md#sqlalchemy.types.TypeEngine.as_generic "sqlalchemy.types.TypeEngine.as_generic") 메서드를 호출하면 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")로 해석됩니다.

  참고: [#11978](https://www.sqlalchemy.org/trac/ticket/11978)
- **[sql] [bug] [regression]**

  [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에서 파생된 것과 같은 일부 데이터 타입이 더 큰 SQL 표현식 구성의 일부일 때, 내부 지원 구조 자체를 피클할 수 없어 데이터 타입을 피클할 수 없던 1.4부터의 회귀를 수정했습니다.

  참고: [#12002](https://www.sqlalchemy.org/trac/ticket/12002)

### schema

- **[schema] [bug]**

  [`Column.server_default`](../core/metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column")에 전달된 SQL 함수가 이제 최신 버전의 MySQL과 MariaDB에서 요구하는 특정 형태의 괄호로 렌더링되지 않던 버그를 수정했습니다. huuya님이 풀 리퀘스트를 제공했습니다.

  참고: [#11317](https://www.sqlalchemy.org/trac/ticket/11317)

### postgresql

- **[postgresql] [bug] [reflection]**

  `pg_description` 테이블의 항목이 우연히 리플렉션 중인 테이블과 같은 oid(objoid)를 공유하는 경우 관련 없는 텍스트가 반환되던 테이블 주석 리플렉션 버그를 수정했습니다.

  참고: [#11961](https://www.sqlalchemy.org/trac/ticket/11961)
- **[postgresql] [bug]**

  [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")과 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 데이터 타입은 이제 psycopg2를 포함한 모든 PostgreSQL 백엔드에서 항상 “바인드 캐스트”를 렌더링합니다. 이전에는 일부 백엔드에서만 활성화되어 있었습니다. 이로써 데이터베이스 서버가 문자열 값을 JSON으로 해석해야 하는 시점을 더 정확하게 인식할 수 있습니다.

  참고: [#11994](https://www.sqlalchemy.org/trac/ticket/11994)

### mysql

- **[mysql] [performance]**

  MySQL 8 백엔드에서 외래 키를 리플렉션할 때 사용하는 쿼리가 더 잘 최적화되도록 개선했습니다. 이전에는 모든 테이블에 걸쳐 수백만 개의 열이 있는 데이터베이스에서 쿼리가 감당하기 어려울 정도로 느릴 수 있었습니다. 기존 인덱스를 더 잘 활용하도록 쿼리를 재작업했습니다.

  참고: [#11975](https://www.sqlalchemy.org/trac/ticket/11975)

## 2.0.35

릴리스: September 16, 2024

### orm

- **[orm] [bug] [typing]**

  Python 3.8과 3.9에서 `typing.Literal`을 `Mapped[]`와 함께 사용할 수 없던 문제를 수정했습니다. Frazer McLean님이 풀 리퀘스트를 제공했습니다.

  참고: [#11820](https://www.sqlalchemy.org/trac/ticket/11820)
- **[orm] [bug]**

  SQL 연결 연산자로 평가되는 두 데이터 타입에 대해 데이터 타입에 기반한 `UnevaluatableError` 검사가 이루어지지 않던 ORM 평가기의 문제를 수정했습니다. 이로 인해 연결 연산에 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 값이 사용되는 경우를 놓쳤는데, 이 연산은 PostgreSQL에서 지원되고 SQLAlchemy가 이 연산의 SQL을 렌더링하는 방식에서도 지원되지만 Python 수준에서는 동작하지 않습니다. 이 조합에 `UnevaluatableError`를 구현함으로써, 이제 SET 절에 사용된 연결된 JSON 값을 Python 객체에 동기화해야 할 때 ORM update 문이 “expire”로 대체됩니다.

  참고: [#11849](https://www.sqlalchemy.org/trac/ticket/11849)
- **[orm] [bug]**

  `insert().returning()`과 같이 SELECT 문이 아닌 문에 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 또는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")를 최상위 옵션으로 사용하면 경고가 출력됩니다. INSERT 문에는 JOIN이 없고 서브쿼리 즉시 로딩에 재활용할 수 있는 “서브쿼리”도 없으며, UPDATE/DELETE에 대해서도 joinedload는 이를 지원하지 않으므로, 이러한 사용이 조용히 통과되는 것은 결코 적절하지 않습니다.

  참고: [#11853](https://www.sqlalchemy.org/trac/ticket/11853)
- **[orm] [bug]**

  RETURNING이 있는 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")와 같은 ORM DML과 함께, 추가 조건이 있는 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 로더 옵션을 사용하면 캐싱이 올바르게 동작하는 데 필요한 내부 컨텍스트가 제대로 설정되지 않아 잘못된 결과가 나오던 문제를 수정했습니다.

  참고: [#11855](https://www.sqlalchemy.org/trac/ticket/11855)

### mysql

- **[mysql] [bug]**

  `unix_socket`과 같은 문자열 인수 등, 검사 대상인 정수나 불리언 인수가 아닌 쿼리 문자열 인수가 무시되던 mariadbconnector 방언의 문제를 수정했습니다. 이 변경의 일환으로 `client_flags`, `compress`, `local_infile`과 같은 특정 요소의 인수 파싱을 각 인수를 받는 모든 MySQL / MariaDB 방언에서 더 일관되게 만들었습니다. Tobias Alex-Petersen님이 풀 리퀘스트를 제공했습니다.

  참고: [#11870](https://www.sqlalchemy.org/trac/ticket/11870)

### sqlite

- **[sqlite] [bug] [regression]**

  2.0.33 및 2.0.34 버전의 SQLite CHECK 제약 조건 리플렉션 변경인 [#11832](https://www.sqlalchemy.org/trac/ticket/11832)와 [#11677](https://www.sqlalchemy.org/trac/ticket/11677)을 이제 완전히 되돌렸습니다. 이 변경 이후 동작하지 않게 된 기존 사용 사례를 사용자들이 계속 발견했기 때문입니다. SQLite는 CHECK 제약 조건에 대한 정보를 전달하는 일관된 방법을 제공하지 않으므로, 현재 SQLAlchemy가 리플렉션할 수 있는 CHECK 제약 조건 구문은 제한적입니다. 여기에는 CHECK 제약 조건 전체가 독립된 한 줄에(또는 열 정의에 인라인으로) 기술되어야 하며, 제약 조건 정의에 줄바꿈이나 탭이 없고 제약 조건 이름에 특이한 문자가 없어야 한다는 점이 포함됩니다. 전반적으로 SQLite의 리플렉션은 원래 SQLAlchemy DDL 구성 요소로 생성된 CREATE TABLE 문을 리플렉션할 수 있도록 맞추어져 있습니다. 정규식에 의존하지 않는 DDL 파서에 대한 장기적인 작업이 결국 이 상황을 개선할 수 있습니다. 이러한 변경이 기존 테스트에 전혀 걸리지 않은 것도 버그였으므로, 방언 간 CHECK 제약 조건 리플렉션 테스트를 폭넓게 추가했습니다.

  참고: [#11840](https://www.sqlalchemy.org/trac/ticket/11840)

## 2.0.34

릴리스: September 4, 2024

### orm

- **[orm] [bug]**

  이슈 [#11814](https://www.sqlalchemy.org/trac/ticket/11814)로 인한 회귀를 수정했습니다. `list`, `dict`와 같은 내장 타입을 요소 타입 없이 사용할 때 type_annotation_map에서 특정 형태의 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 지원이 깨지던 문제입니다. 이는 불완전한 타입 지정 방식이지만, 그럼에도 이러한 타입은 이전에 type_annotation_map에서 올바르게 찾을 수 있었습니다.

  참고: [#11831](https://www.sqlalchemy.org/trac/ticket/11831)

### sqlite

- **[sqlite] [bug]**

  [#11677](https://www.sqlalchemy.org/trac/ticket/11677)로 인해 같은 테이블 정의 안에서 다른 종류의 제약 조건이 뒤따르는 CHECK 제약 조건의 리플렉션이 방해받던 SQLite 리플렉션의 회귀를 수정했습니다. Harutaka Kawamura님이 풀 리퀘스트를 제공했습니다.

  참고: [#11832](https://www.sqlalchemy.org/trac/ticket/11832)

## 2.0.33

릴리스: September 3, 2024

### general

- **[general] [change]**

  `pyproject.toml`의 `setuptools<69.3` 고정을 제거했습니다. 이 고정은 [**PEP 625**](https://peps.python.org/pep-0625/)를 사용하도록 하는 setuptools의 갑작스러운 변경이 적용되는 것을 막기 위한 것이었습니다. 그 변경은 pypi에 있는 SQLAlchemy 소스 배포판의 파일 이름을 모두 소문자로 바꾸므로, 이전 이름 지정 방식을 기대하던 다양한 빌드 환경에서 문제를 일으킬 가능성이 높습니다. 그러나 이 고정이 더 새로운 setuptools를 사용하려는 환경을 가로막고 있으므로, 이제는 빌드 환경이 setuptools 변경을 대체로 수용했을 것이라는 가정하에 이 변경을 진행하기로 결정했습니다.

  참고: [#11818](https://www.sqlalchemy.org/trac/ticket/11818)

### orm

- **[orm] [bug] [regression]**

  1.3에서부터의 회귀를 수정했습니다. ORM 매핑된 열을 직접 반환하는 하이브리드 프로퍼티의 경우, 하이브리드 프로퍼티에 사용되는 열 키가 하이브리드 프로퍼티 자체가 사용하는 키가 아니라 반환하는 기반 열의 키로 채워질 수 있었습니다.

  This change is also **backported** to: 1.4.54

  참고: [#11728](https://www.sqlalchemy.org/trac/ticket/11728)
- **[orm] [bug]**

  내부 모듈이나 클래스가 등록되어 있지 않을 때 내부 최상위 모듈 레지스트리를 올바르게 정리합니다.

  참고: [#11788](https://www.sqlalchemy.org/trac/ticket/11788)
- **[orm] [bug]**

  ”future annotations” 모드 사용 여부와 관계없이 JSON(또는 다른 타입)에 연결되는 `dict[str, Any]`와 같은 합성 타입을 다루는 ORM annotated declarative 타입 맵 조회를 개선했습니다.

  참고: [#11814](https://www.sqlalchemy.org/trac/ticket/11814)

### engine

- **[engine] [bug]**

  이름이 같은 quoted_name() 구성 요소와 관련된 특정 리플렉션 상황이 올바르게 캐시되지 않던 내부 리플렉션 캐시 문제를 수정했습니다. Felix Lüdin님이 풀 리퀘스트를 제공했습니다.

  참고: [#11687](https://www.sqlalchemy.org/trac/ticket/11687)

### sql

- **[sql] [bug] [regression]**

  [`Select.with_statement_hint()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_statement_hint "sqlalchemy.sql.expression.Select.with_statement_hint") 등에서 메서드의 생성적 동작이 객체의 사본을 더 이상 만들지 않던 회귀를 수정했습니다.

  참고: [#11703](https://www.sqlalchemy.org/trac/ticket/11703)

### schema

- **[schema] [bug]**

  [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata") 작업을 통해 타입이 복사되었을 때 `Enum` 데이터 타입의 `metadata` 요소가 새 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체로 옮겨지지 않아 생성/삭제 시퀀스에서 일관되지 않은 동작이 일어나던 버그를 수정했습니다.

  참고: [#11802](https://www.sqlalchemy.org/trac/ticket/11802)

### typing

- **[typing] [bug]**

  [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns")의 타입 지정 문제를 수정했습니다.

  참고: [#11782](https://www.sqlalchemy.org/trac/ticket/11782)

### postgresql

- **[postgresql] [bug]**

  asyncpg 드라이버에서, 특히 `MissingGreenlet` 조건이나 asyncpg 자체가 발생시키지 않은 다른 오류로 롤백 또는 커밋이 실패하면 트랜잭션이 여전히 유휴 상태인데도 어떤 경우든 asyncpg 트랜잭션을 버리던 심각한 문제를 수정했습니다. 이로 인해 서버 측에 유휴 트랜잭션이 남은 상태로 연결 풀에 되돌아갔습니다. 이제 asyncpg 자체의 외부에서 발생한 오류에 대해서는 “트랜잭션 닫힘” 플래그가 리셋되지 않습니다. asyncpg 자체가 `.commit()` 또는 `.rollback()`에 대해 오류를 발생시키면, 그때는 asyncpg가 이 트랜잭션을 버립니다.

  This change is also **backported** to: 1.4.54

  참고: [#11819](https://www.sqlalchemy.org/trac/ticket/11819)
- **[postgresql] [bug]**

  모든 상황에서 이 호출의 복원력을 개선한, [#10717](https://www.sqlalchemy.org/trac/ticket/10717)에서 처음 이루어진 asyncpg `terminate()` 수정을 개정합니다. 정상적인 `.close()`에 실패한 것으로 가로채 이후 `.terminate()`를 호출하도록 진행하는 예외 목록에 `asyncio.CancelledError`를 추가합니다.

  참고: [#11821](https://www.sqlalchemy.org/trac/ticket/11821)

### mysql

- **[mysql] [bug]**

  INSERT..FROM SELECT를 ON DUPLICATE KEY UPDATE와 함께 사용하면 MySQL 8 이상에서 “AS new” 절이 잘못 렌더링되어 구문 오류가 발생하던 MySQL 방언의 문제를 수정했습니다. MySQL 8에서 “new” 별칭을 사용하는 경우 이 절이 VALUES 절 뒤에 와야 하지만, FROM SELECT 절 뒤에 오는 것은 허용되지 않습니다.

  참고: [#11731](https://www.sqlalchemy.org/trac/ticket/11731)

### sqlite

- **[sqlite] [bug]**

  SQLite 방언이 CHECK 제약 조건의 이름과 내용을 리플렉션하는 데 사용하는 정규식을 개선했습니다. 이제 제약 조건 텍스트와 제약 조건 이름 중 하나 또는 둘 다에 줄바꿈, 탭 또는 공백 문자가 있는 제약 조건이 제대로 리플렉션됩니다. Jeff Horemans님이 풀 리퀘스트를 제공했습니다.

  참고: [#11677](https://www.sqlalchemy.org/trac/ticket/11677)
- **[sqlite] [bug]**

  SQLite CREATE TABLE 문의 열 정의 안에 인라인으로 정의된 UNIQUE 제약 조건의 이름과 내용을 리플렉션하는 데 SQLite 방언이 사용하는 정규식을 개선하여, 열 / 제약 조건 줄에 있는 탭 문자를 수용합니다. John A Stevenson님이 풀 리퀘스트를 제공했습니다.

  참고: [#11746](https://www.sqlalchemy.org/trac/ticket/11746)

### mssql

- **[mssql] [bug]**

  pymssql 드라이버에서 연결 끊김 상황을 판단하는 오류 문자열 목록에 “The server failed to resume the transaction” 오류를 추가했습니다. pymssql을 사용하는 한 사용자가 그 밖의 조건은 알 수 없는 상황에서, 깔끔하게 핑이 되지 않는 사용 불가능한 연결을 연결 풀에 남기는 것을 관찰했습니다.

  참고: [#11822](https://www.sqlalchemy.org/trac/ticket/11822)

### tests

- **[tests] [bug]**

  테스트 스위트의 `SuiteRequirements` 클래스에 누락된 `array_type` 프로퍼티를 추가했습니다.

## 2.0.32

릴리스: August 5, 2024

### general

- **[general] [bug] [regression]**

  [`MappedCollection`](../orm/collection_api.md#sqlalchemy.orm.MappedCollection "sqlalchemy.orm.MappedCollection"), [`mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.mapped_collection "sqlalchemy.orm.mapped_collection"), [`column_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.column_mapped_collection "sqlalchemy.orm.column_mapped_collection"), [`attribute_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection")을 포함하여 `sqlalalchemy.orm.collections.*`에서 제거된 레거시 클래스 이름을 복원했습니다. Takashi Kajinami님이 풀 리퀘스트를 제공했습니다.

  참고: [#11435](https://www.sqlalchemy.org/trac/ticket/11435)

### orm

- **[orm] [usecase]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")의 [`aliased.name`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.name "sqlalchemy.orm.aliased") 매개변수를 이제 [`aliased.flat`](../orm/queryguide/api.md#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased") 매개변수와 함께 사용할 수 있으며, 이름을 접두사로 붙이는 명명 규칙에 따라 테이블별 이름을 생성합니다. Eric Atkin님이 풀 리퀘스트를 제공했습니다.

  참고: [#11575](https://www.sqlalchemy.org/trac/ticket/11575)
- **[orm] [bug] [regression]**

  1.4부터 있던 회귀를 수정했습니다. 임시 객체에서 “dynamic” 전략을 사용하는 컬렉션에 접근하여 쿼리를 시도하면, 1.3에서 발생하던 예상된 [`NoResultFound`](../core/exceptions.md#sqlalchemy.exc.NoResultFound "sqlalchemy.exc.NoResultFound") 대신 내부 오류가 발생했습니다.

  This change is also **backported** to: 1.4.53

  참고: [#11562](https://www.sqlalchemy.org/trac/ticket/11562)
- **[orm] [bug]**

  매퍼에 직접 구성된 즉시 로딩을 비활성화하기 위해 [`Query.enable_eagerloads()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.enable_eagerloads "sqlalchemy.orm.Query.enable_eagerloads")와 [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per") 메서드를 동시에 사용하면 조용히 무시되어 오류나 예상치 못한 어트리뷰트 즉시 채우기가 발생하던 문제를 수정했습니다.

  참고: [#10834](https://www.sqlalchemy.org/trac/ticket/10834)
- **[orm] [bug] [regression]**

  [#10279](https://www.sqlalchemy.org/trac/ticket/10279)로 인해 2.0.21에서 나타난 회귀를 수정했습니다. 서브클래스를 다형적으로 로드하도록 지정하면서 상속 계층의 기반인 ORM 클래스에 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete") 또는 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update")를 사용하면, 다형 조인이 UPDATE 또는 DELETE 문으로 누출되고 잘못된 SQL이 생성되던 문제입니다.

  참고: [#11625](https://www.sqlalchemy.org/trac/ticket/11625)
- **[orm] [bug] [regression]**

  [`Session.bulk_insert_mappings.return_defaults`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings.params.return_defaults "sqlalchemy.orm.Session.bulk_insert_mappings") 매개변수를 사용해도 전달된 딕셔너리에 새로 생성된 기본 키 값이 채워지지 않던 [`Session.bulk_insert_mappings()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings "sqlalchemy.orm.Session.bulk_insert_mappings")의 1.4 버전부터의 회귀를 수정했습니다.

  참고: [#11661](https://www.sqlalchemy.org/trac/ticket/11661)
- **[orm]**

  `ConnectionEvents.engine_connect()` 이벤트가 트랜잭션을 열린 상태로 남길 수 있음을 알리는 경고를 추가했습니다. 이는 해당 엔진을 바인드로 사용하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 동작을 바꿀 수 있습니다. SQLAlchemy 2.1에서는 대신 세션 바인드가 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이면 모든 경우에 [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")가 무시됩니다.

  참고: [#11163](https://www.sqlalchemy.org/trac/ticket/11163)

### examples

- **[examples] [bug]**

  history_meta 예제에서 행이 삭제된 뒤 같은 기본 키 식별자를 재사용하는 새 행으로 대체될 수 있는 테이블의 사용 사례에 맞게, 버전 관리되는 테이블의 “version” 열이 INSERT 시 히스토리 테이블의 가장 최근 버전 번호를 기본값으로 가져야 하는 문제를 수정했습니다. 이 수정은 메인 테이블에서 INSERT마다 SELECT 쿼리를 하나 더 추가하므로 비효율적일 수 있습니다. 기본 키를 재사용하지 않는 경우에는 기본값 함수를 생략할 수 있습니다. Philipp H. v. Loewenfeld님이 패치를 제공했습니다.

  참고: [#10267](https://www.sqlalchemy.org/trac/ticket/10267)

### engine

- **[engine] [bug]**

  ”insertmanyvalues” 기능에서 특정 `cursor.fetchall()` 호출이 SQLAlchemy의 예외 래퍼로 감싸져 있지 않던 문제를 수정했습니다. pyodbc를 사용할 때 이 호출은 가져오기 중에 데이터베이스 예외를 발생시킬 수 있는 것으로 보입니다.

  참고: [#11532](https://www.sqlalchemy.org/trac/ticket/11532)

### sql

- **[sql] [bug]**

  [#11471](https://www.sqlalchemy.org/trac/ticket/11471)의 후속 작업으로, `CompoundSelectState` 구성 요소의 `CompoundSelectState.add_cte()` 메서드를 사용하면 서로 다른 CTE 표현식을 구별하는 올바른 캐시 키가 설정되지 않던 캐싱 문제를 수정합니다. [#11544](https://www.sqlalchemy.org/trac/ticket/11544)에서 수정한 것과 유사한 문제를 감지하는 테스트도 추가했습니다.

  참고: [#11471](https://www.sqlalchemy.org/trac/ticket/11471)
- **[sql] [bug]**

  ORDER BY가 문에 이미 있는 레이블 이름을 대상으로 해야 하는지 결정할 때 `Operators.nulls_first()`와 `Operators.nulls_last()` 수정자가 `Operators.desc()` 및 `Operators.asc()`와 같은 방식으로 처리되지 않던 버그를 수정했습니다. 이제 네 수정자 모두 ORDER BY 안에서 동일하게 처리됩니다.

  참고: [#11592](https://www.sqlalchemy.org/trac/ticket/11592)

### schema

- **[schema] [bug]**

  [#11365](https://www.sqlalchemy.org/trac/ticket/11365)와 [#11360](https://www.sqlalchemy.org/trac/ticket/11360)에 이어, [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입의 언피클로 인해 발생하는 이벤트 시스템의 추가 문제를 수정했습니다. 새 프로세스에서 언피클할 때 이벤트 구조의 동적으로 생성된 요소가 존재하지 않던 문제입니다.

  참고: [#11530](https://www.sqlalchemy.org/trac/ticket/11530)

### typing

- **[typing] [bug]**

  mypy 1.11.0과의 호환성을 확보하기 위해 내부 타입 지정 문제를 수정했습니다. 여기에는 SQLAlchemy 1.4 스타일 코드에서 사용하는 사용 중단된 mypy 플러그인에서 발생한 문제가 포함되지 않습니다. 수정된 호환성을 나타내는 이 플러그인의 추가 변경 노트를 참조하세요.

### mypy

- **[mypy] [bug]**

  mypy 인터프리터의 변경이 플러그인이 사용하는 접근 방식과 더 이상 호환되지 않으므로, 사용 중단된 mypy 플러그인은 최신 mypy 1.11.0 시리즈에서 더 이상 완전히 작동하지 않습니다. 코드가 sqlalchemy2-stubs와 함께 mypy 플러그인에 의존하는 경우, mypy를 1.11.0 시리즈 미만으로 고정하는 것이 좋습니다. SQLAlchemy 2.0 시리즈로 업그레이드하고 최신 타입 어노테이션으로 마이그레이션하는 것을 고려하세요.

  더 보기

  mypy_toplevel – 절이 제거되었습니다

  This change is also **backported** to: 1.4.53

### postgresql

- **[postgresql] [bug]**

  이제 psycopg2가 “SSL SYSCALL error: Success” 오류 메시지를 던지면 풀을 무효화하는 연결 끊김 이벤트로 간주합니다. 이 오류는 Postgres에 대한 SSL 연결이 비정상적으로 종료될 때 발생할 수 있습니다.

  참고: [#11522](https://www.sqlalchemy.org/trac/ticket/11522)
- **[postgresql] [bug]**

  주어진 표현식에 콜레이션을 명시적으로 설정하는 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 구성 요소가 표현식의 내부 타입 객체에 대한 콜레이션 설정을 유지하던 문제를 수정했습니다. 이로 인해 asyncpg와 같이 명시적인 타입 캐스트를 렌더링하는 특정 방언에서 이후의 표현식에 사용될 때 SQL 표현식에 두 콜레이션이 한꺼번에 명시되었습니다. 이제 [`collate()`](../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 구성 요소는 문자열 타입이라고 가정하고, 새 콜레이션을 명시적으로 포함하는 자체 타입을 할당합니다.

  참고: [#11576](https://www.sqlalchemy.org/trac/ticket/11576)

### mysql

- **[mysql] [bug]**

  퍼센트 기호를 포함한 ENUM 값이 드라이버에 맞게 제대로 이스케이프되지 않던 MySQL 방언의 문제를 수정했습니다.

  참고: [#11479](https://www.sqlalchemy.org/trac/ticket/11479)

### sqlite

- **[sqlite] [bug] [reflection]**

  복잡한 표현식을 올바르게 고려하도록 SQLite의 계산된 열 리플렉션을 수정했습니다.

  This change is also **backported** to: 1.4.53

  참고: [#11582](https://www.sqlalchemy.org/trac/ticket/11582)

### mssql

- **[mssql] [bug]**

  윈도 함수의 “프레임 지정”(예: “ROWS BETWEEN” 등)을 렌더링할 때 SQL Server 드라이버가 바인드 매개변수를 지원하지 않는 문제를 수정했습니다.

  This change is also **backported** to: 1.4.53

  참고: [#11514](https://www.sqlalchemy.org/trac/ticket/11514)

### oracle

- **[oracle] [usecase]**

  oracledb async 방언에 서버 측 커서에 대한 API 지원을 추가하여, [`AsyncConnection.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 및 유사한 스트림 메서드를 사용할 수 있게 했습니다.

  참고: [#10820](https://www.sqlalchemy.org/trac/ticket/10820)
- **[oracle] [usecase]**

  oracledb 방언에 2단계 트랜잭션을 구현했습니다. 과거에 이 기능은 cx_Oracle 방언에서 동작한 적이 없지만, 후속 드라이버인 oracledb의 최근 개선으로 이제 가능해졌습니다. 2단계 트랜잭션 API는 Core 수준에서 [`Connection.begin_twophase()`](../core/connections.md#sqlalchemy.engine.Connection.begin_twophase "sqlalchemy.engine.Connection.begin_twophase") 메서드를 통해 사용할 수 있습니다.

  참고: [#11480](https://www.sqlalchemy.org/trac/ticket/11480)
- **[oracle] [bug]**

  압축 옵션을 지원하지 않는 Oracle 10.2 이하에서의 테이블 리플렉션을 수정했습니다.

  참고: [#11557](https://www.sqlalchemy.org/trac/ticket/11557)
- **[oracle] [bug] [sqlite]**

  Oracle용 비트 연산자를 구현했습니다. 이 데이터베이스가 사용하는 비표준 구문 때문에 이전에는 동작하지 않았습니다. Oracle의 비트 “or” 및 “xor” 지원은 서버 버전 21부터 시작됩니다. 추가로 SQLite의 “xor” 구현도 고쳤습니다.

  이 변경의 일환으로 방언 준수 테스트 스위트를 강화하여 서버 측 비트 연산 테스트 지원을 포함했습니다. 서드파티 방언 작성자는 이 테스트를 활성화하려면 requirements.py 파일의 새 “supports_bitwise” 메서드를 참조하세요.

  참고: [#11663](https://www.sqlalchemy.org/trac/ticket/11663)

## 2.0.31

릴리스: June 18, 2024

### general

- **[general] [bug]**

  현재 가능한 범위까지 완전한 Python 3.13 지원을 설정하고, 내부 언어 헬퍼와 serializer 확장 모듈의 문제를 수정했습니다.

  버전 1.4의 경우, 두 단어로 된 이름에 밑줄 대신 대시를 사용하도록 setup.cfg의 “extras” 이름도 현대화합니다. 잠재적인 호환성 문제를 수용하기 위해 밑줄 이름도 여전히 존재합니다.

  This change is also **backported** to: 1.4.53

  참고: [#11417](https://www.sqlalchemy.org/trac/ticket/11417)
- **[general] [bug]**

  현재 가능한 범위까지 완전한 Python 3.13 지원을 설정하고, 내부 언어 헬퍼와 serializer 확장 모듈의 문제를 수정했습니다.

  참고: [#11417](https://www.sqlalchemy.org/trac/ticket/11417)

### orm

- **[orm] [usecase]**

  반환되는 `AliasedClass`의 이름을 지정할 수 있는 누락된 매개변수 [`with_polymorphic.name`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic.params.name "sqlalchemy.orm.with_polymorphic")을 추가했습니다.

  참고: [#11361](https://www.sqlalchemy.org/trac/ticket/11361)
- **[orm] [bug]**

  적응(adapt)된 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 또는 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean") 데이터 타입이 있으면 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션을 직렬화할 수 없던 문제를 수정했습니다. 이 특정 상황은 타입 객체가 자주 복사되는 ORM Annotated Declarative 형식 안에서 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")이나 [`Boolean`](../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")을 사용할 때 발생할 수 있었습니다.

  참고: [#11365](https://www.sqlalchemy.org/trac/ticket/11365)
- **[orm] [bug]**

  서브클래스별 [`Mapper.with_polymorphic`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 설정이 포함된 상속 서브클래스를 대상으로 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 로더 옵션을 사용하면 효과가 없던 문제를 수정했습니다.

  참고: [#11446](https://www.sqlalchemy.org/trac/ticket/11446)
- **[orm] [bug]**

  [`joinedload.innerjoin`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload") 매개변수와 관련된 매우 오래된 문제를 수정했습니다. 자기 참조 또는 기타 순환 관계를 따라가는 조인 즉시 로딩도 포함하는 쿼리에 이 매개변수를 섞어 사용하고, 보조 테이블에 추가된 내부 조인 등의 복잡한 요인까지 더해지면, 특정 내부 조인이 쿼리의 잘못된 부분에 끼워 넣어질 가능성이 있었습니다. 끼워 넣기를 어디에서 진행할지 더 잘 결정하도록 이 작업을 하는 내부 메서드에 상태를 추가했습니다.

  참고: [#11449](https://www.sqlalchemy.org/trac/ticket/11449)
- **[orm] [bug] [regression]**

  `__abstract__` 클래스를 포함한 상위 클래스나 선언적 기반 자체에서, `__table__` 지시문을 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용하는 클래스 함수로 선언할 수 없던 ORM Declarative의 버그를 수정했습니다. 이는 1.4에서는 동작하던 것의 회귀이며, 이 특정 사용 사례에 대한 테스트는 없었던 것으로 보입니다.

  참고: [#11509](https://www.sqlalchemy.org/trac/ticket/11509)

### engine

- **[engine] [usecase]**

  asyncio 호출을 greenlet에 맞게 조정하는 데 사용되는 내부 표현을 수정하여, SQLAlchemy의 “greenlet-to-asyncio” 패턴을 직접 구현하는 서드파티 라이브러리와 덕 타이핑으로 호환될 수 있게 했습니다. `__sqlalchemy_greenlet_provider__ = True` 어트리뷰트가 있는 greenlet 안에서 코드를 실행하면 `sqlalchemy.util.await_only()`를 직접 호출할 수 있습니다.

  This change is also **backported** to: 1.4.53

### sql

- **[sql] [bug]**

  [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 구성 요소의 [`TextualSelect.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect.add_cte "sqlalchemy.sql.expression.TextualSelect.add_cte") 메서드를 사용하면 서로 다른 CTE 표현식을 구별하는 올바른 캐시 키가 설정되지 않던 캐싱 문제를 수정했습니다.

  This change is also **backported** to: 1.4.53

  참고: [#11471](https://www.sqlalchemy.org/trac/ticket/11471)
- **[sql] [bug]**

  무제한 range 또는 rows가 있는 [`over()`](../core/sqlelement.md#sqlalchemy.sql.expression.over "sqlalchemy.sql.expression.over") 절을 직렬화할 때의 문제를 수정했습니다.

  참고: [#11422](https://www.sqlalchemy.org/trac/ticket/11422)
- **[sql] [bug]**

  누락된 메서드 [`FunctionFilter.within_group()`](../core/sqlelement.md#sqlalchemy.sql.expression.FunctionFilter.within_group "sqlalchemy.sql.expression.FunctionFilter.within_group")과 `WithinGroup.filter()`를 추가했습니다

  참고: [#11423](https://www.sqlalchemy.org/trac/ticket/11423)
- **[sql] [bug]**

  기존 함수를 제자리에서 변경하던 [`FunctionFilter.filter()`](../core/sqlelement.md#sqlalchemy.sql.expression.FunctionFilter.filter "sqlalchemy.sql.expression.FunctionFilter.filter")의 버그를 수정했습니다. 이제 SQLAlchemy API의 나머지 부분과 같이, 원본을 변경하는 대신 새 인스턴스를 반환합니다.

  참고: [#11426](https://www.sqlalchemy.org/trac/ticket/11426)

### schema

- **[schema] [usecase]**

  [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")과의 호환성을 위해 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column")의 별칭으로 [`Column.insert_default`](../core/metadata.md#sqlalchemy.schema.Column.params.insert_default "sqlalchemy.schema.Column")를 추가했습니다.

  참고: [#11374](https://www.sqlalchemy.org/trac/ticket/11374)

### mysql

- **[mysql] [usecase] [reflection]**

  MySQL 및 MariaDB 방언에 누락된 외래 키 리플렉션 옵션 `SET DEFAULT`를 추가했습니다. Quentin Roche님이 풀 리퀘스트를 제공했습니다.

  참고: [#11285](https://www.sqlalchemy.org/trac/ticket/11285)

## 2.0.30

릴리스: May 5, 2024

### orm

- **[orm] [bug]**

  [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용해 생성된 문을 감지하는 새 어트리뷰트 [`ORMExecuteState.is_from_statement`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_from_statement "sqlalchemy.orm.ORMExecuteState.is_from_statement")를 추가했습니다. 또한 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 메서드 자체에 전달되는 요소에 따라 [`ORMExecuteState.is_select`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_select "sqlalchemy.orm.ORMExecuteState.is_select"), [`ORMExecuteState.is_insert`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_insert "sqlalchemy.orm.ORMExecuteState.is_insert"), [`ORMExecuteState.is_update`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_update "sqlalchemy.orm.ORMExecuteState.is_update"), [`ORMExecuteState.is_delete`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_delete "sqlalchemy.orm.ORMExecuteState.is_delete")를 설정하도록 `FromStatement`를 개선했습니다.

  참고: [#11220](https://www.sqlalchemy.org/trac/ticket/11220)
- **[orm] [bug]**

  상위 클래스에서 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")로 정의된 어트리뷰트가 로드 시 내부 예외를 일으키던 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션의 문제를 수정했습니다.

  참고: [#11291](https://www.sqlalchemy.org/trac/ticket/11291)
- **[orm] [bug] [regression]**

  [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")와 같은 비전파 로더와 함께 [`defaultload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")를 사용하면 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")가 지연 로드 작업으로 전파되던 1.4부터의 회귀를 수정했습니다. 이 옵션은 원래 로드에서만 오도록 의도된 것이므로 잘못된 쿼리가 생성되었습니다.

  참고: [#11292](https://www.sqlalchemy.org/trac/ticket/11292)
- **[orm] [bug]**

  [**PEP 695**](https://peps.python.org/pep-0695/) 타입 별칭을 사용해 정의한 리터럴이 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입 추론에서 동작하지 않던 ORM Annotated Declarative의 타입 지정 문제를 수정했습니다. Alc-Alc님이 풀 리퀘스트를 제공했습니다.

  참고: [#11305](https://www.sqlalchemy.org/trac/ticket/11305)
- **[orm] [bug]**

  [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션에서 출력되는 SELECT가 반환된 결과 행 중 가장 하위의 클래스만 수용하여, 결과에 중간 클래스의 구체적인 인스턴스가 없으면 중간 클래스 어트리뷰트가 로드되지 않던 문제를 수정했습니다. 이 문제는 다단계 상속 계층에서만 나타났습니다.

  참고: [#11327](https://www.sqlalchemy.org/trac/ticket/11327)
- **[orm] [bug]**

  `return_defaults=True`를 사용할 때 생성되는 식별 키의 형식이 잘못되던 [`Session.bulk_save_objects()`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_save_objects "sqlalchemy.orm.Session.bulk_save_objects")의 문제를 수정했습니다. 이로 인해 피클 중 오류와 식별 맵 불일치가 발생할 수 있었습니다.

  참고: [#11332](https://www.sqlalchemy.org/trac/ticket/11332)
- **[orm] [bug]**

  문에 중복된 열 이름이 있을 때, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 달리 ORM 지원 [`select`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 사용하면 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 어트리뷰트 키 이름이 올바르지 않던 문제를 수정했습니다.

  참고: [#11347](https://www.sqlalchemy.org/trac/ticket/11347)

### engine

- **[engine] [bug]**

  이미 메시지를 로깅한 연결에서 `logging_token` 값을 변경해도 새 로깅 토큰이 반영되지 않던 [`Connection.execution_options.logging_token`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.logging_token "sqlalchemy.engine.Connection.execution_options") 옵션의 문제를 수정했습니다. 특히 BEGIN 로깅 메시지가 이미 출력된 상태이므로, [`Session.connection()`](../orm/session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")을 사용해 연결의 옵션을 변경할 수 없었습니다.

  참고: [#11210](https://www.sqlalchemy.org/trac/ticket/11210)
- **[engine] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 columns 절에 있는 중복된 `Column` 또는 유사 객체의 처리에 영향을 주던 커서 처리 문제를 수정했습니다. SELECT 목록에서 임의의 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 절과 함께 사용할 때와 객체의 [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings")를 가져오려고 할 때 모두 내부 오류가 발생했습니다.

  참고: [#11306](https://www.sqlalchemy.org/trac/ticket/11306)

### typing

- **[typing] [bug] [regression]**

  asyncio `run_sync()` 메서드에 `ParamSpec`을 추가한 2.0.29 버전의 [#11055](https://www.sqlalchemy.org/trac/ticket/11055)로 인한 타입 지정 회귀를 수정했습니다. mypy 문제로 인해 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")와 함께 [`AsyncConnection.run_sync()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync")를 사용하면 mypy에서 실패하던 문제입니다. Francisco R. Del Roio님이 풀 리퀘스트를 제공했습니다.

  참고: [#11200](https://www.sqlalchemy.org/trac/ticket/11200)
- **[typing] [bug]**

  중첩된 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 구조의 생성이 허용되지 않던 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 타입 지정 문제를 수정했습니다.

### misc

- **[bug] [test]**

  테스트에서 `subprocess.run`을 사용할 때 `PYTHONPATH` 변수가 제대로 초기화되도록 보장합니다.

  참고: [#11268](https://www.sqlalchemy.org/trac/ticket/11268)
- **[bug] [installation]**

  예상치 못한 어트리뷰트를 검사하는 내부 클래스가 앞으로 나올 Python 3.13에서 올바르게 동작하도록 수정했습니다. Edgar Ramírez-Mondragón님이 풀 리퀘스트를 제공했습니다.

  참고: [#11334](https://www.sqlalchemy.org/trac/ticket/11334)

## 2.0.29

릴리스: March 23, 2024

### orm

- **[orm] [usecase]**

  [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 컨테이너에 연결하기 위해 [**PEP 695**](https://peps.python.org/pep-0695/) `TypeAliasType` 구성 요소와 python 3.12 네이티브 `type` 키워드를 사용할 때, 이들이 ORM Annotated Declarative 형식에서 동작하도록 지원을 추가했습니다. 이로써 이러한 구성 요소가 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 타입 지정 컨테이너 안에서 사용될 때 `Annotated`의 해석이 진행될 수 있습니다.

  참고: [#11130](https://www.sqlalchemy.org/trac/ticket/11130)
- **[orm] [bug]**

  [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")가 아닌 [`Relationship`](../orm/internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")을 사용해 관계의 타입을 지정하면 해당 어트리뷰트에 의도치 않게 “dynamic” 관계 로더 전략이 적용되던 Declarative 문제를 수정했습니다.

  참고: [#10611](https://www.sqlalchemy.org/trac/ticket/10611)
- **[orm] [bug]**

  [`mapped_column.index`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.index "sqlalchemy.orm.mapped_column") 또는 [`mapped_column.unique`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.unique "sqlalchemy.orm.mapped_column")를 False로 설정한 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 때, 해당 매개변수가 `True`로 설정된 `Annotated` 요소가 들어오면 이 설정이 재정의되던 ORM annotated declarative의 문제를 수정했습니다. 직접 지정한 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 요소가 더 구체적이므로 우선해야 하는데도 그러했습니다. 로컬 값 `False`가 annotated 요소에서 들어오는 `True` 값보다 여전히 우선하도록 불리언을 조정하는 로직을 개선했습니다.

  참고: [#11091](https://www.sqlalchemy.org/trac/ticket/11091)
- **[orm] [bug] [regression]**

  [#11085](https://www.sqlalchemy.org/trac/ticket/11085)의 수정으로 인한 2.0.28 버전부터의 회귀를 수정했습니다. 내부적으로 좀 더 레거시한 패턴을 사용하는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 로더 옵션에 추가 로더 조건 기능을 함께 사용하면, 캐시 이후의 바인드 매개변수 값을 조정하는 새로운 방법이 이 로더 옵션의 구현을 방해하던 문제입니다.

  참고: [#11173](https://www.sqlalchemy.org/trac/ticket/11173)

### engine

- **[engine] [bug]**

  명시적인 스키마 이름이 있는 명시적 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 같은 “인라인 실행” 기본값 생성기가 있는 기본 키 열을 사용하면서 동시에 [`Connection.execution_options.schema_translate_map`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.schema_translate_map "sqlalchemy.engine.Connection.execution_options") 기능을 사용하면, 시퀀스나 매개변수가 제대로 렌더링되지 않아 오류가 발생하던 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 기능의 문제를 수정했습니다.

  참고: [#11157](https://www.sqlalchemy.org/trac/ticket/11157)
- **[engine] [bug]**

  [#9618](https://www.sqlalchemy.org/trac/ticket/9618)에 대해 2.0.10 버전에서 이루어진 조정을 변경했습니다. 이 조정은 대량 INSERT의 RETURNING 행을 전달된 매개변수와 맞추는 동작을 추가한 것이었습니다. 이 동작에는 이미 DB용으로 변환된 바인드 매개변수 값과 반환된 행 값의 비교가 포함되어 있었는데, 서로 다른 DBAPI가 이러한 값을 받는 방식과 반환하는 방식의 세부 사항에 따라 UUID와 같은 SQL 열 타입에서는 이 비교가 항상 “대칭적”이지 않았으므로, 이러한 열 타입에 “sentinel value resolver” 메서드를 추가로 두어야 했습니다. 안타깝게도 이로 인해 이 특수 메서드를 구현하지 않은 SQLModel과 같은 라이브러리의 UUID/GUID 타입 등 서드파티 열 타입이 깨지면서 “Can’t match sentinel values in result set to parameter sets” 오류가 발생했습니다. 새 메서드의 공개 버전을 포함해 “insertmanyvalues” 기능의 이 구현 세부 사항을 더 설명하고 문서화하려 하기보다는, 이 추가 변환 단계가 더 이상 필요하지 않도록 접근 방식을 개정했습니다. 이제 비교 로직은 변환 전의 바인드 매개변수 값과 결과 처리 후의 값을 비교하며, 두 값은 항상 일치하는 데이터 타입이어야 합니다. 드문 경우이지만 대량 INSERT의 “sentinel” 열에 사용되기도 하는 사용자 정의 SQL 열 타입이 같은 값 타입을 받고 반환하지 않으면 “Can’t match” 오류가 발생합니다. 그러나 반환되는 것과 같은 Python 데이터 타입을 전달하면 되므로 해결 방법은 간단합니다.

  참고: [#11160](https://www.sqlalchemy.org/trac/ticket/11160)

### sql

- **[sql] [bug] [regression]**

  [“with_variant()”가 타입을 변경하는 대신 원래 TypeEngine을 복제함](whatsnew_20.md#change-6980)에서 도입된 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드의 리팩터링이 `.copy()` 메서드를 수용하지 못해 설정된 variant 매핑이 사라지던 1.4 시리즈부터의 회귀를 수정했습니다. 이는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")과 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY")와 같은 타입을 포함하는 “스키마” 타입이, 타입 복사가 관여하는 믹스인이 있는 ORM Declarative 매핑의 컨텍스트에서 사용되는 매우 특정한 경우에 문제가 됩니다. 이제 variant 매핑도 복사됩니다.

  참고: [#11176](https://www.sqlalchemy.org/trac/ticket/11176)

### typing

- **[typing] [bug]**

  [**PEP 612**](https://peps.python.org/pep-0612/) `ParamSpec` 변수를 활용하여, asyncio `run_sync()` 메서드가 전달된 콜러블에 따라 매개변수의 타입을 올바르게 지정할 수 있도록 타입 지정 문제를 수정했습니다. Francisco R. Del Roio님이 풀 리퀘스트를 제공했습니다.

  참고: [#11055](https://www.sqlalchemy.org/trac/ticket/11055)

### postgresql

- **[postgresql] [usecase]**

  PostgreSQL 방언은 이제 도메인을 타입으로 가지는 열을 리플렉션할 때 [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 인스턴스를 반환합니다. 이전에는 대신 도메인의 데이터 타입이 반환되었습니다. 이 변경의 일환으로 텍스트 타입의 콜레이션도 반환하도록 도메인 리플렉션을 개선했습니다. Thomas Stephenson님이 풀 리퀘스트를 제공했습니다.

  참고: [#10693](https://www.sqlalchemy.org/trac/ticket/10693)

### tests

- **[tests] [bug]**

  asyncio 관련 테스트의 실행 방식에 관한 테스트 스위트 개선을 SQLAlchemy 2.0에 백포트했습니다. 이제 `asyncio.get_running_loop()` 기반의 이전 구현에 의존하지 않고, 더 새로운 Python 3.11 `asyncio.Runner` 또는 백포트된 동등한 구현을 사용합니다. 이로써 CPU 부하가 걸린 하드웨어에서 대규모 스위트를 실행할 때 이벤트 루프가 손상되는 것으로 보이며 연쇄적인 실패로 이어지는 문제를 막을 수 있기를 기대합니다.

  참고: [#11187](https://www.sqlalchemy.org/trac/ticket/11187)

## 2.0.28

릴리스: March 4, 2024

### orm

- **[orm] [bug] [regression]**

  [#9779](https://www.sqlalchemy.org/trac/ticket/9779)로 인해 관계의 `and_()` 표현식에서 “secondary” 테이블을 사용하면, [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 표현식 안에서 “secondary” 테이블이 일반적으로 렌더링되는 방식에 맞게 별칭이 지정되지 않아 유효하지 않은 쿼리가 생성되던 회귀를 수정했습니다.

  참고: [#11010](https://www.sqlalchemy.org/trac/ticket/11010)
- **[orm] [bug] [performance] [regression]**

  2.0.23에 릴리스된 [#10570](https://www.sqlalchemy.org/trac/ticket/10570)의 수정을 조정했습니다. 이 수정은 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 구성 요소 안에서 사용되는 캐시 키 생성들 사이에서 바뀔 수 있는 바인드 매개변수 값을 맞추는 새 로직을 추가한 것이었습니다. 새 로직은 새 바인드 매개변수 값을 문과 연결하는 접근 방식을 변경하여, 매우 깊거나 복잡한 SQL 구성 요소에서 상당한 성능 저하를 일으킬 수 있는 문의 깊은 복사를 피합니다. 새 접근 방식에서는 이 깊은 복사 단계가 더 이상 필요하지 않습니다.

  참고: [#11085](https://www.sqlalchemy.org/trac/ticket/11085)

### engine

- **[engine] [usecase]**

  새 core 실행 옵션 [`Connection.execution_options.preserve_rowcount`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.preserve_rowcount "sqlalchemy.engine.Connection.execution_options")를 추가했습니다. 이 옵션을 설정하면 DBAPI 커서의 `cursor.rowcount` 어트리뷰트가 문 실행 시점에 무조건 메모이제이션되므로, DBAPI가 어떤 종류의 문에 대해 제공하는 값이든 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 [`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount") 어트리뷰트로 사용할 수 있습니다. 이로써 사용 중인 DBAPI가 지원하는 범위에서 INSERT와 SELECT 같은 문의 rowcount에 접근할 수 있습니다. [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues)도 이 옵션을 지원하며, 설정된 경우 행의 대량 INSERT에 대해 [`CursorResult.rowcount`](../core/connections.md#sqlalchemy.engine.CursorResult.rowcount "sqlalchemy.engine.CursorResult.rowcount")가 올바르게 설정되도록 보장합니다.

  참고: [#10974](https://www.sqlalchemy.org/trac/ticket/10974)

### asyncio

- **[asyncio] [bug]**

  [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")에 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 또는 기타 asyncio용이 아닌 풀 클래스를 전달하면 오류가 발생합니다. 이 엔진은 [`AsyncAdaptedQueuePool`](../core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 포함한 asyncio 호환 풀 클래스만 받습니다. [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")과 같은 다른 풀 클래스는 잠금을 전혀 수행하지 않으므로 동기 엔진과 비동기 엔진 모두와 호환됩니다.

  더 보기

  [API 문서 - 사용 가능한 풀 구현](../core/pooling.md#pool-api)

  참고: [#8771](https://www.sqlalchemy.org/trac/ticket/8771)

### tests

- **[tests] [change]**

  tox.ini 파일의 pytest 지원을 pytest 8.1을 지원하도록 업데이트했습니다.

## 2.0.27

릴리스: February 13, 2024

### postgresql

- **[postgresql] [bug] [regression]**

  방금 릴리스된 [#10863](https://www.sqlalchemy.org/trac/ticket/10863)의 수정으로 인한 회귀를 수정했습니다. “except” 블록에 유효하지 않은 예외 클래스가 추가되었는데, 실제로 그러한 예외를 잡는 상황이 일어나지 않는 한 실행되지 않는 부분이었습니다. 단위 테스트에서 이 예외 처리가 실행되도록 보장하는 mock 스타일 테스트를 추가했습니다.

  참고: [#11005](https://www.sqlalchemy.org/trac/ticket/11005)

## 2.0.26

릴리스: February 11, 2024

### orm

- **[orm] [bug]**

  로더 옵션 체인이 너무 깊어 ORM이 캐시를 비활성화한 문에 대해, “loader depth is excessively deep” 경고를 SQL 로깅의 캐싱 배지에 추가되는 더 짧은 메시지로 대체했습니다. 이 경고가 강조하는 조건은 해결하기 어렵고, 일반적으로 ORM이 SQL 캐싱을 적용하는 데 있는 한계일 뿐입니다. 향후 기능에는 캐싱이 비활성화되는 임계값을 조정하는 기능이 포함될 수 있지만, 일단 이 경고는 더 이상 성가시지 않을 것입니다.

  참고: [#10896](https://www.sqlalchemy.org/trac/ticket/10896)
- **[orm] [bug]**

  타입(예: enum)이 클래스 본문 안에 지역적으로 선언된 경우 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 컨테이너 타입 안에서 해당 타입을 사용할 수 없던 문제를 수정했습니다. 이제 eval에 사용되는 locals의 범위에 클래스 본문 자체의 locals가 포함됩니다. 또한 문자열로 사용하거나 future annotations 모드를 사용하는 경우, [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 안의 표현식이 클래스 이름 자체를 참조할 수도 있습니다.

  참고: [#10899](https://www.sqlalchemy.org/trac/ticket/10899)
- **[orm] [bug]**

  객체에 [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship")를 사용한 결과로 대상 객체에 추가 UPDATE가 출력되는 경우, [`Mapper.version_id_col`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_col "sqlalchemy.orm.Mapper") 기능과 함께 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 사용하면 올바른 버전 식별자가 사용되지 않던 문제를 수정했습니다. 이 문제는 2.0.25 버전에서 갱신만 있는 경우에 대해 막 수정된 [#10800](https://www.sqlalchemy.org/trac/ticket/10800)과 유사합니다.

  참고: [#10967](https://www.sqlalchemy.org/trac/ticket/10967)
- **[orm] [bug]**

  캐시할 수 없는 SQL 표현식을 사용하면 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 구현 안의 단언문에서 예외가 발생하던 문제를 수정했습니다. 이는 1.4 이후 2.0의 회귀였습니다.

  참고: [#10990](https://www.sqlalchemy.org/trac/ticket/10990)

### examples

- **[examples] [bug]**

  히스토리 테이블의 사본을 만들기 위해 `MetaData.to_metadata()`를 사용하면 인덱스도 복사되지만(이는 좋은 일입니다), 해당 인덱스에 사용된 명명 체계와 관계없이 인덱스 이름 충돌이 발생하던 history_meta 예제의 회귀를 수정했습니다. 이제 테이블 이름에서와 같은 방식으로 이러한 인덱스에 “_history” 접미사가 추가됩니다.

  참고: [#10920](https://www.sqlalchemy.org/trac/ticket/10920)
- **[examples] [bug]**

  examples/performance의 성능 예제 스크립트가 Oracle 데이터베이스에서 대부분 동작하도록 수정했습니다. 모든 테이블에 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 구성 요소를 추가하여 이 백엔드에서 기본 키 생성이 이루어질 수 있게 했습니다. “raw DBAPI” 사례 중 일부는 여전히 Oracle과 호환되지 않습니다.

### sql

- **[sql] [bug]**

  ”whens”의 마지막 요소에 타입이 없거나 그 외에 타입이 `None`으로 해석될 수 있는 경우, 표현식의 타입을 결정하는 로직이 [`NullType`](../core/type_api.md#sqlalchemy.types.NullType "sqlalchemy.types.NullType")을 결과로 낼 수 있던 [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case")의 문제를 수정했습니다. 주어진 모든 표현식을 스캔하여 null이 아닌 첫 번째 타입을 사용하고 타입이 항상 존재하도록 로직을 업데이트했습니다. David Evans님이 풀 리퀘스트를 제공했습니다.

  참고: [#10843](https://www.sqlalchemy.org/trac/ticket/10843)

### typing

- **[typing] [bug]**

  연결이 무효화된 경우 주어진 [`DBAPIConnection`](../core/internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") 인수가 `None`일 수 있음을 나타내도록 [`PoolEvents.checkin()`](../core/events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 이벤트의 타입 시그니처를 수정했습니다.

### postgresql

- **[postgresql] [usecase] [reflection]**

  ”NO INHERIT”로 표시된 PostgreSQL CHECK 제약 조건의 리플렉션 지원을 추가했습니다. 리플렉션된 데이터에 `no_inherit=True` 키를 설정합니다. Ellis Valentiner님이 풀 리퀘스트를 제공했습니다.

  참고: [#10777](https://www.sqlalchemy.org/trac/ticket/10777)
- **[postgresql] [usecase]**

  새 테이블의 내용을 저장하는 데 사용할 접근 메서드를 지정하는 PostgreSQL `CREATE TABLE`의 `USING <method>` 옵션을 지원합니다. Edgar Ramírez-Mondragón님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PostgreSQL 테이블 옵션](../dialects/postgresql.md#postgresql-table-options)

  참고: [#10904](https://www.sqlalchemy.org/trac/ticket/10904)
- **[postgresql] [usecase]**

  PostgreSQL RANGE와 MULTIRANGE 타입을 `Range[T]`와 `Sequence[Range[T]]`로 올바르게 타입 지정합니다. MULTIRANGE 타입의 상호 운용성을 높이기 위해 유틸리티 시퀀스 [`MultiRange`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.MultiRange "sqlalchemy.dialects.postgresql.MultiRange")를 도입했습니다.

  참고: [#9736](https://www.sqlalchemy.org/trac/ticket/9736)
- **[postgresql] [usecase]**

  [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 또는 [`MultiRange`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.MultiRange "sqlalchemy.dialects.postgresql.MultiRange") 인스턴스에서 데이터베이스 타입을 추론할 때 INT4와 INT8 범위 및 다중 범위 타입을 구별하며, 값이 INT4에 들어맞으면 INT4를 우선합니다.
- **[postgresql] [bug] [regression]**

  2.0.24 릴리스의 [#10717](https://www.sqlalchemy.org/trac/ticket/10717)로 인한 asyncpg 방언의 회귀를 수정했습니다. 종료 전에 asyncpg 연결을 정상적으로 닫으려고 시도하도록 한 변경이, 타임아웃 오류 외에 연결과 관련된 다른 잠재적 예외에 대해서는 `terminate()`로 대체되지 않아, 연결 오류와 같은 다른 이유로 정상적인 `.close()` 시도가 실패하는 경우를 고려하지 못하던 문제입니다.

  참고: [#10863](https://www.sqlalchemy.org/trac/ticket/10863)
- **[postgresql] [bug]**

  PostgreSQL 방언을 사용하면서 [`Uuid.as_uuid`](../core/type_basics.md#sqlalchemy.types.Uuid.params.as_uuid "sqlalchemy.types.Uuid") 매개변수를 False로 설정한 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입의 사용과 관련된 문제를 수정했습니다. ORM 최적화 INSERT 문(예: “insertmanyvalues” 기능)이 대량 INSERT 문에서 기본 키 UUID 값을 올바르게 맞추지 못해 오류가 발생했습니다. pymssql 드라이버에서도 유사한 문제를 수정했습니다.

### mysql

- **[mysql] [bug]**

  VIRTUAL 또는 STORED 지시문도 지정한 MySQL 열에서 NULL/NOT NULL이 제대로 리플렉션되지 않던 문제를 수정했습니다. Georg Wicke-Arndt님이 풀 리퀘스트를 제공했습니다.

  참고: [#10850](https://www.sqlalchemy.org/trac/ticket/10850)
- **[mysql] [bug]**

  asyncio 방언 asyncmy와 aiomysql에서 `.close()` 메서드가 정상적인 닫기가 아닌 것으로 보이는 문제를 수정했습니다. 이를 await할 수 있는 비표준 `.ensure_closed()` 메서드로 대체하고, `.close()`는 이른바 “terminate” 경우로 옮깁니다.

  참고: [#10893](https://www.sqlalchemy.org/trac/ticket/10893)

### mssql

- **[mssql] [bug]**

  pymssql 방언을 사용하면서 [`Uuid.as_uuid`](../core/type_basics.md#sqlalchemy.types.Uuid.params.as_uuid "sqlalchemy.types.Uuid") 매개변수를 False로 설정한 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입의 사용과 관련된 문제를 수정했습니다. ORM 최적화 INSERT 문(예: “insertmanyvalues” 기능)이 대량 INSERT 문에서 기본 키 UUID 값을 올바르게 맞추지 못해 오류가 발생했습니다. PostgreSQL 드라이버에서도 유사한 문제를 수정했습니다.

### oracle

- **[oracle] [bug] [performance]**

  드라이버가 설정한 값을 사용하도록 Oracle 방언의 기본 arraysize를 변경했습니다. 이 글을 쓰는 시점에서 그 값은 cx_oracle과 oracledb 모두 100입니다. 이전에는 기본적으로 50으로 설정되었습니다. 50으로 설정하면 느린 네트워크에서 수백 개의 행을 가져올 때 cx_oracle/oracledb를 단독으로 사용하는 경우에 비해 상당한 성능 저하가 발생할 수 있었습니다.

  참고: [#10877](https://www.sqlalchemy.org/trac/ticket/10877)

## 2.0.25

릴리스: January 2, 2024

### orm

- **[orm] [usecase]**

  ORM Annotated Declarative 매핑에서 사용자 정의 타입 맵을 해석할 때 Python 3.12 pep-695 타입 별칭 구조에 대한 예비 지원을 추가했습니다.

  참고: [#10807](https://www.sqlalchemy.org/trac/ticket/10807)
- **[orm] [bug]**

  매퍼 version_id_col을 사용하면서 동시에 [`relationship.post_update`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.post_update "sqlalchemy.orm.relationship") 기능을 사용할 때, 해당 플러시에서 이미 버전 카운터를 올린 UPDATE가 출력된 경우 post-update 기능이 출력하는 두 번째 UPDATE 문이 올바른 버전 식별자를 사용하지 못하는 상황이 생길 수 있던 문제를 수정했습니다.

  참고: [#10800](https://www.sqlalchemy.org/trac/ticket/10800)
- **[orm] [bug]**

  future 스타일 어노테이션을 사용하지 않고 왼쪽 타입이 문자열이 아닌 클래스로 주어진 경우, ORM Annotated Declarative가 컬렉션을 지정하지 않은 관계의 왼쪽을 uselist=True로 잘못 해석하던 문제를 수정했습니다.

  참고: [#10815](https://www.sqlalchemy.org/trac/ticket/10815)

### sql

- **[sql] [bug]**

  불리언 비교의 부정 컨텍스트에서 [`any_()`](../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") / [`all_()`](../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 컴파일을 개선했습니다. 이제 등호 연산자를 같지 않음으로 뒤집는 대신 `NOT (expr)`를 렌더링하므로, 이러한 일반적이지 않은 연산자의 부정을 더 세밀하게 제어할 수 있습니다.

  참고: [#10817](https://www.sqlalchemy.org/trac/ticket/10817)

### typing

- **[typing] [bug]**

  [#6810](https://www.sqlalchemy.org/trac/ticket/6810)의 일환으로 2.0.24 버전에서 `sqlalchemy.sql.functions` 모듈에 추가된 타입 지정으로 인한 회귀를 수정했습니다:

  - [`sqlalchemy.sql.expression.func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")에서 파생된 요소의 SQL 함수가 ORM 매핑 어트리뷰트와 더 효과적으로 동작하도록 pep-484 타입 지정을 추가로 개선했습니다 ([#10801](https://www.sqlalchemy.org/trac/ticket/10801))
  - 문자열과 int 같은 리터럴 표현식이 다시 올바르게 해석되도록 함수에 전달되는 인수 타입을 수정했습니다 ([#10818](https://www.sqlalchemy.org/trac/ticket/10818))

  참고: [#10801](https://www.sqlalchemy.org/trac/ticket/10801), [#10818](https://www.sqlalchemy.org/trac/ticket/10818)

### asyncio

- **[asyncio] [bug]**

  연결 풀의 asyncio 버전에서 [`AsyncEngine.dispose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.dispose "sqlalchemy.ext.asyncio.AsyncEngine.dispose")를 호출하면 asyncio 호환 뮤텍스의 사용이 완전히 다시 설정되지 않은 새 연결 풀이 생성되던 심각한 문제를 수정했습니다. 이 때문에 일반 `threading.Lock()`이 사용되어, `asyncio.gather()` 같은 동시성 기능을 사용할 때 asyncio 컨텍스트에서 교착 상태가 발생했습니다.

  This change is also **backported** to: 1.4.51

  참고: [#10813](https://www.sqlalchemy.org/trac/ticket/10813)

### oracle

- **[oracle] [asyncio]**

  asyncio 지원이 포함된 새로 릴리스된 `oracledb` DBAPI 버전을 사용하여 asyncio 모드의 [python-oracledb](../dialects/oracle.md#oracledb) 지원을 추가했습니다. 2.0 시리즈에서 이는 미리 보기 릴리스이며, 현재 구현에는 아직 [`AsyncConnection.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 지원이 포함되어 있지 않습니다. 개선된 지원은 SQLAlchemy 2.1 릴리스에 계획되어 있습니다.

  참고: [#10679](https://www.sqlalchemy.org/trac/ticket/10679)

## 2.0.24

릴리스: December 28, 2023

### orm

- **[orm] [bug]**

  버전 0.9.8에서 릴리스된 [#3208](https://www.sqlalchemy.org/trac/ticket/3208)에 대해 처음 구현된 수정을 개선했습니다. 일부 테스트 스위트 구성이나 동적 클래스 생성 환경에서 일어날 수 있는 것처럼, 개별 매핑된 클래스가 가비지 컬렉션되는 동시에 새로운 매핑된 클래스가 생성되는 경우, declarative가 내부적으로 사용하는 클래스 레지스트리에 경쟁 조건이 발생할 수 있었습니다. 이미 추가된 weakref 검사에 더하여, “list changed while iterating” 오류를 피하기 위해 이터레이션 대상 항목의 리스트도 먼저 복사합니다. Yilei Yang님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.51

  참고: [#10782](https://www.sqlalchemy.org/trac/ticket/10782)
- **[orm] [bug]**

  초기화되지 않은 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소에 [`foreign()`](../orm/relationship_api.md#sqlalchemy.orm.foreign "sqlalchemy.orm.foreign") 어노테이션을 사용하면 타입이 없는 표현식이 생성되고 실제 열의 초기화 시점에 갱신되지 않아, 관계가 `use_get`을 적절하게 결정하지 못하는 등의 문제가 발생하던 것을 수정했습니다.

  참고: [#10597](https://www.sqlalchemy.org/trac/ticket/10597)
- **[orm] [bug]**

  기본 키 열에 대한 의존 규칙이 있는 관련 객체가 삭제되어 작업 단위 프로세스가 해당 기본 키 열의 값을 NULL로 설정할 때 생성되는 오류 메시지를 개선했습니다. 대상 객체와 열 이름뿐만 아니라 NULL 값이 비롯된 원본 열도 포함합니다. Jan Vollmer님이 풀 리퀘스트를 제공했습니다.

  참고: [#10668](https://www.sqlalchemy.org/trac/ticket/10668)
- **[orm] [bug]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass"), [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase"), [`DeclarativeBaseNoMeta`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBaseNoMeta "sqlalchemy.orm.DeclarativeBaseNoMeta")가 사용하는 `__init_subclass__()` 메서드가 임의의 `**kw`를 받아 `super()` 호출로 전파하도록 수정했습니다. 이로써 `__init_subclass__()` 키워드 인수를 사용하는 사용자 정의 상위 클래스와 믹스인을 더 유연하게 구성할 수 있습니다. Michael Oliver님이 풀 리퀘스트를 제공했습니다.

  참고: [#10732](https://www.sqlalchemy.org/trac/ticket/10732)
- **[orm] [bug]**

  ORM 지원 INSERT, UPDATE, DELETE 문의 `returning()` 부분에서 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체를 사용하는 사례가 테스트되고 완전히 동작하도록 보장했습니다. 이는 이전에 명시적으로 구현되거나 테스트된 적이 없으며 1.4 시리즈에서는 올바르게 동작하지 않았습니다. 2.0 시리즈에서는 WHERE 조건이 있는 ORM UPDATE/DELETE에 구현 메서드가 누락되어 [`Bundle`](../orm/queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle") 객체가 동작하지 못했습니다.

  참고: [#10776](https://www.sqlalchemy.org/trac/ticket/10776)
- **[orm] [bug]**

  시퀀스를 감지하는 루틴이 문자열 또는 바이트 인스턴스를 올바르게 걸러내지 못해 특정 인덱스에 문자열 값을 할당할 수 없던(시퀀스가 아닌 값은 문제없이 동작했습니다) [`MutableList`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 2.0 회귀를 수정했습니다.

  참고: [#10784](https://www.sqlalchemy.org/trac/ticket/10784)

### engine

- **[engine] [bug]**

  [`URL.render_as_string()`](../core/engines.md#sqlalchemy.engine.URL.render_as_string "sqlalchemy.engine.URL.render_as_string") 메서드를 사용해 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 문자열로 변환할 때 사용자 이름과 비밀번호 구성 요소의 URL 인코딩을 수정했습니다. 오래전부터 있던 자체 제작 레거시 루틴 대신 Python 표준 라이브러리 `urllib.parse.quote`를 사용하며, SQLAlchemy의 비표준 URL 파싱이 지원하는 대로 더하기 기호와 공백은 그대로 유지됩니다. Xavier NUNN님이 풀 리퀘스트를 제공했습니다.

  참고: [#10662](https://www.sqlalchemy.org/trac/ticket/10662)

### sql

- **[sql] [bug]**

  특정 방언을 전달하지 않은 SQL 요소의 문자열화에서 PostgreSQL “on conflict do update” 구성 요소와 같은 방언별 요소를 만났을 때, 해당 구성 요소를 렌더링할 적절한 상태를 갖춘 문자열화 방언을 제공하지 못해 내부 오류가 발생하던 문제를 수정했습니다.

  참고: [#10753](https://www.sqlalchemy.org/trac/ticket/10753)
- **[sql] [bug]**

  [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소와 같은 DML 구성 요소를 대상으로 하는 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 문자열화하거나 컴파일할 때, 문 전체가 INSERT라고 잘못 감지되어 문자열화가 실패하고 내부 오류가 발생하던 문제를 수정했습니다.

### schema

- **[schema] [bug]**

  [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 객체를 생성할 때 예상치 못한 스키마 항목에 대한 오류 보고가, 인수 자체가 튜플로 전달된 경우를 잘못 처리하여 포매팅 오류가 발생하던 문제를 수정했습니다. 오류 메시지는 f-문자열을 사용하도록 현대화했습니다.

  참고: [#10654](https://www.sqlalchemy.org/trac/ticket/10654)

### typing

- **[typing] [bug]**

  `sqlalchemy.sql.functions` 모듈의 pep-484 타입 지정을 완료했습니다. 이제 `func` 요소로 만든 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 반환 타입이 채워져 있어야 합니다.

  참고: [#6810](https://www.sqlalchemy.org/trac/ticket/6810)

### asyncio

- **[asyncio] [change]**

  `async_fallback` 방언 인수는 이제 사용 중단되었으며 SQLAlchemy 2.1에서 제거될 예정입니다. 이 플래그는 한동안 SQLAlchemy의 테스트 스위트에서 사용되지 않았습니다. asyncio 방언은 `greenlet_spawn()`을 사용해 greenlet 안에서 코드를 실행함으로써 여전히 동기 방식으로 실행할 수 있습니다.

### postgresql

- **[postgresql] [bug]**

  무효화된 연결을 폐기하기 위해 `terminate()` 메서드를 사용할 때, 작업이 비동기 이벤트 루프 컨텍스트 안에서 진행되는 경우에 한해 방언이 먼저 타임아웃을 지정한 `.close()`로 연결을 정상적으로 닫으려고 시도하도록 asyncpg 방언을 조정했습니다. 이로써 asyncpg 드라이버가 `TimeoutError`의 마무리를 처리할 수 있으며, 그러지 않으면 프로그램이 종료된 뒤에도 계속 실행될 수 있는 오래 걸리는 쿼리를 서버 측에서 닫는 것도 가능해집니다.

  참고: [#10717](https://www.sqlalchemy.org/trac/ticket/10717)

### mysql

- **[mysql] [bug]**

  1.0보다 오래된 PyMySQL 버전으로 풀 pre-ping을 사용할 때, 티켓 [#10492](https://www.sqlalchemy.org/trac/ticket/10492)의 수정으로 도입된 회귀를 수정했습니다.

  This change is also **backported** to: 1.4.51

  참고: [#10650](https://www.sqlalchemy.org/trac/ticket/10650)

### tests

- **[tests] [bug]**

  Python `greenlet`이 설치되어 있지 않을 때도 실행할 수 있도록 테스트 스위트를 더욱 강화했습니다. 이제 greenlet이 설치되지 않은 상태로 스위트를 실행하는, “nogreenlet” 토큰이 포함된 tox 대상이 있습니다(다만 tox 구성의 일부로 여전히 greenlet을 일시적으로 설치한다는 점에 유의하세요).

  참고: [#10747](https://www.sqlalchemy.org/trac/ticket/10747)

## 2.0.23

릴리스: November 2, 2023

### orm

- **[orm] [usecase]**

  새 스타일의 대량 ORM 삽입에 [`Session.bulk_insert_mappings.render_nulls`](../orm/session_api.md#sqlalchemy.orm.Session.bulk_insert_mappings.params.render_nulls "sqlalchemy.orm.Session.bulk_insert_mappings") 매개변수를 구현하여, 실행 옵션으로 `render_nulls=True`를 사용할 수 있게 했습니다. 이로써 매개변수 딕셔너리에 `None` 값이 섞여 있는 대량 ORM 삽입이, 각 INSERT에서 NULL 열을 생략하는 배치들로 나뉘지 않고 주어진 딕셔너리 키 집합에 대해 하나의 행 배치를 사용할 수 있습니다.

  더 보기

  [ORM 대량 INSERT 문에서 NULL 값 보내기](../orm/queryguide/dml.md#orm-queryguide-insert-null-params)

  참고: [#10575](https://www.sqlalchemy.org/trac/ticket/10575)
- **[orm] [bug]**

  `Mapped[]` 없이 `Any`나 특정 타입을 타입으로 하는 어노테이션이 있는 레거시 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") / [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 매핑을, `__allow_unmapped__` 지시문이 어트리뷰트 이름을 찾는 것과 관련된 오류 없이 허용하지 못하던 문제를 수정했습니다.

  참고: [#10516](https://www.sqlalchemy.org/trac/ticket/10516)
- **[orm] [bug]**

  [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 구성 요소를 로더 옵션 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`lazyload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")와 함께 사용하면 이후의 캐싱 실행에서 바인드 매개변수 값이 올바르게 대체되지 않던 캐싱 버그를 수정했습니다.

  참고: [#10570](https://www.sqlalchemy.org/trac/ticket/10570)
- **[orm] [bug]**

  어떤 식으로든 ORM 매핑 클래스 이름을 참조하는 `ClassVar`를 사용하면 매핑되지 않는 `ClassVar`로 해석되지 않던 ORM annotated declarative의 버그를 수정했습니다.

  참고: [#10472](https://www.sqlalchemy.org/trac/ticket/10472)

### sql

- **[sql] [usecase]**

  PostgreSQL과 Oracle 방언 모두에서 [`Interval`](../core/type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval") 데이터 타입의 “리터럴 값 처리”를 구현하여, 인터벌 값을 리터럴로 렌더링할 수 있게 했습니다. Indivar Mishra님이 풀 리퀘스트를 제공했습니다.

  참고: [#9737](https://www.sqlalchemy.org/trac/ticket/9737)
- **[sql] [bug]**

  `literal_execute=True`와 함께 동일한 바인드 매개변수를 두 번 이상 사용하고 다른 리터럴 렌더링 매개변수와 일부 조합으로 결합하면, 이터레이션 문제로 인해 잘못된 값이 렌더링되던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.50

  참고: [#10142](https://www.sqlalchemy.org/trac/ticket/10142)
- **[sql] [bug]**

  리터럴 처리를 포함하는 모든 데이터 타입의 “리터럴 처리기”, 즉 값이 바인드 매개변수가 아니라 SQL 문 안에 인라인으로 렌더링되는 경우에 대해, 명시적인 “null 값” 처리가 없는 모든 타입에 컴파일러 수준의 None/NULL 처리를 추가했습니다. 이전에는 이 동작이 정의되지 않았고 일관되지 않았습니다.

  참고: [#10535](https://www.sqlalchemy.org/trac/ticket/10535)
- **[sql]**

  사용되지 않는 자리 표시자 메서드 `TypeEngine.compare_against_backend()`를 제거했습니다. 이 메서드는 매우 오래된 버전의 Alembic에서 사용되었습니다. 자세한 내용은 <https://github.com/sqlalchemy/alembic/issues/1293> 을 참조하세요.

### asyncio

- **[asyncio] [bug]**

  올바르게 동작하지 않던 [`AsyncSession.close_all()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.close_all "sqlalchemy.ext.asyncio.AsyncSession.close_all") 메서드의 버그를 수정했습니다. 또한 [`close_all_sessions()`](../orm/session_api.md#sqlalchemy.orm.close_all_sessions "sqlalchemy.orm.close_all_sessions")에 해당하는 함수 [`close_all_sessions()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.close_all_sessions "sqlalchemy.ext.asyncio.close_all_sessions")를 추가했습니다. Bryan不可思议님이 풀 리퀘스트를 제공했습니다.

  참고: [#10421](https://www.sqlalchemy.org/trac/ticket/10421)

### postgresql

- **[postgresql] [bug]**

  [#7744](https://www.sqlalchemy.org/trac/ticket/7744)로 인해, PostgreSQL JSON 연산자가 문자열 연결과 같은 다른 연산자와 결합된 표현식 체인이 PostgreSQL 방언 고유의 구현 세부 사항 때문에 올바른 괄호를 잃던 2.0 회귀를 수정했습니다.

  참고: [#10479](https://www.sqlalchemy.org/trac/ticket/10479)
- **[postgresql] [bug]**

  asyncpg 백엔드에서 [`BIT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BIT "sqlalchemy.dialects.postgresql.BIT") 데이터 타입을 사용할 때의 “insertmanyvalues” SQL 처리를 수정했습니다. asyncpg의 [`BIT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BIT "sqlalchemy.dialects.postgresql.BIT")는 asyncpg 전용 `BitString` 타입을 요구하는 것으로 보이며, 현재 이 DBAPI를 사용하면 이 타입이 노출되므로 여기서 모두 일반 비트 문자열로 동작하는 다른 PostgreSQL DBAPI와 호환되지 않습니다. 향후 2.1 버전의 수정에서 모든 PG 백엔드에 걸쳐 이 데이터 타입을 정규화할 예정입니다. Sören Oldag님이 풀 리퀘스트를 제공했습니다.

  참고: [#10532](https://www.sqlalchemy.org/trac/ticket/10532)

### mysql

- **[mysql] [bug]**

  MySQL의 “pre-ping” 루틴에서 새로 생긴 비호환성을 수정했습니다. 원하지 않는 “자동 재연결” 기능을 비활성화하기 위해 `connection.ping()`에 전달하는 `False` 인수가 MySQL 드라이버와 백엔드에서 사용 중단되고 있으며, MySQL 네이티브 클라이언트 드라이버의 일부 버전에서 경고를 발생시키고 있습니다. mysqlclient에서는 이 인수를 제거했습니다. PyMySQL과 PyMySQL 기반 드라이버에서는 이 매개변수가 언젠가 사용 중단된 뒤 제거될 예정이므로, 이러한 여러 제거 단계에 미리 대비하기 위해 API 인트로스펙션을 사용합니다.

  This change is also **backported** to: 1.4.50

  참고: [#10492](https://www.sqlalchemy.org/trac/ticket/10492)

### mariadb

- **[mariadb] [bug]**

  MariaDB는 생성된 열에 “NOT NULL” 구문을 지원하지 않으므로, MariaDB를 사용할 때 [`Column.nullable`](../core/metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column")이 명시적인 `True` 또는 `False` 값으로 지정되지 않았으면 생성된 열의 기본값을 NULL로 하도록 MySQL / MariaDB 방언을 조정했습니다. Indivar님이 풀 리퀘스트를 제공했습니다.

  참고: [#10056](https://www.sqlalchemy.org/trac/ticket/10056)
- **[mariadb] [bug] [regression]**

  MySQL/MariaDB 드라이버 전반의 본질적인 문제로 보이는 것에 대한 우회책을 마련했습니다. SQLAlchemy의 “빈 IN” 조건을 사용하여 행을 반환하지 않는 DELETE DML의 RETURNING 결과가 cursor.description을 제공하지 못해 행을 반환하지 않는 결과가 나오며, 이는 2.0 시리즈에서 “세션 동기화” 기능을 위해 대량 DELETE 문에 RETURNING을 사용하는 ORM의 회귀로 이어졌습니다. 이를 해결하기 위해 “RETURNING이 주어졌는데 description이 없는” 특정 경우가 감지되면, 올바른 커서 description이 있는 “빈 결과”를 생성하여 동작하지 않는 커서 대신 사용합니다.

  참고: [#10505](https://www.sqlalchemy.org/trac/ticket/10505)

### mssql

- **[mssql] [usecase]**

  pyodbc와 일반적인 aio* 방언 아키텍처 위에 구축된, SQL Server용으로 구현된 `aioodbc` 드라이버 지원을 추가했습니다.

  더 보기

  [aioodbc](../dialects/mssql.md#mssql-aioodbc) - SQL Server 방언 문서에 있습니다.

  참고: [#6521](https://www.sqlalchemy.org/trac/ticket/6521)
- **[mssql] [bug] [reflection]**

  identity 시작 값이 큰(18자리 초과) bigint 열에서 identity 열 리플렉션이 실패하던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.50

  참고: [#10504](https://www.sqlalchemy.org/trac/ticket/10504)

### oracle

- **[oracle] [bug]**

  DDL 생성에 Oracle 구현이 사용되지 않아, 이 방언이 지원하는데도 `day_precision`과 `second_precision` 매개변수가 무시되던 [`Interval`](../core/type_basics.md#sqlalchemy.types.Interval "sqlalchemy.types.Interval") 데이터 타입의 문제를 수정했습니다. Indivar님이 풀 리퀘스트를 제공했습니다.

  참고: [#10509](https://www.sqlalchemy.org/trac/ticket/10509)
- **[oracle] [bug]**

  cx_Oracle 방언이 SQLAlchemy 2.0 시리즈에서 실제로 지원되는 것보다 낮은 cx_Oracle 버전(7.x)을 지원한다고 표시하던 문제를 수정했습니다. 이 방언은 cx_Oracle 8 이상에만 있는 심볼을 임포트하므로, 이 호환성을 반영하도록 런타임 방언 검사와 setup.cfg 요구 사항을 업데이트했습니다.

  참고: [#10470](https://www.sqlalchemy.org/trac/ticket/10470)

## 2.0.22

릴리스: October 12, 2023

### orm

- **[orm] [usecase]**

  [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")과 같이 동작하지만 제공된 기본 키로 인스턴스를 찾지 못하면 `None`을 반환하는 대신 예외를 발생시키는 [`Session.get_one()`](../orm/session_api.md#sqlalchemy.orm.Session.get_one "sqlalchemy.orm.Session.get_one") 메서드를 추가했습니다. Carlos Sousa님이 풀 리퀘스트를 제공했습니다.

  참고: [#10202](https://www.sqlalchemy.org/trac/ticket/10202)
- **[orm] [usecase]**

  세션을 영구적으로 닫는 옵션을 추가했습니다. 새 매개변수 [`Session.close_resets_only`](../orm/session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")를 `False`로 설정하면 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")가 호출된 후 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 다른 작업을 수행하지 못하게 됩니다.

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 초기 상태로 재설정하는 새 메서드 [`Session.reset()`](../orm/session_api.md#sqlalchemy.orm.Session.reset "sqlalchemy.orm.Session.reset")을 추가했습니다. [`Session.close_resets_only`](../orm/session_api.md#sqlalchemy.orm.Session.params.close_resets_only "sqlalchemy.orm.Session")가 `False`로 설정되지 않은 한 이는 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")의 별칭입니다.

  참고: [#7787](https://www.sqlalchemy.org/trac/ticket/7787)
- **[orm] [bug]**

  pep-593 `Annotated` 객체 안에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체를 사용할 때 옮겨지지 않던 광범위한 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 매개변수를 수정했습니다. 여기에는 [`mapped_column.sort_order`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.sort_order "sqlalchemy.orm.mapped_column"), [`mapped_column.deferred`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column"), [`mapped_column.autoincrement`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.autoincrement "sqlalchemy.orm.mapped_column"), [`mapped_column.system`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.system "sqlalchemy.orm.mapped_column"), [`mapped_column.info`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.info "sqlalchemy.orm.mapped_column") 등이 포함됩니다.

  또한 `Annotated`가 받는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 안에 [`mapped_column.kw_only`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.kw_only "sqlalchemy.orm.mapped_column"), [`mapped_column.default_factory`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default_factory "sqlalchemy.orm.mapped_column") 등의 dataclass 인수를 표시하는 것은 pep-681 Dataclass Transforms에서 지원되지 않으므로 여전히 지원되지 않습니다. 이제 이러한 매개변수를 `Annotated` 안에서 이런 방식으로 사용하면 경고가 출력됩니다(그리고 계속 무시됩니다).

  참고: [#10046](https://www.sqlalchemy.org/trac/ticket/10046), [#10369](https://www.sqlalchemy.org/trac/ticket/10369)
- **[orm] [bug]**

  ORM에서 새 스타일 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 쿼리로 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 호출할 때, 하나 이상의 열이 “해시 가능 여부를 알 수 없는” 값을 내는 경우(일반적으로 타입을 제공하지 않고 `func.json_build_object()`와 같은 JSON 함수를 사용하는 경우), 반환된 값이 실제로 해시 가능하지 않으면 내부적으로 실패하던 문제를 수정했습니다. 이제 이 경우 받은 객체의 해시 가능 여부를 검사하고, 해시 가능하지 않으면 정보를 담은 오류 메시지를 발생시키도록 동작을 고쳤습니다. [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 또는 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 타입을 직접 사용하는 경우와 같이 “해시 불가능하다고 알려진” 값에 대해서는 이미 정보를 담은 오류 메시지가 발생하고 있었다는 점에 유의하세요.

  여기의 “해시 가능 여부 검사” 수정은 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에도 적용됩니다. 그러나 레거시의 경우 거의 모든 쿼리에 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")가 사용되므로 여기서는 새 경고를 출력하지 않습니다. 이 경우 `id()`를 사용하는 것으로 대체하는 레거시 동작은 유지되며, 해시 가능한 것으로 밝혀진 알 수 없는 타입이 이전과 달리 이제 고유화된다는 점이 개선되었습니다.

  참고: [#10459](https://www.sqlalchemy.org/trac/ticket/10459)
- **[orm] [bug]**

  최근 개정된 “insertmanyvalues” 기능의 회귀(아마도 이슈 [#9618](https://www.sqlalchemy.org/trac/ticket/9618))를 수정했습니다. 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 `implicit_returning=False` 매개변수가 적용되어 기본 키 값이 제공되지 않으면 “insertmanyvalues”를 사용할 수 없음을 나타내는 경우, ORM이 의도치 않게 RETURNING이 아닌 결과를 RETURNING이 있는 결과로 해석하려고 시도하던 문제입니다.

  참고: [#10453](https://www.sqlalchemy.org/trac/ticket/10453)
- **[orm] [bug]**

  ON 절이 관계 대상이나 유사한 것이 아니라 일반 SQL 비교로 주어진 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")에 ORM [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")가 적용되지 않던 버그를 수정했습니다.

  **갱신** - 이 수정은 `select_from()` 목록에만 나타난 서브클래스 엔티티에 단일 상속 조건이 올바르게 적용되지 않던 문제도 해결하는 것으로 확인되었습니다. [#11412](https://www.sqlalchemy.org/trac/ticket/11412)를 참고하세요

  참고: [#10365](https://www.sqlalchemy.org/trac/ticket/10365), [#11412](https://www.sqlalchemy.org/trac/ticket/11412)
- **[orm] [bug]**

  문자열 기반 또는 “future annotations” 스타일 어노테이션을 전제로 할 때, 주어진 어노테이션에서 하위 모듈의 요소로 참조된 [`WriteOnlyMapped`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped")와 [`DynamicMapped`](../orm/large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 같은 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 심볼을 올바르게 해석할 수 없던 문제를 수정했습니다.

  참고: [#10412](https://www.sqlalchemy.org/trac/ticket/10412)
- **[orm] [bug]**

  타입 지정 구성 요소 `List[SomeClass]`와 달리 `list[SomeClass]`와 같은 컬렉션 타입을 사용해 선언된 타입이 올바르게 인식되지 않던 `__allow_unmapped__` 선언적 옵션의 문제를 수정했습니다. Pascal Corpet님이 풀 리퀘스트를 제공했습니다.

  참고: [#10385](https://www.sqlalchemy.org/trac/ticket/10385)

### engine

- **[engine] [bug]**

  행의 기본 키를 사전 또는 사후에 가져온 흔적이 여전히 남아 있어, 실제로 행을 전혀 반환하지 않는 INSERT 문에 대해 방언이 빈 결과 집합을 잘못 반환할 수 있던 일부 방언의 문제를 수정했습니다. 영향을 받은 방언에는 asyncpg와 모든 mssql 방언이 포함됩니다.
- **[engine] [bug]**

  일부 가비지 컬렉션 / 예외 상황에서 예상치 못한 상태 집합 때문에 연결 풀의 정리 루틴이 오류를 발생시키던 문제를 수정했습니다. 이 문제는 특정 조건에서 재현할 수 있습니다.

  참고: [#10414](https://www.sqlalchemy.org/trac/ticket/10414)

### sql

- **[sql] [bug]**

  UPDATE 문의 SET 절에서 FROM 항목을 참조할 때, 해당 항목이 문의 다른 곳에 없으면 UPDATE 문의 FROM 절에 포함되지 않던 문제를 수정했습니다. 현재 이는 문의 맨 위에 원하는 CTE를 제공하기 위해 `Update.add_cte()`를 사용해 추가한 CTE에서 발생합니다.

  참고: [#10408](https://www.sqlalchemy.org/trac/ticket/10408)
- **[sql] [bug]**

  제거된 `on` 어트리뷰트가 반영되지 않아 [`DDL`](../core/ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 구성 요소가 더 이상 `__repr__()`을 수행하지 못하던 2.0 회귀를 수정했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  참고: [#10443](https://www.sqlalchemy.org/trac/ticket/10443)

### typing

- **[typing] [bug]**

  [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")에 전달되는 인수 목록이 `Sequence`가 아닌 `List`로 지나치게 제한되어 있던 타입 지정 문제를 수정했습니다. Iuri de Silvio님이 풀 리퀘스트를 제공했습니다.

  참고: [#10451](https://www.sqlalchemy.org/trac/ticket/10451)
- **[typing] [bug]**

  Mypy 1.6.0을 지원하도록 코드베이스를 업데이트했습니다.

### asyncio

- **[asyncio] [bug]**

  내부 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 전파되지 않고 무시되던 [`AsyncSession.get.execution_options`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.get.params.execution_options "sqlalchemy.ext.asyncio.AsyncSession.get") 매개변수를 수정했습니다.

### mariadb

- **[mariadb] [bug]**

  `Result.rowcount`를 하드코딩된 방식으로 호출하는 Pandas와 같은 도구에 맞추어, 모든 쿼리에 대해 `cursor.rowcount` 값을 미리 로드하도록 mariadb-connector 드라이버를 수정했습니다. SQLAlchemy는 일반적으로 UPDATE/DELETE 문에 대해서만 `cursor.rowcount`를 미리 로드하고, 그 외에는 DBAPI로 그대로 넘기며 값을 사용할 수 없으면 -1을 반환할 수 있습니다. 그러나 mariadb-connector는 커서 자체가 닫힌 뒤 `cursor.rowcount`를 호출하는 것을 지원하지 않고 대신 오류를 발생시킵니다. 결과가 닫힌 뒤에도 `Result.rowcount`가 성공하는 것(즉, 정수 값을 반환하며 “사용할 수 없음”이면 -1을 반환하는 것)을 모든 백엔드가 지원하는지 확인하는 일반 테스트 지원을 추가했습니다.

  참고: [#10396](https://www.sqlalchemy.org/trac/ticket/10396)
- **[mariadb] [bug]**

  INSERT..RETURNING 문의 결과에서 UUID 데이터 값을 지원하기 위한 mariadb-connector 방언의 추가 수정입니다.

### mssql

- **[mssql] [bug]**

  WITH TIES 또는 PERCENT와 함께 `select.fetch()` 메서드를 사용해 행을 제한하는 경우, SQL Server에서 서브쿼리 안에 ORDER BY가 출력되는 것을 막는 규칙이 비활성화되지 않아 TOP / ORDER BY가 있는 유효한 서브쿼리를 사용할 수 없던 버그를 수정했습니다.

  참고: [#10458](https://www.sqlalchemy.org/trac/ticket/10458)

## 2.0.21

릴리스: September 18, 2023

### orm

- **[orm] [bug]**

  [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 안에서 사용되는 “target” 엔티티에 대한 ORM의 해석이, “UPDATE FROM”과 같은 구문 안에서 유지되어야 하는 ORM 매핑 [`aliased`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 전달하는 경우와 같이 문에 전달된 대상 “from” 객체를 방해하지 않도록 조정했습니다. MySQL/ MariaDB에서와 같이 “SELECT” 문을 사용하는 ORM 세션 동기화 같은 경우에는 이 형태의 UPDATE/DELETE에 여전히 문제가 있으므로, 이 유형의 DML 문을 사용할 때는 synchonize_session을 비활성화하는 것이 가장 좋습니다.

  참고: [#10279](https://www.sqlalchemy.org/trac/ticket/10279)
- **[orm] [bug]**

  [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 로더 옵션에 새 기능을 추가하여, 그 서브클래스 중 하나를 참조하는 다른 로더 옵션을 부모 로더 옵션의 하위 옵션 안에 형제로 묶을 수 있게 했습니다. 이전에는 [`selectin_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")이 쿼리 옵션의 최상위 수준에 있는 경우에만 이 패턴이 지원되었습니다. 예제는 새 문서 섹션을 참조하세요.

  이 변경의 일환으로 [`Load.selectin_polymorphic()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.selectin_polymorphic "sqlalchemy.orm.Load.selectin_polymorphic") 메서드 / 로더 전략의 동작을 개선하여, 이미 관계 로딩되고 있는 클래스에 이 옵션을 사용할 때 서브클래스 로드가 부모 테이블에서 이미 로드된 열의 대부분을 로드하지 않도록 했습니다. 이전에는 서브클래스 열만 로드하는 로직이 최상위 클래스 로드에서만 동작했습니다.

  더 보기

  [selectin_polymorphic 자체가 하위 옵션일 때 로더 옵션 적용하기](../orm/queryguide/inheritance.md#polymorphic-selectin-as-loader-option-target-plus-opts)

  참고: [#10348](https://www.sqlalchemy.org/trac/ticket/10348)

### engine

- **[engine] [bug]**

  대상 열의 테이블 이름과 열 이름 중 하나 또는 둘 다에 괄호가 포함된 외래 키 제약 조건을 리플렉션할 때, PostgreSQL, MySQL/MariaDB, SQLite 방언에 영향을 주던 일련의 리플렉션 문제를 수정했습니다.

  참고: [#10275](https://www.sqlalchemy.org/trac/ticket/10275)

### sql

- **[sql] [usecase]**

  [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 매개변수에 `None` 인수를 받아, 결과 DDL에서 길이가 없는 VARCHAR 또는 기타 텍스트 타입이 되도록 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입을 조정했습니다. 이로써 타입이 스키마에 존재하게 된 뒤에도 임의 길이의 새 요소를 추가할 수 있습니다. Eugene Toder님이 풀 리퀘스트를 제공했습니다.

  참고: [#10269](https://www.sqlalchemy.org/trac/ticket/10269)
- **[sql] [usecase]**

  SQL 표현식과 구분자를 받아 여러 행의 문자열을 하나의 집계 값으로 연결하는 새로운 일반 SQL 함수 [`aggregate_strings`](../core/functions.md#sqlalchemy.sql.functions.aggregate_strings "sqlalchemy.sql.functions.aggregate_strings")를 추가했습니다. 이 함수는 백엔드별로 `group_concat(),` `string_agg()` 또는 `LISTAGG()`와 같은 함수로 컴파일됩니다. Joshua Morris님이 풀 리퀘스트를 제공했습니다.

  참고: [#9873](https://www.sqlalchemy.org/trac/ticket/9873)
- **[sql] [bug]**

  문자열 연결 연산자의 우선순위를 [`ColumnElement.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.like "sqlalchemy.sql.expression.ColumnElement.like"), [`ColumnElement.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.regexp_match "sqlalchemy.sql.expression.ColumnElement.regexp_match"), [`ColumnElement.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.match "sqlalchemy.sql.expression.ColumnElement.match") 등의 문자열 매칭 연산자, 그리고 문자열 비교 연산자와 우선순위가 같은 일반 `==`와 동일하게 조정했습니다. 이로써 문자열 매칭 연산자 뒤에 오는 문자열 연결 표현식에 괄호가 적용됩니다. 이는 “regexp match” 연산자가 문자열 연결 연산자보다 우선순위가 높은 것으로 보이는 PostgreSQL과 같은 백엔드를 위한 것입니다.

  참고: [#9610](https://www.sqlalchemy.org/trac/ticket/9610)
- **[sql] [bug]**

  DDL 컴파일러 안에서 DDL 문의 긴 인덱스 및 제약 조건 이름에 대한 결정적인 네 글자 접미사를 생성하는 데 사용되는 `hashlib.md5()`에 Python 3.9+ `usedforsecurity=False` 매개변수를 포함하도록 한정했습니다. 이로써 FIPS와 같은 제한된 환경용으로 빌드된 Python 인터프리터가 이 호출을 보안 문제와 관련된 것으로 간주하지 않습니다.

  참고: [#10342](https://www.sqlalchemy.org/trac/ticket/10342)
- **[sql] [bug]**

  이제 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 구성 요소는 [`column`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")이 이미 기존 FROM 절과 연결되어 있으면 해당 열의 프록시(즉, 사본)를 자동으로 생성합니다. 이로써 `colname`이 이전 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 또는 다른 테이블 구성 요소에서 이미 사용된 [`column`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column")으로 전달된 경우에도 `values_obj.c.colname`과 같은 표현식이 올바른 FROM 절을 생성할 수 있습니다. 원래 이는 오류 조건의 후보로 간주되었지만, 이 패턴이 이미 널리 사용되고 있을 가능성이 높으므로 이제 지원하도록 추가되었습니다.

  참고: [#10280](https://www.sqlalchemy.org/trac/ticket/10280)

### schema

- **[schema] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 [`Identity`](../core/defaults.md#sqlalchemy.schema.Identity "sqlalchemy.schema.Identity") 모두에 포함된 Oracle 전용 매개변수 [`Identity.order`](../core/defaults.md#sqlalchemy.schema.Identity.params.order "sqlalchemy.schema.Identity")의 렌더링을 수정해, PostgreSQL과 같은 다른 백엔드가 아니라 Oracle 백엔드에서만 이루어지도록 했습니다. 향후 릴리스에서는 [`Identity.order`](../core/defaults.md#sqlalchemy.schema.Identity.params.order "sqlalchemy.schema.Identity"), [`Sequence.order`](../core/defaults.md#sqlalchemy.schema.Sequence.params.order "sqlalchemy.schema.Sequence"), [`Identity.on_null`](../core/defaults.md#sqlalchemy.schema.Identity.params.on_null "sqlalchemy.schema.Identity") 매개변수의 이름을 Oracle 전용 이름으로 바꾸고 이전 이름은 사용 중단할 예정입니다. 이 매개변수들은 Oracle에만 적용됩니다.

  This change is also **backported** to: 1.4.50

  참고: [#10207](https://www.sqlalchemy.org/trac/ticket/10207)

### typing

- **[typing] [usecase]**

  [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")에 포함된 타입을 공변으로 만들었습니다. 이는 다른 함수에 전달되는 특정 매핑 클래스 구조를 나타내는 데 프로토콜을 사용하는 것과 같은 최종 사용자의 타입 지정 시나리오에 더 큰 유연성을 제공하기 위한 것입니다. 이 변경의 일환으로 `SQLORMOperations`, [`WriteOnlyMapped`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped"), [`SQLColumnExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression")과 같은 의존 및 관련 타입에 포함된 타입도 공변으로 만들었습니다. Roméo Després님이 풀 리퀘스트를 제공했습니다.

  참고: [#10288](https://www.sqlalchemy.org/trac/ticket/10288)
- **[typing] [bug]**

  [`MetaData.naming_convention`](../core/metadata.md#sqlalchemy.schema.MetaData.params.naming_convention "sqlalchemy.schema.MetaData")에 더 형식적인 타입 지정을 추가하려 한 [#9600](https://www.sqlalchemy.org/trac/ticket/9600) 수정을 통해 2.0.20에 도입된 회귀를 수정했습니다. 이 변경으로 인해 기본적인 명명 규칙 딕셔너리가 타입 검사를 통과하지 못했으며, 문자열을 키로 하는 일반 딕셔너리와 제약 조건 타입을 키로 사용하는 딕셔너리, 또는 둘을 섞은 딕셔너리가 다시 허용되도록 조정했습니다.

  이 변경의 일환으로, 현재 `Constraint` 타입 객체도 키로 허용한다는 점을 포함하여 명명 규칙 딕셔너리의 덜 사용되는 형태에도 타입이 지정되었습니다.

  참고: [#10264](https://www.sqlalchemy.org/trac/ticket/10264), [#9284](https://www.sqlalchemy.org/trac/ticket/9284)
- **[typing] [bug]**

  표현식 구성 요소의 기반에 있는 `Visitable` 클래스에 적용된 `__class_getitem__()`의 타입 어노테이션이 키로 `str`이 아닌 `Any`를 받도록 수정했습니다. 이는 제네릭 선택자가 포함된 SQL 구성 요소의 타입 지정 어노테이션을 작성하려고 할 때 PyCharm과 같은 일부 IDE에 도움이 됩니다. Jordan Macdonald님이 풀 리퀘스트를 제공했습니다.

  참고: [#9878](https://www.sqlalchemy.org/trac/ticket/9878)
- **[typing] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 ORM [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute") 같은 객체는 해시 가능하며 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 및 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소의 공개 API에서 딕셔너리 키로 사용되므로, 핵심 “SQL 요소” 클래스 `SQLCoreOperations`가 타입 지정 관점에서 `__hash__()` 메서드를 지원하도록 고쳤습니다. 이전에는 타입 검사기가 루트 SQL 요소가 해시 가능하다는 것을 인식하지 못했습니다.

  참고: [#10353](https://www.sqlalchemy.org/trac/ticket/10353)
- **[typing] [bug]**

  ORM 클래스와 함께 사용할 수 없던 `Existing.select_from()`의 타입 지정 문제를 수정했습니다.

  참고: [#10337](https://www.sqlalchemy.org/trac/ticket/10337)
- **[typing] [bug]**

  ORM 로딩 옵션의 타입 어노테이션을 업데이트하여, 문자열 인수로 임의의 문자열 대신 “*”만 받도록 제한했습니다. Janek Nouvertné님이 풀 리퀘스트를 제공했습니다.

  참고: [#10131](https://www.sqlalchemy.org/trac/ticket/10131)

### postgresql

- **[postgresql] [bug]**

  [#8491](https://www.sqlalchemy.org/trac/ticket/8491)로 인해 2.0에서 나타난 회귀를 수정했습니다. [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 매개변수를 사용할 때 PostgreSQL 방언에 쓰이는 개정된 “ping”이 PGBouncer “transaction” 모드에서의 asyncpg 사용을 방해하던 문제입니다. 새로 개정된 이 “ping”을 둘러싼 트랜잭션이 없어, asnycpg가 출력하는 여러 PostgreSQL 명령이 여러 연결로 나뉘면서 오류가 발생할 수 있었습니다. 이제 ping은 pep-249 DBAPI를 기반으로 하는 다른 모든 백엔드에서 암시적으로 이루어지는 것과 같은 방식으로 트랜잭션 안에서 호출됩니다. 이는 이 명령을 위해 asyncpg가 보내는 일련의 PG 명령이 명령 도중에 다른 연결로 옮겨 가지 않고 같은 백엔드 연결에서 호출되도록 보장합니다. asyncpg 방언을 “AUTOCOMMIT” 모드로 사용하면 트랜잭션이 사용되지 않으며, 이 모드는 여전히 pgbouncer 트랜잭션 모드와 호환되지 않습니다.

  참고: [#10226](https://www.sqlalchemy.org/trac/ticket/10226)

### misc

- **[bug] [setup]**

  `sqlalchemy.testing.fixtures`를 포함한 SQLAlchemy 모듈 전체를 pytest 실행 밖에서는 임포트할 수 없던 매우 오래된 문제를 수정했습니다. 이는 모든 패키지의 설치된 모든 모듈을 임포트하려고 시도하는 `pkgutil`과 같은 검사 유틸리티에 적합합니다.

  참고: [#10321](https://www.sqlalchemy.org/trac/ticket/10321)

## 2.0.20

릴리스: August 15, 2023

### orm

- **[orm] [usecase]**

  ORM 지원 DML 문에 대해 “RETURNING ‘*’” 사용 사례를 구현했습니다. 이는 가능한 한 많은 경우에 렌더링되고 필터링되지 않은 결과 집합을 반환하지만, 특정한 열 렌더링 요구 사항이 있는 다중 매개변수 “ORM 대량 INSERT” 문에서는 지원되지 않습니다.

  참고: [#10192](https://www.sqlalchemy.org/trac/ticket/10192)
- **[orm] [bug]**

  관계 대상에 대해 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용하는 서브쿼리에서 일부 형태의 ORM “어노테이션”이 이루어지지 못하게 하던 근본적인 문제를 수정했습니다. 이러한 어노테이션은 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 안이나 다른 ORM 전용 시나리오처럼 특수한 상황에서 서브쿼리를 사용할 때마다 사용됩니다.

  This change is also **backported** to: 1.4.50

  참고: [#10223](https://www.sqlalchemy.org/trac/ticket/10223)
- **[orm] [bug]**

  상위 클래스와 서브클래스에 이름이 같은 열이 있는 조인 상속 모델에서 ORM이 SELECT를 생성할 때, RECURSIVE 열 목록이 생성되는 경우 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소에 올바른 열 이름 목록이 전달되지 않던 문제를 수정했습니다.

  참고: [#10169](https://www.sqlalchemy.org/trac/ticket/10169)
- **[orm] [bug]**

  상당히 중대한 문제를 수정했습니다. [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 전달된 실행 옵션과 ORM으로 실행되는 문 자체에 지정된 실행 옵션이 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload"), [`sqlalchemy.orm.subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")와 같은 즉시 로더로 전파되지 않아, 단일 문에 대해 캐시를 비활성화하거나 `schema_translate_map`을 사용하는 것은 물론 사용자 정의 실행 옵션을 사용하는 것도 불가능하던 문제입니다. [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 존재하는 **모든** 사용자용 실행 옵션이 추가 로더로 전파되도록 변경했습니다.

  이 변경의 일환으로, 캐싱이 비활성화되는 원인이 되는 “지나치게 깊은” 즉시 로더에 대한 경고를 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 `execution_options={"compiled_cache": None}`을 보내 문 단위로 끌 수 있습니다. 이렇게 하면 해당 범위 안의 일련의 문 전체에 대해 캐싱이 비활성화됩니다.

  참고: [#10231](https://www.sqlalchemy.org/trac/ticket/10231)
- **[orm] [bug]**

  상관된 EXISTS 구성 요소를 생성하기 위해 ORM이 `Comparator.any()`와 같은 표현식에 사용하는 내부 복제가 SQL 컴파일러의 “카티션 곱 경고” 기능을 방해하여, 문의 모든 요소가 올바르게 조인되었는데도 SQL 컴파일러가 경고하던 문제를 수정했습니다.

  참고: [#10124](https://www.sqlalchemy.org/trac/ticket/10124)
- **[orm] [bug]**

  재귀적인 자기 참조 로드와 같이 로드가 일어나지 않아야 하는 상황에서 `lazy="immediateload"` 로더 전략이 ORM 매핑 어트리뷰트에 내부 로딩 토큰을 넣던 문제를 수정했습니다. 이 변경의 일환으로, 이제 `lazy="immediateload"` 전략은 다른 즉시 로더와 같은 방식으로 자기 참조 즉시 로드에 대한 [`relationship.join_depth`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.join_depth "sqlalchemy.orm.relationship") 매개변수를 따릅니다. 이 매개변수를 설정하지 않거나 0으로 설정하면 자기 참조 immediateload가 일어나지 않으며, 1 이상의 값으로 설정하면 주어진 깊이까지 immediateload가 이루어집니다.

  참고: [#10139](https://www.sqlalchemy.org/trac/ticket/10139)
- **[orm] [bug]**

  [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")와 같은 딕셔너리 기반 컬렉션이 완전히 올바르게 피클/언피클되지 않아, 언피클 후 해당 컬렉션을 변경하려고 할 때 문제가 발생하던 것을 수정했습니다.

  참고: [#10175](https://www.sqlalchemy.org/trac/ticket/10175)
- **[orm] [bug]**

  조인 상속 서브클래스에 대한 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")를 사용하는 다른 즉시 로더에서 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 또는 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")의 다른 와일드카드 사용을 체이닝하면 상위 클래스에 속한 열에 대해 효과가 없던 문제를 수정했습니다.

  참고: [#10125](https://www.sqlalchemy.org/trac/ticket/10125)
- **[orm] [bug]**

  ORM 지원 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 [`Select.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.Select.add_cte "sqlalchemy.sql.expression.Select.add_cte") 메서드로만 추가되고 문의 다른 곳에서 참조되지 않는 CTE를 렌더링하지 않던 문제를 수정했습니다.

  참고: [#10167](https://www.sqlalchemy.org/trac/ticket/10167)

### examples

- **[examples] [bug]**

  dogpile_caching 예제를 2.0 스타일 쿼리에 맞게 업데이트했습니다. “캐싱 쿼리” 로직 자체에는 무효화 작업을 수행할 때 `Query`와 `select()`를 구별하기 위한 조건 하나가 추가되었습니다.

### engine

- **[engine] [bug]**

  [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드를 사용하는 대신 [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine")을 `AUTOCOMMIT`으로 설정한 경우, [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options")을 사용해 다른 격리 수준을 일시적으로 선택하면 풀링된 연결에 “autocommit”이 복원되지 않던 심각한 문제를 수정했습니다.

  참고: [#10147](https://www.sqlalchemy.org/trac/ticket/10147)

### sql

- **[sql] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 다른 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")를 언피클링할 때, 타입 객체에 특화된 SQL 표현식을 생성하는 데 사용되는 올바른 “comparator” 객체를 복원하지 못하던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.50

  참고: [#10213](https://www.sqlalchemy.org/trac/ticket/10213)

### typing

- **[typing] [usecase]**

  열 또는 ORM 클래스를 각각 null 허용 또는 null 비허용으로 타입 지정하는 타입 지정 전용 유틸리티 함수 [`Nullable()`](../core/sqlelement.md#sqlalchemy.Nullable "sqlalchemy.Nullable")과 [`NotNullable()`](../core/sqlelement.md#sqlalchemy.NotNullable "sqlalchemy.NotNullable")을 새로 추가했습니다. 이 함수들은 런타임에는 아무 동작도 하지 않고 입력을 그대로 반환합니다.

  참고: [#10173](https://www.sqlalchemy.org/trac/ticket/10173)
- **[typing] [bug]**

  타입 지정 개선 사항:

  - RETURNING이 없는 DML을 사용하는 일부 형태의 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에 대해 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")가 반환됩니다
  - [`Query.with_for_update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update "sqlalchemy.orm.Query.with_for_update") 안의 [`Query.with_for_update.of`](../orm/queryguide/query.md#sqlalchemy.orm.Query.with_for_update.params.of "sqlalchemy.orm.Query.with_for_update") 매개변수의 타입을 수정했습니다
  - 일부 DML 메서드에서 열 표현식을 전달하는 데 사용하는 `_DMLColumnArgument` 타입을 개선했습니다
  - [`literal.type_`](../core/sqlelement.md#sqlalchemy.sql.expression.literal.params.type_ "sqlalchemy.sql.expression.literal") 매개변수가 None일 때 반환 타입이 `BindParameter[NullType]`으로 추론되도록 [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")에 오버로드를 추가했습니다
  - [`ColumnElement.op.return_type`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.op.params.return_type "sqlalchemy.sql.expression.ColumnElement.op")이 제공되지 않았을 때 추론되는 타입이 `Callable[[Any], BinaryExpression[Any]]`가 되도록 [`ColumnElement.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.op "sqlalchemy.sql.expression.ColumnElement.op")에 오버로드를 추가했습니다
  - `ColumnElement.__add__()`에 누락된 오버로드를 추가했습니다

  Mehdi Gmira님이 풀 리퀘스트를 제공했습니다.

  참고: [#9185](https://www.sqlalchemy.org/trac/ticket/9185)
- **[typing] [bug]**

  [`Session.connection()`](../orm/session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")과 같은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 및 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 메서드에서 [`Session.connection.execution_options`](../orm/session_api.md#sqlalchemy.orm.Session.connection.params.execution_options "sqlalchemy.orm.Session.connection") 매개변수가 사용자용이 아닌 내부 타입으로 하드코딩되어 있던 문제를 수정했습니다.

  참고: [#10182](https://www.sqlalchemy.org/trac/ticket/10182)

### asyncio

- **[asyncio] [usecase]**

  Python 표준 라이브러리 `@contextlib.aclosing` 구성 요소와의 호환성을 제공하기 위해 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")과 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체에 새 메서드를 추가했습니다. [`AsyncConnection.aclose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.aclose "sqlalchemy.ext.asyncio.AsyncConnection.aclose")는 [`AsyncConnection.close()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.close "sqlalchemy.ext.asyncio.AsyncConnection.close")의 동의어이고 [`AsyncSession.aclose()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.aclose "sqlalchemy.ext.asyncio.AsyncSession.aclose")는 [`AsyncSession.close()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.close "sqlalchemy.ext.asyncio.AsyncSession.close")의 동의어입니다. Grigoriev Semyon님이 풀 리퀘스트를 제공했습니다.

  참고: [#9698](https://www.sqlalchemy.org/trac/ticket/9698)

### mysql

- **[mysql] [usecase]**

  aiomysql이 다시 유지 관리되는 것으로 보여 aiomysql 방언을 업데이트했습니다. 버전 0.2.0을 사용해 CI 테스트에 다시 추가했습니다.

  This change is also **backported** to: 1.4.50

## 2.0.19

릴리스: July 15, 2023

### orm

- **[orm] [bug]**

  관계 컬렉션을 직접 설정할 때 새 컬렉션의 객체가 이미 존재하던 것이면 해당 객체에 대한 캐스케이드 이벤트가 발생하지 않아, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 아직 없는 경우 추가되지 않던 문제를 수정했습니다. 이는 본질적으로 [#6471](https://www.sqlalchemy.org/trac/ticket/6471)과 유사하며, 2.0 시리즈에서 `cascade_backrefs`가 제거되어 더 두드러지게 된 문제입니다. [#6471](https://www.sqlalchemy.org/trac/ticket/6471)의 일환으로 추가된 [`AttributeEvents.append_wo_mutation()`](../orm/events.md#sqlalchemy.orm.AttributeEvents.append_wo_mutation "sqlalchemy.orm.AttributeEvents.append_wo_mutation") 이벤트는 이제 같은 컬렉션의 대량 설정에 존재하는 해당 컬렉션의 기존 멤버에 대해서도 발생합니다.

  참고: [#10089](https://www.sqlalchemy.org/trac/ticket/10089)
- **[orm] [bug]**

  2.0 시리즈에서 `cascade_backrefs`가 제거됨에 따라, backref를 통해 로드되지 않은 컬렉션과 연결되었지만 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 병합되지 않은 객체가 컬렉션의 보류 중인 멤버인데도 플러시에 포함되지 않는다는 경고를 출력하지 않던 문제를 수정했습니다. 다른 유사한 경우에는 플러시되는 컬렉션에 사실상 버려질 연결되지 않은 객체가 포함되어 있으면 경고가 출력됩니다. backref로 보류 중인 컬렉션 멤버에 대한 경고를 추가함으로써, 서로 다른 관계 로딩 전략에 따라 존재하거나 존재하지 않을 수 있고 서로 다른 시점에 플러시되거나 플러시되지 않을 수 있는 컬렉션과의 일관성이 높아집니다.

  참고: [#10090](https://www.sqlalchemy.org/trac/ticket/10090)
- **[orm] [bug] [regression]**

  [#9805](https://www.sqlalchemy.org/trac/ticket/9805)로 인한 추가 회귀를 수정했습니다. ORM 엔티티를 포함하지 않는 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 구성 요소를 Core SQL 문(이 경우 ORM 지원 UPDATE 및 DELETE 문) 안에 포함할 때, 문에 “ORM” 플래그가 더 적극적으로 전파되면서 내부 어트리뷰트 오류가 발생할 수 있던 문제입니다.

  참고: [#10098](https://www.sqlalchemy.org/trac/ticket/10098)

### engine

- **[engine] [bug]**

  [`Row.t`](../core/connections.md#sqlalchemy.engine.Row.t "sqlalchemy.engine.Row.t")와 [`Row.tuple()`](../core/connections.md#sqlalchemy.engine.Row.tuple "sqlalchemy.engine.Row.tuple")의 이름을 [`Row._t`](../core/connections.md#sqlalchemy.engine.Row._t "sqlalchemy.engine.Row._t")와 [`Row._tuple()`](../core/connections.md#sqlalchemy.engine.Row._tuple "sqlalchemy.engine.Row._tuple")로 변경했습니다. 이는 기존 열 이름과의 이름 충돌을 피하기 위해 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 모든 메서드와 미리 정의된 어트리뷰트가, 고정된 이름 모두에 선행 밑줄이 있는 Python 표준 라이브러리 `namedtuple` 스타일을 따라야 한다는 정책에 맞추기 위한 것입니다. 이전 메서드/어트리뷰트는 이제 사용 중단되었으며 사용 중단 경고를 출력합니다.

  참고: [#10093](https://www.sqlalchemy.org/trac/ticket/10093)
- **[engine] [bug]**

  [`make_url()`](../core/engines.md#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수에 문자열도 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")도 아닌 객체에 대한 감지를 추가하여, 나중에 실패를 일으키는 대신 `ArgumentError`가 즉시 발생할 수 있게 했습니다. 특수 로직을 통해 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 mock 형태는 통과하도록 보장합니다. Grigoriev Semyon님이 풀 리퀘스트를 제공했습니다.

  참고: [#10079](https://www.sqlalchemy.org/trac/ticket/10079)

### postgresql

- **[postgresql] [bug]**

  [#10004](https://www.sqlalchemy.org/trac/ticket/10004)의 PostgreSQL URL 파싱 개선으로 인한 회귀를 수정했습니다. 다양한 서드파티 프록시 서버 및/또는 방언을 지원하기 위해 콜론이 포함된 “host” 쿼리 문자열 인수가 `host:port` 조합으로 평가되어 올바르게 파싱되지 않던 문제입니다. 호스트 이름이 점이나 대시만 포함하는 영숫자 문자로만 이루어지고(예: 슬래시 없음), 그 뒤에 정확히 하나의 콜론과 0개 이상의 정수로만 된 토큰이 오는 경우에만 콜론이 `host:port` 값을 나타내는 것으로 간주하도록 파싱을 업데이트했습니다. 그 외의 모든 경우에는 전체 문자열을 호스트로 취급합니다.

  참고: [#10069](https://www.sqlalchemy.org/trac/ticket/10069)
- **[postgresql] [bug]**

  asyncpg, psycopg3, pg80000 방언에서 [`CITEXT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CITEXT "sqlalchemy.dialects.postgresql.CITEXT") 데이터 타입과의 비교가 오른쪽을 `VARCHAR`로 캐스트하여, 오른쪽이 `CITEXT` 데이터 타입으로 해석되지 않던 문제를 수정했습니다. 이로 인해 [`CITEXT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CITEXT "sqlalchemy.dialects.postgresql.CITEXT") 타입은 사실상 실용적으로 사용할 수 없었습니다. 이제 이 문제가 수정되었으며, 표현식이 올바르게 렌더링되는지 제대로 단언하도록 테스트 스위트를 바로잡았습니다.

  참고: [#10096](https://www.sqlalchemy.org/trac/ticket/10096)

## 2.0.18

릴리스: July 5, 2023

### engine

- **[engine] [bug]**

  특정 이름이 주어진 즉시 스키마 변환 맵에 있는지와 관계없이 문의 **모든** 스키마 이름이 이제 토큰화되고, 실행 시점에 실제 스키마 변환 맵에 키가 없으면 원래 이름으로 대체하도록 [`create_engine.schema_translate_map`](../core/engines.md#sqlalchemy.create_engine.params.schema_translate_map "sqlalchemy.create_engine") 기능을 조정했습니다. 이 두 변경으로 실행할 때마다 다양한 키를 포함하거나 포함하지 않는 schema_translate_map과 함께 컴파일된 객체를 반복해서 사용할 수 있으므로, 매번 서로 다른 키 집합을 가진 스키마 변환 맵을 사용하더라도 캐시된 SQL 구성 요소가 런타임에 계속 동작할 수 있습니다. 또한 같은 문에 대한 호출 사이에 `None` 키가 생기거나 없어지는 schema_translate_map 딕셔너리의 감지를 추가했습니다. 이는 문의 컴파일에 영향을 주며 캐싱과 호환되지 않으므로, 이러한 상황에서는 예외가 발생합니다.

  참고: [#10025](https://www.sqlalchemy.org/trac/ticket/10025)

### sql

- **[sql] [bug]**

  [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")에서 “flags”를 사용할 때 “안정적인” 캐시 키가 생성되지 않던, 즉 캐시 키가 매번 계속 바뀌어 캐시 오염을 일으키던 문제를 수정했습니다. [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")에도 플래그와 실제 치환 표현식 모두에 같은 문제가 있었습니다. 이제 플래그는 바인드 매개변수가 아니라 안전한 문자열(safestring)로 렌더링되는 고정된 수정자 문자열로 표현되며, 치환 표현식은 “binary” 요소의 기본 부분 안에 설정되어 적절한 캐시 키를 생성합니다.

  이 변경의 일부로 [`ColumnOperators.regexp_match.flags`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match.params.flags "sqlalchemy.sql.expression.ColumnOperators.regexp_match")와 [`ColumnOperators.regexp_replace.flags`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace.params.flags "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")가 리터럴 문자열로만 렌더링되도록 수정되었다는 점에 유의하세요. 이전에는 완전한 SQL 표현식, 일반적으로 바인드 매개변수로 렌더링되었습니다. 이 매개변수들은 항상 SQL 표현식 구성 요소가 아니라 일반 Python 문자열로 전달해야 합니다. 실제로 이 매개변수에 SQL 표현식 구성 요소가 사용되었을 것으로는 예상되지 않으므로, 이는 하위 호환되지 않는 변경입니다.

  이 변경은 플래그 유무와 관계없이 [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")에 대해, 그리고 플래그가 있는 [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")에 대해 생성되는 표현식의 내부 구조도 수정합니다. 자체 정규식 구현을 갖춘 서드파티 방언(검색에서 그러한 방언을 찾을 수 없었으므로 영향은 적을 것으로 예상됩니다)은 이에 맞게 구조의 순회 방식을 조정해야 합니다.

  This change is also **backported** to: 1.4.49

  참고: [#10042](https://www.sqlalchemy.org/trac/ticket/10042)
- **[sql] [bug]**

  대부분 내부용인 [`CacheKey`](../core/foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 구성 요소에서 `__ne__()` 연산자가 제대로 구현되지 않아 [`CacheKey`](../core/foundation.md#sqlalchemy.sql.expression.CacheKey "sqlalchemy.sql.expression.CacheKey") 인스턴스를 서로 비교할 때 무의미한 결과가 나오던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.49

### extensions

- **[extensions] [usecase]**

  [`association_proxy()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy")에 새 옵션 [`association_proxy.create_on_none_assignment`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy.params.create_on_none_assignment "sqlalchemy.ext.associationproxy.association_proxy")를 추가했습니다. 스칼라 관계를 참조하는 연관 프록시에 `None` 값이 할당되고 참조된 객체가 존재하지 않으면 creator를 통해 새 객체가 생성됩니다. 이는 1.2 시리즈에서 정의되지 않은 동작이었다가 조용히 제거된 것으로 보입니다.

  참고: [#10013](https://www.sqlalchemy.org/trac/ticket/10013)

### typing

- **[typing] [usecase]**

  `sqlalchemy.sql.operators.eq`와 같은 `sqlalchemy.sql.operators`의 독립 연산자 함수를 사용할 때의 타입 지정을 개선했습니다.

  참고: [#10054](https://www.sqlalchemy.org/trac/ticket/10054)
- **[typing] [bug]**

  [`Table.alias()`](../core/metadata.md#sqlalchemy.schema.Table.alias "sqlalchemy.schema.Table.alias")로 별칭이 지정된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 올바르게 받도록 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소의 일부 타입 지정을 수정했습니다. 또한 모두 지원되는 기능이므로, “selectable” 인수로 전달되는 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체에 대한 일반적인 지원도 수정했습니다.

  참고: [#10061](https://www.sqlalchemy.org/trac/ticket/10061)

### postgresql

- **[postgresql] [usecase]**

  asyncpg 방언에 다중 호스트 지원을 추가했습니다. “multihost” 사용 사례를 위해 PostgreSQL URL 루틴에 일반적인 개선과 오류 검사도 추가했습니다. Ilia Dmitriev님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [다중 호스트 연결](../dialects/postgresql.md#asyncpg-multihost)

  참고: [#10004](https://www.sqlalchemy.org/trac/ticket/10004)
- **[postgresql] [bug]**

  모든 PostgreSQL 방언에 새 매개변수 `native_inet_types=False`를 추가했습니다. 이는 DBAPI가 PostgreSQL [`INET`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INET "sqlalchemy.dialects.postgresql.INET") 및 [`CIDR`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CIDR "sqlalchemy.dialects.postgresql.CIDR") 열의 행을 Python `ipaddress` 데이터 타입으로 변환하는 데 사용하는 변환기를 비활성화하고 대신 문자열을 반환해야 함을 나타냅니다. 이로써 이러한 데이터 타입을 문자열로 다루도록 작성된 코드를, [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 또는 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 함수 호출에 이 매개변수를 추가하는 것 외에 코드 변경 없이 asyncpg, psycopg 또는 pg8000으로 마이그레이션할 수 있습니다.

  더 보기

  [네트워크 데이터 타입](../dialects/postgresql.md#postgresql-network-datatypes)

  참고: [#9945](https://www.sqlalchemy.org/trac/ticket/9945)

### mariadb

- **[mariadb] [usecase] [reflection]**

  MariaDB에서 [`UUID`](../core/type_basics.md#sqlalchemy.types.UUID "sqlalchemy.types.UUID") 열을 리플렉션할 수 있게 했습니다. 이로써 Alembic이 기존 MariaDB 데이터베이스에서 이러한 열의 타입을 제대로 감지할 수 있습니다.

  참고: [#10028](https://www.sqlalchemy.org/trac/ticket/10028)

### mssql

- **[mssql] [usecase]**

  MSSQL 방언에 COLUMNSTORE 인덱스의 생성과 리플렉션 지원을 추가했습니다. 인덱스에 `mssql_columnstore=True`를 지정하여 사용할 수 있습니다.

  참고: [#7340](https://www.sqlalchemy.org/trac/ticket/7340)
- **[mssql] [bug] [sql]**

  명시적인 콜레이션이 있는 문자열 타입으로 [`Cast`](../core/sqlelement.md#sqlalchemy.sql.expression.Cast "sqlalchemy.sql.expression.Cast")를 수행하면 COLLATE 절이 CAST 함수 안에 렌더링되어 구문 오류가 발생하던 문제를 수정했습니다.

  참고: [#9932](https://www.sqlalchemy.org/trac/ticket/9932)

## 2.0.17

릴리스: June 23, 2023

### orm

- **[orm] [bug] [regression]**

  [`undefer_group()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group")을 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 또는 [`subqueryload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")와 함께 사용하는 쿼리가 `AttributeError`를 발생시키던 2.0 시리즈의 회귀를 수정했습니다. Matthew Martin님이 풀 리퀘스트를 제공했습니다.

  참고: [#9870](https://www.sqlalchemy.org/trac/ticket/9870)
- **[orm] [bug]**

  [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 데이터 타입을 반환하지 않고 대신 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")와 같은 보조 ORM 데이터 타입을 반환하는 [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 믹스인에서 사용할 수 없던 ORM Annotated Declarative의 문제를 수정했습니다. Declarative 런타임이 이 어노테이션을 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")여야 하는 것으로 잘못 해석하려고 시도하여 오류를 발생시켰습니다.

  참고: [#9957](https://www.sqlalchemy.org/trac/ticket/9957)
- **[orm] [bug] [typing]**

  [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수에서 [`AssociationProxy`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 반환 타입을 사용하는 것이 허용되지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9957](https://www.sqlalchemy.org/trac/ticket/9957)
- **[orm] [bug] [regression]**

  [#9879](https://www.sqlalchemy.org/trac/ticket/9879)로 2.0.16에 도입된 회귀를 수정했습니다. `init=False`도 함께 설정하면서 [`mapped_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")의 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수에 콜러블을 전달하면, 이 값이 Dataclass 기본값으로 해석되어 객체의 새 인스턴스에 직접 할당되고, 내부 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 [`Column.default`](../core/metadata.md#sqlalchemy.schema.Column.params.default "sqlalchemy.schema.Column") 값 생성기로서 이루어지는 기본값 생성기를 우회하던 문제입니다. 이제 이 조건을 감지하여 이전 동작을 유지하지만, 이 모호한 사용에 대해서는 사용 중단 경고가 출력됩니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 기본값 생성기를 채우려면 [`mapped_column.insert_default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.insert_default "sqlalchemy.orm.mapped_column") 매개변수를 사용해야 합니다. 이 매개변수는 pep-681에 따라 이름이 고정된 [`mapped_column.default`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.default "sqlalchemy.orm.mapped_column") 매개변수와 구별됩니다.

  참고: [#9936](https://www.sqlalchemy.org/trac/ticket/9936)
- **[orm] [bug]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체의 동시 사용을 감지하는 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") “상태 변경” 시스템을 추가로 강화하고 문서화했습니다. 내부 연결 관리와 관련하여 임계 구역에 해당하는, 내부 엔진에서 연결을 획득하는 과정에 추가 검사를 넣었습니다.

  참고: [#9973](https://www.sqlalchemy.org/trac/ticket/9973)
- **[orm] [bug]**

  복잡한 상속 다형 / 별칭 / of_type() 관계 체인에 걸친 긴 [`contains_eager()`](../orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 로더 옵션 체인이 쿼리에서 제대로 효과를 낼 수 있도록 ORM 로더 전략 로직의 문제를 수정했습니다.

  참고: [#10006](https://www.sqlalchemy.org/trac/ticket/10006)
- **[orm] [bug]**

  [#8859](https://www.sqlalchemy.org/trac/ticket/8859)의 일환으로 처음 추가된 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")의 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") 데이터 타입 지원 문제를 수정했습니다. 맵에서 고정된 구성의 사용자 정의 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")을 사용하면 [`Enum.name`](../core/type_basics.md#sqlalchemy.types.Enum.params.name "sqlalchemy.types.Enum") 매개변수가 옮겨지지 않아, 여러 문제 중에서도 enum 값이 개별 값으로 전달된 경우 PostgreSQL enum이 동작하지 못했습니다. “name”이 옮겨지도록 로직을 업데이트했으며, 일반 Python enum.Enum 클래스나 다른 “빈” enum을 대상으로 하는 기본 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")도 `"enum"`이라는 하드코딩된 이름을 설정하지 않도록 했습니다.

  참고: [#9963](https://www.sqlalchemy.org/trac/ticket/9963)

### orm declarative

- **[orm] [declarative] [bug]**

  ORM [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 및 기타 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체가 두 개의 서로 다른 클래스 어트리뷰트에 동시에 할당되면 경고가 출력됩니다. 어트리뷰트 중 하나만 매핑됩니다. 이 조건에 대한 경고는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 [`mapped_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체에 대해 이미 있었습니다.

  참고: [#3532](https://www.sqlalchemy.org/trac/ticket/3532)

### extensions

- **[extensions] [bug]**

  mypy 1.4와 함께 사용할 때의 mypy 플러그인 문제를 수정했습니다.

  This change is also **backported** to: 1.4.49

### typing

- **[typing] [bug]**

  [`WriteOnlyMapped`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped")와 [`DynamicMapped`](../orm/large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 어트리뷰트를 ORM 쿼리 안에서 완전히 사용할 수 없던 타입 지정 문제를 수정했습니다.

  참고: [#9985](https://www.sqlalchemy.org/trac/ticket/9985)

### postgresql

- **[postgresql] [usecase]**

  이제 pg8000 방언이 [범위 및 다중 범위 타입](../dialects/postgresql.md#postgresql-ranges)에 설명된 기존 RANGE API를 사용하여 RANGE와 MULTIRANGE 데이터 타입을 지원합니다. 범위 및 다중 범위 타입은 pg8000 드라이버 1.29.8 버전부터 지원됩니다. Tony Locke님이 풀 리퀘스트를 제공했습니다.

  참고: [#9965](https://www.sqlalchemy.org/trac/ticket/9965)

## 2.0.16

릴리스: June 10, 2023

### platform

- **[platform] [usecase]**

  전체 테스트 스위트가 Python 3.12.0b1에서 통과할 수 있도록 호환성을 개선했습니다.

### orm

- **[orm] [usecase]**

  [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect")에 전달되는 임의의 `**kw` 인수를 받도록 [`DeferredReflection.prepare()`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection.prepare "sqlalchemy.ext.declarative.DeferredReflection.prepare")를 개선하여, 뷰의 리플렉션과 같은 사용 사례와 방언별 인수 전달을 허용합니다. 또한 “bind” 인수로 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 받도록 [`DeferredReflection.prepare.bind`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection.prepare.params.bind "sqlalchemy.ext.declarative.DeferredReflection.prepare") 인수를 현대화했습니다.

  참고: [#9828](https://www.sqlalchemy.org/trac/ticket/9828)
- **[orm] [bug]**

  [`DeclarativeBaseNoMeta`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBaseNoMeta "sqlalchemy.orm.DeclarativeBaseNoMeta") 선언적 기반 클래스가 매핑되지 않은 믹스인이나 추상 클래스와 함께 동작하지 않고 `AttributeError`를 발생시키던 문제를 수정했습니다.

  참고: [#9862](https://www.sqlalchemy.org/trac/ticket/9862)
- **[orm] [bug] [regression]**

  [`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 함수에서 [`validates.include_backrefs`](../orm/mapped_attributes.md#sqlalchemy.orm.validates.params.include_backrefs "sqlalchemy.orm.validates")의 기본값이 `False`로 변경된 2.0 시리즈의 회귀를 수정했습니다. 이 기본값은 이제 `True`로 복원되었습니다.

  참고: [#9820](https://www.sqlalchemy.org/trac/ticket/9820)
- **[orm] [bug]**

  [#9583](https://www.sqlalchemy.org/trac/ticket/9583)의 일환으로 2.0.11 버전에 추가된, [기본 키를 사용하는 ORM 대량 UPDATE](../orm/queryguide/dml.md#orm-queryguide-bulk-update)와 함께 WHERE 절을 사용할 수 있게 하는 새 기능의 버그를 수정했습니다. 각 행의 기본 키 값을 포함하지 않은 딕셔너리를 보내면 대량 처리 과정을 거치면서 해당 행에 “pk=NULL”이 포함되어 조용히 실패하던 문제입니다. 이제 대량 UPDATE에 기본 키 값이 제공되지 않으면 예외가 발생합니다.

  참고: [#9917](https://www.sqlalchemy.org/trac/ticket/9917)
- **[orm] [bug] [dataclasses]**

  `default` 값을 지정하고 `init=False`를 설정한 dataclasses 필드 생성이 동작하지 않던 문제를 수정했습니다. 이 경우 dataclasses의 동작은 클래스에 기본값을 설정하는 것인데, 이는 SQLAlchemy가 사용하는 디스크립터와 호환되지 않습니다. 이 경우를 지원하기 위해 dataclass를 생성할 때 기본값을 `default_factory`로 변환합니다.

  참고: [#9879](https://www.sqlalchemy.org/trac/ticket/9879)
- **[orm] [bug]**

  ORM 매핑 프로퍼티가 이미 구성되어 있거나 클래스에 어트리뷰트가 이미 존재하는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 프로퍼티를 추가할 때마다 사용 중단 경고가 출력됩니다. 이전에는 이 경우에 일관되게 출력되지 않는, 사용 중단이 아닌 경고가 있었습니다. 새 디스크립터로의 교체가 예상되는 내부 Declarative 및 기타 경우에 대한 오탐 없이 최종 사용자의 어트리뷰트 교체를 감지하도록 이 경고의 로직을 개선했습니다.

  참고: [#9841](https://www.sqlalchemy.org/trac/ticket/9841)
- **[orm] [bug]**

  [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드의 [`map_imperatively.local_table`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively.params.local_table "sqlalchemy.orm.registry.map_imperatively") 매개변수에 대한 인수 검사를 개선했습니다. [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 다른 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")만 전달되고 기존 매핑 클래스는 전달되지 않도록 보장합니다. 기존 매핑 클래스가 전달되면 객체가 새 매핑을 위해 추가로 해석되면서 정의되지 않은 동작으로 이어질 수 있었습니다.

  참고: [#9869](https://www.sqlalchemy.org/trac/ticket/9869)
- **[orm] [bug]**

  [`InstanceState.unloaded_expirable`](../orm/internals.md#sqlalchemy.orm.InstanceState.unloaded_expirable "sqlalchemy.orm.InstanceState.unloaded_expirable") 어트리뷰트는 [`InstanceState.unloaded`](../orm/internals.md#sqlalchemy.orm.InstanceState.unloaded "sqlalchemy.orm.InstanceState.unloaded")의 동의어이며 이제 사용 중단되었습니다. 이 어트리뷰트는 항상 구현에 종속된 것이었으며 공개되지 않았어야 했습니다.

  참고: [#9913](https://www.sqlalchemy.org/trac/ticket/9913)

### asyncio

- **[asyncio] [usecase]**

  [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")에 새 매개변수 [`create_async_engine.async_creator`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine.params.async_creator "sqlalchemy.ext.asyncio.create_async_engine")를 추가했습니다. 이는 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.creator`](../core/engines.md#sqlalchemy.create_engine.params.creator "sqlalchemy.create_engine") 매개변수와 같은 목적을 수행합니다. asyncio 데이터베이스 드라이버를 직접 사용하여 새 asyncio 연결을 제공하는 인수 없는 콜러블입니다. [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 함수는 드라이버 수준의 연결을 적절한 구조로 감쌉니다. Jack Wotherspoon님이 풀 리퀘스트를 제공했습니다.

  참고: [#8215](https://www.sqlalchemy.org/trac/ticket/8215)

### postgresql

- **[postgresql] [usecase] [reflection]**

  PostgreSQL 리플렉션에서 `ARRAY_AGG`를 사용할 때 `NAME` 열을 `TEXT`로 캐스트합니다. 이는 `NAME` 타입에 대한 집계를 지원하지 않을 수 있는 일부 PostgreSQL 파생 제품과의 호환성을 개선하는 것으로 보입니다.

  참고: [#9838](https://www.sqlalchemy.org/trac/ticket/9838)
- **[postgresql] [usecase]**

  여러 서로 다른 데이터 타입 간에 공유되므로 사용자 정의 PostgreSQL 연산자 정의를 통합했습니다.

  참고: [#9041](https://www.sqlalchemy.org/trac/ticket/9041)
- **[postgresql] [usecase]**

  방언 옵션 `postgresql_nulls_not_distinct`를 사용하는, 고유 인덱스와 고유 제약 조건의 PostgreSQL 15 `NULLS NOT DISTINCT` 기능 지원을 추가했습니다. 이 옵션을 올바르게 고려하도록 리플렉션 로직도 업데이트했습니다. Pavel Siarchenia님이 풀 리퀘스트를 제공했습니다.

  참고: [#8240](https://www.sqlalchemy.org/trac/ticket/8240)
- **[postgresql] [bug]**

  `@>`와 같은 PostgreSQL 전용 연산자에 적절한 우선순위를 사용합니다. 이전에는 우선순위가 잘못되어 `ANY` 또는 `ALL` 구성 요소에 대해 렌더링할 때 괄호가 잘못되었습니다.

  참고: [#9836](https://www.sqlalchemy.org/trac/ticket/9836)
- **[postgresql] [bug]**

  [`ColumnOperators.like.escape`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like.params.escape "sqlalchemy.sql.expression.ColumnOperators.like") 및 유사한 매개변수가 “escape” 문자로 전달될 빈 문자열을 인수로 허용하지 않던 문제를 수정했습니다. 이는 PostgreSQL이 지원하는 구문입니다. Martin Caslavsky님이 풀 리퀘스트를 제공했습니다.

  참고: [#9907](https://www.sqlalchemy.org/trac/ticket/9907)

## 2.0.15

릴리스: May 19, 2023

### orm

- **[orm] [bug]**

  더 많은 프로젝트가 새 스타일의 “2.0” ORM 쿼리를 사용함에 따라, 주어진 문이 ORM 엔티티를 참조하는지에 따라 달라지는 “autoflush”의 조건부 특성이 점점 더 핵심적인 동작이 되고 있음이 분명해지고 있습니다. 지금까지 문의 “ORM” 플래그는 문이 ORM 엔티티나 열에 해당하는 행을 반환하는지에 느슨하게 기반해 왔습니다. “ORM” 플래그의 원래 목적은 Core 결과 집합에 후처리를 적용하고 문에 ORM 로더 전략을 적용하는 ORM 엔티티 가져오기 규칙을 활성화하는 것이었습니다. ORM 엔티티를 포함하는 행을 기반으로 하지 않는 문에서는 “ORM” 플래그가 대체로 불필요하다고 간주되었습니다.

  순수 Core SQL 구성 요소의 경우에도 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 및 관련 메서드의 *모든* 사용에 “autoflush”가 적용되는 편이 더 나을 수도 있습니다. 그러나 이는 이를 예상하지 않는 레거시 사례에 여전히 영향을 줄 수 있으며, 2.1에 더 알맞은 사항일 수 있습니다. 다만 현재로서는 WHERE / ORDER BY / GROUP BY 절에만 있는 경우나 스칼라 서브쿼리 안에 있는 경우 등을 포함하여, 문 안의 어디에든 ORM 엔티티나 어트리뷰트를 포함하는 문이 이 플래그를 활성화하도록 “ORM 플래그”의 규칙을 넓혔습니다. 이로써 그러한 문에서 “autoflush”가 일어나며, [`ORMExecuteState.is_orm_statement`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_orm_statement "sqlalchemy.orm.ORMExecuteState.is_orm_statement") 이벤트 수준 어트리뷰트를 통해서도 확인할 수 있습니다.

  참고: [#9805](https://www.sqlalchemy.org/trac/ticket/9805)

### postgresql

- **[postgresql] [bug] [regression]**

  ”native_uuid”가 선택되었을 때 PG 드라이버 동작이 포함되도록, PostgreSQL 방언의 기본 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입이 PG 고유의 방언별 `UUID` 데이터 타입을 완전히 활용하도록 고쳤습니다. 이 문제는 [#9618](https://www.sqlalchemy.org/trac/ticket/9618)의 일환으로 이루어진 insertmanyvalues 개선으로 인해 드러났습니다. [#9739](https://www.sqlalchemy.org/trac/ticket/9739)와 유사하게 asyncpg 드라이버는 데이터 타입 캐스트의 유무에 매우 민감하므로, 이러한 캐스트가 이루어지도록 이 일반 타입을 사용할 때 PostgreSQL 드라이버별 네이티브 `UUID` 데이터 타입이 호출되어야 합니다.

  참고: [#9808](https://www.sqlalchemy.org/trac/ticket/9808)

## 2.0.14

릴리스: May 18, 2023

### orm

- **[orm] [bug]**

  이전에 스레드 간에 공유되는 캐시된 구조를 사용하던 특정 영역에서 더 단순한 접근 방식을 사용하도록 `JoinedLoader` 구현을 수정했습니다. 그 이유는 여러 번 보고된 특정 크래시의 원인으로 의심되는 잠재적인 경쟁 조건을 피하기 위해서입니다. 문제의 캐시된 구조는 결국 컴파일된 SQL 캐시를 통해 여전히 “캐시”되므로 성능 저하는 예상되지 않습니다.

  참고: [#9777](https://www.sqlalchemy.org/trac/ticket/9777)
- **[orm] [bug] [regression]**

  [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소 안에서 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 사용한 다음 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")에 사용하면, ORM 수준의 update/delete 문을 수행하기 위한 ORM 관련 규칙의 결과로 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생하던 회귀를 수정했습니다.

  참고: [#9767](https://www.sqlalchemy.org/trac/ticket/9767)
- **[orm] [bug]**

  pep-593 `Annotated`를 통해 모델로 복사되는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 안에서 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey")(또는 다른 열 수준 제약 조건)를 사용하면, 대상 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 생성된 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 각 제약 조건이 중복 적용되어 잘못된 CREATE TABLE DDL과 Alembic의 마이그레이션 지시문이 생성되던 새 ORM Annotated Declarative의 문제를 수정했습니다.

  참고: [#9766](https://www.sqlalchemy.org/trac/ticket/9766)
- **[orm] [bug]**

  [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 로더 옵션과 함께 추가 관계 조건을 사용할 때, 추가 조건 자체에 조인된 엔티티를 참조하는 상관 서브쿼리가 있어 별칭이 지정된 엔티티로의 “적응(adaption)”도 필요한 경우, 이 적응에서 제외되어 joinedload의 ON 절이 잘못 생성되던 문제를 수정했습니다.

  참고: [#9779](https://www.sqlalchemy.org/trac/ticket/9779)

### sql

- **[sql] [usecase]**

  MSSQL [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast") 함수를 `sqlalchemy.` 임포트 네임스페이스로 일반화하여 서드파티 방언에서도 구현할 수 있게 했습니다. SQLAlchemy 안에서 [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast") 함수는 여전히 SQL Server 전용 구성 요소이며, 이를 지원하지 않는 백엔드에서 사용하면 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다.

  [`try_cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.try_cast "sqlalchemy.sql.expression.try_cast")는 캐스트할 수 없는 변환에 대해 오류를 발생시키는 대신 NULL을 반환하는 CAST를 구현합니다. 이론적으로 이 구성 요소는 Google BigQuery, DuckDB, Snowflake 및 아마도 다른 데이터베이스용 서드파티 방언에서 구현할 수 있습니다.

  Nick Crews님이 풀 리퀘스트를 제공했습니다.

  참고: [#9752](https://www.sqlalchemy.org/trac/ticket/9752)
- **[sql] [bug]**

  스칼라 서브쿼리 안에서 [`values()`](../core/selectable.md#sqlalchemy.sql.expression.values "sqlalchemy.sql.expression.values") 구성 요소를 사용하면 내부 컴파일 오류가 발생하던 문제를 수정했습니다.

  참고: [#9772](https://www.sqlalchemy.org/trac/ticket/9772)

### postgresql

- **[postgresql] [bug]**

  [`ENUM.create_type`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM.params.create_type "sqlalchemy.dialects.postgresql.ENUM") 매개변수를 기본값이 아닌 `False`로 설정했을 때, ORM Declarative 믹스인을 사용할 때 흔히 그러하듯 이 매개변수가 속한 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 복사되면 전파되지 않던, 매우 오래된 것으로 보이는 문제를 수정했습니다.

  참고: [#9773](https://www.sqlalchemy.org/trac/ticket/9773)

### tests

- **[tests] [bug] [pypy]**

  `sys.getsizeof()` 함수에 의존하는 테스트가 pypy에서 실행되지 않도록 수정했습니다. pypy에서 이 함수는 cpython에서와 다르게 동작하는 것으로 보입니다.

  참고: [#9789](https://www.sqlalchemy.org/trac/ticket/9789)

## 2.0.13

릴리스: May 10, 2023

### orm

- **[orm] [bug]**

  ORM Annotated Declarative가 모든 경우에 전방 참조를 올바르게 해석하지 못하던 문제를 수정했습니다. 특히 `from __future__ import annotations`를 Pydantic dataclasses와 함께 사용할 때 그러했습니다.

  참고: [#9717](https://www.sqlalchemy.org/trac/ticket/9717)
- **[orm] [bug]**

  `populate_existing` 실행 옵션이 로딩 옵션으로 전파되지 않아 기존 어트리뷰트가 제자리에서 새로 고쳐지지 못하던 새 [upsert 문에 RETURNING 사용하기](../orm/queryguide/dml.md#orm-queryguide-upsert-returning) 기능의 문제를 수정했습니다.

  참고: [#9746](https://www.sqlalchemy.org/trac/ticket/9746)
- **[orm] [bug]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 또는 유사한 구성 요소가 중간 멤버로 있는 로드 뒤에서, [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") / [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 즉시 로더가 여러 단계의 깊이까지 완전히 순회하지 못하던 로더 전략 경로 문제를 수정했습니다.

  참고: [#9715](https://www.sqlalchemy.org/trac/ticket/9715)
- **[orm] [bug]**

  ORM 매핑 어트리뷰트가 같은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 참조할 때 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소가 관여하면, “column X named directly multiple times”라는 올바른 경고가 출력되지 않고 대신 내부 단언 오류가 발생하던 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소의 문제를 수정했습니다.

  참고: [#9630](https://www.sqlalchemy.org/trac/ticket/9630)

### sql

- **[sql] [usecase]**

  어떤 식으로든 서로 연관되지 않은 여러 테이블을 포함하는 UPDATE 및 DELETE 문에 대해 “카티션 곱 경고”를 구현했습니다.

  참고: [#9721](https://www.sqlalchemy.org/trac/ticket/9721)
- **[sql] [bug]**

  방언별 float/double 타입의 기반 클래스를 수정했습니다. 이제 Oracle [`BINARY_DOUBLE`](../dialects/oracle.md#sqlalchemy.dialects.oracle.BINARY_DOUBLE "sqlalchemy.dialects.oracle.BINARY_DOUBLE")은 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")의 서브클래스이며, asyncpg와 pg8000용 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")의 내부 타입은 올바르게 [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float")의 서브클래스입니다.
- **[sql] [bug]**

  여러 테이블을 포함하고 VALUES 절이 없는 [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 구성 요소가 내부 오류를 발생시키던 문제를 수정했습니다. 값이 없는 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 현재 동작은 빈 “set” 절이 있는 SQL UPDATE 문을 생성하는 것이므로, 이 특정 하위 사례에서도 일관되게 동작하도록 했습니다.

### schema

- **[schema] [performance]**

  불필요한 할당을 피하도록 테이블 열이 추가되는 방식을 개선하여, 전체 스키마를 리플렉션할 때와 같은 많은 테이블의 생성 속도를 크게 높였습니다.

  참고: [#9597](https://www.sqlalchemy.org/trac/ticket/9597)

### typing

- **[typing] [bug]**

  불리언 `True`와 런타임에 이 매개변수가 받는 다른 모든 인수 형태를 받도록 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")과 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")(및 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 해당 메서드)의 [`Session.get.with_for_update`](../orm/session_api.md#sqlalchemy.orm.Session.get.params.with_for_update "sqlalchemy.orm.Session.get") 매개변수의 타입 지정을 수정했습니다.

  참고: [#9762](https://www.sqlalchemy.org/trac/ticket/9762)
- **[typing] [sql]**

  [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where"), [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 등의 SQLAlchemy 구성 요소에 전달되는 열 지향 인수를 나타내는 공개용 타입 [`ColumnExpressionArgument`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnExpressionArgument "sqlalchemy.sql.expression.ColumnExpressionArgument")를 추가했습니다. 이러한 메서드를 호출하는 최종 사용자 함수에 타입 지정을 추가하는 데 사용할 수 있습니다.

  참고: [#9656](https://www.sqlalchemy.org/trac/ticket/9656)

### asyncio

- **[asyncio] [usecase]**

  asyncio에서 지연 로더 및 기타 만료되거나 지연된 ORM 어트리뷰트의 사용을 개선하기 위한 새 헬퍼 믹스인 [`AsyncAttrs`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs")를 추가했습니다. SQL을 출력해야 하는지와 관계없이 모든 ORM 어트리뷰트에 `await` 인터페이스를 제공하는 간단한 어트리뷰트 접근자를 제공합니다.

  더 보기

  [`AsyncAttrs`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncAttrs "sqlalchemy.ext.asyncio.AsyncAttrs")

  참고: [#9731](https://www.sqlalchemy.org/trac/ticket/9731)
- **[asyncio] [bug]**

  함수가 `GreenletError`를 던지면 주어진 어웨이터블이 await되지 않은 채로 남아, 프로그램이 계속 실행될 경우 나중에 “was not awaited” 경고를 일으킬 수 있던 준비공개 동시성 함수 `await_only()`와 `await_fallback()`의 문제를 수정했습니다. 이제 이 경우 예외가 발생하기 전에 주어진 어웨이터블이 취소됩니다.

### postgresql

- **[postgresql] [bug] [regression]**

  [#9618](https://www.sqlalchemy.org/trac/ticket/9618)의 일환인 2.0.10의 “insertmanyvalues” 변경으로 인한 또 다른 회귀를 수정했습니다. 회귀 [#9701](https://www.sqlalchemy.org/trac/ticket/9701)과 유사하게, 새로운 대량 INSERT 형식에서 동작하려면 특히 asyncpg 드라이버를 사용할 때 [`LargeBinary`](../core/type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입에도 추가 캐스트가 필요합니다.

  참고: [#9739](https://www.sqlalchemy.org/trac/ticket/9739)

### oracle

- **[oracle] [reflection]**

  Oracle 방언에 표현식 기반 인덱스와 인덱스 표현식의 정렬 방향에 대한 리플렉션 지원을 추가했습니다.

  참고: [#9597](https://www.sqlalchemy.org/trac/ticket/9597)

### misc

- **[bug] [ext]**

  매핑된 상속 서브클래스에 대해 ORM 매핑 어트리뷰트의 이벤트 등록이 반복해서 호출되어 상속 계층에서 중복된 이벤트가 호출되던 [`Mutable`](../orm/extensions/mutable.md#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")의 문제를 수정했습니다.

  참고: [#9676](https://www.sqlalchemy.org/trac/ticket/9676)

## 2.0.12

릴리스: April 30, 2023

### orm

- **[orm] [bug]**

  [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 [`hybrid_property()`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 표현식 구성의 조합이 캐시 키 불일치를 일으키던 심각한 캐싱 문제를 수정했습니다. 이 문제로 캐시 키가 실제 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 붙들고 있으면서 동등한 구성 요소의 캐시 키와도 일치하지 않아 캐시가 가득 차게 되었습니다.

  This change is also **backported** to: 1.4.48

  참고: [#9728](https://www.sqlalchemy.org/trac/ticket/9728)

### mysql

- **[mysql] [bug] [mariadb]**

  주석에 줄바꿈과 같은 제어 문자가 포함된 경우 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 주석 리플렉션과 관련된 문제를 수정했습니다. 테이블 및 열 주석의 이러한 문자와 확장 유니코드 문자(후자는 MySQL/MariaDB에서 지원되지 않습니다)에 대한 추가 테스트 지원을 테스트 전반에 추가했습니다.

  참고: [#9722](https://www.sqlalchemy.org/trac/ticket/9722)

## 2.0.11

릴리스: April 26, 2023

### orm

- **[orm] [usecase]**

  이제 [ORM 대량 INSERT 및 UPDATE](../orm/queryguide/dml.md#orm-expression-update-delete) 기능에 다음 기능이 추가됩니다:

  - ”orm” dml_strategy 설정으로 ORM INSERT를 사용할 때 추가 매개변수를 전달하지 않아야 한다는 요구 사항이 해제되었습니다.
  - ”bulk” dml_strategy 설정으로 ORM UPDATE를 사용할 때 추가 WHERE 조건을 전달하지 않아야 한다는 요구 사항이 해제되었습니다. 이 경우 예상 행 수 검사가 꺼진다는 점에 유의하세요.

  참고: [#9583](https://www.sqlalchemy.org/trac/ticket/9583), [#9595](https://www.sqlalchemy.org/trac/ticket/9595)
- **[orm] [bug]**

  새로운 [ORM 지원 insert 기능](../orm/queryguide/dml.md#orm-queryguide-bulk-insert)이 이 사용 사례를 구현하지 않아, ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용해 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 문을 실행할 때 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 안의 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 사용이 올바르게 해석되지 않던 2.0 회귀를 수정했습니다.

  참고: [#9583](https://www.sqlalchemy.org/trac/ticket/9583), [#9595](https://www.sqlalchemy.org/trac/ticket/9595)

### engine

- **[engine] [performance]**

  [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 대한 일련의 성능 개선 사항:

  - 행의 “네임드 튜플” 인터페이스의 `__getattr__` 성능을 개선했습니다. 이 변경에서 SQLAlchemy 1.4 및 이전 시리즈에 특화된 구성 요소와 로직을 제거하여 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 구현을 간소화했습니다. 이 변경의 일환으로 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 직렬화 형식이 약간 수정되었지만, 이전 SQLAlchemy 2.0 릴리스로 피클된 행은 새 형식 안에서 인식됩니다. J. Nick Koston님이 풀 리퀘스트를 제공했습니다.
  - ”bytes” 핸들러를 드라이버별 조건부로 만들어 “바이너리” 데이터 타입의 행 처리 성능을 개선했습니다. 그 결과 psycopg2를 제외한 거의 모든 드라이버에서 “bytes” 결과 핸들러가 제거되었습니다. 이 드라이버들은 모두 최신 버전에서 Python “bytes”를 직접 반환하는 것을 지원합니다. J. Nick Koston님이 풀 리퀘스트를 제공했습니다.
  - Federico Caselli님이 성능 개선을 위해 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 내부를 추가로 리팩터링했습니다.

  참고: [#9678](https://www.sqlalchemy.org/trac/ticket/9678), [#9680](https://www.sqlalchemy.org/trac/ticket/9680)
- **[engine] [bug] [regression]**

  [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")의 [`URL.normalized_query`](../core/engines.md#sqlalchemy.engine.URL.normalized_query "sqlalchemy.engine.URL.normalized_query") 어트리뷰트가 동작하지 못하던 회귀를 수정했습니다.

  참고: [#9682](https://www.sqlalchemy.org/trac/ticket/9682)

### sql

- **[sql] [usecase]**

  `table.c[0:5]`, `subquery.c[:-1]` 등과 같이 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")에 슬라이스로 접근하는 지원을 추가했습니다. 슬라이스 접근은 키 튜플을 전달하는 것과 같은 방식으로 하위 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 반환합니다. 이는 [#8285](https://www.sqlalchemy.org/trac/ticket/8285)에서 추가된 키 튜플 접근의 자연스러운 연장이며, 당시 슬라이스 접근 사용 사례가 빠진 것은 실수로 보입니다.

  참고: [#8285](https://www.sqlalchemy.org/trac/ticket/8285)

### typing

- **[typing] [bug]**

  문자열 이름뿐만 아니라 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")도 인덱스 객체로 지원함을 나타내도록 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")의 타입 지정을 개선했습니다. Andy Freeland님이 풀 리퀘스트를 제공했습니다.

  참고: [#9644](https://www.sqlalchemy.org/trac/ticket/9644)

### postgresql

- **[postgresql] [bug] [regression]**

  2.0.10에서 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능의 아키텍처를 수정한 [#9618](https://www.sqlalchemy.org/trac/ticket/9618)로 인한 심각한 회귀를 수정했습니다. psycopg2 또는 psycopg 드라이버에서 insertmanyvalues 기능을 사용해 부동소수점 값을 삽입하면 소수 자릿수가 모두 사라지던 문제입니다.

  참고: [#9701](https://www.sqlalchemy.org/trac/ticket/9701)

### mssql

- **[mssql] [bug]**

  SQL Server용 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double") 타입을 구현했으며, DDL 시점에 `DOUBLE PRECISION`을 렌더링합니다. 이는 직접 사용할 수도 있는 새 MSSQL 데이터 타입 [`DOUBLE_PRECISION`](../dialects/mssql.md#sqlalchemy.dialects.mssql.DOUBLE_PRECISION "sqlalchemy.dialects.mssql.DOUBLE_PRECISION")을 사용해 구현되었습니다.

### oracle

- **[oracle] [bug]**

  INSERT된 값을 반환하기 위해 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")과 같이 `Decimal`을 반환하는 타입의 열을 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 절에 사용하면, `Decimal` 객체가 아니라 부동소수점 값을 반환하던 Oracle 방언의 문제를 수정했습니다.

## 2.0.10

릴리스: April 21, 2023

### orm

- **[orm] [bug]**

  SQL 문 자체가 UNION과 같은 “복합 select”인 경우 [`ORMExecuteState.is_column_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_column_load "sqlalchemy.orm.ORMExecuteState.is_column_load"), [`ORMExecuteState.is_relationship_load`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.is_relationship_load "sqlalchemy.orm.ORMExecuteState.is_relationship_load"), [`ORMExecuteState.loader_strategy_path`](../orm/session_api.md#sqlalchemy.orm.ORMExecuteState.loader_strategy_path "sqlalchemy.orm.ORMExecuteState.loader_strategy_path") 등 여러 ORM 전용 getter가 `AttributeError`를 발생시키던 버그를 수정했습니다.

  This change is also **backported** to: 1.4.48

  참고: [#9634](https://www.sqlalchemy.org/trac/ticket/9634)
- **[orm] [bug]**

  [`declared_attr`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 직접 사용하는 경우와 달리, `__mapper_args__` 특수 메서드 이름에 적용된 [`declared_attr.directive()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr.directive "sqlalchemy.orm.declared_attr.directive") 수정자가 서브클래스에서 올바르게 적용되지 않던 문제를 수정했습니다. 두 구성 요소는 런타임 동작이 동일해야 합니다.

  참고: [#9625](https://www.sqlalchemy.org/trac/ticket/9625)
- **[orm] [bug]**

  그 자체로는 ORM 문이 아닌 최상위 문의 [`Executable.options()`](../core/selectable.md#sqlalchemy.sql.expression.Executable.options "sqlalchemy.sql.expression.Executable.options") 메서드에 지정할 수 있도록 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 로더 옵션을 개선했습니다. 예를 들면 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union")과 같은 복합 문, [`Insert.from_select()`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select "sqlalchemy.sql.expression.Insert.from_select") 구성 요소, 최상위 수준에서 ORM과 관련이 없는 CTE 표현식 안에 포함된 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")가 있습니다.

  참고: [#9635](https://www.sqlalchemy.org/trac/ticket/9635)
- **[orm] [bug]**

  개별 열의 RETURNING이 요청된 경우 INSERT 문에 불필요한 추가 열이 렌더링되던 ORM 대량 삽입 기능의 버그를 수정했습니다.

  참고: [#9685](https://www.sqlalchemy.org/trac/ticket/9685)
- **[orm] [bug]**

  Declarative 매핑의 컨텍스트에서 읽기 전용 구성 요소로 문서화된 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")과 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 구성 요소를, `init=False`를 추가하지 않으면 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 클래스와 함께 사용할 수 없던 ORM Declarative Dataclasses의 버그를 수정했습니다. [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")의 경우에는 `init` 매개변수가 포함되어 있지 않아 이마저도 불가능했습니다. 이 구성 요소들을 dataclass 관점에서 “읽기 전용”으로 가정하도록 수정하여, 기본적으로 `init=False`를 설정하고 더 이상 pep-681 생성자에 포함하지 않습니다. [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")의 dataclass 매개변수 `init`, `default`, `default_factory`, `kw_only`는 이제 사용 중단되었습니다. 이 필드들은 구성 요소가 읽기 전용인 Declarative dataclasses 구성에서 사용되는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")에는 적용되지 않습니다. 또한 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")에 읽기 전용 매개변수 [`query_expression.compare`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression.params.compare "sqlalchemy.orm.query_expression")를 추가했습니다. [`query_expression.repr`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression.params.repr "sqlalchemy.orm.query_expression")은 이미 있었습니다.

  참고: [#9628](https://www.sqlalchemy.org/trac/ticket/9628)
- **[orm] [bug]**

  [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소에 누락된 [`mapped_column.active_history`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.active_history "sqlalchemy.orm.mapped_column") 매개변수를 추가했습니다.

### engine

- **[engine] [usecase]**

  문자열 또는 `URL`로 전달된 입력 url에서 [`Pool`](../core/pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 인스턴스를 생성하는 [`create_pool_from_url()`](../core/engines.md#sqlalchemy.create_pool_from_url "sqlalchemy.create_pool_from_url")과 [`create_async_pool_from_url()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_pool_from_url "sqlalchemy.ext.asyncio.create_async_pool_from_url")을 추가했습니다.

  참고: [#9613](https://www.sqlalchemy.org/trac/ticket/9613)
- **[engine] [bug]**

  2.0 시리즈에 처음 도입된 [INSERT 문의 “Insert Many Values” 동작](../core/connections.md#engine-insertmanyvalues) 성능 최적화 기능에서 확인된 주요 결함을 고쳤습니다. 이는 보장되지 않는 겉보기의 행 순서에 ORM이 의존한다는 이유로 이 기능의 SQL Server 버전을 비활성화한 2.0.9 변경의 연장입니다. 이 수정은 모든 “insertmanyvalues” 작업에 새 로직을 적용하며, 이 로직은 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 또는 [`UpdateBase.return_defaults()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.return_defaults "sqlalchemy.sql.expression.UpdateBase.return_defaults") 메서드에 새 매개변수 [`Insert.returning.sort_by_parameter_order`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning.params.sort_by_parameter_order "sqlalchemy.sql.expression.Insert.returning")를 사용할 때 효력을 발휘합니다. 대체 SQL 형태, 클라이언트 측 매개변수의 직접 대응, 그리고 일부 경우에는 한 번에 한 행씩 실행하는 방식으로의 다운그레이드를 조합하여, 각 행에서 입력 데이터와 연관 지을 수 있는 기본 키 또는 기타 고유 값의 대응 관계를 사용해 반환된 행의 각 배치에 정렬을 적용합니다.

  일반적인 기본 키 시나리오의 거의 모두가 SQLite를 제외한 모든 백엔드에서 매개변수 순서대로의 배치 처리를 달성하기에 적합하므로, 성능 영향은 최소일 것으로 예상됩니다. 한편 “한 번에 한 행씩” 모드는 1.x 시리즈에서 사용된 매우 무거운 접근 방식에 비해 최소한의 Python 오버헤드로 동작합니다. SQLite의 경우 “한 번에 한 행씩” 모드를 사용해도 성능 차이가 없습니다.

  RETURNING 배치 기능이 있는 효율적인 “한 번에 한 행씩” INSERT를 통해, RETURNING 지원은 있지만 매개변수 순서와의 대응을 보장하는 쉬운 방법이 반드시 있지는 않은 서드파티 백엔드로 “insertmanyvalues” 기능을 나중에 더 쉽게 일반화할 수 있을 것으로 예상합니다.

  더 보기

  [RETURNING 행을 매개변수 집합과 대응시키기](../core/connections.md#engine-insertmanyvalues-returning-order)

  참고: [#9603](https://www.sqlalchemy.org/trac/ticket/9603), [#9618](https://www.sqlalchemy.org/trac/ticket/9618)

### typing

- **[typing] [bug]**

  최근 추가된 연산자 [`ColumnOperators.icontains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains"), [`ColumnOperators.istartswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith"), [`ColumnOperators.iendswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 비트 연산자 [`ColumnOperators.bitwise_and()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and"), [`ColumnOperators.bitwise_or()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or"), [`ColumnOperators.bitwise_xor()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor"), [`ColumnOperators.bitwise_not()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not"), [`ColumnOperators.bitwise_lshift()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") [`ColumnOperators.bitwise_rshift()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift")에 타입 지정 정보를 추가했습니다. Martijn Pieters님이 풀 리퀘스트를 제공했습니다.

  참고: [#9650](https://www.sqlalchemy.org/trac/ticket/9650)
- **[typing] [bug]**

  Mypy 1.2.0의 타입 검사를 통과하도록 코드베이스를 업데이트했습니다.
- **[typing] [bug]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 로더 옵션 안에서 [`PropComparator.and_()`](../orm/internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 표현식의 타입이 올바르게 지정되지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9669](https://www.sqlalchemy.org/trac/ticket/9669)

### postgresql

- **[postgresql] [usecase]**

  asyncpg 방언에 `prepared_statement_name_func` 연결 인수 옵션을 추가했습니다. 이 옵션을 사용하면 쿼리를 실행할 때 드라이버가 생성할 준비된 문의 이름을 사용자 정의하는 콜러블을 전달할 수 있습니다. Pavel Sirotkin님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [PGBouncer에서의 준비된 문 이름](../dialects/postgresql.md#asyncpg-prepared-statement-name)

  참고: [#9608](https://www.sqlalchemy.org/trac/ticket/9608)
- **[postgresql] [usecase]**

  누락된 [`Range.intersection()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.intersection "sqlalchemy.dialects.postgresql.Range.intersection") 메서드를 추가합니다. Yurii Karabas님이 풀 리퀘스트를 제공했습니다.

  참고: [#9509](https://www.sqlalchemy.org/trac/ticket/9509)
- **[postgresql] [bug]**

  [`ENUM.name`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM.params.name "sqlalchemy.dialects.postgresql.ENUM") 매개변수는 주어진 pep-435 `Enum` 타입에서 자동으로 선택되므로, [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")의 시그니처에서 다시 선택 사항으로 복원했습니다.

  참고: [#9611](https://www.sqlalchemy.org/trac/ticket/9611)
- **[postgresql] [bug]**

  [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")을 일반 문자열과 비교하면 오른쪽 타입이 VARCHAR로 캐스트되던 문제를 수정했습니다. asyncpg와 같은 방언에 더 명시적인 캐스팅이 추가되면서 이는 PostgreSQL 타입 불일치 오류를 일으켰습니다.

  참고: [#9621](https://www.sqlalchemy.org/trac/ticket/9621)
- **[postgresql] [bug]**

  PostgreSQL에서 긴 표현식을 가진 표현식 기반 인덱스를 리플렉션할 수 없던 문제를 수정했습니다. 표현식이 식별자 길이(기본적으로 63바이트)로 잘못 잘렸습니다.

  참고: [#9615](https://www.sqlalchemy.org/trac/ticket/9615)

### mssql

- **[mssql] [bug]**

  Microsoft SQL Server용 [insertmanyvalues](../glossary.md#term-insertmanyvalues) 기능을 복원했습니다. 이 기능은 보장되지 않는 RETURNING 순서에 의존하는 것으로 보여 2.0.9 버전에서 비활성화되었습니다. 반환된 행과 입력 레코드의 대응을 보장할 수 있는 특정한 INSERT 문 구성과 결과 행 처리를 수용하도록 “insertmanyvalues” 기능의 아키텍처를 재작업했습니다.

  더 보기

  [RETURNING 행을 매개변수 집합과 대응시키기](../core/connections.md#engine-insertmanyvalues-returning-order)

  참고: [#9603](https://www.sqlalchemy.org/trac/ticket/9603), [#9618](https://www.sqlalchemy.org/trac/ticket/9618)

### oracle

- **[oracle] [bug]**

  Oracle 방언의 INSERT..RETURNING 절에서 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입을 사용할 수 없던 문제를 수정했습니다.

## 2.0.9

릴리스: April 5, 2023

### orm

- **[orm] [bug]**

  ”별칭 클래스에 대한 관계” 기능을 사용하면서 로더에 `lazy="selectinload"`와 같은 재귀적 즉시 로더를 지정하고, 반대편의 다른 즉시 로더와 함께 사용할 때 발생할 수 있던 무한 루프를 수정했습니다. 순환 검사가 별칭 클래스 관계를 포함하도록 수정되었습니다.

  This change is also **backported** to: 1.4.48

  참고: [#9590](https://www.sqlalchemy.org/trac/ticket/9590)

### mariadb

- **[mariadb] [bug]**

  MariaDb에 `row_number`를 예약어로 추가했습니다.

  참고: [#9588](https://www.sqlalchemy.org/trac/ticket/9588)

### mssql

- **[mssql] [bug]**

  RETURNING을 지원하면서 많은 행을 빠르게 INSERT할 수 있게 하는 SQLAlchemy “insertmanyvalues” 기능이 SQL Server에서 일시적으로 비활성화되었습니다. 현재 작업 단위는 기존 ORM 객체를 반환된 기본 키 식별자와 짝짓는 데 이 기능에 의존하는데, “OUTPUT inserted”가 반환하는 행의 순서가 튜플을 보낸 순서와 항상 일치하지는 않을 수 있으므로 이 특정 사용 패턴이 SQL Server에서 모든 경우에 동작하지는 않으며, 이로 인해 ORM이 이후 작업에서 이러한 객체에 대해 잘못된 결정을 내리게 됩니다.

  이 기능은 향후 릴리스에서 다시 활성화되어 다중 행 INSERT 문에 다시 적용될 예정입니다. 그러나 반환된 행이 원래 전달된 데이터를 다시 참조할 수 있도록 ORM 매핑 테이블이 “sentinel” 열도 포함하지 않는 한, 작업 단위의 이 기능 사용은 아마도 모든 방언에서 비활성화될 것입니다.

  참고: [#9603](https://www.sqlalchemy.org/trac/ticket/9603)
- **[mssql] [bug]**

  `fast_executemany`가 `True`로 설정된 경우 pyodbc에서 SQL Server “executemany”에 사용하는 대량 INSERT 전략을 변경했습니다. RETURNING을 포함하지 않는 대량 INSERT에 `fast_executemany` / `cursor.executemany()`를 사용하여, 이 매개변수를 설정했을 때 SQLAlchemy 1.4에서 사용되던 것과 같은 동작을 복원합니다.

  최종 사용자들이 제공한 새로운 성능 정보에 따르면, 매우 큰 데이터셋에서는 여전히 `fast_executemany`가 훨씬 빠릅니다. 이 기능은 한 번의 왕복으로 모든 행을 받을 수 있는 ODBC 명령을 사용하므로, SQL Server용으로 구현된 “insertmanyvalues”가 보낼 수 있는 배치보다 훨씬 큰 데이터 크기를 허용합니다.

  이 변경은 RETURNING을 포함하는 INSERT와 `fast_executemany`가 설정되지 않은 경우에 “insertmanyvalues”가 계속 사용되도록 이루어졌지만, [#9603](https://www.sqlalchemy.org/trac/ticket/9603)으로 인해 어차피 SQL Server에서는 “insertmanyvalues” 전략이 전면적으로 비활성화되었습니다.

  참고: [#9586](https://www.sqlalchemy.org/trac/ticket/9586)

## 2.0.8

릴리스: March 31, 2023

### orm

- **[orm] [usecase]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인 클래스 또는 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 데코레이터를 사용할 때 Python dataclasses가 발생시키는 `TypeError`와 `ValueError` 같은 예외가, 이제 오류 메시지에 대한 유익한 컨텍스트와 함께 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError") 래퍼로 감싸집니다. 이 컨텍스트는 예외의 원인에 대한 권위 있는 배경 정보의 출처로 Python dataclasses 문서를 안내합니다.

  더 보기

  [Python dataclasses error encountered when creating dataclass for <classname>](../errors.md#error-dcte)

  참고: [#9563](https://www.sqlalchemy.org/trac/ticket/9563)
- **[orm] [bug]**

  재귀 타입(예: 중첩된 Dict 타입)을 사용하면, 해당 데이터 타입이 열을 매핑하는 데 필요하지 않더라도 ORM의 어노테이션 해석 로직에서 재귀 오버플로가 발생하던 ORM Annotated Declarative의 문제를 수정했습니다.

  참고: [#9553](https://www.sqlalchemy.org/trac/ticket/9553)
- **[orm] [bug]**

  Declarative 믹스인에서 [`mapped_column.deferred`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.deferred "sqlalchemy.orm.mapped_column") 매개변수를 포함하여 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 사용하면 내부 오류가 발생하던 문제를 수정했습니다.

  참고: [#9550](https://www.sqlalchemy.org/trac/ticket/9550)
- **[orm] [bug]**

  Declarative 매핑에 일반 [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 객체가 있을 때 출력되는 경고를 확장하여, [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 등과 같은 적절한 프로퍼티 타입 안에 선언되지 않은 임의의 SQL 표현식을 포함하도록 했습니다. 이러한 어트리뷰트는 전혀 매핑되지 않고 클래스 딕셔너리에 그대로 남습니다. 이러한 표현식은 대체로 의도한 것이 아닐 가능성이 높으므로, 이제 [`column()`](../core/sqlelement.md#sqlalchemy.sql.expression.column "sqlalchemy.sql.expression.column") 경우뿐만 아니라 무시되는 이러한 모든 표현식에 대해 경고합니다.

  참고: [#9537](https://www.sqlalchemy.org/trac/ticket/9537)
- **[orm] [bug]**

  매핑되지 않았거나 아직 매핑되지 않은 클래스에서 하이브리드 프로퍼티의 표현식 값에 접근하면([`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 메서드 안에서 호출하는 경우 등) 내부 오류가 발생하던 회귀를 수정했습니다. 부모 클래스의 매퍼를 가져오는 내부 동작이 실패하는데, 이 실패를 무시하라는 지시가 2.0에서 실수로 제거되었기 때문입니다.

  참고: [#9519](https://www.sqlalchemy.org/trac/ticket/9519)
- **[orm] [bug]**

  Declarative 믹스인에 선언된 뒤 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하는 클래스와 결합되는 필드로서, 해당 믹스인 필드 자체가 dataclass의 일부가 아닌 경우 이제 사용 중단 경고를 출력합니다. Python dataclasses의 동작이 이러한 필드를 무시하는 것이므로 향후 릴리스에서 이러한 필드가 무시될 것이기 때문입니다. 타입 검사기는 pep-681에 따라 이러한 필드를 인식하지 못합니다.

  더 보기

  [When transforming <cls> to a dataclass, attribute(s) originate from superclass <cls> which is not a dataclass.](../errors.md#error-dcmx) - 근거에 대한 배경 설명

  [믹스인과 추상 슈퍼클래스 사용하기](../orm/dataclasses.md#orm-declarative-dc-mixins)

  참고: [#9350](https://www.sqlalchemy.org/trac/ticket/9350)
- **[orm] [bug]**

  ORM 어노테이션도 연결된 매개변수에 [`BindParameter.render_literal_execute()`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter.render_literal_execute "sqlalchemy.sql.expression.BindParameter.render_literal_execute") 메서드를 호출하면 실패하던 문제를 수정했습니다. 실제로는 Oracle과 같이 “FETCH FIRST”를 사용하는 방언을 [`Select.limit()`](../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit")를 사용하는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 조합할 때, 문이 관계의 primaryjoin 표현식 안에 포함된 경우를 비롯한 일부 ORM 컨텍스트에서 SQL 컴파일 실패로 나타났습니다.

  참고: [#9526](https://www.sqlalchemy.org/trac/ticket/9526)
- **[orm] [bug]**

  어트리뷰트 접근으로 촉발되지 않는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 프로세스 안에서 “lazy=’raise’” 처리를 비활성화하는 [#5984](https://www.sqlalchemy.org/trac/ticket/5984)와 [#8862](https://www.sqlalchemy.org/trac/ticket/8862)의 작업 단위 변경과 일관성을 유지하기 위해, 이제 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 메서드도 “delete” 및 “delete-orphan” 캐스케이드 규칙을 처리하려고 관계 경로를 순회할 때 “lazy=’raise’” 처리를 비활성화합니다. 이전에는 “lazy=’raise‘“가 설정된 객체에 필요한 관계만 로드되도록 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")를 일반적으로 호출하는 쉬운 방법이 없었습니다. “lazy=’raise‘“는 주로 어트리뷰트 접근 시 출력되는 SQL 로딩을 잡아내기 위한 것이므로, 이제 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete")는 autoflush와 함께 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge"), [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush")를 포함한 다른 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 메서드처럼 동작합니다.

  참고: [#9549](https://www.sqlalchemy.org/trac/ticket/9549)
- **[orm] [bug]**

  Declarative 믹스인 클래스에서 어노테이션만 있는 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 지시문을 사용하면, 상위 클래스에서 해당 어트리뷰트를 이미 매핑한 매핑 클래스의 단일 또는 조인 상속 서브클래스에 그 어트리뷰트가 적용되려고 시도하여 충돌하는 열 오류 및/또는 경고가 발생하던 문제를 수정했습니다.

  참고: [#9564](https://www.sqlalchemy.org/trac/ticket/9564)
- **[orm] [bug] [typing]**

  문자열, 열 또는 매핑된 어트리뷰트의 목록을 받도록 [`Insert.from_select.names`](../core/dml.md#sqlalchemy.sql.expression.Insert.from_select.params.names "sqlalchemy.sql.expression.Insert.from_select")의 타입을 제대로 지정합니다.

  참고: [#9514](https://www.sqlalchemy.org/trac/ticket/9514)

### examples

- **[examples] [bug]**

  [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")에서 파생된 선언적 기반을 사용하면 매핑되지 않던 “버전 히스토리” 예제의 문제를 수정했습니다. 추가로, Python unittest를 사용해 예제를 실행하는 문서화된 지침이 다시 동작하도록 주어진 테스트 스위트를 고쳤습니다.

### typing

- **[typing] [bug]**

  2.0 스타일 매핑에서 올바르게 동작하도록 [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")와 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")의 타입 지정을 수정했습니다.

  참고: [#9536](https://www.sqlalchemy.org/trac/ticket/9536)

### postgresql

- **[postgresql] [bug]**

  데이터 타입이 드라이버에 올바르게 전달되도록 SQL의 명시적 캐스트에 의존하는 asyncpg와 같은 PostgreSQL 방언의 심각한 회귀를 수정했습니다. [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 데이터 타입이 비교 대상 열의 정확한 길이와 함께 캐스트되어, 사용 중인 연산자(예: LIKE, MATCH 등)와 관계없이 짧은 길이의 `VARCHAR`를 더 긴 문자열과 비교할 때 암시적으로 잘리던 문제입니다. 이제 PostgreSQL 방언은 이러한 캐스트를 렌더링할 때 `VARCHAR`에서 길이를 생략합니다.

  참고: [#9511](https://www.sqlalchemy.org/trac/ticket/9511)

### mysql

- **[mysql] [bug]**

  [`CHAR`](../core/type_basics.md#sqlalchemy.types.CHAR "sqlalchemy.types.CHAR"), [`VARCHAR`](../core/type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR"), [`TEXT`](../core/type_basics.md#sqlalchemy.types.TEXT "sqlalchemy.types.TEXT")와 같은 문자열 데이터 타입과 바이너리 [`BLOB`](../core/type_basics.md#sqlalchemy.types.BLOB "sqlalchemy.types.BLOB")을, MySQL에서 특별한 의미를 가지는 명시적 길이 0으로 생성할 수 없던 문제를 수정했습니다. J. Nick Koston님이 풀 리퀘스트를 제공했습니다.

  참고: [#9544](https://www.sqlalchemy.org/trac/ticket/9544)

### misc

- **[bug] [util]**

  OrderedSet 클래스에 누락된 메서드 `copy`와 `pop`을 구현했습니다.

  참고: [#9487](https://www.sqlalchemy.org/trac/ticket/9487)

## 2.0.7

릴리스: March 18, 2023

### typing

- **[typing] [bug]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")이 복합 클래스의 소스로 임의의 콜러블을 허용하지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9502](https://www.sqlalchemy.org/trac/ticket/9502)

### postgresql

- **[postgresql] [usecase]**

  새 PostgreSQL 타입 [`CITEXT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.CITEXT "sqlalchemy.dialects.postgresql.CITEXT")를 추가했습니다. Julian David Rath님이 풀 리퀘스트를 제공했습니다.

  참고: [#9416](https://www.sqlalchemy.org/trac/ticket/9416)
- **[postgresql] [usecase]**

  SQLAlchemy 2.0용 서드파티 방언 sqlalchemy-redshift와 더 잘 통합될 수 있도록 기본 PostgreSQL 방언을 수정했습니다. matthewgdv님이 풀 리퀘스트를 제공했습니다.

  참고: [#9442](https://www.sqlalchemy.org/trac/ticket/9442)

## 2.0.6

릴리스: March 13, 2023

### orm

- **[orm] [bug]**

  복합 어트리뷰트에 “active history” 기능이 완전히 구현되지 않아 “이전” 값을 포함하는 이벤트를 받을 수 없던 버그를 수정했습니다. 이는 이전 SQLAlchemy 버전에서도 마찬가지였던 것으로 보입니다. “active_history”가 내부 열 기반 어트리뷰트로는 전파되었지만, composite()을 active_history=True로 설정했더라도 복합 어트리뷰트 자체를 수신하는 이벤트 핸들러에는 대체되는 “이전” 값이 주어지지 않았습니다.

  추가로, `attr.impl.active_history=True`로 복합 어트리뷰트의 impl에 active_history를 할당할 수 없던 2.0에 국한된 회귀를 수정했습니다.

  참고: [#9460](https://www.sqlalchemy.org/trac/ticket/9460)
- **[orm] [bug]**

  2.0 버전에서 타입 지정과 함께 코드를 리팩터링하면서 발생한, [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 cython 구현과 순수 Python 구현 사이의 Python 행 피클과 관련된 회귀를 수정했습니다. 순수 Python 버전의 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에서는 특정 상수가 문자열 기반 `Enum`으로 바뀌었지만 cython 버전은 계속 정수 상수를 사용하여 역직렬화 실패로 이어졌습니다.

  참고: [#9418](https://www.sqlalchemy.org/trac/ticket/9418)

### sql

- **[sql] [bug] [regression]**

  1.4 시리즈에 릴리스되어 람다 SQL API에 동시성에 안전한 검사 계층을 제공한 [#8098](https://www.sqlalchemy.org/trac/ticket/8098)의 수정에서, 패치에 포함된 추가 수정이 메인 브랜치에 적용되지 않았던 회귀를 수정했습니다. 이 추가 수정을 적용했습니다.

  참고: [#9461](https://www.sqlalchemy.org/trac/ticket/9461)
- **[sql] [bug]**

  [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 열이 주어지지 않은 채로 EXISTS 컨텍스트에서 사용되면 렌더링되지 못하고 내부 예외가 발생하던 회귀를 수정했습니다. 빈 “SELECT”는 일반적으로 유효한 SQL이 아니지만, EXISTS 컨텍스트에서는 PostgreSQL과 같은 데이터베이스가 이를 허용하며, 어떤 경우든 이제 이 조건에서 내부 예외가 발생하지 않습니다.

  참고: [#9440](https://www.sqlalchemy.org/trac/ticket/9440)

### typing

- **[typing] [bug]**

  [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast")가 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 자체의 타입과 무관한 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인수를 허용하지 않던 타입 지정 문제를 수정했습니다. 이러한 인수를 받는 것이 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast")의 목적입니다.

  참고: [#9451](https://www.sqlalchemy.org/trac/ticket/9451)
- **[typing] [bug]**

  Mypy 1.1.1에서 타입 지정 테스트가 통과하도록 문제를 수정했습니다.

### oracle

- **[oracle] [bug]**

  동의어와 같이 “PUBLIC” 스키마에 있는 심볼의 리플렉션에서 Oracle “이름 정규화”가 올바르게 동작하지 않던 리플렉션 버그를 수정했습니다. 이는 [`Table.schema`](../core/metadata.md#sqlalchemy.schema.Table.params.schema "sqlalchemy.schema.Table") 인수에 대해 Python 측에서 PUBLIC 이름을 소문자로 표시할 수 없음을 의미했습니다. 대문자 “PUBLIC”을 사용하면 동작했지만, 따옴표로 묶인 `"PUBLIC"` 이름을 포함하는 어색한 SQL 쿼리가 만들어지고 테이블이 대문자 “PUBLIC” 아래에 인덱싱되어 일관성이 없었습니다.

  참고: [#9459](https://www.sqlalchemy.org/trac/ticket/9459)

## 2.0.5.post1

릴리스: March 5, 2023

### orm

- **[orm] [bug]**

  [`KeyFuncDict`](../orm/collection_api.md#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict"), [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict"), [`column_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict")를 포함한 내장 매핑 컬렉션 타입에 생성자 인수를 추가하여, 데이터가 미리 주어지면 이 딕셔너리 타입들을 제자리에서 생성할 수 있게 했습니다. 이는 이러한 클래스를 일반 딕셔너리 클래스로 직접 호출하는 데 의존하는 Python dataclasses `.asdict()`와 같은 도구와의 호환성을 더욱 높입니다.

  참고: [#9418](https://www.sqlalchemy.org/trac/ticket/9418)
- **[orm] [bug] [regression]**

  [`attribute_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection")(현재 이름은 [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict"))과 관련된 [#8372](https://www.sqlalchemy.org/trac/ticket/8372)로 인한 여러 회귀를 수정했습니다.

  첫째, 그 자체가 일반 매핑 어트리뷰트가 아닌 “key” 어트리뷰트에는 컬렉션을 더 이상 사용할 수 없었습니다. 디스크립터 및/또는 연관 프록시 어트리뷰트에 연결된 어트리뷰트가 수정되었습니다.

  둘째, 로드되지 않은 매핑 어트리뷰트에서 딕셔너리를 채우기 위해 이벤트나 다른 작업이 “key”에 접근해야 하는 경우, 1.4의 동작처럼 어트리뷰트를 로드하려고 시도하지 않고 부적절하게 오류를 발생시켰습니다. 이것도 수정되었습니다.

  두 경우 모두에 대해 [#8372](https://www.sqlalchemy.org/trac/ticket/8372)의 동작을 확장했습니다. [#8372](https://www.sqlalchemy.org/trac/ticket/8372)는 매핑된 딕셔너리 키로 사용될 파생 키가 사실상 할당되지 않은 경우 발생하는 오류를 도입했습니다. 이 변경에서는 “.key” 어트리뷰트의 유효한 값이 `None`이고 이 `None`이 의도된 것인지 명확하게 판단할 수 없는 경우 경고만 출력합니다. `None`은 일반적으로 “알 수 없음”을 의미하는 NULL을 가리키므로, 앞으로 매핑된 컬렉션의 딕셔너리 키로 지원되지 않습니다. 이제 [`attribute_keyed_dict.ignore_unpopulated_attribute`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.attribute_keyed_dict")를 설정하면 이러한 `None` 키도 무시됩니다.

  참고: [#9424](https://www.sqlalchemy.org/trac/ticket/9424)
- **[orm] [bug]**

  SQLAlchemy가 이제 이 특정 경우에 `cursor.rowcount`에 의존하지 않고 반환된 행을 세어 RETURNING 문의 rowcount를 계산하므로, `sqlite`와 `mssql+pyodbc` 방언이 이제 SQLAlchemy ORM의 “버전 관리되는 행” 기능과 호환됨을 확인했습니다. 특히 ORM 버전 관리 행 사용 사례([버전 카운터 구성하기](../orm/versioning.md#mapper-version-counter)에 문서화됨)는 이제 SQL Server pyodbc 방언에서 완전히 지원되어야 합니다.
- **[orm] [bug]**

  한 단계보다 깊은 상속 계층의 각 매퍼에 [`Mapper.polymorphic_load`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수를 적용하는 지원을 추가했습니다. 이로써 `"selectin"` 로딩에 참여한다고 표시했지만 가장 기반이 되는 SELECT 문의 일부가 아닌 중간 클래스의 요소를 무시하는 대신, `"selectin"`을 표시한 계층의 모든 클래스의 열을 하나의 문으로 로드할 수 있습니다.

  참고: [#9373](https://www.sqlalchemy.org/trac/ticket/9373)
- **[orm] [bug]**

  `from __annotations__ import future`의 존재 여부와 관계없이 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 이름을 완전히 한정할 수 있게 하는 [#8853](https://www.sqlalchemy.org/trac/ticket/8853)의 수정을 이어 갔습니다. 2.0.0b3에서 처음 수정된 이 문제는 테스트 스위트를 통해 이 경우가 동작함을 확인했지만, 테스트 스위트는 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")라는 이름이 로컬에 전혀 존재하지 않는 경우의 동작을 테스트하지 않은 것으로 보입니다. ORM이 이러한 함수를 사용하는 방식에 적용되는 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 심볼을 찾을 수 있도록 문자열 해석을 업데이트했습니다.

  참고: [#8853](https://www.sqlalchemy.org/trac/ticket/8853), [#9335](https://www.sqlalchemy.org/trac/ticket/9335)

### orm declarative

- **[bug] [orm declarative]**

  이름이 같은 두 열이 열 자체에 명시적으로 주어진 이름과 다른 어트리뷰트 이름으로 매핑된 경우 새 [`mapped_column.use_existing_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column") 기능이 동작하지 않던 문제를 수정했습니다. 이제 이 매개변수를 사용할 때 어트리뷰트 이름이 다를 수 있습니다.

  참고: [#9332](https://www.sqlalchemy.org/trac/ticket/9332)

### engine

- **[engine] [performance]**

  Python 오버헤드를 피하기 위해 특정 int 값에 cdef를 사용하는, [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")의 Cython 구현에 대한 작은 최적화입니다. Matus Valo님이 풀 리퀘스트를 제공했습니다.

  참고: [#9343](https://www.sqlalchemy.org/trac/ticket/9343)
- **[engine] [bug]**

  불안정한 해시 값에 실수로 의존하여 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 프로세스 간에 안정적으로 언피클할 수 없던 버그를 수정했습니다.

  참고: [#9423](https://www.sqlalchemy.org/trac/ticket/9423)

### sql

- **[sql] [bug] [regression]**

  레거시 함수 [`nullslast()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullslast "sqlalchemy.sql.expression.nullslast")와 [`nullsfirst()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullsfirst "sqlalchemy.sql.expression.nullsfirst")를 `sqlalchemy` 임포트 네임스페이스에 복원합니다. 이전에는 새로운 [`nulls_last()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last")와 [`nulls_first()`](../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 함수는 사용할 수 있었지만 레거시 함수는 실수로 제거되었습니다.

  참고: [#9390](https://www.sqlalchemy.org/trac/ticket/9390)

### schema

- **[schema]**

  [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")의 [`MetaData.schema`](../core/metadata.md#sqlalchemy.schema.MetaData.params.schema "sqlalchemy.schema.MetaData") 인수가 제공되었을 때 문자열인지 유효성을 검사합니다.

### typing

- **[typing] [usecase]**

  [`scoped_session.query_property()`](../orm/contextual.md#sqlalchemy.orm.scoped_session.query_property "sqlalchemy.orm.scoped_session.query_property")가 반환하는 타입을 새 공개 타입 [`QueryPropertyDescriptor`](../orm/contextual.md#sqlalchemy.orm.QueryPropertyDescriptor "sqlalchemy.orm.QueryPropertyDescriptor")를 사용해 내보냈습니다.

  참고: [#9338](https://www.sqlalchemy.org/trac/ticket/9338)
- **[typing] [bug]**

  [`Connection.scalars()`](../core/connections.md#sqlalchemy.engine.Connection.scalars "sqlalchemy.engine.Connection.scalars") 메서드의 타입이, 이제 insertmanyvalues 작업을 사용해 지원되는 다중 매개변수 목록을 허용하도록 지정되지 않았던 버그를 수정했습니다.
- **[typing] [bug]**

  [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")와 [`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values")에 전달되는 매핑의 타입 지정을 개선했습니다. 키 타입이 지나치게 제한되어 오류가 발생하는 쓰기 가능한 `Dict` 대신 읽기 전용 `Mapping`을 표시하여 컬렉션 타입에 대해 더 개방적으로 만들었습니다.

  참고: [#9376](https://www.sqlalchemy.org/trac/ticket/9376)
- **[typing] [bug]**

  pep-484 타입 검사기가 `Decimal` 또는 `float` 객체 중 무엇이 표현될지를 [`Numeric.asdecimal`](../core/type_basics.md#sqlalchemy.types.Numeric.params.asdecimal "sqlalchemy.types.Numeric") 매개변수에서 도출하여 완전한 타입을 제대로 해석할 수 있도록, [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입 객체에 누락된 init 오버로드를 추가했습니다.

  참고: [#9391](https://www.sqlalchemy.org/trac/ticket/9391)
- **[typing] [bug]**

  [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")가 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 또는 [`TextualSelect`](../core/selectable.md#sqlalchemy.sql.expression.TextualSelect "sqlalchemy.sql.expression.TextualSelect") 객체를 유효한 타입으로 받지 않던 타입 지정 버그를 수정했습니다. 추가로 누락되어 있던 반환 타입을 갖도록 `columns` 메서드를 고쳤습니다.

  참고: [#9398](https://www.sqlalchemy.org/trac/ticket/9398)
- **[typing] [bug]**

  [`with_polymorphic()`](../orm/queryguide/inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic")이 클래스 타입을 올바르게 기록하지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9340](https://www.sqlalchemy.org/trac/ticket/9340)

### postgresql

- **[postgresql] [bug]**

  리터럴 값이 DDL에 필요한 직접 인라인 값이 아니라 바인드 매개변수로 컴파일되던 PostgreSQL [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint")의 문제를 수정했습니다.

  참고: [#9349](https://www.sqlalchemy.org/trac/ticket/9349)
- **[postgresql] [bug]**

  제약 조건에 텍스트 표현식 요소가 포함된 경우 [`Table.to_metadata()`](../core/metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")와 같은 작업과 일부 Alembic 상황에서 PostgreSQL [`ExcludeConstraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ExcludeConstraint "sqlalchemy.dialects.postgresql.ExcludeConstraint") 구성 요소를 복사할 수 없던 문제를 수정했습니다.

  참고: [#9401](https://www.sqlalchemy.org/trac/ticket/9401)

### mysql

- **[mysql] [bug] [postgresql]**

  [#5648](https://www.sqlalchemy.org/trac/ticket/5648)에 대해 2.0.0b1에 추가된, 풀 ping 리스너가 [`DialectEvents.handle_error()`](../core/events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트를 통해 예외 이벤트를 받는 지원이 MySQL과 PostgreSQL 같은 방언별 ping 루틴을 고려하지 못했습니다. 모든 방언이 이벤트 처리에 참여하도록 방언 기능을 재작업했습니다. 추가로, 이 작업이 pre-ping 작업 안에서 일어나는지 식별하는 새 불리언 요소 [`ExceptionContext.is_pre_ping`](../core/connections.md#sqlalchemy.engine.ExceptionContext.is_pre_ping "sqlalchemy.engine.ExceptionContext.is_pre_ping")을 추가했습니다.

  이 릴리스에서 사용자 정의 [`Dialect.do_ping()`](../core/internals.md#sqlalchemy.engine.Dialect.do_ping "sqlalchemy.engine.Dialect.do_ping") 메서드를 구현하는 서드파티 방언은, 해당 메서드가 더 이상 예외를 잡거나 예외의 “is_disconnect”를 검사하지 않고 모든 예외를 바깥으로 전파하기만 하도록 하여 새롭게 개선된 동작을 선택적으로 적용할 수 있습니다. 예외의 “is_disconnect” 검사는 이제 기본 방언의 바깥쪽 메서드에서 이루어지며, 이 메서드는 예외를 “연결 끊김” 예외로 검사하기 전에 모든 예외 상황에서 이벤트 훅이 호출되도록 보장합니다. 기존 `do_ping()` 메서드가 계속 예외를 잡고 “is_disconnect”를 검사하면 이전과 같이 계속 동작하지만, 예외가 바깥으로 전파되지 않으면 `handle_error` 훅은 해당 예외에 접근할 수 없습니다.

  참고: [#5648](https://www.sqlalchemy.org/trac/ticket/5648)

### sqlite

- **[sqlite] [bug] [regression]**

  데이터베이스 함수를 설정할 때 `deterministic` 매개변수를 사용하면 3.8.3 이전의 오래된 SQLite 버전에서 실패하던 SQLite 연결의 회귀를 수정했습니다. 이 경우를 수용하도록 버전 검사 로직을 개선했습니다.

  참고: [#9379](https://www.sqlalchemy.org/trac/ticket/9379)

### mssql

- **[mssql] [bug]**

  pymssql 드라이버와 함께 동작하지 못하던 새 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입의 문제를 수정했습니다. pymssql이 다시 유지 관리되는 것으로 보이므로 pymssql에 대한 테스트 지원을 복원했습니다.

  참고: [#9414](https://www.sqlalchemy.org/trac/ticket/9414)
- **[mssql] [bug]**

  현재 mssql+pyodbc 방언에서와 같은 방식으로, 마지막으로 삽입된 기본 키 값을 가져오기 위해 INSERT 문의 RETURNING을 더 잘 활용하도록 pymssql 방언을 조정했습니다.

### misc

- **[bug] [ext]**

  [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")에서 직접 호출하지 않고 특정 매핑 클래스에서 [`AutomapBase.prepare()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 호출하면, automap이 새 테이블을 감지했을 때 올바른 기반 클래스를 사용하지 않고 주어진 클래스를 사용하여 매퍼가 상속을 구성하려고 시도하던 automap의 문제를 수정했습니다. 어떤 경우든 보통은 기반에서 [`AutomapBase.prepare()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare")를 호출해야 하지만, 서브클래스에서 호출한다고 해서 그렇게 심하게 오동작해서는 안 됩니다.

  참고: [#9367](https://www.sqlalchemy.org/trac/ticket/9367)
- **[bug] [ext] [regression]**

  [#8667](https://www.sqlalchemy.org/trac/ticket/8667)에 대해 `sqlalchemy.ext.mutable`에 추가된 타입 지정으로 인해, `.pop()` 메서드의 의미가 바뀌어 메서드가 동작하지 않게 된 회귀를 수정했습니다. Nils Philippsen님이 풀 리퀘스트를 제공했습니다.

  참고: [#9380](https://www.sqlalchemy.org/trac/ticket/9380)

## 2.0.4

릴리스: February 17, 2023

### orm

- **[orm] [usecase]**

  SQLAlchemy 2.0에서 ORM Declarative가 사용하는 열 순서의 변경을 수용하기 위해, ORM이 테이블에 정의하는 열의 순서를 제어하는 데 사용할 수 있는 새 매개변수 [`mapped_column.sort_order`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.sort_order "sqlalchemy.orm.mapped_column")를 추가했습니다. 이는 테이블에서 가장 먼저 나타나야 하는 기본 키 열이 있는 믹스인과 같은 일반적인 사용 사례를 위한 것입니다. [ORM Declarative가 열 순서를 다르게 적용함. sort_order를 사용하여 동작 제어](whatsnew_20.md#change-9297)의 변경 노트는 순서 동작의 기본 변경(모든 SQLAlchemy 2.0 릴리스에 포함됨)과, 믹스인과 여러 클래스를 사용할 때 열 순서를 제어하기 위한 [`mapped_column.sort_order`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.sort_order "sqlalchemy.orm.mapped_column")의 사용(2.0.4에 새로 추가됨)을 보여 줍니다.

  더 보기

  [ORM Declarative가 열 순서를 다르게 적용함. sort_order를 사용하여 동작 제어](whatsnew_20.md#change-9297)

  참고: [#9297](https://www.sqlalchemy.org/trac/ticket/9297)
- **[orm] [usecase]**

  이제 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드는 [`Session.refresh.attribute_names`](../orm/session_api.md#sqlalchemy.orm.Session.refresh.params.attribute_names "sqlalchemy.orm.Session.refresh") 컬렉션 안에 명시적으로 이름이 지정된 관계 바인딩 어트리뷰트를, 현재 “select” 로더에 연결되어 있더라도 즉시 로드합니다. “select” 로더는 일반적으로 새로 고침 중에 실행되지 않는 “지연” 로더입니다. 이제 “지연 로더” 전략은 해당 작업이 이 어트리뷰트의 이름을 명시적으로 지정한, 사용자가 시작한 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 작업임을 감지하고, “immediateload” 전략을 호출하여 어트리뷰트를 로드하는 SQL을 실제로 출력합니다. 이는 특히 asyncio에서 지원되지 않는 실제 지연 로딩 어트리뷰트 패턴을 사용하지 않고, 로드되지 않은 지연 로딩 어트리뷰트의 로딩을 강제해야 하는 일부 asyncio 상황에 도움이 될 것입니다.

  참고: [#9298](https://www.sqlalchemy.org/trac/ticket/9298)
- **[orm] [bug] [regression]**

  [#9217](https://www.sqlalchemy.org/trac/ticket/9217)로 인해 2.0.2 버전에 도입된 회귀를 수정했습니다. DML RETURNING 문과 [#9217](https://www.sqlalchemy.org/trac/ticket/9217)에서 “수정된” [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement") 구성 요소를 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")와 같은 표현식을 사용하는 ORM 매핑 클래스와 함께 사용하면, Core가 표현식을 이름으로 일치시키려고 시도하면서 내부 오류가 발생하던 문제입니다. 이 수정은 Core 문제를 고치며, 불필요한 오버헤드를 추가하는 DML RETURNING 사용 사례에는 [#9217](https://www.sqlalchemy.org/trac/ticket/9217)의 수정이 적용되지 않도록 조정합니다.

  참고: [#9273](https://www.sqlalchemy.org/trac/ticket/9273)
- **[orm] [bug]**

  내부 `EvaluatorCompiler` 모듈을 ORM 전용으로 표시하고 이름을 `_EvaluatorCompiler`로 변경했습니다. 이에 의존해 왔을 수 있는 사용자를 위해 `EvaluatorCompiler` 이름은 여전히 존재하지만, 이 사용은 지원되지 않으며 향후 릴리스에서 제거될 예정입니다.

### orm declarative

- **[usecase] [orm declarative]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 클래스와 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 메서드 모두에 새 매개변수 `dataclasses_callable`을 추가했습니다. 이를 통해 dataclass를 생성하는 데 Python `dataclasses.dataclass` 대신 다른 콜러블을 사용할 수 있습니다. 여기서의 사용 사례는 Pydantic의 dataclass 함수를 대신 넣는 것입니다. 2.0.1 버전의 [#9179](https://www.sqlalchemy.org/trac/ticket/9179)에 추가된 믹스인 지원을 조정하여, 매핑 클래스에서와 같은 방식으로 믹스인의 `__annotations__` 컬렉션이 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 컨테이너를 포함하지 않도록 다시 작성됩니다. 이로써 Pydantic dataclasses 생성자가 알 수 없는 타입에 노출되지 않습니다.

  더 보기

  [Pydantic 같은 대체 데이터클래스 제공자와 통합하기](../orm/dataclasses.md#dataclasses-pydantic)

  참고: [#9266](https://www.sqlalchemy.org/trac/ticket/9266)

### sql

- **[sql] [bug]**

  [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자를 사용해 비교할 때, 튜플 값의 요소 타입이 비교 대상 튜플의 타입을 따르도록 하드코딩되던 문제를 수정했습니다. 이는 왼쪽 타입을 적용하기 전에 오른쪽의 실제 요소 타입을 먼저 고려하는, 이항 표현식의 타입을 결정하는 일반적인 방식과 일치하지 않았습니다.

  참고: [#9313](https://www.sqlalchemy.org/trac/ticket/9313)
- **[sql]**

  열에서 자동 증가로 식별된 열을 반환하는 공개 프로퍼티 [`Table.autoincrement_column`](../core/metadata.md#sqlalchemy.schema.Table.autoincrement_column "sqlalchemy.schema.Table.autoincrement_column")을 추가했습니다.

  참고: [#9277](https://www.sqlalchemy.org/trac/ticket/9277)

### typing

- **[typing] [usecase]**

  [하이브리드 어트리뷰트](../orm/extensions/hybrid.md#hybrids-toplevel) 확장의 타입 지정 지원을 개선하고, 모든 문서를 ORM Annotated Declarative 매핑을 사용하도록 업데이트했으며, [`hybrid_property.inplace`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")라는 새 수정자를 추가했습니다. 이 수정자는 [`hybrid_property`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")의 상태를 **제자리에서** 변경하는 방법을 제공합니다. 이는 본질적으로 SQLAlchemy 1.2.0 버전의 [#3912](https://www.sqlalchemy.org/trac/ticket/3912)가 제자리 변경을 제거하기 전, 아주 초기 버전의 하이브리드가 하던 동작입니다. 이 제자리 변경은 이제 **선택적 적용** 방식으로 복원되어, 모든 메서드의 이름을 같게 지을 필요도 없고 구성을 유지하기 위해 이름이 다른 메서드들을 세심하게 “체이닝”할 필요도 없이, 하나의 하이브리드에 여러 메서드를 설정할 수 있습니다. Mypy와 Pyright 같은 타입 지정 도구는 클래스에 이름이 같은 메서드를 허용하지 않으므로, 이 변경으로 타입 지정을 지원하면서 하이브리드를 설정하는 간결한 방법이 복원됩니다.

  더 보기

  [inplace를 사용하여 pep-484를 준수하는 하이브리드 프로퍼티 생성하기](../orm/extensions/hybrid.md#hybrid-pep484-naming)

  참고: [#9321](https://www.sqlalchemy.org/trac/ticket/9321)

### oracle

- **[oracle] [bug]**

  `False` 값을 올바르게 받도록 [python-oracledb](../dialects/oracle.md#oracledb) 방언의 `thick_mode` 매개변수 동작을 조정했습니다. 이전에는 `None`만 thick 모드를 비활성화해야 함을 나타냈습니다.

  참고: [#9295](https://www.sqlalchemy.org/trac/ticket/9295)

## 2.0.3

릴리스: February 9, 2023

### sql

- **[sql] [bug] [regression]**

  같은 연산자에 대해 많은 요소가 반복되는 SQL 표현식의 지원을 개선한 [#7744](https://www.sqlalchemy.org/trac/ticket/7744)로 인한, 2.0 시리즈 SQL 표현식 구성의 심각한 회귀를 수정했습니다. 처음 두 요소 이후의 표현식 요소에서 괄호 그룹이 사라지던 문제입니다.

  참고: [#9271](https://www.sqlalchemy.org/trac/ticket/9271)

### typing

- **[typing] [bug]**

  `typing.Self` 우회 방법을 제거하고, 이제 `Self`를 반환하는 대부분의 메서드에 [**PEP 673**](https://peps.python.org/pep-0673/)을 사용합니다. 이 변경의 결과로 SQLAlchemy 코드의 타입을 검사하려면 이제 `mypy>=1.0.0`이 필요합니다. Yurii Karabas님이 풀 리퀘스트를 제공했습니다.

  참고: [#9254](https://www.sqlalchemy.org/trac/ticket/9254)

## 2.0.2

릴리스: February 6, 2023

### orm

- **[orm] [usecase]**

  새 이벤트 훅 [`MapperEvents.after_mapper_constructed()`](../orm/events.md#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed")를 추가했습니다. 이는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 완전히 생성된 직후, [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 호출이 이루어지기 전에 실행되는 이벤트 훅을 제공합니다. 이로써 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 초기 구성을 기반으로 추가 매핑과 테이블 구조를 생성하는 코드를 작성할 수 있으며, 이는 Declarative 구성 안에도 통합됩니다. 이전에는 클래스 생성 과정에서 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 생성되는 Declarative를 사용할 때, 이 시점에 코드를 실행하는 문서화된 방법이 없었습니다. 이 변경은 매핑 클래스의 생성에 반응하여 추가 매퍼와 테이블을 생성하는 [이력 테이블을 사용한 버전 관리](../orm/examples.md#examples-versioned-history) 예제와 같은 사용자 정의 매핑 체계에 즉시 도움이 됩니다.

  참고: [#9220](https://www.sqlalchemy.org/trac/ticket/9220)
- **[orm] [usecase]**

  주로 내부에서 사용되며 드물게 쓰이는 [`Mapper.iterate_properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.iterate_properties "sqlalchemy.orm.Mapper.iterate_properties") 어트리뷰트와 [`Mapper.get_property()`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.get_property "sqlalchemy.orm.Mapper.get_property") 메서드는 더 이상 [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 프로세스를 암시적으로 호출하지 않습니다. 이러한 메서드에 대한 공개적인 접근은 극히 드물며, [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")가 있어서 얻는 유일한 이점은 이 컬렉션에 “backref” 프로퍼티가 존재하도록 하는 것이었을 것입니다. 새 [`MapperEvents.after_mapper_constructed()`](../orm/events.md#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed") 이벤트를 지원하기 위해, 이제 매퍼 자체의 암시적 구성을 촉발하지 않고 내부 [`MapperProperty`](../orm/internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty") 객체를 순회하고 접근할 수 있습니다.

  모든 매퍼 어트리뷰트를 순회하는 더 공개적인 경로인 [`Mapper.attrs`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.attrs "sqlalchemy.orm.Mapper.attrs") 컬렉션 및 유사한 것들은 여전히 [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure") 단계를 암시적으로 호출하므로 backref 어트리뷰트를 사용할 수 있게 합니다.

  어떤 경우든 [`registry.configure()`](../orm/mapping_api.md#sqlalchemy.orm.registry.configure "sqlalchemy.orm.registry.configure")는 항상 직접 호출할 수 있습니다.

  참고: [#9220](https://www.sqlalchemy.org/trac/ticket/9220)
- **[orm] [bug] [ression]**

  [#8705](https://www.sqlalchemy.org/trac/ticket/8705)로 인한 잘 드러나지 않는 ORM 상속 문제를 수정했습니다. 로컬 테이블과 상속하는 테이블의 열 그룹을 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 아래 함께 지정한 상속 매퍼의 일부 상황에서, 그렇게 했는데도 이름이 같은 프로퍼티가 암시적으로 결합되고 있다고 경고하던 문제입니다.

  참고: [#9232](https://www.sqlalchemy.org/trac/ticket/9232)
- **[orm] [bug] [regression]**

  일반적인 Python 측 증가 열과 함께 [`Mapper.version_id_col`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_col "sqlalchemy.orm.Mapper") 기능을 사용하면, “RETURNING”과 함께 “rowcount”를 지원하지 않는 SQLite 및 기타 데이터베이스에서 동작하지 않던 회귀를 수정했습니다. 실제로는 그렇지 않은데도 이러한 열에 “RETURNING”이 사용된다고 가정했기 때문입니다.

  참고: [#9228](https://www.sqlalchemy.org/trac/ticket/9228)
- **[orm] [bug] [regression]**

  ORM 컨텍스트에서 [`Select.from_statement()`](../core/selectable.md#sqlalchemy.sql.expression.Select.from_statement "sqlalchemy.sql.expression.Select.from_statement")를 사용할 때, 완전히 텍스트로만 되어 있지 않은 ORM 문에 대해 이름만을 기반으로 열을 SQL 레이블과 일치시키는 동작이 비활성화되던 회귀를 수정했습니다. 이로 인해 열 이름 레이블이 있는 임의의 SQL 표현식이 로드될 엔티티와 일치하지 못했습니다. 이전에 1.4 및 이전 시리즈에서는 동작했으므로 이전 동작을 복원했습니다.

  참고: [#9217](https://www.sqlalchemy.org/trac/ticket/9217)

### orm declarative

- **[bug] [orm declarative]**

  그 자체로 회귀를 수정한 것이었던 [#9171](https://www.sqlalchemy.org/trac/ticket/9171)의 수정으로 인한 회귀를 수정했습니다. [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")를 확장하는 클래스에서 `__init__()`의 동작 방식과 관련된 것입니다. 해당 변경은 클래스에 직접 `__init__()` 메서드가 없으면 사용자 정의 기반에 `__init__()`가 적용되도록 했습니다. 이제 사용자 정의 기반의 계층에 있는 다른 클래스에 `__init__()` 메서드가 없는 경우에만 `__init__()`가 적용되도록 조정했습니다. 이로써 [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase")를 기반으로 하는 사용자 정의 기반 클래스가, 사용자 정의 `__init__()` 메서드를 포함하는 믹스인을 다시 포함할 수 있습니다.

  참고: [#9249](https://www.sqlalchemy.org/trac/ticket/9249)
- **[bug] [orm declarative]**

  [#9179](https://www.sqlalchemy.org/trac/ticket/9179)를 통해 2.0.1에 새로 추가된 믹스인 지원과 관련된 ORM Declarative Dataclass 매핑의 문제를 수정했습니다. 믹스인과 ORM 상속을 함께 사용하면 일부 경우에 필드가 잘못 분류되어 `init=False`와 같은 필드 수준 dataclass 인수가 사라지던 문제입니다.

  참고: [#9226](https://www.sqlalchemy.org/trac/ticket/9226)
- **[bug] [orm declarative]**

  [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 사용할 때 `__mapper_args__` 안에 [`Mapper.primary_key`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.primary_key "sqlalchemy.orm.Mapper") 매개변수를 지정할 수 있도록 ORM Declarative 매핑을 고쳤습니다. 이 사용법이 2.0 문서에 직접 나와 있는데도, [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 이 컨텍스트에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소를 받지 않고 있었습니다. 이 기능은 [`Mapper.version_id_col`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_col "sqlalchemy.orm.Mapper")과 [`Mapper.polymorphic_on`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수에서는 이미 동작하고 있었습니다.

  이 변경의 일환으로, 매핑되지 않은 믹스인 클래스에서 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용하지 않고 `__mapper_args__` 어트리뷰트를 지정할 수 있습니다. 여기에는 믹스인에 로컬로 존재하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 또는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체를 참조하는 `"primary_key"` 항목도 포함됩니다. Declarative는 이러한 열을 특정 매핑 클래스에 맞는 올바른 열로 변환합니다. 이 역시 [`Mapper.version_id_col`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.version_id_col "sqlalchemy.orm.Mapper")과 [`Mapper.polymorphic_on`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수에서는 이미 동작하고 있었습니다. 추가로, `"primary_key"` 안의 요소는 기존 매핑 프로퍼티의 문자열 이름으로 나타낼 수 있습니다.

  참고: [#9240](https://www.sqlalchemy.org/trac/ticket/9240)
- **[bug] [orm declarative]**

  같은 클래스 계층 안에서 매핑이 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")와 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass")를 섞어 사용하려고 하면 명시적인 오류가 발생합니다. 이렇게 하면 dataclass 함수가 잘못된 시점에 매핑 클래스에 적용되어 매핑 과정에서 오류로 이어지는 문제가 생기기 때문입니다.

  참고: [#9211](https://www.sqlalchemy.org/trac/ticket/9211)

### examples

- **[examples] [bug]**

  2.0 버전에서 동작하도록 [이력 테이블을 사용한 버전 관리](../orm/examples.md#examples-versioned-history)를 재작업했습니다. 동시에 새로 추가된 훅 [`MapperEvents.after_mapper_constructed()`](../orm/events.md#sqlalchemy.orm.MapperEvents.after_mapper_constructed "sqlalchemy.orm.MapperEvents.after_mapper_constructed")를 포함한 새로운 API를 사용하도록 이 예제의 전반적인 동작을 개선했습니다.

  참고: [#9220](https://www.sqlalchemy.org/trac/ticket/9220)

### sql

- **[sql] [usecase]**

  정수, 비트 문자열 등의 적절한 데이터 값에 대해 데이터베이스 측 비트 표현식을 수행하기 위한 새로운 SQL 비트 연산자 전체를 추가했습니다. Yegor Statkevich님이 풀 리퀘스트를 제공했습니다.

  더 보기

  [비트 연산자](../core/operators.md#operators-bitwise)

  참고: [#8780](https://www.sqlalchemy.org/trac/ticket/8780)

### asyncio

- **[asyncio] [bug]**

  [#8419](https://www.sqlalchemy.org/trac/ticket/8419)의 수정으로 인한 회귀를 고쳤습니다. 이 수정으로 인해 연결이 연결 풀에 명시적으로 반환되지 않고 Python 가비지 컬렉션에 의해 가로채지는 경우, asyncpg 연결이 재설정되고(즉, 트랜잭션 `rollback()` 호출) 정상적으로 풀에 반환되었습니다. 가비지 컬렉션 작업이 asyncio 이벤트 루프 밖에서 호출되면 이 동작이 실패하여, 로깅과 표준 출력에 대량의 스택 트레이스가 쏟아졌습니다.

  올바른 동작이 복원되었습니다. 연결 풀에 명시적으로 반환되지 않아 가비지 컬렉션되는 모든 asyncio 연결은 안정적으로 재설정할 수 없으므로, 풀에 반환되지 않고 경고와 함께 풀에서 분리되어 폐기됩니다. asyncpg 연결의 경우 이 과정에서 연결을 그냥 버리는 대신 더 정상적으로 종료하기 위해 asyncpg 전용 `terminate()` 메서드를 사용합니다.

  이 변경에는 asyncio 애플리케이션 디버깅에 유용할 것으로 기대되는 작은 동작 변경이 포함됩니다. asyncio 연결이 예상치 못하게 가비지 컬렉션될 때 출력되는 경고를 `try/except` 블록 밖으로 옮겨 `finally:` 블록에 넣음으로써 약간 더 적극적으로 만들었습니다. 이제 분리/종료 작업의 성공 여부와 관계없이 경고가 무조건 출력됩니다. 또한 Python 경고를 예외로 승격하는 애플리케이션이나 테스트 스위트에서는 이것이 완전한 예외 발생으로 나타나게 됩니다. 이전에는 이 경고가 실제로 예외로 전파되는 것이 불가능했습니다. 당분간 이 경고를 허용해야 하는 애플리케이션과 테스트 스위트는 이러한 경고가 예외를 발생시키지 않도록 Python 경고 필터를 조정해야 합니다.

  전통적인 동기 연결의 동작은 변경되지 않으며, 가비지 컬렉션된 연결은 경고를 출력하지 않고 계속 정상적으로 풀에 반환됩니다. 풀링된 연결이 풀에 제대로 반환되지 않고 가비지 컬렉션에 의해 가로채지는 것은 사용 오류이므로, 향후 주요 릴리스에서는 적어도 asyncio 드라이버에서 출력되는 것과 유사한 경고를 출력하도록 변경될 가능성이 높습니다.

  참고: [#9237](https://www.sqlalchemy.org/trac/ticket/9237)

### mysql

- **[mysql] [bug] [regression]**

  MySQL 방언의 `has_table()`이 다시 “DESCRIBE”를 사용하도록 조정한 이슈 [#9058](https://www.sqlalchemy.org/trac/ticket/9058)로 인한 회귀를 수정했습니다. 존재하지 않는 스키마 이름을 사용할 때 MySQL 버전 8이 발생시키는 특정 오류 코드가 예상치 못한 것이어서 불리언 결과로 해석되지 못하던 문제입니다.

  참고: [#9251](https://www.sqlalchemy.org/trac/ticket/9251)
- **[mysql] [bug]**

  [`Insert.on_duplicate_key_update()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")를 사용할 때 MySQL 8의 새로운 `AS <name> ON DUPLICATE KEY` 구문에 대한 지원을 추가했습니다. `VALUES()`를 사용하는 이전 구문은 이제 최신 버전의 MySQL 8에서 사용 중단 경고를 출력하므로, 해당 버전에서는 새 구문이 필요합니다. 전통적인 MariaDB / MySQL < 8 `VALUES()` 구문과 새로운 MySQL 8의 필수 구문 중 어느 것을 사용할지 결정하기 위해 서버 버전 감지를 사용합니다. Caspar Wylie님이 풀 리퀘스트를 제공했습니다.

  참고: [#8626](https://www.sqlalchemy.org/trac/ticket/8626)

### sqlite

- **[sqlite] [bug]**

  존재하지 않는 스키마에 대해 None이 아닌 스키마 이름을 포함하는 쿼리에서 False를 올바르게 보고하도록 SQLite 방언의 `has_table()` 함수를 수정했습니다. 이전에는 데이터베이스 오류가 발생했습니다.

  참고: [#9251](https://www.sqlalchemy.org/trac/ticket/9251)

## 2.0.1

릴리스: February 1, 2023

### orm

- **[orm] [bug] [regression]**

  복합 외래 키가 있는 조인 테이블 상속을 사용하는 ORM 모델에서 매퍼 내부의 내부 오류가 발생하던 회귀를 수정했습니다.

  참고: [#9164](https://www.sqlalchemy.org/trac/ticket/9164)
- **[orm] [bug]**

  `of_type()`을 사용해야 하는데도 기반 클래스의 전략 옵션을 서브클래스에 속한 다른 어트리뷰트에 연결할 때의 오류 보고를 개선했습니다. 이전에는 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 사용하면 `of_type()`을 사용해야 한다는 유익한 세부 정보가 메시지에 빠져 있었는데, 옵션을 직접 연결할 때는 그렇지 않았습니다. 이제 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")를 사용하더라도 유익한 세부 정보가 출력됩니다.

  참고: [#9182](https://www.sqlalchemy.org/trac/ticket/9182)

### orm declarative

- **[bug] [orm declarative]**

  [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")과 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소 안에서 [**PEP 484**](https://peps.python.org/pep-0484/) `NewType`을 사용하는 지원을 추가했습니다. 현재 이 타입들은 타입의 사용자 정의 서브클래스와 같은 방식으로 동작하며, 매핑되려면 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 안에 명시적으로 나타나야 합니다.

  참고: [#9175](https://www.sqlalchemy.org/trac/ticket/9175)
- **[bug] [orm declarative]**

  [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 상위 클래스를 사용할 때, 이제 계층 안에서 이 클래스의 서브클래스인 모든 클래스는 실제로 매핑되었는지와 관계없이 `@dataclasses.dataclass` 함수를 거칩니다. 따라서 매핑된 서브클래스가 dataclass로 변환될 때 계층 안의 매핑되지 않은 클래스에 선언된 비 ORM 필드가 사용됩니다. 이 동작은 `__abstract__ = True`로 매핑된 중간 클래스와 사용자 정의 선언적 기반 자체 모두에 적용됩니다. 단, 이러한 클래스의 상위 클래스로 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")가 존재해야 합니다.

  이로써 매핑되지 않은 각 클래스에서 `@dataclasses.dataclass` 데코레이터를 명시적으로 실행할 필요 없이, 상위 클래스의 `InitVar` 선언과 같은 매핑되지 않은 어트리뷰트를 사용할 수 있습니다. 이는 상위 클래스를 사용해 dataclass 동작을 나타낼 때 [**PEP 681**](https://peps.python.org/pep-0681/) 구현이 기대하는 바이므로, 새 동작이 올바른 것으로 간주됩니다.

  참고: [#9179](https://www.sqlalchemy.org/trac/ticket/9179)
- **[bug] [orm declarative]**

  [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")과 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소 안에서 [**PEP 586**](https://peps.python.org/pep-0586/) `Literal[]`을 사용하는 지원을 추가했습니다. 이와 같은 사용자 정의 타입을 사용하려면, 매핑될 수 있도록 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 안에 명시적으로 나타나야 합니다. Frederik Aalund님이 풀 리퀘스트를 제공했습니다.

  이 변경의 일환으로 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")의 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum") 지원을 확장하여, `enum.Enum` 데이터 타입 외에 문자열 값으로 구성된 `Literal[]` 타입도 사용할 수 있게 했습니다. [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에서 특정 데이터 타입에 연결되지 않은 `Literal[]` 데이터 타입이 `Mapped[]` 안에서 사용되면 기본적으로 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")이 사용됩니다.

  더 보기

  [타입 맵에서 Python Enum 또는 pep-586 Literal 타입 사용하기](../orm/declarative_tables.md#orm-declarative-mapped-column-enums)

  참고: [#9187](https://www.sqlalchemy.org/trac/ticket/9187)
- **[bug] [orm declarative]**

  [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry") 안에서 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.sql.sqltypes.Enum")을 사용할 때, 문서에 기술된 대로 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum") 매개변수를 False로 설정하도록 재정의하면 이 매개변수가 매핑된 열의 데이터 타입에 올바르게 복사되지 않던 문제를 수정했습니다.

  참고: [#9200](https://www.sqlalchemy.org/trac/ticket/9200)
- **[bug] [orm declarative] [regression]**

  레지스트리의 기본 생성자가 기반 자체에 적용되지 않던 [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스의 회귀를 수정했습니다. 이는 이전의 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 구성 요소가 동작하는 방식과 다릅니다. 이로 인해 자체 `__init__()` 메서드가 있는 매핑 클래스가 `super().__init__()`을 호출하여 레지스트리의 기본 생성자에 접근하고 어트리뷰트를 자동으로 채울 수 없었습니다. 대신 `object.__init__()`에 도달하여 인수가 하나라도 있으면 `TypeError`가 발생했습니다.

  참고: [#9171](https://www.sqlalchemy.org/trac/ticket/9171)
- **[bug] [orm declarative]**

  Annotated Declarative 매핑과 함께 사용할 때 [**PEP 593**](https://peps.python.org/pep-0593/) `Annotated` 타입을 해석하는 규칙 집합을 개선했습니다. 모든 경우에 내부 타입이 “Optional”인지 검사하며, 이는 열을 “nullable”로 설정할지 결정하는 기준에 추가됩니다. `Annotated` 컨테이너 안의 타입이 선택적이면(또는 `None`과의 유니언이면), 이를 재정의하는 명시적인 [`mapped_column.nullable`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.nullable "sqlalchemy.orm.mapped_column") 매개변수가 없는 한 열은 null을 허용하는 것으로 간주됩니다.

  참고: [#9177](https://www.sqlalchemy.org/trac/ticket/9177)

### sql

- **[sql] [bug]**

  2.0.0 버전에 릴리스된 [#7664](https://www.sqlalchemy.org/trac/ticket/7664)의 수정을 바로잡아, 이 수정에서 실수로 누락된 [`DropSchema`](../core/ddl.md#sqlalchemy.schema.DropSchema "sqlalchemy.schema.DropSchema")도 포함하여 방언 없이 문자열화할 수 있게 했습니다. 두 구성 요소의 수정은 1.4.47부터 1.4 시리즈에 백포트되었습니다.

  참고: [#7664](https://www.sqlalchemy.org/trac/ticket/7664)
- **[sql] [bug] [regression]**

  CTE를 통해 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert")가 다른 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 안에서 참조되는 구성에서 내부 `TypeError`가 발생하던, 새 “insertmanyvalues” 기능의 구현과 관련된 회귀를 수정했습니다. “insertmanyvalues”를 사용할 때 asyncpg와 같은 위치 기반 방언에서 이 사용 사례를 위한 추가 수정도 했습니다.

  참고: [#9173](https://www.sqlalchemy.org/trac/ticket/9173)

### typing

- **[typing] [bug]**

  MySQL 방언에서 사용할 수 있는 것으로 보이므로, 테이블과 매핑 클래스 인수도 받도록 [`Select.with_for_update.of`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update.params.of "sqlalchemy.sql.expression.Select.with_for_update")의 타입 지정을 넓혔습니다.

  참고: [#9174](https://www.sqlalchemy.org/trac/ticket/9174)
- **[typing] [bug]**

  현재의 limit/offset을 “취소”하는 문서화된 API인 `None`을 허용하도록 [`Select.limit()`](../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit"), [`Select.offset()`](../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset"), [`Query.limit()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.limit "sqlalchemy.orm.Query.limit"), [`Query.offset()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.offset "sqlalchemy.orm.Query.offset")을 포함한 limit/offset 메서드의 타입 지정을 수정했습니다.

  참고: [#9183](https://www.sqlalchemy.org/trac/ticket/9183)
- **[typing] [bug]**

  [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")로 타입이 지정된 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 객체가 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey"), [`UniqueConstraint`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint") 또는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 같은 스키마 제약 조건에서 허용되지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9170](https://www.sqlalchemy.org/trac/ticket/9170)
- **[typing] [bug]**

  `Type[TypeEngine[T]]`와 `TypeEngine[T]`를 모두 받도록 [`ColumnElement.cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement.cast "sqlalchemy.sql.expression.ColumnElement.cast")의 타입 지정을 수정했습니다. 이전에는 `TypeEngine[T]`만 허용되었습니다. Yurii Karabas님이 풀 리퀘스트를 제공했습니다.

  참고: [#9156](https://www.sqlalchemy.org/trac/ticket/9156)

## 2.0.0

릴리스: January 26, 2023

### orm

- **[orm] [bug]**

  다른 작업의 일부로 자주 호출되는 매퍼 구성 또는 플러시 과정에서 출력되는 경고의 알림을 개선했습니다. 명확한 관련이 없어 보일 수 있는 작업 안에서 이 작업들 중 하나가 경고의 출처임을 나타내는 추가 컨텍스트를 메시지에 추가합니다.

  참고: [#7305](https://www.sqlalchemy.org/trac/ticket/7305)

### orm extensions

- **[feature] [orm extensions]**

  수평 샤딩 API에 쿼리할 유효 샤드 식별자를 설정하는 새 옵션 [`set_shard_id`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.set_shard_id "sqlalchemy.ext.horizontal_shard.set_shard_id")를 추가했습니다. 이는 주 쿼리뿐만 아니라 관계 즉시 로더와 관계 및 열 지연 로더를 포함한 모든 보조 로더에도 적용됩니다.

  참고: [#7226](https://www.sqlalchemy.org/trac/ticket/7226)
- **[usecase] [orm extensions]**

  이름이 겹칠 수 있는 여러 스키마에 걸쳐 클래스를 자동 로드하기 위한 새 기능을 [`AutomapBase`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase "sqlalchemy.ext.automap.AutomapBase")에 추가했습니다. 새로 생성되는 클래스의 `__module__` 어트리뷰트를 사용자 정의할 수 있는 [`AutomapBase.prepare.modulename_for_table`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare.params.modulename_for_table "sqlalchemy.ext.automap.AutomapBase.prepare") 매개변수와, `__module__` 어트리뷰트를 기반으로 클래스에 연결된 모듈 이름의 점으로 구분된 네임스페이스를 저장하는 새 컬렉션 [`AutomapBase.by_module`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.by_module "sqlalchemy.ext.automap.AutomapBase.by_module")을 제공합니다.

  또한 이제 리플렉션 활성화 여부와 관계없이 [`AutomapBase.prepare()`](../orm/extensions/automap.md#sqlalchemy.ext.automap.AutomapBase.prepare "sqlalchemy.ext.automap.AutomapBase.prepare") 메서드를 몇 번이든 호출할 수 있습니다. 호출할 때마다 이전에 매핑되지 않은 새로 추가된 테이블만 처리됩니다. 이전에는 매번 [`MetaData.reflect()`](../core/metadata.md#sqlalchemy.schema.MetaData.reflect "sqlalchemy.schema.MetaData.reflect") 메서드를 명시적으로 호출해야 했습니다.

  더 보기

  [여러 스키마로부터 매핑 생성하기](../orm/extensions/automap.md#automap-by-module) - 두 기법을 한꺼번에 사용하는 방법을 보여 줍니다.

  참고: [#5145](https://www.sqlalchemy.org/trac/ticket/5145)

### sql

- **[sql] [bug]**

  방언 없이 문자열화하면 `AttributeError`로 실패하던 [`CreateSchema`](../core/ddl.md#sqlalchemy.schema.CreateSchema "sqlalchemy.schema.CreateSchema") DDL 구성 요소의 문자열화를 수정했습니다. 업데이트: 이 수정은 [`DropSchema`](../core/ddl.md#sqlalchemy.schema.DropSchema "sqlalchemy.schema.DropSchema")를 수용하지 못했다는 점에 유의하세요. 2.0.1 버전의 후속 수정이 이 경우를 고칩니다. 두 요소의 수정은 1.4.47에 백포트되었습니다.

  참고: [#7664](https://www.sqlalchemy.org/trac/ticket/7664)

### typing

- **[typing] [bug]**

  특정 인수 집합을 받아 특정 타입을 반환하는, [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func") 네임스페이스에서 사용할 수 있는 내장 제네릭 함수에 타입 지정을 추가했습니다. 예를 들면 `count`, `current_timestamp` 등입니다.

  참고: [#9129](https://www.sqlalchemy.org/trac/ticket/9129)
- **[typing] [bug]**

  일반 람다가 mypy, pyright 등에서 인수 타입에 대한 오류 없이 허용되도록 “람다 문”에 전달되는 타입을 바로잡았습니다. 추가로 람다 문의 더 많은 공개 API에 타입 지정을 구현하고, [`StatementLambdaElement`](../core/foundation.md#sqlalchemy.sql.expression.StatementLambdaElement "sqlalchemy.sql.expression.StatementLambdaElement")가 [`Executable`](../core/selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable") 계층의 일부가 되도록 하여 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")가 받는 것으로 타입이 지정되게 했습니다.

  참고: [#9120](https://www.sqlalchemy.org/trac/ticket/9120)
- **[typing] [bug]**

  인수 타입의 유연성을 높이기 위해 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")과 [`ColumnOperators.not_in()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드의 타입이 `Sequence[Any]`가 아닌 `Iterable[Any]`를 포함하도록 지정됩니다.

  참고: [#9122](https://www.sqlalchemy.org/trac/ticket/9122)
- **[typing] [bug]**

  타입 지정 관점에서 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")와 [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")는 첫 번째 인수가 있어야 하지만, 이 함수들은 여전히 인수 없이도 호출할 수 있으며 이 경우 런타임에 사용 중단 경고를 출력합니다. 또한 첫 번째 인수로만 [`or_()`](../core/sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")에 고정 리터럴 `False`를, [`and_()`](../core/sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")에 `True`를 보내는 것을 지원하도록 타입 지정을 추가했습니다. 다만 이제 문서에서는 이러한 경우 더 명시적인 접근 방식으로 [`false()`](../core/sqlelement.md#sqlalchemy.sql.expression.false "sqlalchemy.sql.expression.false")와 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true") 구성 요소를 보내도록 안내합니다.

  참고: [#9123](https://www.sqlalchemy.org/trac/ticket/9123)
- **[typing] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 순회에 타입이 올바르게 지정되지 않던 타입 지정 문제를 수정했습니다.

  참고: [#9125](https://www.sqlalchemy.org/trac/ticket/9125)
- **[typing] [bug]**

  [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 컨텍스트 관리자로 사용할 때 객체 타입이 보존되지 않아, 특정 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 하위 타입이 아니라 모든 경우에 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 나타내던 타입 지정 문제를 수정했습니다. Martin Baláž님이 풀 리퀘스트를 제공했습니다.

  참고: [#9136](https://www.sqlalchemy.org/trac/ticket/9136)
- **[typing] [bug]**

  [`relationship.remote_side`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.remote_side "sqlalchemy.orm.relationship") 및 유사한 매개변수를 사용할 때 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")로 타입이 지정된 annotated declarative 객체를 전달하면 타입 검사기가 받아들이지 않던 문제를 수정했습니다.

  참고: [#9150](https://www.sqlalchemy.org/trac/ticket/9150)
- **[typing] [bug]**

  이전에 새로운 연산자를 참조하고 있었지만 자체적으로는 타입이 지정되지 않았던 `isnot()`, `notin_()` 등의 레거시 연산자에 타입 지정을 추가했습니다.

  참고: [#9148](https://www.sqlalchemy.org/trac/ticket/9148)

### postgresql

- **[postgresql] [bug]**

  asyncpg 방언에 SELECT 문의 `cursor.rowcount` 값을 사용할 수 있을 때 반환하는 지원을 추가했습니다. 이는 `cursor.rowcount`의 일반적인 용도는 아니지만, 다른 PostgreSQL 방언은 대체로 이 값을 제공합니다. Michael Gorven님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.47

  참고: [#9048](https://www.sqlalchemy.org/trac/ticket/9048)

### mysql

- **[mysql] [usecase]**

  MySQL 인덱스 리플렉션에 `mysql_length` 딕셔너리를 올바르게 리플렉션하는 지원을 추가했습니다. 이전에는 이 딕셔너리가 무시되었습니다.

  This change is also **backported** to: 1.4.47

  참고: [#9047](https://www.sqlalchemy.org/trac/ticket/9047)

### mssql

- **[mssql] [bug] [regression]**

  [#7844](https://www.sqlalchemy.org/trac/ticket/7844)에서 새로 추가된 MSSQL 방언의 주석 리플렉션 및 렌더링 기능은, 이제 Azure Synapse와 같이 지원되지 않는 백엔드를 사용 중일 수 있는지 판단할 수 없는 경우 기본적으로 비활성화됩니다. 이 백엔드는 테이블 및 열 주석을 지원하지 않으며, 주석을 생성하고 리플렉션하는 데 사용되는 SQL Server 루틴도 지원하지 않습니다. 방언에 새 매개변수 `supports_comments`가 추가되었으며, 기본값은 주석 지원을 자동 감지해야 함을 나타내는 `None`입니다. `True` 또는 `False`로 설정하면 주석 지원이 무조건 활성화되거나 비활성화됩니다.

  더 보기

  [DDL 주석 지원](../dialects/mssql.md#mssql-comment-support)

  참고: [#9142](https://www.sqlalchemy.org/trac/ticket/9142)

## 2.0.0rc3

릴리스: January 18, 2023

### orm

- **[orm] [feature]**

  [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 [`Mapper.polymorphic_abstract`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_abstract "sqlalchemy.orm.Mapper")라는 새 매개변수를 추가했습니다. 이 지시문의 목적은 ORM이 해당 클래스를 직접 인스턴스화하거나 로드할 대상으로 간주하지 않고 서브클래스만 고려하도록 하는 것입니다. 실제 효과는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")가 클래스 인스턴스의 직접 인스턴스화를 막고, 클래스에 별도의 다형 식별자가 구성되어 있지 않을 것으로 기대한다는 것입니다.

  실제로 [`Mapper.polymorphic_abstract`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_abstract "sqlalchemy.orm.Mapper")로 매핑된 클래스는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 대상으로 사용할 수 있고 쿼리에도 사용할 수 있습니다. 물론 서브클래스는 매핑에 다형 식별자를 포함해야 합니다.

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase") 클래스는 인스턴스화할 용도가 아니므로, 이를 서브클래싱하는 클래스에는 새 매개변수가 자동으로 적용됩니다.

  더 보기

  [polymorphic_abstract로 더 깊은 계층 만들기](../orm/inheritance.md#orm-inheritance-abstract-poly)

  참고: [#9060](https://www.sqlalchemy.org/trac/ticket/9060)
- **[orm] [bug]**

  대상 타입으로 제네릭 일반 컨테이너 또는 `collections.abc` 타입(예: `list`, `dict`, `collections.abc.Sequence` 등)을 포함하는 pep-593 `Annotated` 타입을 [`registry.type_annotation_map`](../orm/mapping_api.md#sqlalchemy.orm.registry.params.type_annotation_map "sqlalchemy.orm.registry")에서 사용하면, ORM이 `Annotated` 인스턴스를 해석하려고 할 때 내부 오류가 발생하던 문제를 수정했습니다.

  참고: [#9099](https://www.sqlalchemy.org/trac/ticket/9099)
- **[orm] [bug]**

  `Mapped[Sequence[B]]`와 같은 추상 컨테이너 타입에 대해 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 매핑하면서, 타입이 추상일 때 필요한 [`relationship.container_class`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.container_class "sqlalchemy.orm.relationship") 매개변수를 제공하지 않은 경우의 오류 메시지를 추가했습니다. 이전에는 이후 단계에서 추상 컨테이너를 인스턴스화하려고 시도하다가 실패했습니다.

  참고: [#9100](https://www.sqlalchemy.org/trac/ticket/9100)

### sql

- **[sql] [bug]**

  [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")의 [`Update.values()`](../core/dml.md#sqlalchemy.sql.expression.Update.values "sqlalchemy.sql.expression.Update.values") 메서드와, 2.0에만 해당하는 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")의 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드에서 열과 같은 이름으로 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하면, 일부 경우 해당 매개변수가 제시된 SQL 표현식이 조용히 무시되던 버그/회귀를 수정했습니다. 이때 표현식은 같은 이름의 새 매개변수로 대체되고 SQL 함수 등 SQL 표현식의 다른 요소는 모두 버려졌습니다. 구체적으로는 일반 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 인스턴스가 아니라 ORM 엔티티를 대상으로 구성된 문에서 발생하며, 문을 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 호출하든 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")으로 호출하든 발생했습니다.

  이 문제 중 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 부분은 2.0과 1.4 모두에 존재했으며 1.4로 백포트되었습니다.

  This change is also **backported** to: 1.4.47

  참고: [#9075](https://www.sqlalchemy.org/trac/ticket/9075)

### typing

- **[typing] [bug]**

  사용자 정의 메서드의 타입을 더 효과적으로 지정하도록 `sqlalchemy.ext.hybrid` 확장 안의 어노테이션을 수정했습니다. 이제 타입 지정은 [`hybrid_method`](../orm/extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")의 인수 시그니처를 유지하기 위해, 최근 버전의 Mypy가 지원하는 [**PEP 612**](https://peps.python.org/pep-0612/) 기능을 사용합니다. 하이브리드 메서드의 반환 값은 SQL 메서드를 계속 지원하면서 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where")와 같은 컨텍스트에서 SQL 표현식으로 허용됩니다.

  참고: [#9096](https://www.sqlalchemy.org/trac/ticket/9096)

### mypy

- **[mypy] [bug]**

  SQLAlchemy 1.4를 사용할 때 sqlalchemy2-stubs의 이슈 #236에 대해 이루어질 수 있는 변경에 대응하도록 mypy 플러그인을 조정했습니다. 이 변경은 SQLAlchemy 2.0에서도 동기화된 상태로 유지됩니다. 또한 이 변경은 이전 버전의 sqlalchemy2-stubs와도 하위 호환됩니다.

  This change is also **backported** to: 1.4.47
- **[mypy] [bug]**

  [`mapped()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터에 대해, 세 개 이상의 구성 요소로 된 표현식으로 참조되는 데코레이터(예: `@Backend.mapper_registry.mapped`)를 사용하면 1.4와 2.0 버전 모두에서 발생할 수 있던 mypy 플러그인의 비정상 종료를 수정했습니다. 이제 이 시나리오는 무시됩니다. 플러그인을 사용할 때는 데코레이터 표현식이 두 개의 구성 요소여야 합니다(즉 `@reg.mapped`).

  This change is also **backported** to: 1.4.47

  참고: [#9102](https://www.sqlalchemy.org/trac/ticket/9102)

### postgresql

- **[postgresql] [bug]**

  psycopg3가 3.1.8 버전부터 이전에는 강제되지 않던 특정 객체 타입을 요구하도록 API 호출을 변경하여 psycopg3 방언의 연결이 깨지던 회귀를 수정했습니다.

  참고: [#9106](https://www.sqlalchemy.org/trac/ticket/9106)

### oracle

- **[oracle] [usecase]**

  새로 추가된 Oracle 전용 [`TIMESTAMP`](../dialects/oracle.md#sqlalchemy.dialects.oracle.TIMESTAMP "sqlalchemy.dialects.oracle.TIMESTAMP") 데이터 타입을 사용하여 Oracle SQL 타입 `TIMESTAMP WITH LOCAL TIME ZONE` 지원을 추가했습니다.

  참고: [#9086](https://www.sqlalchemy.org/trac/ticket/9086)

## 2.0.0rc2

릴리스: January 9, 2023

### orm

- **[orm] [bug]**

  2.0에 지나치게 제한적인 ORM 매핑 규칙이 추가되어, 위키의 뷰 레시피에서 사용되는 것과 같은 [`TableClause`](../core/selectable.md#sqlalchemy.sql.expression.TableClause "sqlalchemy.sql.expression.TableClause") 객체에 대한 매핑이 불가능하던 문제를 수정했습니다.

  참고: [#9071](https://www.sqlalchemy.org/trac/ticket/9071)

### typing

- **[typing] [bug]**

  Data Class Transforms 인수 `field_descriptors`의 이름이 PEP 681의 승인된 버전에서 `field_specifiers`로 변경되었습니다.

  참고: [#9067](https://www.sqlalchemy.org/trac/ticket/9067)

### postgresql

- **[postgresql] [json]**

  누락된 `JSONB` 연산을 구현했습니다:

  - [`Comparator.path_match()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_match")를 사용하는 `@@`
  - [`Comparator.path_exists()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists "sqlalchemy.dialects.postgresql.JSONB.Comparator.path_exists")를 사용하는 `@?`
  - [`Comparator.delete_path()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB.Comparator.delete_path "sqlalchemy.dialects.postgresql.JSONB.Comparator.delete_path")를 사용하는 `#-`

  Guilherme Martins Crocetti님이 풀 리퀘스트를 제공했습니다.

  참고: [#7147](https://www.sqlalchemy.org/trac/ticket/7147)

### mysql

- **[mysql] [bug]**

  MySQL / MariaDB의 임시 테이블을 보고하는 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")의 동작을 복원했습니다. 이는 현재 포함된 다른 모든 방언의 동작이지만, 1.4에서 더 이상 DESCRIBE 명령을 사용하지 않게 되면서 MySQL에서는 제거되었습니다. 해당 버전이나 이전의 어느 버전에서도 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table") 메서드가 임시 테이블을 보고하는 것에 대한 문서화된 지원은 없었으므로, 이전 동작은 정의되지 않은 것이었습니다.

  SQLAlchemy 2.0에서 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 통한 임시 테이블 상태의 공식 지원을 추가함에 따라, MySQL /MariaDB 방언은 SQLAlchemy 1.3 시리즈 및 그 이전과 같이 “DESCRIBE” 문을 사용하도록 되돌려졌으며, 이 동작에 MySQL / MariaDB를 포함하도록 테스트 지원이 추가되었습니다. SQLAlchemy 2.0에서는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 트랜잭션을 처리하는 방식이 단순화되었으므로, 1.4에서 개선하려 했던 ROLLBACK이 출력되는 이전 문제는 해당되지 않습니다.

  특히 MariaDB에는 임시 테이블에 대해 보고할 수 있는 일관되게 사용 가능한 공개 정보 스키마가 DESCRIBE/SHOW COLUMNS 외에는 전혀 없으므로 DESCRIBE가 필요합니다. DESCRIBE/SHOW COLUMNS는 결과가 없음을 보고하기 위해 오류를 던지는 데 의존합니다.

  참고: [#9058](https://www.sqlalchemy.org/trac/ticket/9058)

### oracle

- **[oracle] [bug]**

  로컬 열이 “보이지 않는(invisible)” 것으로 표시된 외래 키 제약 조건의 사용 사례를 지원합니다. 대상 열을 확인하는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 생성될 때 일반적으로 발생하는 오류를 리플렉션 시에는 비활성화하고, 유사한 문제가 있는 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")에서 이미 이루어지는 것과 같은 방식으로 경고와 함께 제약 조건을 건너뜁니다.

  참고: [#9059](https://www.sqlalchemy.org/trac/ticket/9059)

## 2.0.0rc1

릴리스: December 28, 2022

### general

- **[general] [bug]**

  기본 compat 모듈이 일부 시스템 프로퍼티를 감지하기 위해 `platform.architecture()`를 호출하던 회귀를 수정했습니다. 이로 인해 시스템 수준의 `file` 호출에 대한 지나치게 광범위한 시스템 호출이 발생했는데, 일부 보안 환경 구성을 비롯한 특정 상황에서는 이 호출을 사용할 수 없습니다.

  This change is also **backported** to: 1.4.46

  참고: [#8995](https://www.sqlalchemy.org/trac/ticket/8995)

### orm

- **[orm] [feature]**

  [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수에 새 기본값 “auto”를 추가했습니다. 방언이 실행 중인 INSERT에 대해 RETURNING을 지원하고 [insertmanyvalues](../core/connections.md#engine-insertmanyvalues)도 사용할 수 있으면, 작업 단위 플러시 중에 테이블 기본값을 자동으로 가져옵니다. 매우 드문 서버 측 UPDATE 기본값의 즉시 가져오기는 UPDATE 문에 배치 RETURNING 형식이 없으므로, 계속해서 [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper")가 `True`로 설정된 경우에만 이루어집니다.

  참고: [#8889](https://www.sqlalchemy.org/trac/ticket/8889)
- **[orm] [usecase]**

  확장성 측면에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 조정하고 [`ShardedSession`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession") 확장을 업데이트했습니다:

  - 이제 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")이 [`Session.get.bind_arguments`](../orm/session_api.md#sqlalchemy.orm.Session.get.params.bind_arguments "sqlalchemy.orm.Session.get")를 받습니다. 이는 특히 수평 샤딩 확장을 사용할 때 유용할 수 있습니다.
  - [`Session.get_bind()`](../orm/session_api.md#sqlalchemy.orm.Session.get_bind "sqlalchemy.orm.Session.get_bind")가 임의의 키워드 인수를 받습니다. 이는 추가 인수로 이 메서드를 재정의하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 클래스를 사용하는 코드를 개발하는 데 도움이 됩니다.
  - 새로 로드되는 ORM 객체와 연결될 “identity token”에 직접 영향을 주는 데 사용할 수 있는 새 ORM 실행 옵션 `identity_token`을 추가했습니다. 이 토큰은 샤딩 접근 방식(즉 [`ShardedSession`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession")이지만 다른 경우에도 사용할 수 있습니다)이 서로 다른 “샤드”에 걸친 객체 식별자를 분리하는 방법입니다.

    더 보기

    [아이덴티티 토큰](../orm/queryguide/api.md#queryguide-identity-token)
  - 이제 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 이벤트 훅을 사용해 `autoflush`, `populate_existing`, `yield_per`를 포함한 모든 ORM 관련 옵션에 영향을 줄 수 있습니다. 이러한 옵션은 이벤트 훅이 호출된 뒤, 옵션에 따라 동작하기 전에 다시 읽힙니다. 이전에는 `autoflush`와 같은 옵션이 이 시점에 이미 평가된 상태였을 것입니다. 새 `identity_token` 옵션도 이 모드에서 지원되며 이제 수평 샤딩 확장에서 사용됩니다.
  - [`ShardedSession`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession "sqlalchemy.ext.horizontal_shard.ShardedSession") 클래스는 [`ShardedSession.id_chooser`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession.params.id_chooser "sqlalchemy.ext.horizontal_shard.ShardedSession") 훅을 더 이상 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 의존하지 않는 새 훅 [`ShardedSession.identity_chooser`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession.params.identity_chooser "sqlalchemy.ext.horizontal_shard.ShardedSession")로 대체합니다. [`ShardedSession.identity_chooser`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession.params.identity_chooser "sqlalchemy.ext.horizontal_shard.ShardedSession") 대신 [`ShardedSession.id_chooser`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedSession.params.id_chooser "sqlalchemy.ext.horizontal_shard.ShardedSession")를 사용하는 것도 사용 중단 경고와 함께 여전히 허용됩니다.

  참고: [#7837](https://www.sqlalchemy.org/trac/ticket/7837)
- **[orm] [usecase]**

  ”외부 트랜잭션을 Session에 참여시키는” 동작을 개정하고 개선하여, 이미 트랜잭션이 있고 세이브포인트도 설정되어 있을 수 있는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 들어올 때 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이를 어떻게 수용할지 명시적으로 제어할 수 있게 했습니다. 새 매개변수 [`Session.join_transaction_mode`](../orm/session_api.md#sqlalchemy.orm.Session.params.join_transaction_mode "sqlalchemy.orm.Session")는 기존 트랜잭션을 여러 방식으로 수용할 수 있는 일련의 옵션 값을 포함합니다. 가장 중요한 점은 외부에서 시작된 트랜잭션을 모든 상황에서 커밋되지 않은 활성 상태로 두면서, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 세이브포인트만을 사용해 완전한 트랜잭션 방식으로 동작할 수 있다는 것입니다. 이로써 테스트 스위트가 테스트 안에서 일어나는 모든 변경을 롤백할 수 있습니다.

  추가로, 아직 남아 있을 수 있는 세이브포인트를 완전히 닫도록 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 개정했습니다. 이로써 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 자체 SAVEPOINT 트랜잭션을 명시적으로 종료하지 않은 경우에도 “외부 트랜잭션” 레시피가 경고 없이 진행될 수 있습니다.

  더 보기

  [Session의 새로운 트랜잭션 참여 모드](whatsnew_20.md#change-9015)

  참고: [#9015](https://www.sqlalchemy.org/trac/ticket/9015)
- **[orm] [usecase]**

  `Mapped[]`가 아닌 어노테이션이 감지되었을 때 Declarative Dataclass Mapped 클래스에 `__allow_unmapped__` 어트리뷰트를 사용해야 한다는 요구 사항을 제거했습니다. 이전에는 레거시 ORM 타입 지정 매핑을 지원하기 위한 오류 메시지가 발생했으며, 이 메시지는 특히 Dataclasses와 함께 사용할 올바른 패턴도 언급하지 않았습니다. 이제 [`registry.mapped_as_dataclass()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 또는 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 사용하면 이 오류 메시지가 더 이상 발생하지 않습니다.

  더 보기

  [매핑되지 않은 데이터클래스 필드 사용하기](../orm/dataclasses.md#orm-declarative-native-dataclasses-non-mapped-fields)

  참고: [#8973](https://www.sqlalchemy.org/trac/ticket/8973)
- **[orm] [bug]**

  [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update")와 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete") 같은 DML 문의 내부 SQL 순회에서, 여러 잠재적 문제 중에서도 특히 ORM update/delete 기능과 함께 람다 문을 사용할 때 문제를 일으키던 이슈를 수정했습니다.

  This change is also **backported** to: 1.4.46

  참고: [#9033](https://www.sqlalchemy.org/trac/ticket/9033)
- **[orm] [bug]**

  [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")가 [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 매개변수로 지정된 관계 어트리뷰트에 현재 로딩된 내용을 보존하지 못해, [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")로 캐시에서 완전히 로딩된 객체를 가져오는 전략과 그와 비슷한 기법이 무력화되던 버그를 수정했습니다. 관련된 변경으로, 매핑에서 `lazy='raise'`로 구성되었지만 로딩된 관계를 포함하는 객체를 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")에 전달하면 실패하던 문제를 수정했습니다. 이제 [`Session.merge.load`](../orm/session_api.md#sqlalchemy.orm.Session.merge.params.load "sqlalchemy.orm.Session.merge") 매개변수가 기본값인 `True`로 유지되는 한 병합 과정에서는 “raise” 검사가 중지됩니다.

  전체적으로 이는 1.4 시리즈에서 [#4994](https://www.sqlalchemy.org/trac/ticket/4994)로 도입된 변경에 대한 동작 조정입니다. 해당 변경은 “viewonly” 관계에 기본으로 적용되는 캐스케이드 집합에서 “merge”를 제외했습니다. “viewonly” 관계는 어떤 상황에서도 영속화되지 않으므로, “merge” 중에 그 내용이 옮겨지도록 허용해도 대상 객체의 영속성 동작에는 영향을 주지 않습니다. 이로써 [`Session.merge()`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")는 다른 곳에서 로딩된 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가하는, 흔히 캐시에서 복원하기 위한 사용 사례 하나를 올바르게 충족할 수 있습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8862](https://www.sqlalchemy.org/trac/ticket/8862)
- **[orm] [bug]**

  [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")에서 둘러싸는 SELECT에서 참조된 열로 구성된 표현식이, 해당 표현식의 레이블 이름이 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")을 사용한 어트리뷰트와 일치하는 경우 일부 컨텍스트에서 올바른 SQL을 렌더링하지 못하던 문제를 수정했습니다. 이 문제는 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")에 기본 표현식이 없을 때도 발생했습니다. 당분간 [`query_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.query_expression "sqlalchemy.orm.query_expression")에 기본 표현식이 있으면 그 레이블 이름은 여전히 해당 기본값에 사용되며, 같은 이름의 추가 레이블은 계속 무시됩니다. 전반적으로 이 경우는 상당히 까다로워 추가 조정이 필요할 수 있습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8881](https://www.sqlalchemy.org/trac/ticket/8881)
- **[orm] [bug]**

  [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에서 사용된 backref 이름이 대상 클래스에 이미 메서드나 어트리뷰트가 할당된 이름을 가리키면, backref 선언이 해당 어트리뷰트를 대체하게 되므로 경고가 출력됩니다.

  참고: [#4629](https://www.sqlalchemy.org/trac/ticket/4629)
- **[orm] [bug]**

  [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")에 관한 일련의 변경과 개선입니다. 전체적인 변경은 관계에 바인딩된 어트리뷰트를 새로 고칠 때, 만료되지 않았고 새로 고침에 지정되지 않았더라도 이제 객체의 기본 키 어트리뷰트가 새로 고침 작업에 무조건 포함된다는 것입니다.

  - autoflush가 활성화된 경우([`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 기본값) 새로 고침 과정의 더 앞부분에서 autoflush가 이루어지도록 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")를 개선하여, 보류 중인 기본 키 변경이 오류 발생 없이 적용되게 했습니다. 이전에는 이 autoflush가 과정에서 너무 늦게 이루어져, SELECT 문이 행을 찾는 데 올바른 키를 사용하지 못하고 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생했습니다.
  - 위의 조건이 존재하는 경우, 즉 객체에 플러시되지 않은 기본 키 변경이 있지만 autoflush가 활성화되지 않은 경우, 이제 refresh() 메서드는 작업 진행을 명시적으로 금지하고 보류 중인 기본 키 변경을 먼저 플러시하도록 요청하는 유익한 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시킵니다. 이전에는 이 사용 사례가 단순히 깨져 있었으며 어쨌든 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")가 발생했습니다. 이 제한은 기본 키 어트리뷰트를 안전하게 새로 고칠 수 있도록 하기 위한 것이며, 이는 관계에 바인딩된 보조 즉시 로더도 함께 출력되면서 객체를 새로 고칠 수 있는 경우에 필요합니다. 어떤 경우든 객체의 일부 어트리뷰트를 새로 고치면서 다른 어트리뷰트를 “보류 중”으로 유지하는 것은 이례적이므로, 새로 고침에 PK 열이 실제로 필요한지와 관계없이 API 동작을 일관되게 유지하기 위해 이 규칙이 모든 경우에 적용됩니다.
  - [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 바인딩되어 있고 매핑 시점에 또는 마지막으로 사용한 로더 옵션을 통해 즉시 로더에 연결된 어트리뷰트가, 부모 행의 열을 전혀 포함하지 않는 어트리뷰트 목록이 전달된 경우에도 모든 경우에 새로 고쳐지도록 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드를 개선했습니다. 이는 1.4에서 수정된 [#1763](https://www.sqlalchemy.org/trac/ticket/1763)의 일환으로 열이 아닌 어트리뷰트에 대해 처음 구현된 기능을 기반으로 하며, 해당 기능은 즉시 로드되는 관계 바인딩 어트리뷰트가 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 작업에 참여할 수 있게 했습니다. 새로 고침 작업이 새로 고칠 부모 행의 열을 나타내지 않더라도 기본 키 열은 새로 고침 작업에 포함되므로, 로드가 평소와 같이 지정된 보조 관계 로더로 진행될 수 있습니다. 이전에는 이 조건에서 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError") 오류가 발생했습니다 ([#8703](https://www.sqlalchemy.org/trac/ticket/8703))
  - 만료된 어트리뷰트와 “보조” 쿼리를 출력하는 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 같은 즉시 로더의 조합으로 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh")가 호출된 경우, 기본 키 어트리뷰트도 만료 상태이면 불필요한 추가 SELECT가 출력되던 문제를 수정했습니다. 이제 기본 키 어트리뷰트가 새로 고침에 자동으로 포함되므로, 관계 로더가 이를 선택하려고 할 때 이러한 어트리뷰트에 대한 추가 로드가 없습니다 ([#8997](https://www.sqlalchemy.org/trac/ticket/8997))
  - 2.0.0b1에 릴리스된 [#8126](https://www.sqlalchemy.org/trac/ticket/8126)으로 인한 회귀를 수정했습니다. 만료된 열 이름과 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 즉시 로더와 같은 “보조” 즉시 로더에 연결된 관계 바인딩 어트리뷰트의 이름을 함께 전달하면 [`Session.refresh()`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 메서드가 `AttributeError`로 실패하던 문제입니다 ([#8996](https://www.sqlalchemy.org/trac/ticket/8996))

  참고: [#8703](https://www.sqlalchemy.org/trac/ticket/8703), [#8996](https://www.sqlalchemy.org/trac/ticket/8996), [#8997](https://www.sqlalchemy.org/trac/ticket/8997)
- **[orm] [bug]**

  [#8456](https://www.sqlalchemy.org/trac/ticket/8456)에 대해 1.4 버전에서 처음 이루어진 수정을 개선했습니다. 이 수정은 [`Mapper.with_polymorphic`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper") 매개변수를 사용할 때 ORM 쿼리를 렌더링하는 데 쓰이는 내부 “다형 어댑터”의 사용을 축소한 것이었습니다. 매우 복잡하고 오류가 발생하기 쉬운 이러한 어댑터는 이제 [`Mapper.with_polymorphic`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.with_polymorphic "sqlalchemy.orm.Mapper")에 사용자가 명시적으로 제공한 서브쿼리를 사용하는 경우에만 사용됩니다. 여기에는 [`polymorphic_union()`](../orm/mapping_api.md#sqlalchemy.orm.polymorphic_union "sqlalchemy.orm.polymorphic_union") 헬퍼를 사용하는 구체 상속 매핑의 사용 사례와, 최신 사용 방식에서는 필요하지 않은, 조인 상속 매핑에 별칭이 지정된 서브쿼리를 사용하는 레거시 사용 사례만 포함됩니다.

  `inline`으로 설정된 [`Mapper.polymorphic_load`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_load "sqlalchemy.orm.Mapper") 매개변수를 사용하는 경우를 포함하여, 내장 다형 로딩 체계를 사용하는 조인 상속 매핑의 가장 일반적인 경우에는 이제 다형 어댑터를 더 이상 사용하지 않습니다. 이는 쿼리 구성의 성능에 긍정적인 영향을 줄 뿐만 아니라 내부 쿼리 렌더링 과정도 상당히 단순화합니다.

  대상으로 삼은 구체적인 문제는 [`column_property()`](../orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")가 스칼라 서브쿼리 안에서 조인 상속 클래스를 참조할 수 있게 하는 것이었으며, 이제 이는 실현 가능한 한 직관적으로 동작합니다.

  참고: [#8168](https://www.sqlalchemy.org/trac/ticket/8168)

### engine

- **[engine] [bug]**

  eventlet/gevent의 몽키패칭 방식에서 eventlet/gevent `Timeout` 조건을 함께 사용할 때 연결 풀에서 발생할 수 있던 오래된 경쟁 조건을 수정했습니다. 타임아웃으로 중단된 연결 풀 체크아웃이 실패한 상태를 정리하지 못해, 내부 연결 레코드와 때로는 데이터베이스 연결 자체가 “누수”되고 풀이 접근할 수 없는 항목을 가진 잘못된 상태로 남았습니다. 이 문제는 SQLAlchemy 1.2에서 [#4225](https://www.sqlalchemy.org/trac/ticket/4225)로 처음 확인되어 수정되었으나, 당시 수정에서 감지한 실패 유형은 `Exception`이 아닌 `BaseException`을 고려하지 못해 eventlet/gevent `Timeout`이 잡히지 않았습니다. 또한 풀의 최초 연결 내부에 있는 블록도 확인되어, 이 위치에서 같은 조건에 대응하도록 `BaseException` -> “실패한 연결 정리” 블록으로 강화했습니다. 이 복잡한 문제를 끈질기게 찾아내고 설명해 주신 Github 사용자 @niklaus님께 깊이 감사드립니다.

  This change is also **backported** to: 1.4.46

  참고: [#8974](https://www.sqlalchemy.org/trac/ticket/8974)
- **[engine] [bug]**

  [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")나 [`Connection.exec_driver_sql()`](../core/connections.md#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql")을 사용하는 텍스트 SQL에서 [`Result.freeze()`](../core/connections.md#sqlalchemy.engine.Result.freeze "sqlalchemy.engine.Result.freeze") 메서드가 동작하지 않던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8963](https://www.sqlalchemy.org/trac/ticket/8963)

### sql

- **[sql] [usecase]**

  이제 “리터럴 bindparam” 렌더링 연산이 실패하면 값 자체와 사용 중인 데이터 타입을 알려 주는 유용한 정보와 함께 예외가 다시 발생하여, 문에 리터럴 매개변수를 렌더링할 때의 디버깅을 돕습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8800](https://www.sqlalchemy.org/trac/ticket/8800)
- **[sql] [bug]**

  람다 SQL 기능에서 리터럴 값의 계산된 타입이 “비교 대상 타입”의 타입 강제 변환 규칙을 고려하지 않아, [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 요소와의 비교 등 SQL 표현식에 타입 정보가 부족해지던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.46

  참고: [#9029](https://www.sqlalchemy.org/trac/ticket/9029)
- **[sql] [bug]**

  SQLite, asyncpg, MySQL, Oracle 등에서 사용하는 렌더링된 바인드 매개변수의 위치와 때로는 정체성에 관한 일련의 문제를 수정했습니다. PostgreSQL `regexp_replace()` 함수, [#4123](https://www.sqlalchemy.org/trac/ticket/4123)에서 처음 도입된 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE") 구성 요소의 “중첩” 기능, Oracle에서 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued") 메서드로 만든 선택 가능한 테이블 등 일부 컴파일된 형식은 매개변수의 순서를 올바르게 유지하지 못했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8827](https://www.sqlalchemy.org/trac/ticket/8827)
- **[sql] [bug]**

  SQLAlchemy의 모든 `Compiler` 구현에 걸쳐 모든 컴파일러 `visit_xyz()` 메서드가 `**kw` 매개변수를 받도록 보장하는 테스트 지원을 추가하여, 모든 컴파일러가 어떤 상황에서도 추가 키워드 인수를 받게 했습니다.

  참고: [#8988](https://www.sqlalchemy.org/trac/ticket/8988)
- **[sql] [bug]**

  이제 [`SQLCompiler.construct_params()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.construct_params "sqlalchemy.sql.compiler.SQLCompiler.construct_params") 메서드와 [`SQLCompiler.params`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.params "sqlalchemy.sql.compiler.SQLCompiler.params") 접근자는 `render_postcompile` 매개변수를 사용해 컴파일한 문에 해당하는 정확한 매개변수를 반환합니다. 이전에는 이 메서드가 그 자체로는 원래 매개변수에도 확장된 매개변수에도 해당하지 않는 매개변수 구조를 반환했습니다.

  `render_postcompile`로 생성된 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler")의 [`SQLCompiler.construct_params()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.construct_params "sqlalchemy.sql.compiler.SQLCompiler.construct_params")에 새 매개변수 딕셔너리를 전달하는 것은 이제 허용되지 않습니다. 대신 다른 매개변수 집합에 대한 새 SQL 문자열과 매개변수 집합을 만들기 위해 새 메서드 [`SQLCompiler.construct_expanded_state()`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler.construct_expanded_state "sqlalchemy.sql.compiler.SQLCompiler.construct_expanded_state")를 추가했습니다. 이 메서드는 새 SQL 문과 새 매개변수 딕셔너리, 그리고 위치 매개변수 튜플을 포함하는 [`ExpandedState`](../core/internals.md#sqlalchemy.sql.compiler.ExpandedState "sqlalchemy.sql.compiler.ExpandedState") 컨테이너를 사용하여 주어진 매개변수 집합에 대한 새 확장 형태를 생성합니다.

  참고: [#6114](https://www.sqlalchemy.org/trac/ticket/6114)
- **[sql] [bug]**

  바인드 매개변수와 관련하여 문자 이스케이프 요구가 다른 서드파티 방언을 수용하기 위해, SQLAlchemy가 바인드 매개변수 이름의 특수 문자를 “이스케이프”하는(즉, 그 자리에 다른 문자로 대체하는) 시스템을 서드파티 방언에서 확장할 수 있게 했습니다. 모든 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 서브클래스의 클래스 선언 수준에서 재정의할 수 있는 `SQLCompiler.bindname_escape_chars` 딕셔너리를 사용합니다. 이 변경의 일환으로 점 `"."`도 기본 “이스케이프” 문자로 추가했습니다.

  참고: [#8994](https://www.sqlalchemy.org/trac/ticket/8994)

### typing

- **[typing] [bug]**

  `sqlalchemy.ext.horizontal_shard` 확장과 `sqlalchemy.orm.events` 모듈의 pep-484 타입 지정을 완료했습니다. 노력해 주신 Gleb Kisenkov님께 감사드립니다.

  참고: [#6810](https://www.sqlalchemy.org/trac/ticket/6810), [#9025](https://www.sqlalchemy.org/trac/ticket/9025)

### asyncio

- **[asyncio] [bug]**

  [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에서 동작하지 않는 `merge()` 메서드를 제거했습니다. 이 메서드는 한 번도 동작한 적이 없으며 [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult")에 잘못 포함된 것이었습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8952](https://www.sqlalchemy.org/trac/ticket/8952)

### postgresql

- **[postgresql] [bug]**

  PostgreSQL의 [`Insert.on_conflict_do_update.constraint`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update.params.constraint "sqlalchemy.dialects.postgresql.Insert.on_conflict_do_update") 매개변수가 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 객체를 받으면서도 이 인덱스를 개별 인덱스 표현식으로 확장하지 않고, 대신 그 이름을 PostgreSQL이 허용하지 않는 ON CONFLICT ON CONSTRAINT 절에 렌더링하던 버그를 수정했습니다. “제약 조건 이름” 형식은 고유 제약 조건이나 배제(exclude) 제약 조건의 이름만 허용합니다. 이 매개변수는 계속 인덱스를 받지만 이제 렌더링할 때 이를 구성 표현식으로 확장합니다.

  This change is also **backported** to: 1.4.46

  참고: [#9023](https://www.sqlalchemy.org/trac/ticket/9023)
- **[postgresql] [bug]**

  PG `format_type()` 함수에서 NULL을 반환할 수 있는 대체 백엔드에 대응하도록, PostgreSQL 방언이 테이블에서 열을 리플렉션할 때 열 타입을 고려하는 방식을 조정했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8748](https://www.sqlalchemy.org/trac/ticket/8748)
- **[postgresql] [bug]**

  첫 번째 인수의 `REGCONFIG` 타입 캐스트와 관련하여, asyncpg와 psycopg(SQLAlchemy 2.0 전용)에서 PG 전문 검색 함수를 명시적으로 사용하는 지원을 추가했습니다. 이전에는 이 인수가 VARCHAR로 잘못 캐스트되어, 명시적 타입 캐스트에 의존하는 이러한 방언에서 실패를 일으켰습니다. 여기에는 [`to_tsvector`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.to_tsvector "sqlalchemy.dialects.postgresql.to_tsvector"), [`to_tsquery`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.to_tsquery "sqlalchemy.dialects.postgresql.to_tsquery"), [`plainto_tsquery`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.plainto_tsquery "sqlalchemy.dialects.postgresql.plainto_tsquery"), [`phraseto_tsquery`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.phraseto_tsquery "sqlalchemy.dialects.postgresql.phraseto_tsquery"), [`websearch_to_tsquery`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.websearch_to_tsquery "sqlalchemy.dialects.postgresql.websearch_to_tsquery"), [`ts_headline`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ts_headline "sqlalchemy.dialects.postgresql.ts_headline") 지원이 포함됩니다. 각 함수는 전달된 인수의 수를 기반으로 첫 번째 문자열 인수를 PostgreSQL “REGCONFIG” 값으로 해석해야 하는지 결정합니다. 그런 경우 인수는 새로 추가된 타입 객체 [`REGCONFIG`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.REGCONFIG "sqlalchemy.dialects.postgresql.REGCONFIG")를 사용해 타입이 지정되고 SQL 표현식에서 명시적으로 캐스트됩니다.

  참고: [#8977](https://www.sqlalchemy.org/trac/ticket/8977)
- **[postgresql] [bug]**

  [`INT4RANGE`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.INT4RANGE "sqlalchemy.dialects.postgresql.INT4RANGE")와 같이 새로 개정된 PostgreSQL 범위 타입을 [`TypeDecorator`](../core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 사용자 정의 타입의 impl로 설정할 수 없고 `TypeError`가 발생하던 회귀를 수정했습니다.

  참고: [#9020](https://www.sqlalchemy.org/trac/ticket/9020)
- **[postgresql] [bug]**

  이제 `Range.__eq___()`는 다른 클래스의 인스턴스와 비교할 때 `AttributeError` 예외를 발생시키는 대신 `NotImplemented`를 반환합니다.

  참고: [#8984](https://www.sqlalchemy.org/trac/ticket/8984)

### sqlite

- **[sqlite] [usecase]**

  SQLite 백엔드에서 외래 키 구성 요소에 있을 수 있는 “DEFERRABLE”과 “INITIALLY” 키워드를 리플렉션하는 지원을 추가했습니다. Michael Gorven님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8903](https://www.sqlalchemy.org/trac/ticket/8903)
- **[sqlite] [usecase]**

  SQLite 방언에서 인덱스에 포함된 표현식 기반 WHERE 조건을 PostgreSQL 방언과 비슷한 방식으로 리플렉션하는 지원을 추가했습니다. Tobias Pfeiffer님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8804](https://www.sqlalchemy.org/trac/ticket/8804)

### oracle

- **[oracle] [bug]**

  Oracle 컴파일러에서 [`FunctionElement.column_valued()`](../core/functions.md#sqlalchemy.sql.functions.FunctionElement.column_valued "sqlalchemy.sql.functions.FunctionElement.column_valued")의 구문이 잘못되어 소스 테이블을 올바르게 한정하지 않은 채 `COLUMN_VALUE` 이름을 렌더링하던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8945](https://www.sqlalchemy.org/trac/ticket/8945)

### tests

- **[tests] [bug]**

  tox 4.0 시리즈에서 “passenv” 형식이 변경되어 tox가 올바르게 동작하지 않던, 특히 tox 4.0.6부터 오류를 발생시키던 tox.ini 파일의 문제를 수정했습니다.

  This change is also **backported** to: 1.4.46
- **[tests] [bug]**

  서드파티 방언을 위한 새 제외 규칙 `unusual_column_name_characters`를 추가했습니다. 이름을 적절히 따옴표로 묶더라도 점, 슬래시, 퍼센트 기호 같은 특이한 문자가 포함된 열 이름을 지원하지 않는 서드파티 방언에서는 이 규칙을 “닫을” 수 있습니다.

  This change is also **backported** to: 1.4.46

  참고: [#9002](https://www.sqlalchemy.org/trac/ticket/9002)

## 2.0.0b4

릴리스: December 5, 2022

### orm

- **[orm] [feature]**

  둘 이상의 서브클래스가 상위 클래스에 놓일 같은 열을 지정하는 패턴을 사용하는 단일 테이블 상속 매핑의 사용 사례를 수용하기 위해 새 매개변수 [`mapped_column.use_existing_column`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.use_existing_column "sqlalchemy.orm.mapped_column")을 추가했습니다. 이 패턴은 이전에 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용하면서 상위 클래스의 `.__table__`에서 기존 열을 찾는 방식으로 가능했지만, 이제 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 및 pep-484 타입 지정과 함께 간단하고 간결하게 동작하도록 업데이트되었습니다.

  더 보기

  [use_existing_column으로 열 충돌 해결하기](../orm/inheritance.md#orm-inheritance-column-conflicts)

  참고: [#8822](https://www.sqlalchemy.org/trac/ticket/8822)
- **[orm] [usecase]**

  Annotated Declarative Table 기능을 사용할 때, Python `enum.Enum` 기반 클래스를 확장하는 사용자 정의 타입이 SQLAlchemy [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum") SQL 타입으로 자동 해석되는 지원을 추가했습니다. 이 기능은 ORM 타입 맵 기능에 추가된 새 조회 기능을 통해 가능해졌으며, 기본적으로 생성되는 [`Enum`](../core/type_basics.md#sqlalchemy.types.Enum "sqlalchemy.types.Enum")의 인수를 변경하는 지원과 맵 안에 특정 인수를 가진 특정 `enum.Enum` 타입을 설정하는 지원을 포함합니다.

  더 보기

  [타입 맵에서 Python Enum 또는 pep-586 Literal 타입 사용하기](../orm/declarative_tables.md#orm-declarative-mapped-column-enums)

  참고: [#8859](https://www.sqlalchemy.org/trac/ticket/8859)
- **[orm] [usecase]**

  [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능을 사용할 때 `field()`의 Python dataclasses `compare` 매개변수를 제공하기 위해, [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등을 포함한 관련 ORM 어트리뷰트 구성 요소에 [`mapped_column.compare`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column.params.compare "sqlalchemy.orm.mapped_column") 매개변수를 추가했습니다. Simon Schiele님이 풀 리퀘스트를 제공했습니다.

  참고: [#8905](https://www.sqlalchemy.org/trac/ticket/8905)
- **[orm] [bug]**

  열 기반 어트리뷰트의 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 안에서 알 수 없는 데이터 타입을 사용하면 예외를 보고하지 않고 어트리뷰트 매핑이 조용히 실패하던 문제를 수정했습니다. 이제 유익한 예외 메시지가 발생합니다.

  참고: [#8888](https://www.sqlalchemy.org/trac/ticket/8888)
- **[orm] [bug]**

  `Mapped[Dict[str, str] | None]`과 같이 딕셔너리 타입과 함께 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하면 Declarative ORM 매핑에서 올바르게 해석되지 않던 일련의 문제를 수정했습니다. `type_annotation_map`에서의 조회를 포함하여 이 타입을 올바르게 “비선택화(de-optionalize)”하는 지원을 수정했습니다.

  참고: [#8777](https://www.sqlalchemy.org/trac/ticket/8777)
- **[orm] [bug] [performance]**

  ORM 지원 SQL 문의 성능을 추가로 개선했습니다. [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased")와 [`union()`](../core/selectable.md#sqlalchemy.sql.expression.union "sqlalchemy.sql.expression.union") 및 유사한 “복합” 구성 요소의 조합을 사용하는 ORM 문의 구성 과정에서 호출 횟수를 특별히 겨냥했으며, 이와 더불어 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 등의 구성 요소를 통해 ORM이 많이 사용하는 내부 메서드 `corresponding_column()`의 성능을 직접 개선했습니다.

  참고: [#8796](https://www.sqlalchemy.org/trac/ticket/8796)
- **[orm] [bug]**

  [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses) 기능에서 매핑에 `__allow_unmapped__` 지시자와 함께 일반 dataclass 필드를 사용하면 해당 필드에 대해 올바른 클래스 수준 상태를 가진 dataclass가 만들어지지 않던 버그를 수정했습니다. dataclasses 자체가 `Field` 객체를 클래스 수준 기본값으로 이미 교체한 뒤에 원시 `Field` 객체를 클래스에 부적절하게 복사하고 있었습니다.

  참고: [#8880](https://www.sqlalchemy.org/trac/ticket/8880)
- **[orm] [bug] [regression]**

  직접 매핑이나 일부 형태의 구체 테이블 상속(concrete table inheritance)처럼 서브쿼리에 매핑된 클래스를 플러시할 때 [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수를 사용하면 실패하던 회귀를 수정했습니다.

  참고: [#8812](https://www.sqlalchemy.org/trac/ticket/8812)
- **[orm] [bug]**

  [#8759](https://www.sqlalchemy.org/trac/ticket/8759)로 인해 2.0.0b3에서 발생한 회귀를 수정했습니다. `sqlalchemy.orm.Mapped` 같은 정규화된 이름으로 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 이름을 지정하면 Declarative가 이를 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 구성 요소를 가리키는 것으로 인식하지 못했습니다.

  참고: [#8853](https://www.sqlalchemy.org/trac/ticket/8853)

### orm extensions

- **[usecase] [orm extensions]**

  [선언적 데이터클래스 매핑](../orm/dataclasses.md#orm-declarative-native-dataclasses)에 설명된 네이티브 dataclasses 기능을 사용할 때 [`association_proxy()`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy") 확장 함수가 Python `dataclasses` 구성에 참여할 수 있도록 지원을 추가했습니다. [`association_proxy.init`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy.params.init "sqlalchemy.ext.associationproxy.association_proxy") 및 [`association_proxy.default_factory`](../orm/extensions/associationproxy.md#sqlalchemy.ext.associationproxy.association_proxy.params.default_factory "sqlalchemy.ext.associationproxy.association_proxy")를 비롯한 어트리뷰트 수준 인수가 포함됩니다.

  association proxy 문서도 예제에서 “Annotated Declarative Table” 형식을 사용하도록 갱신되었으며, 여기에는 `AssocationProxy` 자체에 사용되는 타입 어노테이션도 포함됩니다.

  참고: [#8878](https://www.sqlalchemy.org/trac/ticket/8878)

### sql

- **[sql] [usecase]**

  열 요소로 사용할 수 있는 [`ScalarValues`](../core/selectable.md#sqlalchemy.sql.expression.ScalarValues "sqlalchemy.sql.expression.ScalarValues")를 추가했습니다. 이를 통해 [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values")를 `IN` 절 안에서 사용하거나 `ANY` 또는 `ALL` 컬렉션 집계와 함께 사용할 수 있습니다. 이 새 클래스는 [`Values.scalar_values()`](../core/selectable.md#sqlalchemy.sql.expression.Values.scalar_values "sqlalchemy.sql.expression.Values.scalar_values") 메서드로 생성합니다. [`Values`](../core/selectable.md#sqlalchemy.sql.expression.Values "sqlalchemy.sql.expression.Values") 인스턴스는 이제 `IN` 또는 `NOT IN` 연산에 사용될 때 [`ScalarValues`](../core/selectable.md#sqlalchemy.sql.expression.ScalarValues "sqlalchemy.sql.expression.ScalarValues")로 강제 변환됩니다.

  참고: [#6289](https://www.sqlalchemy.org/trac/ticket/6289)
- **[sql] [bug]**

  캐시 키 생성에서 확인된 심각한 메모리 문제를 수정했습니다. 서브쿼리와 함께 많은 ORM 별칭을 사용하는 매우 크고 복잡한 ORM 문에서 캐시 키 생성이 문 자체보다 수십, 수백 배 이상 큰 지나치게 큰 키를 만들 수 있었습니다. 이 문제를 마침내 찾아낼 수 있도록 매우 끈기 있게 오랫동안 도와주신 Rollo Konig Brock님께 깊이 감사드립니다.

  This change is also **backported** to: 1.4.44

  참고: [#8790](https://www.sqlalchemy.org/trac/ticket/8790)
- **[sql] [bug]**

  `numeric` pep-249 paramstyle에 대한 접근 방식을 다시 작성했으며, 이제 “expanding IN”과 “insertmanyvalues” 같은 기능을 포함하여 완전히 지원합니다. 원본 SQL 구성 요소에서 매개변수 이름을 반복할 수도 있으며, 이는 numeric 형식 안에서 단일 매개변수를 사용하여 올바르게 표현됩니다. `numeric_dollar`라는 numeric paramstyle도 추가로 도입했는데, 이는 구체적으로 asyncpg 방언이 사용하는 것입니다. 이 paramstyle은 숫자 표시자를 콜론이 아닌 달러 기호로 나타낸다는 점을 제외하면 `numeric`과 동등합니다. asyncpg 방언은 이제 먼저 `format` 스타일로 컴파일하는 대신 `numeric_dollar` paramstyle을 직접 사용합니다.

  `numeric` 및 `numeric_dollar` paramstyle은 대상 백엔드가 숫자 매개변수를 어떤 순서로든 받을 수 있다고 가정하며, 주어진 매개변수 값의 위치(1부터 시작)를 숫자 표시자와 맞추어 값을 문에 대응시킵니다. 이는 “numeric” paramstyle의 일반적인 동작이지만, SQLite DBAPI는 매개변수 순서를 존중하지 않는, 사용되지 않는 “numeric” 스타일을 구현하는 것으로 확인되었습니다.

  참고: [#8849](https://www.sqlalchemy.org/trac/ticket/8849)
- **[sql] [bug]**

  `RETURNING`의 렌더링을, 특히 [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert")를 사용할 때 조정하여 이제 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소가 레이블을 생성하는 것과 같은 로직으로 열을 렌더링합니다. 여기에는 모호성을 없애는 레이블이 포함되며, 이름이 있는 열을 감싼 SQL 함수에는 열 이름 자체를 사용한 레이블이 붙습니다. 이로써 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소에서 행을 선택할 때와 [`UpdateBase.returning()`](../core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning")을 사용하는 DML 문에서 행을 선택할 때의 상호 호환성이 좋아집니다. 1.4 시리즈에도 함수 레이블 문제만 조정하는 더 좁은 범위의 변경을 적용했습니다.

  참고: [#8770](https://www.sqlalchemy.org/trac/ticket/8770)

### schema

- **[schema] [bug]**

  [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 추가할 때 더 엄격한 규칙이 적용됩니다. 이전의 일부 사용 중단 경고를 예외로 전환했으며, [`Table.extend_existing`](../core/metadata.md#sqlalchemy.schema.Table.params.extend_existing "sqlalchemy.schema.Table")이 `True`로 설정된 경우 테이블에 중복 열이 나타나게 하던 이전의 일부 시나리오도 방지합니다. 이는 프로그래밍 방식의 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 생성과 리플렉션 작업 모두에 적용됩니다.

  이러한 변경 사항의 개요는 [Table 객체에서 이름이나 키가 같은 Column의 교체에 대한 더 엄격한 규칙](whatsnew_20.md#change-8925)를 참고하세요.

  더 보기

  [Table 객체에서 이름이나 키가 같은 Column의 교체에 대한 더 엄격한 규칙](whatsnew_20.md#change-8925)

  참고: [#8925](https://www.sqlalchemy.org/trac/ticket/8925)

### typing

- **[typing] [usecase]**

  새 타입 [`SQLColumnExpression`](../core/sqlelement.md#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression")을 추가했습니다. 사용자 코드에서 이 타입을 지정하여 [`ColumnElement`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 기반 표현식과 ORM [`QueryableAttribute`](../orm/internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 기반 표현식을 모두 포함하는 모든 SQL 열 지향 표현식을 나타낼 수 있습니다. 이 타입은 별칭이 아닌 실제 클래스이므로 다른 객체의 기반으로도 사용할 수 있습니다. 추가로 ORM 전용 서브클래스 [`SQLORMExpression`](../orm/internals.md#sqlalchemy.orm.SQLORMExpression "sqlalchemy.orm.SQLORMExpression")도 포함됩니다.

  참고: [#8847](https://www.sqlalchemy.org/trac/ticket/8847)
- **[typing] [bug]**

  Python 3.11에서 동작 계약이 변경된 Python `enum.IntFlag` 클래스의 내부 사용을 조정했습니다. 이 변경은 런타임 실패를 일으키지는 않았지만 Python 3.11에서 타입 검사 실행이 실패하는 원인이 되었습니다.

  참고: [#8783](https://www.sqlalchemy.org/trac/ticket/8783)
- **[typing] [bug]**

  `sqlalchemy.ext.mutable` 확장과 `sqlalchemy.ext.automap` 확장에 이제 pep-484 타입이 완전히 지정되었습니다. 이 작업에 힘써 주신 Gleb Kisenkov님께 깊이 감사드립니다.

  참고: [#6810](https://www.sqlalchemy.org/trac/ticket/6810), [#8667](https://www.sqlalchemy.org/trac/ticket/8667)
- **[typing] [bug]**

  [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")를 반환하는 콜러블(람다)도 받을 수 있는 [`relationship.secondary`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship") 인수의 타입 지정 지원을 바로잡았습니다.
- **[typing] [bug]**

  [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 [`async_sessionmaker`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")의 타입 지정을 개선하여, 명시적으로 타입을 지정하지 않아도 반환 값의 기본 타입이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 또는 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 되도록 했습니다. 이전에는 Mypy가 제네릭 기반 클래스로부터 이러한 반환 타입을 자동으로 추론하지 못했습니다.

  이 변경의 일부로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession"), [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker"), [`async_sessionmaker`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.async_sessionmaker "sqlalchemy.ext.asyncio.async_sessionmaker")의 인수 중 첫 번째 “bind” 인수를 제외한 나머지가 키워드 전용이 되었습니다. 여기에는 [`Session.autoflush`](../orm/session_api.md#sqlalchemy.orm.Session.params.autoflush "sqlalchemy.orm.Session"), [`Session.class_`](../orm/session_api.md#sqlalchemy.orm.Session.params.class_ "sqlalchemy.orm.Session") 등 항상 키워드 인수로 문서화되어 온 매개변수가 포함됩니다.

  Sam Bull님이 풀 리퀘스트를 제공했습니다.

  참고: [#8842](https://www.sqlalchemy.org/trac/ticket/8842)
- **[typing] [bug]**

  열 요소의 이터러블을 반환하는 콜러블 함수를 [`relationship.order_by`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.order_by "sqlalchemy.orm.relationship")에 전달하면 타입 검사기에서 오류로 표시되던 문제를 수정했습니다.

  참고: [#8776](https://www.sqlalchemy.org/trac/ticket/8776)

### postgresql

- **[postgresql] [usecase]**

  [#8690](https://www.sqlalchemy.org/trac/ticket/8690)을 보완하여 [`Range.adjacent_to()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.adjacent_to "sqlalchemy.dialects.postgresql.Range.adjacent_to"), [`Range.difference()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.difference "sqlalchemy.dialects.postgresql.Range.difference"), [`Range.union()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.union "sqlalchemy.dialects.postgresql.Range.union") 등의 새로운 비교 메서드를 PG 전용 범위 객체에 추가했습니다. 이로써 기반이 되는 [`AbstractRange.comparator_factory`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory "sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory")가 구현하는 표준 연산자와 동등한 수준이 되었습니다.

  또한 클래스의 `__bool__()` 메서드를 일반적인 Python 컨테이너의 동작 및 다른 인기 있는 PostgreSQL 드라이버의 동작과 일치하도록 바로잡았습니다. 이제 이 메서드는 반대가 아니라 범위 인스턴스가 비어 있지 *않은지*를 알려 줍니다.

  Lele Gaifax님이 풀 리퀘스트를 제공했습니다.

  참고: [#8765](https://www.sqlalchemy.org/trac/ticket/8765)
- **[postgresql] [change] [asyncpg]**

  asyncpg가 사용하는 paramstyle을 `format`에서 `numeric_dollar`로 변경했습니다. 문을 추가로 처리할 필요가 없고 문 안에 중복된 매개변수가 있어도 된다는 두 가지 주요 이점이 있습니다.

  참고: [#8926](https://www.sqlalchemy.org/trac/ticket/8926)
- **[postgresql] [bug] [mssql]**

  PostgreSQL과 SQL Server 방언에 한해, RETURNING 절에 열 표현식을 렌더링할 때 레이블을 생성하는 SQL 표현식 요소에 대해 SELECT 문에서 사용되는 “비익명” 레이블이 제안되도록 컴파일러를 조정했습니다. 대표적인 예는 열 타입의 일부로 출력될 수 있는 SQL 함수로, 이 경우 레이블 이름은 기본적으로 열 이름과 일치해야 합니다. 이는 [#6718](https://www.sqlalchemy.org/trac/ticket/6718), [#6710](https://www.sqlalchemy.org/trac/ticket/6710) 때문에 버전 1.4.21에서 바뀌었던, 명확히 정의되지 않은 동작을 복원합니다. Oracle 방언은 RETURNING 구현이 달라 이 문제의 영향을 받지 않았습니다. 버전 2.0에서는 다른 백엔드에 대한 RETURNING 지원이 크게 확대되면서 이 부분이 전면적으로 변경됩니다.

  This change is also **backported** to: 1.4.44

  참고: [#8770](https://www.sqlalchemy.org/trac/ticket/8770)
- **[postgresql] [bug]**

  새로운 PostgreSQL [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 타입에 대한 타입 감지를 추가했습니다. 이제 자체 값 객체가 있으므로, SQLAlchemy가 가로채지 않고 psycopg2 네이티브 범위 객체를 DBAPI가 직접 받을 수 있게 하던 이전 사례가 더 이상 동작하지 않았습니다. [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 객체를 개선하여, 그렇지 않으면 모호한 상황(예: 날짜와의 비교)에서 SQLAlchemy Core가 이를 감지하고 적절한 바인드 핸들러를 적용하도록 했습니다. Lele Gaifax님이 풀 리퀘스트를 제공했습니다.

  참고: [#8884](https://www.sqlalchemy.org/trac/ticket/8884)

### mssql

- **[mssql] [bug]**

  문에 fast_executemany와 DBAPI executemany가 함께 사용되지 않는 한 SQL Server에서 setinputsizes를 다시 활성화하는 [#8177](https://www.sqlalchemy.org/trac/ticket/8177)과, INSERT 문에 대해 DBAPI executemany를 우회하고 사용자 정의 DBAPI execute를 대신 사용하는 “insertmanyvalues”를 구현한 [#6047](https://www.sqlalchemy.org/trac/ticket/6047)이 결합되어 발생한 회귀를 수정했습니다. fast_executemany가 켜져 있으면, “insertmanyvalues”를 사용하는 다중 매개변수 집합 INSERT 문에 setinputsizes가 잘못 사용되지 않았습니다. 검사에서 이를 DBAPI executemany 호출로 잘못 가정했기 때문입니다. “회귀”인 이유는, “insertmanyvalues” 문 형식이 각 행에 같은 타입을 사용하지 않는 여러 행에 약간 더 민감한 것으로 보이며, 따라서 이런 경우에는 setinputsizes가 특히 필요하기 때문입니다.

  이 수정은 fast_executemany 검사를 고쳐, 진짜 DBAPI executemany를 사용할 때만 setinputsizes를 비활성화하도록 합니다.

  참고: [#8917](https://www.sqlalchemy.org/trac/ticket/8917)

### oracle

- **[oracle] [bug]**

  1.4.43에서 릴리스된 Oracle 수정 [#8708](https://www.sqlalchemy.org/trac/ticket/8708)에 이은 추가 수정입니다. Oracle에서 허용하지 않는, 밑줄로 시작하는 바인드 매개변수 이름이 여전히 모든 상황에서 제대로 이스케이프되지는 않았습니다.

  This change is also **backported** to: 1.4.45

  참고: [#8708](https://www.sqlalchemy.org/trac/ticket/8708)

### tests

- **[tests] [bug]**

  테스트 스위트의 `--disable-asyncio` 매개변수가 실제로 greenlet 테스트 실행을 막지 못하고, 스위트가 전체 스위트를 “감싸는” greenlet을 사용하는 것도 막지 못하던 문제를 수정했습니다. 이제 이 매개변수를 설정하면 전체 실행 중 greenlet이나 asyncio가 전혀 사용되지 않습니다.

  This change is also **backported** to: 1.4.44

  참고: [#8793](https://www.sqlalchemy.org/trac/ticket/8793)

## 2.0.0b3

릴리스: November 4, 2022

### orm

- **[orm] [bug]**

  중간 매퍼가 상속된 서브클래스 매퍼인 세 매퍼에 걸쳐 즉시 로딩할 때, 외부/내부 조인 즉시 로딩의 특정 조합에서 단언문 실패가 발생하던 조인 즉시 로딩 문제를 수정했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8738](https://www.sqlalchemy.org/trac/ticket/8738)
- **[orm] [bug]**

  [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 관련된 버그를 수정했습니다. [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")과 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 조합하거나 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")을 사용할 때, 쿼리의 열 절에 JOIN 왼쪽의 엔티티가 명시적으로 포함되지 않으면 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 기능과 단일 테이블 상속 쿼리에 필요한 IN 조건이 렌더링되지 않았습니다. 이제 올바른 엔티티가 내부적으로 생성되는 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체로 전달되어 왼쪽 엔티티에 대한 조건이 올바르게 추가됩니다.

  This change is also **backported** to: 1.4.43

  참고: [#8721](https://www.sqlalchemy.org/trac/ticket/8721)
- **[orm] [bug]**

  이제 [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 옵션을 [`Load.options()`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options") 안에서 사용하는 경우와 같이 특정 “로더 경로”에 추가된 로더 옵션으로 사용하면 유용한 정보를 담은 예외가 발생합니다. [`with_loader_criteria()`](../orm/queryguide/api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria")는 최상위 로더 옵션으로만 사용하도록 만들어졌으므로 이 사용법은 지원되지 않습니다. 이전에는 내부 오류가 발생했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8711](https://www.sqlalchemy.org/trac/ticket/8711)
- **[orm] [bug]**

  이름을 지정한 딕셔너리에 기본 키 어트리뷰트 이름을 참조하는 동의어(synonym) 이름을 지정할 수 있도록 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get")의 “딕셔너리 모드”를 개선했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8753](https://www.sqlalchemy.org/trac/ticket/8753)
- **[orm] [bug]**

  [`Mapper.polymorphic_on`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.polymorphic_on "sqlalchemy.orm.Mapper") 매개변수가 클래스에 직접 매핑되지 않은 SQL 표현식을 참조하면 상속 매퍼에 대한 “selectin_polymorphic” 로딩이 올바르게 동작하지 않던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8704](https://www.sqlalchemy.org/trac/ticket/8704)
- **[orm] [bug]**

  [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 이터레이터로 사용할 때 반복 과정에서 사용자 정의 예외가 발생해 Python 인터프리터가 이터레이터를 닫으면, 내부 DBAPI 커서가 닫히지 않던 문제를 수정했습니다. [`Query.yield_per()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.yield_per "sqlalchemy.orm.Query.yield_per")를 사용해 서버 측 커서를 만들 때 이로 인해 서버 측 커서의 동기화가 어긋나는 MySQL 관련 문제가 흔히 발생했으며, [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에 직접 접근할 수 없는 최종 사용자 코드는 커서를 닫기 위해 커서에 접근할 수 없었습니다.

  이를 해결하기 위해 이터레이터 메서드 안에서 `GeneratorExit`를 잡아, 이터레이터가 중단되어 정의상 Python 인터프리터에 의해 닫히게 되는 경우 결과 객체를 닫습니다.

  1.4 시리즈에 구현된 이 변경의 일부로, [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")와 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")를 포함한 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 구현에서 `.close()` 메서드를 사용할 수 있도록 했습니다. 이 변경의 2.0 버전에는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 클래스와 함께 사용하는 새로운 컨텍스트 관리자 패턴도 포함됩니다.

  This change is also **backported** to: 1.4.43

  참고: [#8710](https://www.sqlalchemy.org/trac/ticket/8710)

### orm declarative

- **[orm] [declarative] [bug]**

  ORM 선언적 어노테이션에서 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 지정된 클래스 이름과 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 심볼 자체의 이름이 직접적인 클래스 이름과 다를 수 있도록 지원을 추가했습니다. [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 `from sqlalchemy.orm import Mapped as M`으로 임포트하거나, 관련 클래스 이름을 비슷한 방식으로 다른 이름으로 임포트하는 시나리오를 지원하기 위한 것입니다. 또한 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 첫 번째 인수로 주어진 대상 클래스 이름은 항상 왼쪽 어노테이션에 주어진 이름보다 우선하므로, 임포트할 수 없으면서 클래스 이름과도 일치하지 않는 이름을 여전히 어노테이션에 사용할 수 있습니다.

  참고: [#8759](https://www.sqlalchemy.org/trac/ticket/8759)
- **[orm] [declarative] [bug]**

  `Mapped[]`를 포함하지 않는 어노테이션을 사용하는 레거시 1.4 매핑에 대한 지원을 개선했습니다. `__allow_unmapped__` 어트리뷰트를 사용하면 이러한 레거시 어노테이션이 오류를 발생시키지 않고, ORM 런타임 컨텍스트에서 해석되지도 않은 채 Annotated Declarative를 통과할 수 있도록 보장합니다. 또한 이 조건이 감지될 때 생성되는 오류 메시지를 개선하고, 이 상황을 처리하는 방법에 대한 문서를 추가했습니다. 안타깝게도 1.4의 WARN_SQLALCHEMY_20 마이그레이션 경고는 현재 아키텍처로는 이 특정 구성 문제를 런타임에 감지할 수 없습니다.

  참고: [#8692](https://www.sqlalchemy.org/trac/ticket/8692)
- **[orm] [declarative] [bug]**

  [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 근본적인 구성 동작을 변경했습니다. [`Mapper.properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 딕셔너리에 직접 또는 매퍼 프로퍼티 객체에 감싸여 명시적으로 존재하는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체는 이제 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")(또는 다른 selectable) 자체에 나타나는 순서대로 매핑됩니다(실제로 그 테이블의 열 목록에 속한다고 가정할 때). 이로써 매핑된 selectable의 열 순서가 매핑된 클래스에 계측되는 순서 및 해당 매퍼의 ORM SELECT 문에 렌더링되는 순서와 동일하게 유지됩니다. 이전에는(“이전”이란 버전 0.0.1부터를 의미합니다) [`Mapper.properties`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.properties "sqlalchemy.orm.Mapper") 딕셔너리의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체가 항상 먼저, 즉 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 다른 열이 매핑되기 전에 매핑되었습니다. 이 때문에 매퍼가 매핑된 클래스에 어트리뷰트를 할당하는 순서와 문에 렌더링되는 순서에 불일치가 생겼습니다.

  이 변경은 Declarative가 선언된 열을 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 할당하는 방식에서 가장 두드러집니다. 구체적으로는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")(또는 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")) 객체의 DDL 이름이 매핑된 어트리뷰트 이름과 명시적으로 다를 때, 그리고 [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 등의 구성 요소를 사용할 때 이 객체들이 처리되는 방식입니다. 새 동작에서는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 어떻게 구성되었는지와 관계없이, 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 안의 열 순서가 어트리뷰트가 클래스에 매핑되고 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 자체에 할당되며 SELECT 문 같은 ORM 문에 렌더링되는 순서와 동일합니다.

  참고: [#8705](https://www.sqlalchemy.org/trac/ticket/8705)
- **[orm] [declarative] [bug]**

  새 dataclass 매핑 기능에서 선언적 기반 클래스 / 추상 기반 클래스 / 믹스인에 선언된 열이 일부 상황에서 상속하는 서브클래스의 생성자로 새어 들어가던 문제를 수정했습니다.

  참고: [#8718](https://www.sqlalchemy.org/trac/ticket/8718)
- **[bug] [orm declarative]**

  선언적 타입 리졸버(즉 `ForwardRef` 객체를 해석하는 부분)에서, 특정 소스 파일의 열에 선언된 타입이 최종 매핑 클래스가 다른 소스 파일에 있을 때 `NameError`를 발생시키던 문제를 수정했습니다. 이제 타입은 그 타입이 사용된 각 클래스의 모듈을 기준으로 해석됩니다.

  참고: [#8742](https://www.sqlalchemy.org/trac/ticket/8742)

### engine

- **[engine] [feature]**

  사용자 정의 예외가 이터레이션을 중단시킬 수 있는 상황에서 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 및 [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 이터레이션하는 사용 사례를 더 잘 지원하기 위해, 두 객체는 물론 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult"), [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult"), [`AsyncScalarResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncScalarResult "sqlalchemy.ext.asyncio.AsyncScalarResult"), [`AsyncMappingResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncMappingResult "sqlalchemy.ext.asyncio.AsyncMappingResult") 같은 변형도 이제 컨텍스트 관리자 사용을 지원합니다. 이때 결과는 컨텍스트 관리자 블록이 끝날 때 닫힙니다.

  또한 위에서 언급한 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 [`Result.close()`](../core/connections.md#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close") 메서드와 [`Result.closed`](../core/connections.md#sqlalchemy.engine.Result.closed "sqlalchemy.engine.Result.closed") 접근자를 포함하도록 했습니다. 여기에는 이전에 `.close()` 메서드가 없었던 [`ScalarResult`](../core/connections.md#sqlalchemy.engine.ScalarResult "sqlalchemy.engine.ScalarResult")와 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")도 포함됩니다.

  더 보기

  [Result, AsyncResult에 대한 컨텍스트 관리자 지원](whatsnew_20.md#change-8710)

  참고: [#8710](https://www.sqlalchemy.org/trac/ticket/8710)
- **[engine] [usecase]**

  [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트에 새 매개변수 [`PoolEvents.reset.reset_state`](../core/events.md#sqlalchemy.events.PoolEvents.reset.params.reset_state "sqlalchemy.events.PoolEvents.reset")를 추가했으며, 이전 인수 집합을 사용하는 이벤트 훅도 계속 받아들이도록 사용 중단 로직을 마련했습니다. 이 매개변수는 리셋이 어떻게 이루어지는지에 대한 다양한 상태 정보를 나타내며, 전체 컨텍스트가 주어진 상태에서 사용자 정의 리셋 방식을 수행할 수 있도록 하는 데 사용됩니다.

  이 변경에는 1.4에도 백포트된 수정이 포함되어 있습니다. 이 수정은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 이미 연결을 “리셋”한 경우를 포함한 모든 상황에서 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트가 계속 발생하도록 다시 활성화합니다.

  이 두 변경을 함께 사용하면 [`PoolEvents.checkin()`](../core/events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 이벤트(이전과 똑같이 계속 동작함) 대신 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트를 사용하여 사용자 정의 리셋 방식을 구현할 수 있습니다.

  참고: [#8717](https://www.sqlalchemy.org/trac/ticket/8717)
- **[engine] [bug] [regression]**

  [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 닫혀 DBAPI 연결을 연결 풀에 반환하는 과정에 있을 때 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 훅이 모든 경우에 호출되지는 않던 문제를 수정했습니다.

  이 상황은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 연결을 풀에 반환하는 과정에서 DBAPI 연결에 이미 `.rollback()`을 실행한 경우에 발생했습니다. 이때 추가 메서드 호출을 아끼기 위해 연결 풀에 자체 “재설정(reset)”을 생략하도록 지시했습니다. 그러나 이로 인해 이 훅 안에서 사용자 정의 풀 재설정 방식을 사용할 수 없었습니다. 그러한 훅은 정의상 단순히 `.rollback()`을 호출하는 것 이상의 일을 하며 모든 상황에서 호출되어야 하기 때문입니다. 이는 버전 1.4에서 나타난 회귀였습니다.

  버전 1.4에서는 [`PoolEvents.checkin()`](../core/events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin")을 사용자 정의 “재설정” 구현을 위한 대체 이벤트 훅으로 계속 사용할 수 있습니다. 버전 2.0에는 개선된 [`PoolEvents.reset()`](../core/events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset")이 포함될 예정입니다. 이 버전은 asyncio 연결 종료와 같은 추가 시나리오에서도 호출되고 재설정에 관한 컨텍스트 정보도 전달받으므로, 서로 다른 재설정 시나리오에 서로 다른 방식으로 대응하는 “사용자 정의 연결 재설정” 방식을 만들 수 있습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8717](https://www.sqlalchemy.org/trac/ticket/8717)

### sql

- **[sql] [bug]**

  리터럴 표현식에 여는 괄호처럼 형식 문자열을 방해할 수 있는 문자가 포함되어 있으면, “익명 레이블” 구조의 구현 세부 사항 때문에 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소의 컨텍스트와 “익명화된 레이블”이 생성될 수 있는 그 밖의 위치에서 [`literal_column()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal_column "sqlalchemy.sql.expression.literal_column") 구성 요소가 제대로 동작하지 않던 문제를 수정했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8724](https://www.sqlalchemy.org/trac/ticket/8724)

### typing

- **[typing] [bug]**

  엔진 및 비동기 엔진 패키지의 여러 타입 지정 문제를 바로잡았습니다.

### postgresql

- **[postgresql] [feature]**

  새로운 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 데이터 객체에 새 메서드 [`Range.contains()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.contains "sqlalchemy.dialects.postgresql.Range.contains")와 [`Range.contained_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range.contained_by "sqlalchemy.dialects.postgresql.Range.contained_by")를 추가했습니다. 이 메서드들은 PostgreSQL의 `@>` 및 `<@` 연산자와 [`comparator_factory.contains()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory.contains "sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory.contains") 및 [`comparator_factory.contained_by()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory.contained_by "sqlalchemy.dialects.postgresql.AbstractRange.comparator_factory.contained_by") SQL 연산자 메서드의 동작을 반영합니다. Lele Gaifax님이 풀 리퀘스트를 제공했습니다.

  참고: [#8706](https://www.sqlalchemy.org/trac/ticket/8706)
- **[postgresql] [usecase]**

  [PostgreSQL 백엔드의 새로운 RANGE / MULTIRANGE 지원 및 변경 사항](whatsnew_20.md#change-7156)에 설명된 범위 객체에 대한 새 접근 방식을 다듬어 드라이버 전용 범위 및 다중 범위 객체를 수용하도록 했습니다. 이로써 레거시 코드는 물론, 원시 SQL 결과 집합의 결과를 새로운 범위 또는 다중 범위 표현식에 다시 전달하는 경우도 더 잘 수용합니다.

  참고: [#8690](https://www.sqlalchemy.org/trac/ticket/8690)

### mssql

- **[mssql] [bug]**

  SQL Server 방언에서 임시 테이블을 대상으로 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 사용하면 일부 Azure 변형에서 지원되지 않는 불필요한 information schema 쿼리 때문에 실패하던 문제를 수정했습니다. Mike Barry님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8714](https://www.sqlalchemy.org/trac/ticket/8714)
- **[mssql] [bug] [reflection]**

  SQL Server 방언에서 뷰를 대상으로 [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table")을 사용하면 잘못하여 `False`를 반환하던 문제를 수정했습니다. 이는 SQL Server에서 이 지원을 제거한 1.4 시리즈의 회귀 때문이었습니다. 다른 리플렉션 아키텍처를 사용하는 2.0 시리즈에는 이 문제가 없습니다. 뷰와 관련해 `has_table()`이 명세대로 계속 동작하도록 테스트 지원을 추가했습니다.

  This change is also **backported** to: 1.4.43

  참고: [#8700](https://www.sqlalchemy.org/trac/ticket/8700)

### oracle

- **[oracle] [bug]**

  비슷한 이름의 데이터베이스 열에서 자동으로 파생된 것을 포함해, Oracle에서 일반적으로 따옴표가 필요한 문자를 포함하는 바인드 매개변수 이름이 Oracle 방언에서 “확장 매개변수”를 사용할 때 이스케이프되지 않아 실행 오류를 일으키던 문제를 수정했습니다. Oracle 방언에서 바인드 매개변수에 사용하는 일반적인 “따옴표 처리”는 “확장 매개변수” 아키텍처에서는 사용되지 않으므로, 대신 넓은 범위의 문자에 대한 이스케이프가 사용됩니다. 이제 Oracle 전용 문자/이스케이프 목록을 사용합니다.

  This change is also **backported** to: 1.4.43

  참고: [#8708](https://www.sqlalchemy.org/trac/ticket/8708)
- **[oracle] [bug]**

  기본 소수점 문자를 얻기 위해 최초 연결 시 조회하는 `nls_session_parameters` 뷰를 Oracle 연결 모드에 따라 사용할 수 없어 오류가 발생할 수 있던 문제를 수정했습니다. 소수점 문자를 감지하는 방식을 시스템 뷰를 읽는 대신 소수 값을 직접 테스트하는 방식으로 단순화했으며, 이는 모든 백엔드/드라이버에서 동작합니다.

  This change is also **backported** to: 1.4.43

  참고: [#8744](https://www.sqlalchemy.org/trac/ticket/8744)

## 2.0.0b2

릴리스: October 20, 2022

### orm

- **[orm] [bug]**

  ORM 지원 update/delete를 사용할 때 이름으로 열을 평가하는 것과 관련하여 발생하던 경고를 제거했습니다. 이 경고는 [#4073](https://www.sqlalchemy.org/trac/ticket/4073)에서 처음 추가되었습니다. 이 경고는 실제 열이 무엇인지에 따라 ORM 매핑 어트리뷰트에 잘못된 Python 값을 채울 수 있는 시나리오를 실제로는 가리고 있었으므로, 사용이 중단된 이 사례를 제거했습니다. 2.0에서 ORM 지원 update/delete는 “synchronize_session”에 “auto”를 사용하며, 이는 주어진 모든 UPDATE 표현식에 대해 자동으로 올바르게 동작할 것입니다.

  참고: [#8656](https://www.sqlalchemy.org/trac/ticket/8656)

### orm declarative

- **[orm] [declarative] [usecase]**

  `Generic` 서브클래스이기도 한 매핑된 클래스를 문과 [`inspect()`](../core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 호출에서 `GenericAlias` 객체(예: `MyClass[str]`)로 지정할 수 있도록 지원을 추가했습니다.

  참고: [#8665](https://www.sqlalchemy.org/trac/ticket/8665)
- **[orm] [declarative] [bug]**

  [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스를 개선하여 [`MappedAsDataclass`](../orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 같은 다른 믹스인과 결합할 때 클래스의 순서가 어느 쪽이든 되도록 했습니다.

  참고: [#8665](https://www.sqlalchemy.org/trac/ticket/8665)
- **[orm] [declarative] [bug]**

  새로운 ORM 타입 지정 선언적 매핑에서, 다대일 관계의 타입 어노테이션에 `Optional[MyClass]`나 `MyClass | None` 같은 비슷한 형식을 사용하는 기능이 구현되어 있지 않아 오류로 이어지던 버그를 수정했습니다. 관계 구성 문서에 이 사용 사례에 대한 설명도 추가했습니다.

  참고: [#8668](https://www.sqlalchemy.org/trac/ticket/8668)
- **[orm] [declarative] [bug]**

  새 dataclass 매핑 기능에서 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 선언을 재정의하는 믹스인을 다룰 때 dataclasses API에 전달되는 인수의 순서가 가끔 잘못되어 이니셜라이저 문제로 이어지던 문제를 수정했습니다.

  참고: [#8688](https://www.sqlalchemy.org/trac/ticket/8688)

### sql

- **[sql] [bug] [regression]**

  새로운 “insertmanyvalues” 기능에서, 내부에 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")이 있는 서브쿼리를 포함한 INSERT가 “insertmanyvalues” 형식으로 올바르게 렌더링되지 않던 버그를 수정했습니다. psycopg2 드라이버에서는 “insertmanyvalues”가 무조건 사용되므로 이 문제의 영향을 가장 직접적으로 받았습니다.

  참고: [#8639](https://www.sqlalchemy.org/trac/ticket/8639)

### typing

- **[typing] [bug]**

  `__tablename__`, `__mapper_args__` 또는 `__table_args__`를 정의하는 데 메서드를 사용하면 pylance strict 모드가 “instance variable overrides class variable”을 보고하던 타입 지정 문제를 수정했습니다.

  참고: [#8645](https://www.sqlalchemy.org/trac/ticket/8645)
- **[typing] [bug]**

  pylance strict 모드가 [`mapped_column()`](../orm/mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소에 대해 “partially unknown” 데이터 타입을 보고하던 타입 지정 문제를 수정했습니다.

  참고: [#8644](https://www.sqlalchemy.org/trac/ticket/8644)

### mssql

- **[mssql] [bug]**

  이제 `setinputsizes()`를 기본으로 사용하게 된 SQL Server pyodbc 변경 [#8177](https://www.sqlalchemy.org/trac/ticket/8177)로 인한 회귀를 수정했습니다. VARCHAR의 경우 문자 크기가 4000자(데이터에 따라서는 2000자)를 넘으면 실패했는데, VARCHAR가 문자를 무제한으로 처리할 수 있음에도 들어오는 데이터 타입이 4000자 제한이 있는 NVARCHAR이기 때문입니다. 이제 데이터 타입의 크기가 2000자를 넘으면 pyodbc 전용 타입 정보를 `setinputsizes()`에 추가로 전달합니다. 이 변경은 큰 JSON 직렬화에서 같은 문제의 영향을 받던 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 타입에도 적용됩니다.

  참고: [#8661](https://www.sqlalchemy.org/trac/ticket/8661)
- **[mssql] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소가 1.4 시리즈 이전의 DDL 동작으로 복원되었습니다. 추가 인수 없이 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 생성하면 “start value”에 대한 추가 매개변수 **없이** 단순한 `CREATE SEQUENCE` 명령을 내보냅니다. 대부분의 백엔드에서는 어차피 이전에도 이렇게 동작했습니다. **그러나** MS SQL Server의 경우 이 데이터베이스의 기본값은 `-2**63`입니다. 일반적으로 실용적이지 않은 이 기본값이 SQL Server에 적용되는 것을 막으려면 [`Sequence.start`](../core/defaults.md#sqlalchemy.schema.Sequence.params.start "sqlalchemy.schema.Sequence") 매개변수를 제공해야 합니다. SQL Server는 여러 해 동안 `IDENTITY`를 표준으로 삼아 왔고 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")를 사용하는 일은 드물기 때문에, 이 변경의 영향은 매우 작을 것으로 기대합니다.

  더 보기

  [Sequence 구문이 명시적인 기본 “start” 값을 갖지 않는 방식으로 되돌아감. MS SQL Server에 영향](whatsnew_20.md#change-7211)

  참고: [#7211](https://www.sqlalchemy.org/trac/ticket/7211)

## 2.0.0b1

릴리스: October 13, 2022

### general

- **[general] [changed]**

  이전에 2.0에서 제거할 예정으로 사용 중단 표시된 2.0 이전의 모든 동작과 아키텍처를 제거하도록 코드베이스를 마이그레이션했습니다. 여기에는 다음이 포함되지만 이에 국한되지 않습니다.

  - 모든 Python 2 코드를 제거했으며, 최소 버전은 이제 Python 3.7입니다
  - [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 이제 새로운 2.0 방식의 작업 스타일을 사용합니다. 여기에는 “autobegin”, 라이브러리 수준 autocommit 제거, 서브트랜잭션 및 “브랜치된” 연결의 제거가 포함됩니다
  - Result 객체는 2.0 스타일 동작을 사용합니다. [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 “매핑” 동작이 없는 완전한 네임드 튜플이며, “매핑” 동작이 필요하면 [`RowMapping`](../core/connections.md#sqlalchemy.engine.RowMapping "sqlalchemy.engine.RowMapping")을 사용하세요
  - 모든 유니코드 인코딩/디코딩 아키텍처가 SQLAlchemy에서 제거되었습니다. Python 3 덕분에 모든 최신 DBAPI 구현이 유니코드를 투명하게 지원하므로, `convert_unicode` 기능과 DBAPI `cursor.description` 등에서 바이트 문자열을 찾는 관련 메커니즘이 제거되었습니다.
  - [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 이전에 “바인딩된 엔진”을 참조할 수 있었던 모든 DDL/DML/DQL 요소의 `.bind` 어트리뷰트 및 매개변수
  - 독립형 `sqlalchemy.orm.mapper()` 함수가 제거되었습니다. 모든 고전적 매핑은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")의 [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드를 통해 수행해야 합니다.
  - [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드는 더 이상 관계 이름으로 문자열을 받지 않습니다. 오래전부터 문서화되어 온, 조인 대상에 `Class.attrname`을 사용하는 방식이 이제 표준입니다.
  - [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")은 더 이상 “aliased” 및 “from_joinpoint” 인수를 받지 않습니다
  - [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")은 더 이상 한 번의 메서드 호출에서 여러 조인 대상의 체인을 받지 않습니다.
  - `Query.from_self()`, `Query.select_entity_from()`, `Query.with_polymorphic()`이 제거되었습니다.
  - [`relationship.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 매개변수는 이제 새 기본값인 `False`로 유지되어야 합니다. `save-update` 캐스케이드는 더 이상 backref를 따라 캐스케이드되지 않습니다.
  - [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 매개변수는 항상 `True`로 설정되어야 합니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 2.0 스타일 트랜잭션 패턴이 이제 항상 적용됩니다.
  - 로더 옵션은 더 이상 어트리뷰트 이름으로 문자열을 받지 않습니다. 오래전부터 문서화되어 온, 로더 옵션 대상에 `Class.attrname`을 사용하는 방식이 이제 표준입니다.
  - `select([cols])`, `some_table.select()`의 “whereclause” 및 키워드 매개변수를 포함한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 레거시 형식이 제거되었습니다.
  - `append_whereclause()`, `append_order_by()` 등 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 레거시 “인플레이스 변경” 메서드가 제거되었습니다.
  - SQLAlchemy의 아주 초기 릴리스에서 원시 DBAPI 연결 위에 투명한 연결 풀을 제공하는 데 사용되던 매우 오래된 “dbapi_proxy” 모듈을 제거했습니다.

  참고: [#7257](https://www.sqlalchemy.org/trac/ticket/7257)
- **[general] [changed]**

  [`Query.instances()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.instances "sqlalchemy.orm.Query.instances") 메서드는 사용 중단되었습니다. 임의의 결과 집합을 통해 객체를 이터레이션할 수 있다는 이 메서드의 동작 계약은 오래전에 쓸모없어졌으며 더 이상 테스트되지 않습니다. 임의의 문은 :meth`.Select.from_statement[`나 :func:`_](#id3)orm.aliased` 같은 구성 요소를 사용하여 객체를 반환할 수 있습니다.

### platform

- **[platform] [feature]**

  SQLAlchemy C 확장이 Cython으로 작성된 완전히 새로운 구현으로 교체되었습니다. 이전의 C 확장과 마찬가지로 다양한 플랫폼용으로 미리 빌드된 휠 파일을 pypi에서 사용할 수 있으므로, 일반적인 플랫폼에서는 빌드가 문제가 되지 않습니다. 사용자 정의 빌드의 경우 `python setup.py build_ext`가 이전과 같이 동작하며, Cython을 추가로 설치하기만 하면 됩니다. 이제 `pyproject.toml`도 소스의 일부이며, pip를 사용할 때 적절한 빌드 의존성을 설정해 줍니다.

  더 보기

  [C 확장이 이제 Cython으로 이식됨](whatsnew_20.md#change-7256)

  참고: [#7256](https://www.sqlalchemy.org/trac/ticket/7256)
- **[platform] [change]**

  SQLAlchemy의 소스 빌드 및 설치에 이제 완전한 [**PEP 517**](https://peps.python.org/pep-0517/) 지원을 위한 `pyproject.toml` 파일이 포함됩니다.

  더 보기

  [설치가 이제 pep-517을 완전히 지원함](whatsnew_20.md#change-7311)

  참고: [#7311](https://www.sqlalchemy.org/trac/ticket/7311)

### orm

- **[orm] [feature] [sql]**

  RETURNING을 지원하는 모든 내장 방언에 “insertmanyvalues”라는 새 기능을 추가했습니다. 이는 1.4에서 psycopg2 드라이버용으로 처음 도입된 “fast executemany” 기능([psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함](migration_14.md#change-5263) 참고)을 일반화한 것으로, ORM이 RETURNING을 사용하여 새로 생성된 기본 키와 SQL 기본값을 여전히 가져올 수 있으면서도 INSERT 문을 훨씬 효율적인 SQL 구조로 일괄 처리할 수 있게 합니다.

  이 기능은 이제 INSERT에 대해 여러 VALUES 구성과 함께 RETURNING을 지원하는 많은 방언에 적용되며, 여기에는 모든 PostgreSQL 드라이버, SQLite, MariaDB, MS SQL Server가 포함됩니다. 별도로 Oracle 방언도 네이티브 cx_Oracle 또는 OracleDB 기능을 사용하여 같은 능력을 갖추게 되었습니다.

  참고: [#6047](https://www.sqlalchemy.org/trac/ticket/6047)
- **[orm] [feature]**

  새 매개변수 [`AttributeEvents.include_key`](../orm/events.md#sqlalchemy.orm.AttributeEvents.params.include_key "sqlalchemy.orm.AttributeEvents")를 추가했습니다. 이 매개변수는 `__setitem__()`(예: `obj[key] = value`)과 `__delitem__()`(예: `del obj[key]`) 같은 작업에 대해 딕셔너리 또는 리스트의 키를 포함시키며, 이벤트에 따라 새 키워드 매개변수 “key” 또는 “keys”를 사용합니다(예: [`AttributeEvents.append.key`](../orm/events.md#sqlalchemy.orm.AttributeEvents.append.params.key "sqlalchemy.orm.AttributeEvents.append"), [`AttributeEvents.bulk_replace.keys`](../orm/events.md#sqlalchemy.orm.AttributeEvents.bulk_replace.params.keys "sqlalchemy.orm.AttributeEvents.bulk_replace")). 이를 통해 이벤트 핸들러가 작업에 전달된 키를 고려할 수 있으며, 특히 [`MappedCollection`](../orm/collection_api.md#sqlalchemy.orm.MappedCollection "sqlalchemy.orm.MappedCollection")을 사용하는 딕셔너리 작업에서 중요합니다.

  참고: [#8375](https://www.sqlalchemy.org/trac/ticket/8375)
- **[orm] [feature]**

  [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")에서, 그리고 `custom_op` 생성자를 직접 사용할 때 이용할 수 있는 새 매개변수 [`Operators.op.python_impl`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.python_impl "sqlalchemy.sql.expression.Operators.op")을 추가했습니다. 이 매개변수를 사용하면 사용자 정의 SQL 연산자와 함께 Python 내 평가 함수를 제공할 수 있습니다. 이 평가 함수는 연산자 객체의 양쪽 피연산자로 일반 Python 객체가 주어졌을 때 사용되는 구현이 되며, 특히 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](../orm/queryguide/dml.md#orm-expression-update-delete)에 사용되는 `synchronize_session='evaluate'` 옵션과 호환됩니다.

  참고: [#3162](https://www.sqlalchemy.org/trac/ticket/3162)
- **[orm] [feature]**

  [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")(그리고 그 확장인 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession"))에 이제 특정 트랜잭션 메서드가 진행되는 동안 발생하는 예기치 않은 상태 변경을 선제적으로 잡아내는 새로운 상태 추적 기능이 있습니다. 이벤트 훅 등이 작업 안에서 예기치 않은 메서드를 호출할 수 있는 경우처럼 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 스레드 안전하지 않은 방식으로 사용되는 상황이나, asyncio 또는 gevent 같은 다른 동시성 상황에서, 잘못된 접근이 조용히 지나가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 유효하지 않은 상태로 인한 이차적인 실패로 이어지는 대신 그러한 접근이 처음 발생할 때 유용한 메시지를 발생시키기 위한 것입니다.

  더 보기

  [잘못된 동시 접근이나 재진입 접근이 감지되면 Session이 선제적으로 예외를 발생시킴](whatsnew_20.md#change-7433)

  참고: [#7433](https://www.sqlalchemy.org/trac/ticket/7433)
- **[orm] [feature]**

  [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 매핑 구성 요소는 이제 Python `dataclass`와 함께 사용할 때 값의 자동 해석을 지원합니다. `__composite_values__()` 메서드는 dataclass를 검사하여 도출되므로 더 이상 구현할 필요가 없습니다.

  또한 [`composite`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")로 매핑된 클래스는 이제 `<`, `>=` 등의 순서 비교 연산을 지원합니다.

  예제는 [복합 열 타입](../orm/composites.md#mapper-composite)의 새 문서를 참고하세요.
- **[orm] [feature]**

  [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 및 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 로더 옵션에 [`selectinload.recursion_depth`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload.params.recursion_depth "sqlalchemy.orm.selectinload") / [`immediateload.recursion_depth`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload.params.recursion_depth "sqlalchemy.orm.immediateload")라는 매우 실험적인 기능을 추가했습니다. 이 기능을 사용하면 단일 로더 옵션이 자기 참조 관계로 자동 재귀할 수 있습니다. 깊이를 나타내는 정수로 설정하며, -1로 설정하여 더 이상 깊은 수준이 발견되지 않을 때까지 로딩을 계속하도록 지정할 수도 있습니다. [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")와 [`immediateload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload")의 주요 내부 변경 덕분에 이 기능은 컴파일 캐시를 계속 올바르게 사용하고 임의의 재귀를 사용하지도 않으므로, 어떤 깊이 수준이든 지원합니다(다만 그만큼의 쿼리를 내보냅니다). 이는 asyncio를 사용할 때처럼 완전히 즉시 로드되어야 하는 자기 참조 구조에 유용할 수 있습니다.

  로더 옵션이 임의의 길이로(즉 새로운 `recursion_depth` 옵션을 사용하지 않고) 연결되어 있고 관련 객체 로딩에서 과도한 재귀 깊이가 감지되면 경고도 발생합니다. 이 작업은 여전히 막대한 양의 메모리를 사용하고 성능이 극도로 떨어집니다. 이 조건이 감지되면 캐시가 임의의 문으로 넘쳐나지 않도록 보호하기 위해 캐시가 비활성화됩니다.

  참고: [#8126](https://www.sqlalchemy.org/trac/ticket/8126)
- **[orm] [feature]**

  새 매개변수 [`Session.autobegin`](../orm/session_api.md#sqlalchemy.orm.Session.params.autobegin "sqlalchemy.orm.Session")을 추가했습니다. 이 매개변수를 `False`로 설정하면 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 암묵적으로 트랜잭션을 시작하지 않습니다. 작업을 진행하려면 먼저 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 명시적으로 호출해야 하며, 그렇지 않으면 자동으로 시작되었을 작업마다 오류가 발생합니다. 이 옵션을 사용하면 암묵적으로 새 트랜잭션을 시작하지 않는 “안전한” [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 만들 수 있습니다.

  이 변경의 일부로 새 상태 변수 [`origin`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction.origin "sqlalchemy.orm.SessionTransaction.origin")도 추가했습니다. 이벤트 처리 코드가 특정 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 출처를 파악하는 데 유용할 수 있습니다.

  참고: [#6928](https://www.sqlalchemy.org/trac/ticket/6928)
- **[orm] [feature]**

  [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 참조를 담은 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 사용하는 선언적 믹스인은 이 매핑을 위해 더 이상 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr")를 사용할 필요가 없습니다. 열이 선언된 매핑에 적용될 때 [`ForeignKey`](../core/constraints.md#sqlalchemy.schema.ForeignKey "sqlalchemy.schema.ForeignKey") 객체가 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 자체와 함께 복사됩니다.
- **[orm] [usecase]**

  [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 로더 옵션에 [`load_only.raiseload`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only.params.raiseload "sqlalchemy.orm.load_only") 매개변수를 추가하여, 로드되지 않은 어트리뷰트가 지연 로딩 대신 “raise” 동작을 가질 수 있도록 했습니다. 이전에는 [`load_only()`](../orm/queryguide/columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션으로 직접 이를 수행할 방법이 사실상 없었습니다.
- **[orm] [change]**

  명시적 타입 지정을 더 잘 수용하기 위해, 일반적으로 내부에서 생성되지만 메시지나 타입 지정에서 가끔 보이는 일부 ORM 구성 요소의 이름을, 그것을 생성하는 함수의 이름과도 일치하는(대소문자만 다름) 더 간결한 이름으로 변경했습니다. 모든 경우에 이전 이름에 대한 별칭은 당분간 유지됩니다.

  - [`RelationshipProperty`](../orm/internals.md#sqlalchemy.orm.RelationshipProperty "sqlalchemy.orm.RelationshipProperty")는 기본 이름 [`Relationship`](../orm/internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship")의 별칭이 되며, 이전과 같이 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수로 생성합니다
  - [`SynonymProperty`](../orm/internals.md#sqlalchemy.orm.SynonymProperty "sqlalchemy.orm.SynonymProperty")는 기본 이름 [`Synonym`](../orm/internals.md#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym")의 별칭이 되며, 이전과 같이 [`synonym()`](../orm/mapped_attributes.md#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 함수로 생성합니다
  - [`CompositeProperty`](../orm/internals.md#sqlalchemy.orm.CompositeProperty "sqlalchemy.orm.CompositeProperty")는 기본 이름 [`Composite`](../orm/internals.md#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")의 별칭이 되며, 이전과 같이 [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수로 생성합니다
- **[orm] [change]**

  두드러진 ORM 개념인 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")와의 일관성을 위해 딕셔너리 지향 컬렉션인 [`attribute_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection"), [`column_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.column_mapped_collection "sqlalchemy.orm.column_mapped_collection"), [`MappedCollection`](../orm/collection_api.md#sqlalchemy.orm.MappedCollection "sqlalchemy.orm.MappedCollection")의 이름을 [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict"), [`column_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict"), [`KeyFuncDict`](../orm/collection_api.md#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")로 변경했습니다. “mapped”라는 용어와의 혼동을 최소화하기 위해 “dict”라는 표현을 사용합니다. 이전 이름은 제거 일정 없이 무기한 유지됩니다.

  참고: [#8608](https://www.sqlalchemy.org/trac/ticket/8608)
- **[orm] [bug]**

  이제 모든 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 하드 클로즈 이후에 사용되면 일관되게 [`ResourceClosedError`](../core/exceptions.md#sqlalchemy.exc.ResourceClosedError "sqlalchemy.exc.ResourceClosedError")를 발생시킵니다. 여기에는 [`Result.first()`](../core/connections.md#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first")와 [`Result.scalar()`](../core/connections.md#sqlalchemy.engine.Result.scalar "sqlalchemy.engine.Result.scalar")처럼 “단일 행 또는 값”을 반환하는 메서드를 호출한 후 발생하는 “하드 클로즈”도 포함됩니다. 이는 Core 문 실행에서 반환되는 가장 일반적인 결과 객체 클래스, 즉 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 기반 객체에서는 이미 존재하던 동작이므로 새로운 것은 아닙니다. 그러나 이 변경은 2.0 스타일 ORM 쿼리를 사용할 때 반환되는 ORM “필터링” 결과 객체도 제대로 처리하도록 확장되었습니다. 이전에 이 객체들은 빈 결과를 반환하는 “소프트 클로즈” 방식으로 동작하거나, 실제로 “소프트 클로즈”되지 않고 내부 커서에서 계속 값을 산출했습니다.

  이 변경의 일부로 기본 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 클래스에 [`Result.close()`](../core/connections.md#sqlalchemy.engine.Result.close "sqlalchemy.engine.Result.close")를 추가하고 ORM이 사용하는 필터링된 결과 구현에도 이를 구현했습니다. 따라서 `yield_per` 실행 옵션을 사용할 때, 남은 ORM 결과를 가져오기 전에 서버 측 커서를 닫기 위해 내부 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에서 [`CursorResult.close()`](../core/connections.md#sqlalchemy.engine.CursorResult.close "sqlalchemy.engine.CursorResult.close") 메서드를 호출할 수 있습니다. 이 기능 역시 Core 결과 집합에서는 이미 사용할 수 있었지만, 이 변경으로 2.0 스타일 ORM 결과에서도 사용할 수 있게 되었습니다.

  This change is also **backported** to: 1.4.27

  참고: [#7274](https://www.sqlalchemy.org/trac/ticket/7274)
- **[orm] [bug]**

  [`registry.map_declaratively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_declaratively "sqlalchemy.orm.registry.map_declaratively") 메서드가 API 문서에 명시된 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 객체가 아니라 내부 “mapper config” 객체를 반환하던 문제를 수정했습니다.
- **[orm] [bug]**

  더 이르지 않다면 적어도 버전 1.3에서(1.0 이후 어느 시점에) 나타난 성능 회귀를 수정했습니다. 조인된 상속 서브클래스에서 지연된 열, 즉 만료된 비지연 열이 아니라 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")로 명시적으로 매핑된 열을 로드할 때, 로드되지 않은 열이 들어 있는 직접 테이블만 조회하는 “최적화된” 쿼리를 사용하지 않았습니다. 대신 모든 기반 테이블에 대한 JOIN을 내보내는 전체 ORM 쿼리를 실행했는데, 이는 서브클래스의 열만 로드할 때는 필요하지 않습니다.

  참고: [#7463](https://www.sqlalchemy.org/trac/ticket/7463)
- **[orm] [bug]**

  [`Load`](../orm/queryguide/relationships.md#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체와 관련 로더 전략 패턴의 내부를 대부분 다시 작성하여, 이제 문자열이 아닌 어트리뷰트에 바인딩된 경로만 지원된다는 점을 활용했습니다. 이 재작성을 통해 앞으로 로더 전략 시스템의 새로운 사용 사례와 미묘한 문제를 더 간단하게 해결할 수 있기를 기대합니다.

  참고: [#6986](https://www.sqlalchemy.org/trac/ticket/6986)
- **[orm] [bug]**

  ”deferred” / “load_only” 계열의 전략 옵션을 개선했습니다. 하나의 쿼리 안에서 특정 객체가 서로 다른 두 개의 논리적 경로로 로드되는 경우, 옵션 중 적어도 하나에서 채워지도록 구성된 어트리뷰트는 같은 객체의 다른 로드 경로가 이 옵션을 설정하지 않았더라도 모든 경우에 채워집니다. 이전에는 어떤 “경로”가 객체를 먼저 처리했는지에 따라 무작위로 결정되었습니다.

  참고: [#8166](https://www.sqlalchemy.org/trac/ticket/8166)
- **[orm] [bug]**

  조인된 상속 서브클래스에 대해 문이 생성되어 로컬 테이블 열만 갱신하는 ORM 지원 UPDATE에서, 가져오기 동기화에 RETURNING을 사용하는 데이터베이스에 대해 “fetch” 동기화 전략이 올바른 RETURNING 절을 렌더링하지 않던 문제를 수정했습니다. UPDATE FROM 및 DELETE FROM 문에서 RETURNING에 사용하는 전략도 조정했습니다.

  참고: [#8344](https://www.sqlalchemy.org/trac/ticket/8344)
- **[orm] [bug] [asyncio]**

  [`begin`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.begin "sqlalchemy.ext.asyncio.AsyncSession.begin")과 [`begin_nested`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.begin_nested "sqlalchemy.ext.asyncio.AsyncSession.begin_nested")에서 사용되지 않는 `**kw` 인수를 제거했습니다. 이 kw는 사용되지 않으며 실수로 API에 추가된 것으로 보입니다.

  참고: [#7703](https://www.sqlalchemy.org/trac/ticket/7703)
- **[orm] [bug]**

  [`attribute_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection")과 [`column_mapped_collection()`](../orm/collection_api.md#sqlalchemy.orm.column_mapped_collection "sqlalchemy.orm.column_mapped_collection")(이제 [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")와 [`column_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict")로 불림)이 딕셔너리를 채울 때 사용하는 어트리뷰트 접근 방식을 변경했습니다. 이제 딕셔너리 키로 사용할 객체의 데이터 값이 실제로 존재하는지, 어트리뷰트가 실제로 할당된 적이 없어 “None”을 대신 사용하고 있지는 않은지 확인합니다. 객체의 “키” 어트리뷰트가 아직 할당되지 않은 상태에서 backref를 통해 할당할 때 키가 None으로 잘못 채워지는 것을 방지하는 데 사용됩니다.

  여기서의 실패 양상은 일반적으로 데이터베이스에 저장되지 않는 일시적 조건이며, 매개변수가 할당되는 순서에 따라 클래스의 생성자를 통해 쉽게 만들어질 수 있으므로, 이미 많은 애플리케이션에 조용히 지나치고 있는 이 동작이 포함되어 있을 가능성이 매우 높습니다. 이제 이 오류가 발생하는 애플리케이션을 수용하기 위해, 잘못된 backref 할당을 대신 건너뛰게 하는 새 매개변수 [`attribute_keyed_dict.ignore_unpopulated_attribute`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.attribute_keyed_dict")도 [`attribute_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")와 [`column_keyed_dict()`](../orm/collection_api.md#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict") 모두에 추가했습니다.

  참고: [#8372](https://www.sqlalchemy.org/trac/ticket/8372)
- **[orm] [bug]**

  [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase") 선언적 믹스인 클래스에 새 매개변수 [`AbstractConcreteBase.strict_attrs`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase.params.strict_attrs "sqlalchemy.ext.declarative.AbstractConcreteBase")를 추가했습니다. 이 매개변수를 사용하면 전체 계층 구조의 모든 어트리뷰트가 기반 “추상” 클래스에 적용되던 이전 동작 대신, 서브클래스에 있는 어트리뷰트의 범위가 각 어트리뷰트가 선언된 서브클래스로 올바르게 제한됩니다. 그 결과 형제 클래스에만 관련된 쓸모없는 어트리뷰트가 서브클래스에 더 이상 존재하지 않는, 더 깔끔하고 올바른 매핑이 만들어집니다. 이 매개변수의 기본값은 이전 동작을 그대로 두는 False이며, 이는 쿼리에서 이러한 어트리뷰트를 명시적으로 사용하는 기존 코드를 지원하기 위한 것입니다. 새로운 방식으로 마이그레이션하려면 필요에 따라 추상 기반 클래스에 명시적 어트리뷰트를 적용하세요.

  참고: [#8403](https://www.sqlalchemy.org/trac/ticket/8403)
- **[orm] [bug]**

  기본 키 및 “다형성 판별자” 열에 대한 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")의 동작을 수정하여, 이러한 열을 명시적으로든 `defer('*')` 같은 와일드카드를 사용해서든 더 이상 지연할 수 없게 했습니다. 이전에는 와일드카드 지연이 PK/다형성 열을 로드하지 않아 모든 경우에 오류로 이어졌는데, ORM이 객체 식별자를 만들 때 이러한 열에 의존하기 때문입니다. 기본 키 열을 명시적으로 지연하는 동작은 이미 암묵적으로 무시되고 있었으므로 변경되지 않았습니다.

  참고: [#7495](https://www.sqlalchemy.org/trac/ticket/7495)
- **[orm] [bug]**

  [`Mapper.eager_defaults`](../orm/mapping_api.md#sqlalchemy.orm.Mapper.params.eager_defaults "sqlalchemy.orm.Mapper") 매개변수의 동작에 있던 버그를 수정하여, ORM이 행에 대해 INSERT 또는 UPDATE를 내보낼 때 테이블 정의에 클라이언트 측 SQL default 또는 onupdate 표현식만 있어도 RETURNING 또는 SELECT를 사용하는 가져오기 작업이 실행되도록 했습니다. 이전에는 가져오기가 렌더링될 때 클라이언트 측 SQL 표현식도 포함되었음에도, 테이블 DDL의 일부로 설정된 서버 측 기본값이나 서버 측 onupdate 표현식만 이 가져오기를 유발했습니다.

  참고: [#7438](https://www.sqlalchemy.org/trac/ticket/7438)

### engine

- **[engine] [feature]**

  [`DialectEvents.handle_error()`](../core/events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트가 이제 `EngineEvents` 모음에서 [`DialectEvents`](../core/events.md#sqlalchemy.events.DialectEvents "sqlalchemy.events.DialectEvents") 모음으로 이동했으며, 데이터베이스가 살아 있는지 감지하기 위해 연결 끊김 코드를 사용하는 방언의 연결 풀 “pre ping” 이벤트에 이제 참여합니다. 이를 통해 최종 사용자 코드가 “pre ping”의 상태를 변경할 수 있습니다. psycopg2나 대부분의 MySQL 방언처럼 네이티브 “ping” 메서드가 있는 방언은 여기에 포함되지 않습니다.

  참고: [#5648](https://www.sqlalchemy.org/trac/ticket/5648)
- **[engine] [feature]**

  [`ConnectionEvents.set_connection_execution_options()`](../core/events.md#sqlalchemy.events.ConnectionEvents.set_connection_execution_options "sqlalchemy.events.ConnectionEvents.set_connection_execution_options") 및 [`ConnectionEvents.set_engine_execution_options()`](../core/events.md#sqlalchemy.events.ConnectionEvents.set_engine_execution_options "sqlalchemy.events.ConnectionEvents.set_engine_execution_options") 이벤트 훅에서 이제 주어진 옵션 딕셔너리를 제자리에서 수정할 수 있으며, 새 내용은 실제로 적용될 최종 실행 옵션으로 받아들여집니다. 이전에는 딕셔너리의 제자리 수정이 지원되지 않았습니다.
- **[engine] [usecase]**

  [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수를 기반 방언으로 일반화하여, 더 이상 개별 방언에 존재하는지에 의존하지 않습니다. 이 매개변수는 연결 풀이 새 데이터베이스 연결을 생성하는 즉시 모든 연결에 “격리 수준” 설정이 이루어지도록 하며, 이후 이 값은 체크인마다 리셋되지 않고 설정된 상태로 유지됩니다.

  [`create_engine.isolation_level`](../core/engines.md#sqlalchemy.create_engine.params.isolation_level "sqlalchemy.create_engine") 매개변수는 엔진 전체 설정을 위해 [`Engine.execution_options()`](../core/connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")를 통해 [`Engine.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Engine.execution_options.params.isolation_level "sqlalchemy.engine.Engine.execution_options") 매개변수를 사용하는 것과 기능 면에서 본질적으로 동등합니다. 차이점은 전자의 설정은 연결이 생성될 때 격리 수준을 한 번만 할당하고, 후자는 연결을 체크아웃할 때마다 주어진 수준을 설정하고 리셋한다는 것입니다.

  참고: [#6342](https://www.sqlalchemy.org/trac/ticket/6342)
- **[engine] [change]**

  엔진과 방언에 관한 몇 가지 작은 API 변경 사항:

  - [`Dialect.set_isolation_level()`](../core/internals.md#sqlalchemy.engine.Dialect.set_isolation_level "sqlalchemy.engine.Dialect.set_isolation_level"), [`Dialect.get_isolation_level()`](../core/internals.md#sqlalchemy.engine.Dialect.get_isolation_level "sqlalchemy.engine.Dialect.get_isolation_level"), :meth: 방언 메서드에는 항상 원시 DBAPI 연결이 전달됩니다
  - [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스는 더 이상 기반 `Connectable` 슈퍼클래스를 공유하지 않으며, 이 슈퍼클래스는 제거되었습니다.
  - 새 인터페이스 클래스 [`PoolProxiedConnection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")을 추가했습니다. 이는 익숙하지만 비공개 클래스인 [`_ConnectionFairy`](../core/pooling.md#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy") 클래스의 공개 인터페이스입니다.

  참고: [#7122](https://www.sqlalchemy.org/trac/ticket/7122)
- **[engine] [bug] [regression]**

  결과가 완전히 소진되었을 때 [`CursorResult.fetchmany()`](../core/connections.md#sqlalchemy.engine.CursorResult.fetchmany "sqlalchemy.engine.CursorResult.fetchmany") 메서드가 서버 측 커서를 자동으로 닫지 못하던(즉 Core 또는 ORM 지향 결과에서 `stream_results`나 `yield_per`를 사용할 때) 회귀를 수정했습니다.

  This change is also **backported** to: 1.4.27

  참고: [#7274](https://www.sqlalchemy.org/trac/ticket/7274)
- **[engine] [bug]**

  이벤트 핸들러가 예외를 발생시키는 등의 이유로 실제 BEGIN 연산이 실패하면, [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin")을 호출하고 컨텍스트 관리자에 들어갈 때 연결이 닫히지 않던 future [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 문제를 수정했습니다. 이 사용 사례는 future 버전의 엔진에서 테스트되지 않았습니다. Core와 ORM에서 `begin()` 블록을 처리하는 “future” 컨텍스트 관리자는 실제로 컨텍스트 관리자에 들어갈 때까지 “BEGIN” 연산을 실행하지 않는다는 점에 유의하세요. 이는 “BEGIN” 연산을 미리 실행하는 레거시 버전과 다릅니다.

  This change is also **backported** to: 1.4.27

  참고: [#7272](https://www.sqlalchemy.org/trac/ticket/7272)
- **[engine] [bug]**

  [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")은 이제 `pool_size=0`일 때 `max_overflow`를 무시하여 모든 경우에 풀을 올바르게 무제한으로 만듭니다.

  참고: [#8523](https://www.sqlalchemy.org/trac/ticket/8523)
- **[engine] [bug]**

  보안 강화를 위해 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 `str(url)`이 호출될 때 기본적으로 비밀번호를 가립니다. 평문 비밀번호가 포함된 URL 문자열을 얻으려면 [`URL.render_as_string()`](../core/engines.md#sqlalchemy.engine.URL.render_as_string "sqlalchemy.engine.URL.render_as_string")에 [`URL.render_as_string.hide_password`](../core/engines.md#sqlalchemy.engine.URL.render_as_string.params.hide_password "sqlalchemy.engine.URL.render_as_string") 매개변수를 `False`로 전달하여 사용할 수 있습니다. 이 풀 리퀘스트에 기여해 주신 분들께 감사드립니다.

  더 보기

  [str(engine.url)이 기본적으로 비밀번호를 가림](whatsnew_20.md#change-8567)

  참고: [#8567](https://www.sqlalchemy.org/trac/ticket/8567)
- **[engine] [bug]**

  `Inspector.has_table()` 메서드는 이제 주어진 이름의 테이블뿐 아니라 뷰도 일관되게 확인합니다. 이전에는 이 동작이 방언에 따라 달랐으며, PostgreSQL, MySQL/MariaDB, SQLite는 이를 지원하고 Oracle과 SQL Server는 지원하지 않았습니다. 서드파티 방언도 `Inspector.has_table()` 메서드가 주어진 이름의 테이블뿐 아니라 뷰도 검색하도록 해야 합니다.

  참고: [#7161](https://www.sqlalchemy.org/trac/ticket/7161)
- **[engine] [bug]**

  [`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드에서, 단일 인덱스로 [`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns")를 호출하면 일부 경우, 특히 ORM 결과 객체의 경우 마치 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 메서드가 호출된 것처럼 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 아닌 스칼라 객체를 산출할 수 있던 문제를 수정했습니다. SQLAlchemy 1.4에서 이 시나리오는 SQLAlchemy 2.0에서 동작이 변경될 것이라는 경고를 발생시킵니다.

  참고: [#7953](https://www.sqlalchemy.org/trac/ticket/7953)
- **[engine] [bug]**

  [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 같은 [`DefaultGenerator`](../core/defaults.md#sqlalchemy.schema.DefaultGenerator "sqlalchemy.schema.DefaultGenerator") 객체를 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드에 전달하는 것은 사용 중단되었습니다. 이 메서드는 일반 스칼라 값이 아니라 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult") 객체를 반환하는 것으로 타입이 지정되어 있기 때문입니다. 대신 [`Connection.scalar()`](../core/connections.md#sqlalchemy.engine.Connection.scalar "sqlalchemy.engine.Connection.scalar") 메서드를 사용해야 하며, 이 메서드는 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 거치지 않고 기본값 생성 객체에 대한 SELECT를 호출하기에 알맞도록 새로운 내부 코드 경로로 재작업되었습니다.
- **[engine] [removed]**

  이전에 사용 중단된 `case_sensitive` 매개변수를 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 제거했습니다. 이 매개변수는 Core 전용 결과 집합 행에서 문자열 열 이름을 조회하는 데에만 영향을 주었으며 ORM의 동작에는 아무런 영향이 없었습니다. `case_sensitive`가 가리키는 실질적인 동작은 기본값인 `True`로 유지됩니다. 즉 `row._mapping`에서 조회하는 문자열 이름은 다른 Python 매핑과 마찬가지로 대소문자를 구분하여 일치합니다.

  `case_sensitive` 매개변수는 DDL 식별자 이름에 대한 대소문자 구분 제어, 인용, “이름 정규화”(즉 모두 대문자인 단어를 대소문자를 구분하지 않는 것으로 간주하는 데이터베이스를 위한 변환)라는 일반적인 주제와는 전혀 관련이 없었습니다. 이는 여전히 SQLAlchemy의 일반적인 핵심 기능입니다.
- **[engine] [removed]**

  레거시이며 사용 중단된 패키지 `sqlalchemy.databases`를 제거했습니다. 대신 `sqlalchemy.dialects`를 사용하세요.

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)
- **[engine] [deprecations]**

  [`create_engine.implicit_returning`](../core/engines.md#sqlalchemy.create_engine.params.implicit_returning "sqlalchemy.create_engine") 매개변수는 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에서만 사용 중단되었으며, [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에서는 계속 사용할 수 있습니다. 이 매개변수는 원래 SQLAlchemy의 “암묵적 returning” 기능이 처음 개발되었을 때, 그리고 기본으로 활성화되어 있지 않았을 때 이를 활성화하기 위한 것이었습니다. 현대적인 사용에서는 이 매개변수를 비활성화할 이유가 없으며, 성능을 떨어뜨리고 ORM이 최근 삽입된 서버 기본값을 가져오기 어렵게 만들어 혼란을 일으키는 것으로 확인되었습니다. 이 매개변수는 RETURNING을 사용할 수 없게 하는 데이터베이스 수준의 예외적인 경우를 위해 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 계속 사용할 수 있으며, 현재 유일한 예는 INSERT 트리거가 있는 테이블에는 INSERT RETURNING을 사용할 수 없다는 SQL Server의 제한입니다.

  참고: [#6962](https://www.sqlalchemy.org/trac/ticket/6962)

### sql

- **[sql] [feature]**

  > 오랫동안 요청되어 온 대소문자를 구분하지 않는 문자열 연산자 [`ColumnOperators.icontains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains"), [`ColumnOperators.istartswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith"), [`ColumnOperators.iendswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith")를 추가했습니다. 이 연산자들은 대소문자를 구분하지 않는 LIKE 조합을 생성하여(PostgreSQL에서는 ILIKE를, 다른 모든 백엔드에서는 LOWER() 함수를 사용) 기존 LIKE 조합 연산자 [`ColumnOperators.contains()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains"), [`ColumnOperators.startswith()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 등을 보완합니다. 이 새로운 메서드를 꼼꼼하고 완전하게 구현해 주신 Matias Martinez Rebori님께 깊이 감사드립니다.

  참고: [#3482](https://www.sqlalchemy.org/trac/ticket/3482)
- **[sql] [feature]**

  모든 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체의 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 컬렉션에 새 구문을 추가하여 키의 튜플을 `__getitem__()`에 전달할 수 있게 했습니다. 또한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소가 그 결과로 나온 튜플 형태의 컬렉션을 직접 처리하도록 지원하여 `select(table.c['a', 'b', 'c'])` 구문이 가능해졌습니다. 반환되는 하위 컬렉션은 그 자체가 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")이며, 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 등에서도 직접 사용할 수 있습니다.

  더 보기

  [COLUMNS 절과 FROM 절 설정하기](../tutorial/data_select.md#tutorial-selecting-columns)

  참고: [#8285](https://www.sqlalchemy.org/trac/ticket/8285)
- **[sql] [feature]**

  PostgreSQL 방언에서 일반화되어 이제 핵심 타입이 된, 백엔드에 구애받지 않는 새로운 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입을 추가했으며, PostgreSQL 방언에서 [`UUID`](../core/type_basics.md#sqlalchemy.types.UUID "sqlalchemy.types.UUID")도 옮겨 왔습니다. SQL Server [`UNIQUEIDENTIFIER`](../dialects/mssql.md#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 데이터 타입도 UUID를 처리하는 데이터 타입이 되었습니다. 이 작업을 도와주신 Trevor Gross님께 감사드립니다.

  참고: [#7212](https://www.sqlalchemy.org/trac/ticket/7212)
- **[sql] [feature]**

  double/double precision과 일반 “double” 데이터 타입을 명시적으로 사용할 수 있도록 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double"), [`DOUBLE`](../core/type_basics.md#sqlalchemy.types.DOUBLE "sqlalchemy.types.DOUBLE"), [`DOUBLE_PRECISION`](../core/type_basics.md#sqlalchemy.types.DOUBLE_PRECISION "sqlalchemy.types.DOUBLE_PRECISION") 데이터 타입을 기본 `sqlalchemy.` 모듈 네임스페이스에 추가했습니다. 백엔드에 따라 필요한 대로 DOUBLE/DOUBLE PRECISION/FLOAT로 해석되는 일반적인 지원이 필요하면 [`Double`](../core/type_basics.md#sqlalchemy.types.Double "sqlalchemy.types.Double")을 사용하세요.

  참고: [#5465](https://www.sqlalchemy.org/trac/ticket/5465)
- **[sql] [usecase]**

  [`Insert`](../core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 구성 요소의 컴파일 방식을 변경했습니다. 명시적 NULL이 전달되어도 자동 증가 값을 생성하는 것으로 알려진 특정 백엔드에서 단일 행 INSERT 문을 실행할 때, “자동 증가 기본 키” 열 값이 매개변수 집합에 있거나 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드 안에 일반 바인딩 값으로 있더라도 `cursor.lastrowid` 또는 RETURNING을 통해 값을 가져옵니다. 이는 별도의 매개변수 집합과 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values")라는 두 사용 사례 모두에 대해 1.3 시리즈에 있던 동작을 복원합니다. 1.4에서는 매개변수 집합의 동작이 의도치 않게 바뀌어 더 이상 이렇게 하지 않았지만, [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드는 1.4.21까지 여전히 자동 증가 값을 가져왔습니다. 이 버전에서 [#6770](https://www.sqlalchemy.org/trac/ticket/6770)이 동작을 또다시 의도치 않게 변경했는데, 이 사용 사례가 테스트로 다루어진 적이 없었기 때문입니다.

  이제 이 동작은 SQLite, MySQL, MariaDB 같은 데이터베이스가 명시적 NULL 기본 키 값을 무시하고 그럼에도 자동 증가 생성기를 호출하는 경우에 맞게 “작동하는” 것으로 정의됩니다.

  참고: [#7998](https://www.sqlalchemy.org/trac/ticket/7998)
- **[sql] [usecase]**

  PostgreSQL, MySQL, MariaDB, MSSQL, Oracle 방언이 제공하는 SQL 컴파일러에서 `literal_binds`를 사용할 때 수정된 ISO-8601 렌더링(즉 T를 공백으로 변환한 ISO-8601)을 추가했습니다. Oracle의 경우 ISO 형식을 적절한 TO_DATE() 함수 호출로 감쌉니다. 이전에는 방언별 컴파일에 이 렌더링이 구현되어 있지 않았습니다.

  더 보기

  [DATE, TIME, DATETIME 데이터 타입이 이제 모든 백엔드에서 리터럴 렌더링을 지원함](whatsnew_20.md#change-5052)

  참고: [#5052](https://www.sqlalchemy.org/trac/ticket/5052)
- **[sql] [usecase]**

  [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte")에 새 매개변수 [`HasCTE.add_cte.nest_here`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte.params.nest_here "sqlalchemy.sql.expression.HasCTE.add_cte")를 추가했습니다. 이 매개변수는 주어진 [`CTE`](../core/selectable.md#sqlalchemy.sql.expression.CTE "sqlalchemy.sql.expression.CTE")를 부모 문의 수준에 “중첩”합니다. [`HasCTE.cte.nesting`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.cte.params.nesting "sqlalchemy.sql.expression.HasCTE.cte") 매개변수를 사용하는 것과 동등하지만, CTE의 명시적 수준과 함께 중첩 어트리뷰트를 동시에 설정할 수 있으므로 일부 시나리오에서는 더 직관적일 수 있습니다.

  [`HasCTE.add_cte()`](../core/selectable.md#sqlalchemy.sql.expression.HasCTE.add_cte "sqlalchemy.sql.expression.HasCTE.add_cte") 메서드는 여러 CTE 객체도 받습니다.

  참고: [#7759](https://www.sqlalchemy.org/trac/ticket/7759)
- **[sql] [bug]**

  [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드를 사용할 때 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 설정되는 FROM 절은 이제 렌더링된 SELECT의 FROM 절에서 가장 먼저 렌더링됩니다. 이로써 해당 절이 쿼리의 다른 부분에서도 언급되는지에 영향을 받지 않고 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from") 메서드 자체에 전달된 절의 순서가 유지됩니다. 열 절이나 WHERE 절 같은 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 다른 요소도 FROM 절을 생성하는 경우, 이들이 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")에도 명시적으로 전달되지 않았다면 [`Select.select_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.select_from "sqlalchemy.sql.expression.Select.select_from")이 전달한 절 뒤에 렌더링됩니다. 이 개선은 특정 데이터베이스가 FROM 절의 특정 순서를 기반으로 바람직한 쿼리 계획을 생성하는 경우에 유용하며, FROM 절의 순서를 완전히 제어할 수 있게 해 줍니다.

  참고: [#7888](https://www.sqlalchemy.org/trac/ticket/7888)
- **[sql] [bug]**

  네이티브가 아닌 열거형 타입에 대해 `VARCHAR` 열의 길이를 설정하는 [`Enum.length`](../core/type_basics.md#sqlalchemy.types.Enum.params.length "sqlalchemy.types.Enum") 매개변수가 이제 `VARCHAR` 데이터 타입의 DDL을 내보낼 때 무조건 사용됩니다. 여기에는 `VARCHAR`를 계속 사용하는 대상 백엔드에 대해 [`Enum.native_enum`](../core/type_basics.md#sqlalchemy.types.Enum.params.native_enum "sqlalchemy.types.Enum") 매개변수가 `True`로 설정된 경우도 포함됩니다. 이전에는 이 경우 매개변수가 잘못 무시되었습니다. 이전에 이 경우에 발생하던 경고는 이제 제거되었습니다.

  참고: [#7791](https://www.sqlalchemy.org/trac/ticket/7791)
- **[sql] [bug]**

  `literal(25)` 같은 표현식에서 일어나는 Python 정수에 대한 인플레이스 타입 감지가 이제 Python의 큰 정수를 수용하기 위해 값 기반 조정도 적용합니다. 이때 결정되는 데이터 타입은 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")가 아닌 [`BigInteger`](../core/type_basics.md#sqlalchemy.types.BigInteger "sqlalchemy.types.BigInteger")입니다. 이는 드라이버에 암묵적 타입 정보를 보내면서 숫자 크기에도 민감한 asyncpg 같은 방언을 수용합니다.

  참고: [#7909](https://www.sqlalchemy.org/trac/ticket/7909)
- **[sql] [bug]**

  [`CreateSequence`](../core/ddl.md#sqlalchemy.schema.CreateSequence "sqlalchemy.schema.CreateSequence"), [`DropSequence`](../core/ddl.md#sqlalchemy.schema.DropSequence "sqlalchemy.schema.DropSequence"), [`CreateIndex`](../core/ddl.md#sqlalchemy.schema.CreateIndex "sqlalchemy.schema.CreateIndex"), [`DropIndex`](../core/ddl.md#sqlalchemy.schema.DropIndex "sqlalchemy.schema.DropIndex") 등을 포함한 모든 “Create” / “Drop” 구성 요소에 `if_exists` 및 `if_not_exists` 매개변수를 추가하여 일반적인 “IF EXISTS” / “IF NOT EXISTS” 구문을 DDL 안에 렌더링할 수 있게 했습니다. Jesse Bakker님이 풀 리퀘스트를 제공했습니다.

  참고: [#7354](https://www.sqlalchemy.org/trac/ticket/7354)
- **[sql] [bug]**

  SQL 이항 표현식의 구성을 개선하여, 높은 메모리 사용과 과도한 재귀 깊이를 피하기 위한 특별한 단계 없이도 같은 결합 연산자에 대한 매우 긴 표현식을 사용할 수 있게 했습니다. 특정 이항 연산 `A op B`를 이제 다른 요소 `op C`와 결합할 수 있으며, 결과 구조는 표현과 SQL 컴파일에 재귀가 필요하지 않도록 “평탄화”됩니다.

  이 변경의 효과 중 하나는 SQL 함수를 사용하는 문자열 연결 표현식이 “평평하게” 나온다는 것입니다. 예를 들어 MySQL은 이제 `concat(concat('x', 'y'), 'z')`처럼 요소가 두 개인 함수를 중첩하는 대신 `` concat('x', 'y', 'z', ...)` ``을 렌더링합니다. 문자열 연결 연산자를 재정의하는 서드파티 방언은 기존의 `def visit_concat_op_binary()` 메서드와 함께 새 메서드 `def visit_concat_op_expression_clauselist()`를 구현해야 합니다.

  참고: [#7744](https://www.sqlalchemy.org/trac/ticket/7744)
- **[sql] [bug]**

  ”/” 및 “//” 연산자를 사용하는 “truediv” 및 “floordiv”에 대한 완전한 지원을 구현했습니다. [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")를 사용하는 두 표현식 사이의 “truediv” 연산은 이제 결과를 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric")으로 간주하며, 방언 수준의 컴파일은 truediv가 이루어지도록 방언별로 오른쪽 피연산자를 숫자 타입으로 캐스팅합니다. floordiv의 경우, 기본적으로 floordiv를 수행하지 않는 데이터베이스(MySQL, Oracle)에 대한 변환도 추가했으며, 이 경우와 오른쪽 피연산자가 정수가 아닌 경우(PostgreSQL 등에 필요)에는 `FLOOR()` 함수가 렌더링됩니다.

  이 변경은 서로 다른 백엔드에서 나눗셈 연산자의 동작이 일관되지 않던 문제를 해결하고, Oracle에서 부적절한 outputtypehandler로 인해 정수 나눗셈의 결과를 가져오지 못하던 문제도 수정합니다.

  더 보기

  [Python 나눗셈 연산자가 모든 백엔드에서 실수 나눗셈을 수행함. 내림 나눗셈 추가](whatsnew_20.md#change-4926)

  참고: [#4926](https://www.sqlalchemy.org/trac/ticket/4926)
- **[sql] [bug]**

  컴파일러에 조회 단계를 추가했습니다. 이 단계는 여러 스키마에서 같은 이름을 공유할 수 있으며 그중 하나의 스키마가 암묵적 “기본” 스키마인, 테이블인 모든 FROM 절을 추적합니다. 이 경우 스키마 한정 없이 그 이름을 참조할 때의 테이블 이름은 두 개(또는 그 이상)의 이름을 구별하기 위해 컴파일러 수준에서 익명 별칭 이름으로 렌더링됩니다. 서버에서 감지한 “기본 스키마 이름” 값으로 평소에는 한정되지 않는 이름을 스키마로 한정하는 방식도 고려했지만, 이 방식은 Oracle에는 적용되지 않고 SQL Server에서도 받아들여지지 않으며, PostgreSQL 검색 경로에 여러 항목이 있는 경우에도 작동하지 않습니다. 여기서 해결된 이름 충돌 문제는 적어도 Oracle, PostgreSQL, SQL Server, MySQL, MariaDB에 영향을 주는 것으로 확인되었습니다.

  참고: [#7471](https://www.sqlalchemy.org/trac/ticket/7471)
- **[sql] [bug]**

  주로 [`literal()`](../core/sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal")을 사용할 때처럼 값의 타입으로부터 SQL 타입이 결정되는 Python 문자열 값에 대해, Python `str.isascii()`로 검사하여 “ascii 전용”인 문자열 값에는 이제 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입 대신 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 타입을 적용합니다. 문자열이 `isascii()`가 아니면 이전에 모든 문자열 감지에 사용되던 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입이 대신 바인딩됩니다. 이 동작은 **``literal()``이나 기존 데이터 타입이 없는 다른 컨텍스트를 사용할 때의 인플레이스 데이터 타입 감지에만 적용됩니다**. 비교 대상인 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 타입이 항상 우선하는 일반적인 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 비교 연산에서는 보통 해당하지 않습니다.

  [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입의 사용은 SQL Server 같은 백엔드에서 리터럴 문자열의 형식을 결정할 수 있습니다. 여기서 리터럴 값(즉 `literal_binds` 사용)은 `'value'` 대신 `N'<value>'`로 렌더링됩니다. 일반적인 바인딩 값 처리에서도 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 데이터 타입은 값을 DBAPI에 전달하는 데 영향을 줄 수 있습니다. 역시 SQL Server의 경우, pyodbc 드라이버는 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")과 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")를 다르게 처리하는 [setinputsizes 모드](../dialects/mssql.md#mssql-pyodbc-setinputsizes)의 사용을 지원합니다.

  참고: [#7551](https://www.sqlalchemy.org/trac/ticket/7551)
- **[sql] [bug]**

  [`array_agg`](../core/functions.md#sqlalchemy.sql.functions.array_agg "sqlalchemy.sql.functions.array_agg")는 이제 배열 차원을 1로 설정합니다. 다중 배열의 값으로 `None` 값을 받아들이도록 [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 처리를 개선했습니다.

  참고: [#7083](https://www.sqlalchemy.org/trac/ticket/7083)

### schema

- **[schema] [feature]**

  [`ExecutableDDLElement`](../core/ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 클래스(`DDLElement`에서 이름 변경)가 구현하는 “조건부 DDL” 시스템을 확장하여 [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint") 등의 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 구성 요소에서 직접 사용할 수 있게 했습니다. 이로써 이러한 요소를 생성하는 조건부 로직이 기본 DDL 내보내기 과정에 포함됩니다. 이 시스템은 모든 스키마 관리 시스템에서 조건부 DDL 요소를 지원하도록 Alembic의 향후 릴리스에도 수용될 수 있습니다.

  더 보기

  [제약 조건과 인덱스를 위한 새로운 조건부 DDL](whatsnew_20.md#ticket-7631)

  참고: [#7631](https://www.sqlalchemy.org/trac/ticket/7631)
- **[schema] [usecase]**

  [`DropConstraint`](../core/ddl.md#sqlalchemy.schema.DropConstraint "sqlalchemy.schema.DropConstraint") 구성 요소에 [`DropConstraint.if_exists`](../core/ddl.md#sqlalchemy.schema.DropConstraint.params.if_exists "sqlalchemy.schema.DropConstraint") 매개변수를 추가했습니다. 이 매개변수를 사용하면 DROP 문에 “IF EXISTS” DDL이 추가됩니다. 모든 데이터베이스가 이 구문을 받아들이는 것은 아니며, 단일 DDL 문의 범위 안에는 비슷하게 호환되는 대안이 없으므로 이를 지원하지 않는 데이터베이스에서는 작업이 실패합니다. Mike Fiedler님이 풀 리퀘스트를 제공했습니다.

  참고: [#8141](https://www.sqlalchemy.org/trac/ticket/8141)
- **[schema] [usecase]**

  별개의 CREATE 또는 DROP 단계를 포함하는 모든 [`SchemaItem`](../core/metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에 대해, 해당 단계가 별개의 SQL 문으로 호출될 때 동작하는 DDL 이벤트 훅 [`DDLEvents.before_create()`](../core/events.md#sqlalchemy.events.DDLEvents.before_create "sqlalchemy.events.DDLEvents.before_create"), [`DDLEvents.after_create()`](../core/events.md#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create"), [`DDLEvents.before_drop()`](../core/events.md#sqlalchemy.events.DDLEvents.before_drop "sqlalchemy.events.DDLEvents.before_drop"), [`DDLEvents.after_drop()`](../core/events.md#sqlalchemy.events.DDLEvents.after_drop "sqlalchemy.events.DDLEvents.after_drop")을 구현했습니다. 여기에는 [`ForeignKeyConstraint`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), [`Index`](../core/constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index")와 PostgreSQL의 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")이 포함됩니다.

  참고: [#8394](https://www.sqlalchemy.org/trac/ticket/8394)
- **[schema] [performance]**

  스키마 리플렉션 API를 재설계하여, 참여하는 방언이 고성능 배치 쿼리를 활용해 한 자릿수 이상 적은 쿼리로 많은 테이블의 스키마를 한 번에 리플렉션할 수 있게 했습니다. 새로운 성능 기능은 우선 PostgreSQL 및 Oracle 백엔드를 대상으로 하며, 시스템 카탈로그 테이블에 대한 SELECT 쿼리를 사용하여 테이블을 리플렉션하는 모든 방언에 적용될 수 있습니다. 이 변경에는 [`Inspector`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체에 대한 새로운 API 기능과 동작 개선도 포함됩니다. [`Inspector.has_table()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_table "sqlalchemy.engine.reflection.Inspector.has_table"), [`Inspector.get_table_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_table_names "sqlalchemy.engine.reflection.Inspector.get_table_names") 같은 메서드의 일관되고 캐시되는 동작과 새 메서드 [`Inspector.has_schema()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_schema "sqlalchemy.engine.reflection.Inspector.has_schema") 및 [`Inspector.has_index()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.has_index "sqlalchemy.engine.reflection.Inspector.has_index")가 여기에 해당합니다.

  더 보기

  [데이터베이스 리플렉션의 주요 아키텍처, 성능, API 개선](whatsnew_20.md#change-4379) - 전체 배경

  참고: [#4379](https://www.sqlalchemy.org/trac/ticket/4379)
- **[schema] [bug]**

  [`Table.include_columns`](../core/metadata.md#sqlalchemy.schema.Table.params.include_columns "sqlalchemy.schema.Table") 매개변수를 사용하여 열을 제외했는데 그 열이 인덱스 또는 유일성 제약 조건의 일부로 발견될 때, 해당 제약 조건의 리플렉션과 관련하여 발생하던 경고를 제거했습니다. [`Table.include_columns`](../core/metadata.md#sqlalchemy.schema.Table.params.include_columns "sqlalchemy.schema.Table") 매개변수를 사용하면 결과 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 구성 요소에 생략된 열에 의존하는 제약 조건이 포함되지 않을 것으로 예상해야 합니다. 이 변경은 생략된 열에 의존하는 외래 키 제약 조건과 함께 사용할 때의 [`Table.include_columns`](../core/metadata.md#sqlalchemy.schema.Table.params.include_columns "sqlalchemy.schema.Table")를 고친 [#8100](https://www.sqlalchemy.org/trac/ticket/8100)에 대응하여 이루어졌으며, 그 과정에서 이러한 제약 조건의 생략이 당연히 예상되는 동작이라는 점이 분명해졌습니다.

  참고: [#8102](https://www.sqlalchemy.org/trac/ticket/8102)
- **[schema] [postgresql]**

  [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 객체의 주석에 대한 지원을 DDL과 리플렉션을 포함하여 추가했습니다. 이 필드는 기반 [`Constraint`](../core/constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint") 클래스와 해당 생성자에 추가되었지만, 현재 이 기능을 지원하는 내장 백엔드는 PostgreSQL뿐입니다. [`ForeignKeyConstraint.comment`](../core/constraints.md#sqlalchemy.schema.ForeignKeyConstraint.params.comment "sqlalchemy.schema.ForeignKeyConstraint"), [`UniqueConstraint.comment`](../core/constraints.md#sqlalchemy.schema.UniqueConstraint.params.comment "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint.comment`](../core/constraints.md#sqlalchemy.schema.CheckConstraint.params.comment "sqlalchemy.schema.CheckConstraint") 같은 매개변수를 참고하세요.

  참고: [#5677](https://www.sqlalchemy.org/trac/ticket/5677)
- **[schema] [mariadb] [mysql]**

  MySQL 및 MariaDB의 리플렉션된 옵션에 파티셔닝 및 샘플 페이지에 대한 지원을 추가했습니다. 옵션은 테이블 방언 옵션 딕셔너리에 저장되므로, 다음 키워드에는 백엔드에 따라 `mysql_` 또는 `mariadb_` 접두사를 붙여야 합니다. 지원되는 옵션은 다음과 같습니다.

  - `stats_sample_pages`
  - `partition_by`
  - `partitions`
  - `subpartition_by`

  이 옵션들은 데이터베이스에서 테이블을 로드할 때도 리플렉션되며 테이블의 [`Table.dialect_options`](../core/metadata.md#sqlalchemy.schema.Table.dialect_options "sqlalchemy.schema.Table.dialect_options")를 채웁니다. Ramon Will님이 풀 리퀘스트를 제공했습니다.

  참고: [#4038](https://www.sqlalchemy.org/trac/ticket/4038)

### typing

- **[typing] [improvement]**

  [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant") 메서드는 이제 원본 [`TypeEngine`](../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를, 사실상 제거된 `Variant` 클래스로 감싸는 대신 그 복사본을 반환합니다(임포트 심볼은 이 심볼을 검사할 수 있는 코드와의 하위 호환성을 위해 남아 있습니다). 이전 방식도 Python 내 동작을 유지했지만, 원본 타입을 유지하면 타입 검사와 디버깅이 더 명확해집니다.

  [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")는 호출당 여러 방언 이름도 받습니다. 이는 특히 `"mysql", "mariadb"` 같은 관련 백엔드 이름에 유용합니다.

  더 보기

  [“with_variant()”가 타입을 변경하는 대신 원래 TypeEngine을 복제함](whatsnew_20.md#change-6980)

  참고: [#6980](https://www.sqlalchemy.org/trac/ticket/6980)

### postgresql

- **[postgresql] [feature]**

  새로운 PostgreSQL [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN") 데이터 타입을 추가했습니다. 이 타입은 PostgreSQL [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")과 같은 CREATE TYPE / DROP TYPE 동작을 따릅니다. 이 작업에 힘써 주신 David Baumgold님께 깊이 감사드립니다.

  더 보기

  [`DOMAIN`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.DOMAIN "sqlalchemy.dialects.postgresql.DOMAIN")

  참고: [#7316](https://www.sqlalchemy.org/trac/ticket/7316)
- **[postgresql] [usecase] [asyncpg]**

  asyncpg를 사용할 때 이 데이터 타입들의 JSON/JSONB 코덱을 등록하는 필수 작업을 처리하는, 재정의 가능한 메서드 `PGDialect_asyncpg.setup_asyncpg_json_codec`과 `PGDialect_asyncpg.setup_asyncpg_jsonb_codec`을 추가했습니다. 이 변경은 특정 코덱의 설정 방법을 변경하거나 비활성화해야 하는 서드파티 방언을 지원하기 위해, 해당 작업을 재정의 가능한 개별 메서드로 분리한 것입니다.

  This change is also **backported** to: 1.4.27

  참고: [#7284](https://www.sqlalchemy.org/trac/ticket/7284)
- **[postgresql] [usecase]**

  [`ARRAY`](../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 및 [`ARRAY`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 데이터 타입에 대한 리터럴 타입 렌더링을 추가했습니다. 일반적인 문자열화는 대괄호를 사용하여 렌더링하고(예: `[1, 2, 3]`) PostgreSQL 전용은 ARRAY 리터럴을 사용합니다(예: `ARRAY[1, 2, 3]`). 다차원과 인용도 고려됩니다.

  참고: [#8138](https://www.sqlalchemy.org/trac/ticket/8138)
- **[postgresql] [usecase]**

  PostgreSQL 14에서 도입된 PostgreSQL 다중 범위 타입에 대한 지원을 추가합니다. PostgreSQL 범위와 다중 범위에 대한 지원은 이제 psycopg3, psycopg2, asyncpg 백엔드로 일반화되었으며 추가 방언을 지원할 여지도 있습니다. 이전에 사용되던 psycopg2 객체와 생성자가 호환되고 백엔드에 구애받지 않는 [`Range`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.Range "sqlalchemy.dialects.postgresql.Range") 데이터 객체를 사용합니다. 사용 패턴은 새 문서를 참고하세요.

  또한 범위 타입 처리가 개선되어 타입 캐스트를 자동으로 렌더링합니다. 따라서 데이터베이스에 아무런 컨텍스트도 제공하지 않는 문의 인플레이스 왕복에서, 데이터베이스가 원하는 타입을 알도록 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 구성 요소를 명시할 필요가 없습니다([#8540](https://www.sqlalchemy.org/trac/ticket/8540)에서 논의).

  새 데이터 타입과 psycopg 지원을 구현하고 테스트한 풀 리퀘스트를 제공해 주신 @zeeeeeb님께 깊이 감사드립니다.

  더 보기

  [PostgreSQL 백엔드의 새로운 RANGE / MULTIRANGE 지원 및 변경 사항](whatsnew_20.md#change-7156)

  [범위 및 다중 범위 타입](../dialects/postgresql.md#postgresql-ranges)

  참고: [#7156](https://www.sqlalchemy.org/trac/ticket/7156), [#8540](https://www.sqlalchemy.org/trac/ticket/8540)
- **[postgresql] [usecase]**

  psycopg, asyncpg, pg8000에 대해 [`create_engine.pool_pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")을 구성할 때 내보내는 “ping” 쿼리가(psycopg2는 제외) `SELECT 1` 대신 빈 쿼리(`;`)로 변경되었습니다. 또한 asyncpg 드라이버의 경우 이 쿼리에 준비된 문(prepared statement)을 불필요하게 사용하던 문제를 수정했습니다. ping을 내보낼 때 PostgreSQL이 쿼리 계획을 생성할 필요를 없애기 위한 것입니다. 이 작업은 현재 `psycopg2` 드라이버에서 지원되지 않으며, 이 드라이버는 계속 `SELECT 1`을 사용합니다.

  참고: [#8491](https://www.sqlalchemy.org/trac/ticket/8491)
- **[postgresql] [change]**

  SQLAlchemy는 이제 PostgreSQL 버전 9 이상을 요구합니다. 이전 버전도 일부 제한된 사용 사례에서는 여전히 작동할 수 있습니다.
- **[postgresql] [change] [mssql]**

  이전에는 PostgreSQL 방언 전용이었지만 이제 (백엔드에 구애받지 않는 새로운 [`Uuid`](../core/type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 데이터 타입과 함께) Core용으로 일반화된 [`UUID`](../core/type_basics.md#sqlalchemy.types.UUID "sqlalchemy.types.UUID")의 [`UUID.as_uuid`](../core/type_basics.md#sqlalchemy.types.UUID.params.as_uuid "sqlalchemy.types.UUID") 매개변수는 이제 기본값이 `True`입니다. 이는 이 데이터 타입이 기본적으로 Python `UUID` 객체를 받아들임을 나타냅니다. 또한 SQL Server [`UNIQUEIDENTIFIER`](../dialects/mssql.md#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 데이터 타입이 UUID를 받는 타입으로 전환되었습니다. 문자열 값으로 [`UNIQUEIDENTIFIER`](../dialects/mssql.md#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER")를 사용하는 레거시 코드의 경우 [`UNIQUEIDENTIFIER.as_uuid`](../dialects/mssql.md#sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER.params.as_uuid "sqlalchemy.dialects.mssql.UNIQUEIDENTIFIER") 매개변수를 `False`로 설정하세요.

  참고: [#7225](https://www.sqlalchemy.org/trac/ticket/7225)
- **[postgresql] [change]**

  PostgreSQL 전용 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM") 데이터 타입의 [`ENUM.name`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM.params.name "sqlalchemy.dialects.postgresql.ENUM") 매개변수는 이제 필수 키워드 인수입니다. “name”이 없으면 SQL/DDL 렌더링 시점에 오류가 발생하므로, [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")을 사용하려면 어차피 “name”이 필요합니다.
- **[postgresql] [change]**

  psycopg3 방언과 확장된 “fast insertmany” 지원을 비롯한 새로운 PostgreSQL 기능을 지원하기 위해, 바인드 매개변수의 타입 정보를 PostgreSQL 데이터베이스에 전달하는 시스템을 SQL 컴파일러가 내보내는 인라인 캐스트를 사용하도록 재설계했으며, 이제 모든 PostgreSQL 방언에 적용됩니다. 이는 사용 중인 DBAPI가 이러한 캐스트를 직접 렌더링하는 데 의존하던 이전 방식과 대조됩니다. 이전 방식에서 pg8000과 조정된 asyncpg 드라이버 같은 경우에는 pep-249 `setinputsizes()` 메서드를 사용했고, psycopg2 드라이버의 경우에는 ARRAY에 대한 몇 가지 특별한 예외를 제외하고 대부분 드라이버 자체에 의존했습니다.

  새로운 방식에서는 이제 모든 PostgreSQL 방언이 컴파일러 안에서 PostgreSQL 이중 콜론 스타일을 사용하여 필요에 따라 이러한 캐스트를 렌더링하며, PostgreSQL 방언에서 `setinputsizes()`의 사용은 제거되었습니다. 이는 어차피 일반적으로 이러한 DBAPI의 일부가 아니었기 때문입니다(SQLAlchemy 개발자의 요청으로 이 메서드를 추가한 pg8000만이 유일한 예외입니다).

  이 방식의 장점은 다음과 같습니다. 실행 시점에 컴파일된 문을 두 번째로 훑을 필요가 없으므로 문별 성능이 좋아지고, 이제 타입 정보를 적용하는 일관된 시스템이 하나 있으므로 모든 DBAPI에 대한 지원이 향상됩니다. 또한 컴파일된 문의 문자열 출력과 SQL 로깅 출력에서 문에 존재하는 이러한 캐스트가 직접 표시되므로 투명성이 개선됩니다. 이전에는 문이 로깅된 뒤에 캐스트가 일어났으므로 로깅 출력에 보이지 않았습니다.
- **[postgresql] [bug]**

  `Operators.match()` 연산자는 이제 PostgreSQL 전문 검색에 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 이 변경의 근거는 다른 데이터베이스 백엔드의 match와 상호 호환성을 높이는 것입니다. 모든 PostgreSQL 전문 검색 함수에 대한 완전한 지원은 [`Operators.bool_op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")(불리언 연산자를 위한 [`Operators.op()`](../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")의 개선된 버전)와 함께 [`func`](../core/sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")를 사용하여 계속 이용할 수 있습니다.

  더 보기

  [PostgreSQL의 match() 연산자가 to_tsquery() 대신 plainto_tsquery()를 사용함](whatsnew_20.md#change-7086)

  참고: [#7086](https://www.sqlalchemy.org/trac/ticket/7086)
- **[postgresql] [removed]**

  사용 중단된 여러 드라이버에 대한 지원을 제거했습니다.

  > - PostgreSQL용 pypostgresql. <https://github.com/PyGreSQL> 에서 외부 드라이버로 사용할 수 있습니다
  > - PostgreSQL용 pygresql.

  지원되는 드라이버 중 하나로 전환하거나 같은 드라이버의 외부 버전으로 전환하세요.

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)
- **[postgresql] [dialect]**

  동기 및 비동기 실행을 모두 지원하는 `psycopg` 방언에 대한 지원을 추가했습니다. 이 방언은 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 엔진 생성 함수 모두에서 `postgresql+psycopg` 이름으로 사용할 수 있습니다.

  더 보기

  [psycopg 3(일명 “psycopg”) 방언 지원](whatsnew_20.md#ticket-6842)

  [psycopg](../dialects/postgresql.md#postgresql-psycopg)

  참고: [#6842](https://www.sqlalchemy.org/trac/ticket/6842)
- **[postgresql] [psycopg2]**

  psycopg2 방언을 갱신하여 2단계 트랜잭션을 실행할 때 DBAPI 인터페이스를 사용하도록 했습니다. 이전에는 이러한 종류의 트랜잭션을 처리하기 위해 SQL 명령을 실행했습니다.

  참고: [#7238](https://www.sqlalchemy.org/trac/ticket/7238)
- **[postgresql] [schema]**

  캐스트 표현식에 사용할 수 있는 [`JSONPATH`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONPATH "sqlalchemy.dialects.postgresql.JSONPATH") 타입을 도입했습니다. 이는 `jsonpath`를 입력으로 받는 `jsonb_path_exists`나 `jsonb_path_match` 같은 함수를 사용할 때 일부 PostgreSQL 방언에서 필요합니다.

  더 보기

  [JSON 타입](../dialects/postgresql.md#postgresql-json-types) - PostgreSQL JSON 타입.

  참고: [#8216](https://www.sqlalchemy.org/trac/ticket/8216)
- **[postgresql] [reflection]**

  PostgreSQL 방언은 이제 표현식 기반 인덱스의 리플렉션을 지원합니다. 이 리플렉션은 `Inspector.get_indexes()`를 사용할 때와 [`Table.autoload_with`](../core/metadata.md#sqlalchemy.schema.Table.params.autoload_with "sqlalchemy.schema.Table")를 사용하여 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 리플렉션할 때 모두 지원됩니다. 이 티켓을 도와주신 immerrr님과 Aidan Kane님께 감사드립니다.

  참고: [#7442](https://www.sqlalchemy.org/trac/ticket/7442)

### mysql

- **[mysql] [usecase] [mariadb]**

  `ROLLUP` 함수는 이제 MySql과 MariaDB에서 `WITH ROLLUP`을 올바르게 렌더링하여 이러한 백엔드에서 group by rollup을 사용할 수 있게 합니다.

  참고: [#8503](https://www.sqlalchemy.org/trac/ticket/8503)
- **[mysql] [bug]**

  VALUES 표현식 안에 표현식을 사용하면 잘못된 열 이름을 렌더링하던 MySQL [`Insert.on_duplicate_key_update()`](../dialects/mysql.md#sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update "sqlalchemy.dialects.mysql.Insert.on_duplicate_key_update")의 문제를 수정했습니다. Cristian Sabaila님이 풀 리퀘스트를 제공했습니다.

  This change is also **backported** to: 1.4.27

  참고: [#7281](https://www.sqlalchemy.org/trac/ticket/7281)
- **[mysql] [removed]**

  MySQL 및 MariaDB용 OurSQL 드라이버가 유지 관리되지 않는 것으로 보이므로 이 드라이버에 대한 지원을 제거했습니다.

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)

### mariadb

- **[mariadb] [usecase]**

  새 실행 옵션 `is_delete_using=True`를 추가했습니다. 이 옵션은 “fetch” 동기화 전략과 함께 ORM 지원 DELETE 문을 사용할 때 ORM이 소비합니다. 이 옵션은 DELETE 문이 여러 테이블을 사용할 것으로 예상됨을 나타내며, MariaDB에서는 DELETE..USING 구문에 해당합니다. 그러면 이 옵션은 “DELETE..USING”은 지원하지만 “DELETE..USING..RETURNING” 구문은 지원하지 않는 것으로 알려진 데이터베이스(MariaDB의 현재 기능이 그러합니다)에 RETURNING([#7011](https://www.sqlalchemy.org/trac/ticket/7011)에 따라 SQLAlchemy 2.0에서 MariaDB용으로 새로 구현됨)을 사용해서는 안 됨을 나타냅니다.

  이 옵션의 근거는, 현재의 ORM 지원 DELETE 작동 방식에서는 컴파일이 일어날 때까지 DELETE 문이 여러 테이블을 대상으로 하는지 미리 알 수 없으며 컴파일은 어차피 캐시되는데, 삭제될 행에 대한 SELECT를 미리 내보내려면 이를 알아야 한다는 것입니다. 비교적 드문 이 SQL 패턴을 찾기 위해 모든 DELETE 문을 선제적으로 검사하여 전체에 성능 불이익을 주는 대신, 컴파일 단계에서 발생하는 새 예외 메시지를 통해 `is_delete_using=True` 실행 옵션을 요청합니다. 이 예외 메시지는 구체적으로 (그리고 오직) 다음과 같은 경우에 발생합니다. 문이 “fetch” 동기화 전략이 요청된 ORM 지원 DELETE이고, 백엔드가 MariaDB이거나 이와 같은 특정 제한이 있는 다른 백엔드이며, 그대로 두면 “DELETE..USING..RETURNING”을 내보낼 문임이 초기 컴파일에서 감지된 경우입니다. 실행 옵션을 적용하면 ORM은 대신 SELECT를 미리 실행해야 함을 알게 됩니다. ORM 지원 UPDATE에도 비슷한 옵션이 구현되어 있지만 현재 이 옵션이 필요한 백엔드는 없습니다.

  참고: [#8344](https://www.sqlalchemy.org/trac/ticket/8344)
- **[mariadb] [usecase]**

  MariaDB 방언에 INSERT..RETURNING 및 DELETE..RETURNING 지원을 추가했습니다. UPDATE..RETURNING은 아직 MariaDB에서 지원되지 않습니다. MariaDB는 10.5.0부터 INSERT..RETURNING을, 10.0.5부터 DELETE..RETURNING을 지원합니다.

  참고: [#7011](https://www.sqlalchemy.org/trac/ticket/7011)

### sqlite

- **[sqlite] [usecase]**

  SQLite의 리플렉션 메서드에 `sqlite_include_internal=True`라는 새 매개변수를 추가했습니다. 생략하면 `sqlite_` 접두사로 시작하는 로컬 테이블은 로컬 객체 목록을 반환하는 리플렉션 메서드에 포함되지 않습니다. 이러한 테이블은 “AUTOINCREMENT” 열을 지원하기 위해 생성되는 `sqlite_sequence` 테이블처럼 SQLite 문서에서 “내부 스키마” 테이블로 명시된 것입니다. 이는 예를 들어 이전에 SQLite가 생성한 이러한 테이블이 모델에서 제거된 것으로 간주하던 Alembic 자동 생성을 사용할 때의 문제를 방지합니다.

  더 보기

  [내부 스키마 테이블 리플렉션하기](../dialects/sqlite.md#sqlite-include-internal)

  참고: [#8234](https://www.sqlalchemy.org/trac/ticket/8234)
- **[sqlite] [usecase]**

  SQLite 방언에 RETURNING 지원을 추가했습니다. SQLite는 버전 3.35부터 RETURNING을 지원합니다.

  참고: [#6195](https://www.sqlalchemy.org/trac/ticket/6195)
- **[sqlite] [usecase] [performance]**

  SQLite datetime, date, time 데이터 타입은 이제 들어오는 datetime, date, time 문자열 값을 파싱하기 위해 Python 표준 라이브러리의 `fromisoformat()` 메서드를 사용합니다. 이는 이전의 정규 표현식 기반 방식에 비해 성능을 개선하며, 여섯 자리 “마이크로초” 형식이나 세 자리 “밀리초” 형식을 포함하는 datetime 및 time 형식도 자동으로 수용합니다.

  참고: [#7029](https://www.sqlalchemy.org/trac/ticket/7029)
- **[sqlite] [usecase]**

  SQLite 방언은 이제 UPDATE..FROM 구문을 지원합니다. 서브쿼리를 사용할 필요 없이 문의 WHERE 조건 안에서 추가 테이블을 참조할 수 있는 UPDATE 문을 위한 것입니다. [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 구성 요소를 사용할 때 둘 이상의 테이블 또는 다른 엔티티나 selectable이 사용되면 이 구문이 자동으로 호출됩니다.

  참고: [#7185](https://www.sqlalchemy.org/trac/ticket/7185)
- **[sqlite] [bug]**

  DBAPI가 Decimal 값을 네이티브로 지원하지 않는다는 것에 대해 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric") 타입에서 발생하던 경고를 제거했습니다. 이 경고는 SQLite를 염두에 둔 것이었습니다. SQLite는 숫자를 표현하는 데 부동 소수점 연산만 사용하므로, 추가 확장이나 우회 방법 없이는 유효 숫자 15자리를 넘는 정밀한 숫자 값을 처리할 실질적인 방법이 없습니다. 이는 pysqlite 드라이버의 특이점이 아니라 SQLite 자체의 알려지고 문서화된 제한이므로 SQLAlchemy가 이에 대해 경고할 필요는 없습니다. 이 변경은 정밀 숫자의 처리 방식을 달리 수정하지 않습니다. 값은 [`Numeric`](../core/type_basics.md#sqlalchemy.types.Numeric "sqlalchemy.types.Numeric"), [`Float`](../core/type_basics.md#sqlalchemy.types.Float "sqlalchemy.types.Float") 및 관련 데이터 타입에 구성된 대로 계속 `Decimal()` 또는 `float()`로 처리될 수 있습니다. 다만 SQLite를 사용할 때는 문자열 같은 대체 표현을 사용하지 않는 한 유효 숫자 15자리를 넘는 정밀도를 유지할 수 없습니다.

  참고: [#7299](https://www.sqlalchemy.org/trac/ticket/7299)
- **[sqlite] [bug] [performance]**

  SQLite 방언은 이제 파일 기반 데이터베이스를 사용할 때 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 기본값으로 사용합니다. 이와 함께 `check_same_thread` 매개변수가 `False`로 설정됩니다. 연결이 해제된 뒤 데이터베이스 연결을 유지하지 않는 [`NullPool`](../core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 기본값으로 사용하던 이전 방식은 실제로 측정 가능한 부정적 성능 영향이 있는 것으로 확인되었습니다. 언제나처럼 풀 클래스는 [`create_engine.poolclass`](../core/engines.md#sqlalchemy.create_engine.params.poolclass "sqlalchemy.create_engine") 매개변수로 사용자 정의할 수 있습니다.

  더 보기

  [SQLite 방언이 파일 기반 데이터베이스에 QueuePool을 사용함](whatsnew_20.md#change-7490)

  참고: [#7490](https://www.sqlalchemy.org/trac/ticket/7490)

### mssql

- **[mssql] [usecase]**

  SQL Server 방언에 “클러스터형 인덱스” 플래그 `mssql_clustered`의 리플렉션을 구현했습니다. John Lennox님이 풀 리퀘스트를 제공했습니다.

  참고: [#8288](https://www.sqlalchemy.org/trac/ticket/8288)
- **[mssql] [usecase]**

  MSSQL에서 테이블을 생성할 때 테이블 및 열 주석에 대한 지원을 추가했습니다. 테이블 주석의 리플렉션에 대한 지원도 추가했습니다. 이 풀 리퀘스트를 도와주신 Daniel Hall님께 감사드립니다.

  참고: [#7844](https://www.sqlalchemy.org/trac/ticket/7844)
- **[mssql] [bug]**

  `mssql+pyodbc` 방언의 `use_setinputsizes` 매개변수는 이제 기본값이 `True`입니다. 이는 유니코드가 아닌 문자열 비교가 pyodbc에 의해 pyodbc.SQL_WVARCHAR가 아닌 pyodbc.SQL_VARCHAR로 바인딩되도록 하여 VARCHAR 열에 대한 인덱스가 효력을 발휘할 수 있게 하기 위한 것입니다. `fast_executemany=True` 매개변수가 계속 작동하도록, `use_setinputsizes` 모드는 이제 `fast_executemany`가 True이고 사용 중인 특정 메서드가 setinputsizes를 지원하지 않는 `cursor.executemany()`인 경우에 한해 `cursor.setinputsizes()` 호출을 건너뜁니다. 이 변경은 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 또는 [`UnicodeText`](../core/type_basics.md#sqlalchemy.types.UnicodeText "sqlalchemy.types.UnicodeText")로 타입이 지정된 값에 적절한 pyodbc DBAPI 타입도 추가하며, JSON 문자열 값을 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")이 아닌 [`Unicode`](../core/type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode")로 간주하도록 기반 [`JSON`](../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON") 데이터 타입도 변경합니다.

  참고: [#8177](https://www.sqlalchemy.org/trac/ticket/8177)
- **[mssql] [removed]**

  테스트 지원이 부족하여 mxodbc 드라이버에 대한 지원을 제거했습니다. ODBC 사용자는 완전히 지원되는 pyodbc 방언을 사용할 수 있습니다.

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)

### oracle

- **[oracle] [feature]**

  새로운 oracle 드라이버 `oracledb`에 대한 지원을 추가했습니다.

  더 보기

  [oracledb 방언 지원](whatsnew_20.md#ticket-8054)

  [python-oracledb](../dialects/oracle.md#oracledb)

  참고: [#8054](https://www.sqlalchemy.org/trac/ticket/8054)
- **[oracle] [feature]**

  명시적 “binary_precision” 값을 포함하는 `FLOAT` 데이터 타입에 대한 DDL 및 리플렉션 지원을 구현했습니다. Oracle 전용 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 데이터 타입을 사용하여, Oracle의 부동 소수점 타입 정밀도를 직접 렌더링하는 새 매개변수 [`FLOAT.binary_precision`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT.params.binary_precision "sqlalchemy.dialects.oracle.FLOAT")을 지정할 수 있습니다. 이 값은 리플렉션 중에 해석됩니다. `FLOAT` 데이터 타입을 다시 리플렉션하면, Oracle 문서에 따라 정밀도가 126인 `FLOAT`에 대해서는 [`DOUBLE_PRECISION`](../core/type_basics.md#sqlalchemy.types.DOUBLE_PRECISION "sqlalchemy.types.DOUBLE_PRECISION")(126은 Oracle의 `FLOAT` 기본 정밀도이기도 합니다), 정밀도 63에 대해서는 [`REAL`](../core/type_basics.md#sqlalchemy.types.REAL "sqlalchemy.types.REAL"), 사용자 정의 정밀도에 대해서는 [`FLOAT`](../dialects/oracle.md#sqlalchemy.dialects.oracle.FLOAT "sqlalchemy.dialects.oracle.FLOAT") 중 하나의 데이터 타입이 반환됩니다.

  이 변경의 일부로, 일반적인 [`Float.precision`](../core/type_basics.md#sqlalchemy.types.Float.params.precision "sqlalchemy.types.Float") 값은 “이진 정밀도”로 정확하게 변환할 수 없으므로 Oracle용 DDL을 생성할 때 명시적으로 거부됩니다. 대신 오류 메시지가 Oracle의 특정 정밀도 형식을 정확히 선택할 수 있도록 [`TypeEngine.with_variant()`](../core/type_api.md#sqlalchemy.types.TypeEngine.with_variant "sqlalchemy.types.TypeEngine.with_variant")를 사용할 것을 권장합니다. 이전에는 Oracle에서 “precision” 값이 조용히 무시되었으므로, 이는 하위 호환되지 않는 동작 변경입니다.

  더 보기

  [이진 정밀도를 가진 새로운 Oracle FLOAT 타입. 십진 정밀도는 직접 허용되지 않음](whatsnew_20.md#change-5465-oracle)

  참고: [#5465](https://www.sqlalchemy.org/trac/ticket/5465)
- **[oracle] [feature]**

  cx_Oracle 방언에 완전한 “RETURNING” 지원을 구현했으며, 두 가지 개별 기능 유형을 다룹니다.

  - 다중 행 RETURNING을 구현했습니다. 즉 RETURNING에 대해 둘 이상의 행을 생성하는 DML 문에서 이제 여러 RETURNING 행을 받습니다.
  - ”executemany RETURNING”도 구현했습니다. 이를 통해 `cursor.executemany()`를 사용할 때 RETURNING이 문마다 행을 산출할 수 있습니다. 이 부분의 구현은 SQLAlchemy 1.4 변경 [psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함](migration_14.md#change-5263)에서 psycopg2에 추가된 것과 같은 방식으로 ORM 삽입의 성능을 극적으로 개선합니다.

  참고: [#6245](https://www.sqlalchemy.org/trac/ticket/6245)
- **[oracle] [usecase]**

  Oracle은 이제 Oracle 12c 이상에서 limit/offset 지원에 기본적으로 FETCH FIRST N ROWS / OFFSET 구문을 사용합니다. 이 구문은 [`Select.fetch()`](../core/selectable.md#sqlalchemy.sql.expression.Select.fetch "sqlalchemy.sql.expression.Select.fetch")를 직접 사용할 때 이미 이용할 수 있었으며, 이제 [`Select.limit()`](../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit")와 [`Select.offset()`](../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset")에도 암묵적으로 적용됩니다.

  참고: [#8221](https://www.sqlalchemy.org/trac/ticket/8221)
- **[oracle] [change]**

  oracle의 구체화된 뷰(materialized view)는 이제 뷰로 리플렉션됩니다. 이전 버전의 SQLAlchemy에서는 이러한 뷰가 뷰 이름이 아닌 테이블 이름에 포함되어 반환되었습니다. 이 변경의 부수 효과로, `views=True`가 설정되지 않는 한 `MetaData.reflect()`에서 기본적으로 리플렉션되지 않습니다. 구체화된 뷰의 목록을 얻으려면 새로운 검사 메서드 [`Inspector.get_materialized_view_names()`](../core/reflection.md#sqlalchemy.engine.reflection.Inspector.get_materialized_view_names "sqlalchemy.engine.reflection.Inspector.get_materialized_view_names")를 사용하세요.
- **[oracle] [bug]**

  Oracle 개발자의 권장 사항을 바탕으로 성능을 개선하기 위해 cx_Oracle 및 oracledb 방언의 BLOB / CLOB / NCLOB 데이터 타입을 조정했습니다.

  참고: [#7494](https://www.sqlalchemy.org/trac/ticket/7494)
- **[oracle] [bug]**

  [`create_engine.implicit_returning`](../core/engines.md#sqlalchemy.create_engine.params.implicit_returning "sqlalchemy.create_engine")의 사용 중단과 관련하여, 이제 Oracle 방언에서 “implicit_returning” 기능이 모든 경우에 활성화됩니다. 이전에는 Oracle 8/8i 버전이 감지되면 이 기능이 꺼졌지만, 온라인 문서에 따르면 두 버전 모두 최신 버전과 같은 RETURNING 구문을 지원합니다.

  참고: [#6962](https://www.sqlalchemy.org/trac/ticket/6962)
- **[oracle]**

  이제 cx_Oracle의 최소 버전은 cx_Oracle 7입니다.

### misc

- **[removed] [sybase]**

  이전 SQLAlchemy 버전에서 사용 중단된 “sybase” 내부 방언을 제거했습니다. 서드파티 방언 지원을 이용할 수 있습니다.

  더 보기

  [외부 방언](../dialects/index.md#external-toplevel)

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)
- **[removed] [firebird]**

  이전 SQLAlchemy 버전에서 사용 중단된 “firebird” 내부 방언을 제거했습니다. 서드파티 방언 지원을 이용할 수 있습니다.

  더 보기

  [외부 방언](../dialects/index.md#external-toplevel)

  참고: [#7258](https://www.sqlalchemy.org/trac/ticket/7258)
