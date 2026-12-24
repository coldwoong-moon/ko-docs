<!-- 원문: https://docs.sqlalchemy.org/en/21/glossary.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 용어집

**1.x 스타일(1.x style)**

**2.0 스타일(2.0 style)**

**1.x-스타일(1.x-style)**

**2.0-스타일(2.0-style)**
  이 용어는 SQLAlchemy 1.4에서 새로 등장했으며, [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)에서 설명하는 SQLAlchemy 1.4 -> 2.0 전환 계획을 가리킵니다. “1.x 스타일”이라는 용어는 SQLAlchemy 1.x 시리즈 및 그 이전(예: 1.3, 1.2 등) 전체에 걸쳐 문서화된 방식으로 사용되는 API를 가리키며, “2.0 스타일”이라는 용어는 버전 2.0에서 API가 갖게 될 모습을 가리킵니다. 버전 1.4는 이른바 “전환 모드”에서 2.0 API의 거의 전부를 구현하며, 버전 2.0은 레거시 코드가 대체로 2.0과 호환되는 상태를 유지할 수 있도록 레거시 [`Query`](orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 여전히 유지합니다.

  더 보기

  [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)

**ACID**

**ACID 모델(ACID model)**
  “원자성(Atomicity), 일관성(Consistency), 격리성(Isolation), 지속성(Durability)”의 약어입니다. 데이터베이스 트랜잭션이 안정적으로 처리되도록 보장하는 일련의 속성입니다. (출처: Wikipedia)

  더 보기

  [atomicity](#term-atomicity)

  [consistency](#term-consistency)

  [isolation](#term-isolation)

  [durability](#term-durability)

  [ACID 모델(Wikipedia)](https://en.wikipedia.org/wiki/ACID_Model)

**crud**

**CRUD**
  “Create, Update, Delete”를 의미하는 약어입니다. SQL에서 이 용어는 데이터베이스의 데이터를 생성, 수정, 삭제하는 연산 집합을 가리키고 [DML](#term-DML)이라고도 하며, 일반적으로 `INSERT`, `UPDATE`, `DELETE` 문을 가리킵니다.

**DBAPI**

**pep-249**
  DBAPI는 “Python Database API Specification”이라는 문구의 줄임말입니다. 이는 모든 데이터베이스 연결 패키지의 공통 사용 패턴을 정의하기 위해 Python에서 널리 사용되는 명세입니다. DBAPI는 일반적으로 Python 애플리케이션에서 데이터베이스와 통신하는 데 사용되는 가장 낮은 수준의 시스템인 “저수준” API입니다. SQLAlchemy의 [방언](#term-dialect) 시스템은 DBAPI의 동작을 중심으로 구성되며, 특정 데이터베이스 엔진 위의 특정 DBAPI를 담당하는 개별 방언 클래스를 제공합니다. 예를 들어 [`create_engine()`](core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") URL `postgresql+psycopg2://@localhost/test`는 [`psycopg2`](dialects/postgresql.md#module-sqlalchemy.dialects.postgresql.psycopg2 "sqlalchemy.dialects.postgresql.psycopg2") DBAPI/방언 조합을 가리키고, URL `mysql+mysqldb://@localhost/test`는 [`MySQL for Python`](dialects/mysql.md#module-sqlalchemy.dialects.mysql.mysqldb "sqlalchemy.dialects.mysql.mysqldb") DBAPI/방언 조합을 가리킵니다.

  더 보기

  [PEP 249 - Python Database API Specification v2.0](https://www.python.org/dev/peps/pep-0249/)

**DDL**
  **데이터 정의 언어(Data Definition Language)**의 약어입니다. DDL은 관계형 데이터베이스가 데이터베이스 스키마 안의 테이블, 제약 조건 및 기타 영구 객체를 구성하는 데 사용하는 SQL의 하위 집합입니다. SQLAlchemy는 DDL 표현식을 구성하고 내보내기 위한 풍부한 API를 제공합니다.

  더 보기

  [MetaData로 데이터베이스 기술하기](core/metadata.md#metadata-toplevel)

  [DDL(Wikipedia)](https://en.wikipedia.org/wiki/Data_definition_language)

  [DML](#term-DML)

  [DQL](#term-DQL)

**dialect**
  SQLAlchemy에서 “방언”은 특정 종류의 데이터베이스 백엔드와 해당 데이터베이스용 특정 종류의 Python 드라이버(또는 [DBAPI](#term-DBAPI))에서 데이터베이스 연산을 진행할 수 있게 하는 정보와 메서드를 나타내는 Python 객체입니다. SQLAlchemy 방언은 [`Dialect`](core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 클래스의 서브클래스입니다.

  더 보기

  [엔진 구성](core/engines.md#engines-toplevel)

**DML**
  **데이터 조작 언어(Data Manipulation Language)**의 약어입니다. DML은 관계형 데이터베이스가 테이블의 데이터를 *수정*하는 데 사용하는 SQL의 하위 집합입니다. DML은 일반적으로 널리 알려진 세 문인 INSERT, UPDATE, DELETE를 가리키며, [CRUD](#term-CRUD)(“Create, Read, Update, Delete”의 약어)라고도 합니다.

  > 더 보기
  >
  > [DML(Wikipedia)](https://en.wikipedia.org/wiki/Data_manipulation_language)
  >
  > [DDL](#term-DDL)
  >
  > [DQL](#term-DQL)

**DQL**
  **데이터 질의 언어(Data Query Language)**의 약어입니다. DQL은 관계형 데이터베이스가 테이블의 데이터를 *읽는* 데 사용하는 SQL의 하위 집합입니다. DQL은 거의 전적으로 최상위 SQL 문으로 사용되는 SQL SELECT 구성 요소를 가리킵니다.

  더 보기

  [DQL(Wikipedia)](https://en.wikipedia.org/wiki/Data_query_language)

  [DML](#term-DML)

  [DDL](#term-DDL)

**executemany**
  이 용어는 여러 매개변수 집합으로 데이터베이스 연결에 대해 호출할 수 있는 단일 SQL 문을 나타내는 [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 명세의 일부를 가리킵니다. 구체적인 메서드는 [cursor.executemany()](https://peps.python.org/pep-0249/#executemany)이며, 단일 문 호출에 사용되는 [cursor.execute()](https://peps.python.org/pep-0249/#execute) 메서드와 비교하여 동작상 차이가 많습니다. “executemany” 메서드는 주어진 SQL 문을 전달된 매개변수 집합마다 한 번씩 여러 번 실행합니다. executemany를 사용하는 일반적인 근거는 성능 향상입니다. DBAPI는 문을 미리 한 번만 준비하거나, 같은 문을 여러 번 호출하도록 최적화하는 등의 기법을 사용할 수 있습니다.

  SQLAlchemy는 일반적으로 매개변수 딕셔너리 리스트가 전달된 [`Connection.execute()`](core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드가 사용될 때 자동으로 `cursor.executemany()` 메서드를 활용합니다. 이는 SQL 문과 처리된 매개변수 집합을 `cursor.executemany()`에 전달해야 함을 SQLAlchemy Core에 알려 주며, 드라이버는 각 매개변수 딕셔너리에 대해 개별적으로 문을 호출합니다.

  알려진 모든 DBAPI에서 사용되는 `cursor.executemany()` 메서드의 주요 제한 사항은, 이 메서드를 사용할 때 `cursor`가 행을 반환하도록 구성되지 않는다는 것입니다. **대부분의** 백엔드에서(python-oracledb / cx_Oracle DBAPI는 주목할 만한 예외입니다), DBAPI는 일반적으로 각 INSERT 실행의 단일 행을 함께 모으지 않으므로 `INSERT..RETURNING`과 같은 문은 일반적으로 `cursor.executemany()`와 직접 함께 사용할 수 없습니다.

  이러한 제한을 극복하기 위해 SQLAlchemy는 2.0 시리즈부터 [INSERT 문의 “Insert Many Values” 동작](core/connections.md#engine-insertmanyvalues)라고 하는 다른 형태의 “executemany”를 구현합니다. 이 기능은 `cursor.execute()`를 활용하여 한 번의 왕복에서 여러 매개변수 집합으로 진행되는 INSERT 문을 호출하므로, RETURNING을 지원하면서도 `cursor.executemany()`를 사용하는 것과 같은 효과를 냅니다.

  더 보기

  [여러 매개변수 보내기](tutorial/dbapi_transactions.md#tutorial-multiple-parameters) - “executemany”에 대한 튜토리얼 소개

  [INSERT 문의 “Insert Many Values” 동작](core/connections.md#engine-insertmanyvalues) - “executemany”와 함께 RETURNING을 사용할 수 있게 하는 SQLAlchemy 기능

**FROM 절(FROM clause)**
  행의 최초 원본을 나타내는 `SELECT` 문의 부분입니다.

  단순한 `SELECT`에는 FROM 절에 하나 이상의 테이블 이름이 있습니다. 여러 원본은 쉼표로 구분합니다.

  ```sql
  SELECT user.name, address.email_address
  FROM user, address
  WHERE user.id=address.user_id
  ```

  FROM 절은 명시적 조인을 지정하는 곳이기도 합니다. 두 테이블의 `JOIN`으로 구성된 단일 `FROM` 요소를 사용하여 위 `SELECT`를 다시 작성할 수 있습니다.

  ```sql
  SELECT user.name, address.email_address
  FROM user JOIN address ON user.id=address.user_id
  ```

**insertmanyvalues**
  INSERT 문이 단일 문 안에서 수천 개의 새 행을 내보내면서, 동시에 RETURNING 등을 사용하여 서버에서 생성된 값을 문에서 인라인으로 반환할 수 있게 하는, 성능 최적화를 위한 SQLAlchemy 전용 기능을 가리킵니다. 이 기능은 선택된 백엔드에서 투명하게 사용되도록 의도되었지만 몇 가지 구성 옵션도 제공합니다. 이 기능에 관한 전체 설명은 [INSERT 문의 “Insert Many Values” 동작](core/connections.md#engine-insertmanyvalues) 절을 참고하세요.

  더 보기

  [INSERT 문의 “Insert Many Values” 동작](core/connections.md#engine-insertmanyvalues)

**N 더하기 1 문제(N plus one problem)**

**N 더하기 1(N plus one)**
  N 더하기 1 문제는 [지연 로드](#term-lazy-load) 패턴의 흔한 부작용입니다. 이는 애플리케이션이 객체 결과 집합의 각 구성원에서 관련 어트리뷰트나 컬렉션을 순회하려 하고, 해당 어트리뷰트나 컬렉션이 지연 로드 패턴으로 로드되도록 설정된 경우에 발생합니다. 결과적으로 부모 객체의 최초 결과 집합을 로드하기 위해 SELECT 문이 내보내지고, 애플리케이션이 각 구성원을 순회할 때 해당 구성원의 관련 어트리뷰트나 컬렉션을 로드하기 위해 구성원마다 추가 SELECT 문이 내보내집니다. 최종적으로 N개의 부모 객체로 이루어진 결과 집합에 대해 N + 1개의 SELECT 문이 내보내집니다.

  N 더하기 1 문제는 [즉시 로딩](#term-eager-loading)을 사용하여 완화합니다.

  더 보기

  [로더 전략](tutorial/orm_related_objects.md#tutorial-orm-loader-strategies)

  [관계 로딩 기법](orm/queryguide/relationships.md)

**ORM 애너테이션이 지정된(ORM-annotated)**

**애너테이션(annotations)**
  “ORM 애너테이션이 지정된”이라는 문구는 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체와 같은 Core 객체가 특정 ORM 매핑에 속함을 표시하는 추가 런타임 정보를 함께 지닐 수 있는 SQLAlchemy의 내부적 측면을 가리킵니다. 이 용어를 [**PEP 484**](https://peps.python.org/pep-0484/)에서 소개된 정적 타입 지정에 사용되는 Python 소스 코드 “타입 힌트”를 가리키는 일반적인 문구 “타입 어노테이션”과 혼동해서는 안 됩니다.

  SQLAlchemy의 문서화된 코드 예제 대부분은 “Annotated Example” 또는 “Non-annotated Example”에 관한 작은 참고 표시와 함께 형식화되어 있습니다. 이는 예제에 [**PEP 484**](https://peps.python.org/pep-0484/) 어노테이션이 지정되었는지 여부를 가리키며, “ORM 애너테이션이 지정된”이라는 SQLAlchemy 개념과는 관련이 없습니다.

  문서에 “ORM 애너테이션이 지정된”이라는 문구가 나오면, 이는 하나 이상의 ORM 매핑에서 유래하거나 그러한 하위 요소를 참조하는 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 같은 Core SQL 표현식 객체를 가리킵니다. 따라서 이러한 객체는 [`Session.execute()`](orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 ORM 메서드에 전달될 때 ORM 전용 해석 및/또는 동작을 갖습니다. 예를 들어 [ORM 튜토리얼](tutorial/metadata.md#tutorial-declaring-mapped-classes)에서 보여 준 `User` 클래스와 같은 ORM 매핑으로 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 구성하면:

  ```python
  >>> stmt = select(User)
  ```

  위 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 내부 상태는 `User`가 매핑된 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 참조합니다. `User` 클래스 자체는 바로 참조되지 않습니다. 이것이 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소가 Core 수준 프로세스와 호환되는 방식입니다([`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 `._raw_columns` 멤버는 비공개이므로 최종 사용자 코드에서 접근해서는 안 된다는 점에 유의하세요):

  ```python
  >>> stmt._raw_columns
  [Table('user_account', MetaData(), Column('id', Integer(), ...)]
  ```

  그러나 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 ORM [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 전달되면, 이 객체와 간접적으로 연관된 ORM 엔티티를 사용하여 이 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 ORM 컨텍스트에서 해석합니다. 실제 “ORM 애너테이션”은 또 다른 비공개 변수 `._annotations`에서 볼 수 있습니다:

  ```python
  >>> stmt._raw_columns[0]._annotations
  immutabledict({
    'entity_namespace': <Mapper at 0x7f4dd8098c10; User>,
    'parententity': <Mapper at 0x7f4dd8098c10; User>,
    'parentmapper': <Mapper at 0x7f4dd8098c10; User>
  })
  ```

  따라서 `stmt`를 **ORM 애너테이션이 지정된 select()** 객체라고 합니다. 이는 [`Session.execute()`](orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 메서드에 전달될 때 ORM 전용 방식으로 해석되게 하는 추가 정보를 포함하는 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문입니다.

**RETURNING**
  이는 특정 백엔드가 다양한 형태로 제공하는 SQL 표준이 아닌 절로, INSERT, UPDATE 또는 DELETE 문을 실행할 때 결과 집합을 반환하는 서비스를 제공합니다. 일치하는 행의 모든 열 집합을 마치 SELECT 문에서 생성된 것처럼 반환할 수 있습니다.

  RETURNING 절은 인라인 또는 기본값으로 생성된 기본 키 값과 기본값을 생성된 순간에 조회하는 것을 포함하여, 일반적인 업데이트/선택 시나리오의 성능을 극적으로 향상시키며, 서버에서 생성된 기본값을 원자적인 방식으로 얻는 방법도 제공합니다.

  PostgreSQL의 관용적인 RETURNING 예는 다음과 같습니다.

  ```sql
  INSERT INTO user_account (name) VALUES ('new name') RETURNING id, timestamp
  ```

  위에서 INSERT 문은 실행 시 `user_account.id` 및 `user_account.timestamp` 열의 값을 포함하는 결과 집합을 제공합니다. 이 열은 달리 포함되지 않았으므로 기본값으로 생성되었을 것입니다(다만 기본값 열뿐 아니라 모든 일련의 열이나 SQL 표현식을 RETURNING에 넣을 수 있다는 점에 유의하세요).

  현재 RETURNING 또는 이와 비슷한 구성 요소를 지원하는 백엔드는 PostgreSQL, SQL Server, Oracle Database, Firebird입니다. PostgreSQL과 Firebird의 구현은 일반적으로 모든 기능을 갖추고 있지만, SQL Server와 Oracle Database의 구현에는 주의 사항이 있습니다. SQL Server에서 이 절은 INSERT 및 UPDATE 문에서는 “OUTPUT INSERTED”, DELETE 문에서는 “OUTPUT DELETED”라고 하며, 주요 주의 사항은 이 키워드와 함께 트리거가 지원되지 않는다는 것입니다. Oracle Database에서는 “RETURNING…INTO”라고 하며 값을 OUT 매개변수에 넣어야 합니다. 이는 구문이 어색할 뿐 아니라 한 번에 한 행에 대해서만 사용할 수 있다는 의미입니다.

  SQLAlchemy의 [`UpdateBase.returning()`](core/dml.md#sqlalchemy.sql.expression.UpdateBase.returning "sqlalchemy.sql.expression.UpdateBase.returning") 시스템은 이러한 백엔드의 RETURNING 시스템 위에 추상화 계층을 제공하여 열을 반환하는 일관된 인터페이스를 제공합니다. ORM에도 사용 가능한 경우 RETURNING을 활용하는 많은 최적화가 포함되어 있습니다.

**Session**
  ORM 데이터베이스 연산을 위한 컨테이너 또는 범위입니다. 세션은 데이터베이스에서 인스턴스를 로드하고, 매핑된 인스턴스의 변경을 추적하며, 플러시될 때 변경 사항을 하나의 작업 단위로 영속화합니다.

  더 보기

  [Session 사용하기](orm/session.md)

**WHERE 절(WHERE clause)**
  행을 필터링할 기준을 나타내는 `SELECT` 문의 부분입니다. `WHERE` 키워드 뒤에 오는 단일 SQL 표현식입니다.

  ```sql
  SELECT user_account.name, user_account.email
  FROM user_account
  WHERE user_account.name = 'fred' AND user_account.status = 'E'
  ```

  위에서 `WHERE user_account.name = 'fred' AND user_account.status = 'E'` 구문이 `SELECT`의 WHERE 절을 구성합니다.

**격리(isolation)**

**격리된(isolated)**

**격리 수준(isolation level)**
  [ACID](#term-ACID) 모델의 격리 속성은 트랜잭션을 동시에 실행하더라도 트랜잭션을 직렬로, 즉 하나씩 차례로 실행했을 때 얻을 수 있는 시스템 상태가 되도록 보장합니다. 각 트랜잭션은 완전히 격리되어 실행되어야 합니다. 즉 T1과 T2가 동시에 실행되면 각각은 서로 독립적인 상태를 유지해야 합니다. (출처: Wikipedia)

  더 보기

  [ACID](#term-ACID)

  [격리(Wikipedia)](https://en.wikipedia.org/wiki/Isolation_(database_systems))

  [read uncommitted](#term-read-uncommitted)

  [read committed](#term-read-committed)

  [repeatable read](#term-repeatable-read)

  [serializable](#term-serializable)

**계측(instrumentation)**

**계측된(instrumented)**

**계측(instrumenting)**
  계측은 특정 클래스의 기능과 어트리뷰트 집합을 보강하는 과정을 가리킵니다. 이상적으로는 추가 동작과 기능을 사용할 수 있게 된다는 점을 제외하고 클래스의 동작이 일반 클래스에 가깝게 유지되어야 합니다. SQLAlchemy의 [매핑](#term-mapping) 과정은 무엇보다도 데이터베이스가 활성화된 [디스크립터](#term-descriptors)를 매핑된 클래스에 추가하며, 각각은 특정 데이터베이스 열이나 관련 클래스에 대한 관계를 나타냅니다.

**고유 제약 조건(unique constraint)**

**고유 키 인덱스(unique key index)**
  고유 키 인덱스는 데이터베이스 테이블에 있는 데이터 값의 각 행을 고유하게 식별할 수 있습니다. 고유 키 인덱스는 단일 데이터베이스 테이블의 단일 열 또는 열 집합으로 구성됩니다. NULL 값을 사용하지 않으면, 데이터베이스 테이블의 서로 다른 두 행이나 데이터 레코드가 이러한 고유 키 인덱스 열에서 같은 데이터 값(또는 데이터 값의 조합)을 가질 수 없습니다. 설계에 따라 데이터베이스 테이블에는 여러 고유 키 인덱스가 있을 수 있지만 기본 키 인덱스는 최대 하나입니다.

  (출처: Wikipedia)

  더 보기

  [고유 키(Wikipedia)](https://en.wikipedia.org/wiki/Unique_key#Defining_unique_keys)

**관계(relationship)**

**관계(relationships)**
  데이터베이스의 두 테이블 사이의 관계에 대응하는, 매핑된 두 클래스 사이의 연결 단위입니다.

  관계는 SQLAlchemy 함수 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하여 정의합니다. 생성되고 나면 SQLAlchemy는 관련 인수와 기반 매핑을 검사하여 관계를 [일대다](#term-one-to-many), [다대일](#term-many-to-one), [다대다](#term-many-to-many)의 세 가지 타입 중 하나로 분류합니다. 이 분류에 따라 관계 구성 요소는 메모리 내 객체 연관에 응답하여 데이터베이스에 적절한 연결을 영속화하는 작업과, 데이터베이스의 현재 연결을 기반으로 객체 참조와 컬렉션을 메모리로 로드하는 작업을 처리합니다.

  더 보기

  [관계 구성](orm/relationships.md#relationship-config-toplevel)

**관계형(relational)**

**관계 대수(relational algebra)**
  관계형 데이터베이스에 저장된 데이터를 모델링하고 쿼리하는 데 사용되는, Edgar F. Codd가 개발한 대수 체계입니다.

  더 보기

  [관계 대수(Wikipedia)](https://en.wikipedia.org/wiki/Relational_algebra)

**기본 키(primary key)**

**기본 키 제약 조건(primary key constraint)**
  테이블에 있는 각 행의 특성을 고유하게 정의하는 [제약 조건](#term-constraint)입니다. 기본 키는 다른 어떤 행에서도 중복될 수 없는 특성으로 구성되어야 합니다. 기본 키는 단일 어트리뷰트 또는 조합된 여러 어트리뷰트로 구성될 수 있습니다. (출처: Wikipedia)

  테이블의 기본 키는 항상 그런 것은 아니지만 일반적으로 `CREATE TABLE` [DDL](#term-DDL) 안에 정의됩니다.

  ```sql
  CREATE TABLE employee (
       emp_id INTEGER,
       emp_name VARCHAR(30),
       dep_id INTEGER,
       PRIMARY KEY (emp_id)
  )
  ```

  더 보기

  [복합 기본 키](#term-composite-primary-key)

  [기본 키(Wikipedia)](https://en.wikipedia.org/wiki/Primary_Key)

**다대다(many to many)**
  중간에 있는 매개 테이블을 통해 두 테이블을 연결하는 [`sqlalchemy.orm.relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 한 형태입니다. 이 구성을 사용하면 왼쪽의 임의 개수의 행이 오른쪽의 임의 개수의 행을 참조할 수 있으며, 그 반대도 마찬가지입니다.

  직원을 프로젝트와 연관시킬 수 있는 스키마입니다.

  ```sql
  CREATE TABLE employee (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE project (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE employee_project (
      employee_id INTEGER PRIMARY KEY,
      project_id INTEGER PRIMARY KEY,
      FOREIGN KEY employee_id REFERENCES employee(id),
      FOREIGN KEY project_id REFERENCES project(id)
  )
  ```

  위에서 `employee_project` 테이블이 다대다 테이블이며, 각 관련 테이블의 기본 키로 구성된 복합 기본 키를 자연스럽게 형성합니다.

  SQLAlchemy에서 [`sqlalchemy.orm.relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수는 일반 테이블 메타데이터를 사용하여 다대다 테이블을 지정함으로써 이러한 형태의 관계를 대부분 투명하게 나타낼 수 있습니다:

  ```python
  class Employee(Base):
      __tablename__ = "employee"

      id = Column(Integer, primary_key=True)
      name = Column(String(30))

      projects = relationship(
          "Project",
          secondary=Table(
              "employee_project",
              Base.metadata,
              Column("employee_id", Integer, ForeignKey("employee.id"), primary_key=True),
              Column("project_id", Integer, ForeignKey("project.id"), primary_key=True),
          ),
          backref="employees",
      )

  class Project(Base):
      __tablename__ = "project"

      id = Column(Integer, primary_key=True)
      name = Column(String(30))
  ```

  위에서 `Employee.projects`와 이를 역참조하는 `Project.employees` 컬렉션이 정의됩니다:

  ```python
  proj = Project(name="Client A")

  emp1 = Employee(name="emp1")
  emp2 = Employee(name="emp2")

  proj.employees.extend([emp1, emp2])
  ```

  더 보기

  [association relationship](#term-association-relationship)

  [relationship](#term-relationship)

  [일대다](#term-one-to-many)

  [다대일](#term-many-to-one)

**다대일(many to one)**
  부모 매퍼 테이블의 외래 키를 관련 테이블의 기본 키에 연결하는 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 한 형태입니다. 각 부모 객체는 정확히 0개 또는 한 개의 관련 객체를 참조할 수 있습니다.

  관련 객체는 다시 자신을 참조하는 임의 개수의 부모 객체에 대해 암묵적 또는 명시적인 [일대다](#term-one-to-many) 관계를 갖습니다.

  다대일 스키마의 예입니다([일대다](#term-one-to-many) 스키마와 동일하다는 점에 유의하세요).

  ```sql
  CREATE TABLE department (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE employee (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30),
      dep_id INTEGER REFERENCES department(id)
  )
  ```

  많은 직원 레코드가 하나의 부서와 연관될 수 있으므로 `employee`에서 `department`로의 관계는 다대일입니다. SQLAlchemy 매핑은 다음과 같을 수 있습니다:

  ```python
  class Department(Base):
      __tablename__ = "department"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))

  class Employee(Base):
      __tablename__ = "employee"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))
      dep_id = Column(Integer, ForeignKey("department.id"))
      department = relationship("Department")
  ```

  더 보기

  [relationship](#term-relationship)

  [일대다](#term-one-to-many)

  [backref](#term-backref)

**다형적(polymorphic)**

**다형적으로(polymorphically)**
  한 번에 여러 타입을 처리하는 함수를 가리킵니다. SQLAlchemy에서 이 용어는 보통 쿼리 연산이 결과 집합의 정보를 기반으로 서로 다른 서브클래스를 반환하는 ORM 매핑된 클래스의 개념에 적용됩니다. 이는 일반적으로 [판별자](#term-discriminator)라고 하는 결과의 특정 열 값을 확인하여 이루어집니다.

  SQLAlchemy의 다형적 로딩은 클래스 계층 구조를 매핑하는 데 “조인”, “단일”, “구체”라는 세 가지 서로 다른 방식 중 하나 또는 그 조합을 사용함을 의미합니다. 상속 매핑에 관한 전체 설명은 [클래스 상속 계층 매핑하기](orm/inheritance.md#inheritance-toplevel) 절에 있습니다.

**대기(pending)**
  객체가 [Session](#term-Session) 안에서 가질 수 있는 주요 객체 상태 중 하나를 설명합니다. 대기 객체는 데이터베이스 아이덴티티가 없지만 최근 세션과 연관된 새 객체입니다. 세션이 플러시를 내보내고 행이 삽입되면 객체는 [영속(persistent)](#term-persistent) 상태로 이동합니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**도메인 모델(domain model)**
  문제 해결 및 소프트웨어 공학에서 도메인 모델은 특정 문제와 관련된 모든 주제의 개념적 모델입니다. 다양한 엔티티, 그 어트리뷰트, 역할, 관계와 문제 도메인을 지배하는 제약 조건을 설명합니다.

  (출처: Wikipedia)

  더 보기

  [도메인 모델(Wikipedia)](https://en.wikipedia.org/wiki/Domain_model)

**디스크립터(descriptor)**

**디스크립터(descriptors)**
  Python에서 디스크립터는 “바인딩 동작”을 하는 객체 어트리뷰트로, [디스크립터 프로토콜](https://docs.python.org/howto/descriptor.html)의 메서드가 어트리뷰트 접근을 재정의한 것입니다. 이러한 메서드는 `__get__()`, `__set__()`, `__delete__()`입니다. 객체에 이러한 메서드 중 하나라도 정의되어 있으면 그 객체를 디스크립터라고 합니다.

  SQLAlchemy에서 디스크립터는 매핑된 클래스에 어트리뷰트 동작을 제공하기 위해 많이 사용됩니다. 클래스가 다음과 같이 매핑되면:

  ```python
  class MyClass(Base):
      __tablename__ = "foo"

      id = Column(Integer, primary_key=True)
      data = Column(String)
  ```

  `MyClass` 클래스는 정의가 완료되는 시점에 [매핑됩니다](#term-mapped). 이때 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체로 시작한 `id` 및 `data` 어트리뷰트는 [계측](#term-instrumentation) 시스템에 의해 [`InstrumentedAttribute`](orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")의 인스턴스로 교체되며, 이는 위에서 언급한 `__get__()`, `__set__()`, `__delete__()` 메서드를 제공하는 디스크립터입니다. [`InstrumentedAttribute`](orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute")는 클래스 수준에서 사용하면 SQL 표현식을 생성하고,

  ```pycon+sql
  >>> print(MyClass.data == 5)
  data = :data_1
  ```

  인스턴스 수준에서는 값의 변경을 추적하며, 로드되지 않은 어트리뷰트를 데이터베이스에서 [지연 로드합니다](#term-lazy-loads):

  ```python
  >>> m1 = MyClass()
  >>> m1.id = 5
  >>> m1.data = "some data"

  >>> from sqlalchemy import inspect
  >>> inspect(m1).attrs.data.history.added
  "some data"
  ```

**레지스트리(registry)**
  프로그램의 여러 부분에 일반적으로 유용한 프로그램 상태에 관한 수명이 긴 정보를 포함하는, 일반적으로 전역에서 접근할 수 있는 객체입니다.

  더 보기

  [레지스트리(Martin Fowler)](https://martinfowler.com/eaaCatalog/registry.html)

**리플렉션(reflection)**

**리플렉션된(reflected)**
  SQLAlchemy에서 이 용어는 기존 테이블, 열, 제약 조건 및 기타 구성 요소에 관한 정보를 로드하기 위해 데이터베이스의 스키마 카탈로그를 쿼리하는 기능을 가리킵니다. SQLAlchemy에는 이 정보의 원시 데이터를 제공하는 기능과, 데이터베이스 스키마 카탈로그로부터 Core/ORM에서 사용할 수 있는 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 자동으로 구성하는 기능이 모두 포함되어 있습니다.

  더 보기

  [데이터베이스 객체 리플렉션](core/reflection.md#metadata-reflection-toplevel) - 데이터베이스 리플렉션에 관한 전체 배경 설명.

  [리플렉션된 테이블을 사용해 선언적으로 매핑하기](orm/declarative_tables.md#orm-declarative-reflected) - ORM 매핑을 리플렉션된 테이블과 통합하는 방법에 관한 배경 설명.

**마샬링(marshalling)**

**데이터 마샬링(data marshalling)**
  컴퓨터 프로그램의 서로 다른 부분 사이에서 또는 한 프로그램에서 다른 프로그램으로 데이터를 옮겨야 할 때, 객체의 메모리 표현을 저장하거나 시스템의 다른 부분으로 전송하기에 적합한 데이터 형식으로 변환하는 과정입니다. SQLAlchemy의 관점에서는 데이터를 관계형 데이터베이스에 전달하기에 적합한 형식으로 “마샬링”해야 하는 경우가 많습니다.

  더 보기

  [마샬링(Wikipedia)](https://en.wikipedia.org/wiki/Marshalling_(computer_science))

  [기존 타입 보강하기](core/custom_types.md#types-typedecorator) - SQLAlchemy의 [`TypeDecorator`](core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")는 INSERT 및 UPDATE 문을 위해 데이터베이스로 데이터를 보낼 때의 데이터 마샬링과, SELECT 문을 사용하여 데이터를 조회할 때의 “언마샬링”에 흔히 사용됩니다.

**만료(expire)**

**만료된(expired)**

**만료됩니다(expires)**

**만료(expiring)**

**만료(Expiring)**
  SQLAlchemy ORM에서 [영속(persistent)](#term-persistent) 객체 또는 때로는 [분리된(detached)](#term-detached) 객체의 데이터가 지워지는 것을 가리킵니다. 이후 객체의 어트리뷰트에 접근하면, 현재 진행 중인 트랜잭션에 저장된 대로 이 객체의 데이터를 새로 고치기 위해 [지연 로드](#term-lazy-load) SQL 쿼리가 내보내집니다.

  더 보기

  [새로 고침 / 만료](orm/session_state_management.md#session-expire)

**매핑(mapping)**

**매핑된(mapped)**

**매핑된 클래스(mapped class)**

**ORM 매핑된 클래스(ORM mapped class)**
  클래스가 [`Mapper`](orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 클래스의 인스턴스와 연관되었을 때 그 클래스가 “매핑되었다”고 합니다. 이 과정은 클래스를 데이터베이스 테이블 또는 다른 [선택 가능](#term-selectable) 구성 요소와 연관시켜, [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 클래스의 인스턴스를 영속화하고 로드할 수 있게 합니다.

  더 보기

  [ORM 매핑된 클래스 개요](orm/mapping_styles.md#orm-mapping-classes-toplevel)

**메서드 체이닝(method chaining)**

**생성적(generative)**
  SQLAlchemy 문서에서 “생성적”이라고 하는 “메서드 체이닝”은 객체의 메서드를 호출하여 객체의 상태를 구성하는 객체 지향 기법입니다. 객체에는 임의 개수의 메서드가 있으며, 각 메서드는 객체에 추가 상태가 더해진 새 객체(또는 경우에 따라 같은 객체)를 반환합니다.

  메서드 체이닝을 가장 많이 활용하는 두 SQLAlchemy 객체는 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 [`Query`](orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체입니다. 예를 들어 [`Select.where()`](core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 및 [`Select.order_by()`](core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by") 메서드를 호출하여 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 WHERE 절에 두 표현식을, 그리고 ORDER BY 절을 할당할 수 있습니다:

  ```python
  stmt = (
      select(user.c.name)
      .where(user.c.id > 5)
      .where(user.c.name.like("e%"))
      .order_by(user.c.name)
  )
  ```

  위의 각 메서드 호출은 추가 한정자가 더해진 원래 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 복사본을 반환합니다.

**메타데이터(metadata)**

**데이터베이스 메타데이터(database metadata)**

**테이블 메타데이터(table metadata)**
  “메타데이터”라는 용어는 일반적으로 “데이터를 설명하는 데이터”, 즉 그 자체가 다른 종류의 데이터의 형식 및/또는 구조를 나타내는 데이터를 가리킵니다. SQLAlchemy에서 “메타데이터”라는 용어는 일반적으로 [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 구성 요소를 가리키며, 이는 특정 데이터베이스에 존재할 수 있는 테이블, 열, 제약 조건 및 기타 [DDL](#term-DDL) 객체에 관한 정보의 컬렉션입니다.

  더 보기

  [메타데이터 매핑(Martin Fowler)](https://www.martinfowler.com/eaaCatalog/metadataMapping.html)

  [데이터베이스 메타데이터로 작업하기](tutorial/metadata.md#tutorial-working-with-metadata) - [SQLAlchemy 통합 튜토리얼](tutorial/index.md#unified-tutorial)에 있음

**명령형(imperative)**

**선언적(declarative)**
  SQLAlchemy ORM에서 이 용어는 Python 클래스를 데이터베이스 테이블에 매핑하는 서로 다른 두 가지 스타일을 가리킵니다.

  더 보기

  [선언적 매핑](orm/mapping_styles.md#orm-declarative-mapping)

  [명령형 매핑](orm/mapping_styles.md#orm-imperative-mapping)

**믹스인 클래스(mixin class)**

**믹스인 클래스(mixin classes)**
  다른 클래스의 부모 클래스가 될 필요 없이 다른 클래스가 사용할 메서드나 어트리뷰트를 포함하는 클래스를 두는 일반적인 객체 지향 패턴입니다.

  더 보기

  [믹스인(Wikipedia)](https://en.wikipedia.org/wiki/Mixin)

**바인딩된 매개변수(bound parameter)**

**바인딩된 매개변수(bound parameters)**

**바인딩 매개변수(bind parameter)**

**바인딩 매개변수(bind parameters)**
  바인딩된 매개변수는 데이터를 [DBAPI](#term-DBAPI) 데이터베이스 드라이버에 전달하는 주된 수단입니다. 호출할 연산은 SQL 문 문자열을 기반으로 하지만, 데이터 값 자체는 별도로 전달됩니다. 드라이버에는 이러한 문자열을 안전하게 처리하여 백엔드 데이터베이스 서버에 전달하는 로직이 있으며, 이는 매개변수를 SQL 문자열 자체에 형식화하거나 별도의 프로토콜을 사용하여 데이터베이스에 전달하는 것일 수 있습니다.

  데이터베이스 드라이버가 이를 수행하는 구체적인 시스템은 호출자에게 중요하지 않습니다. 핵심은 외부에서 볼 때 데이터가 SQL 문자열 자체의 일부가 아니라 **항상** 별도로 전달되어야 한다는 것입니다. 이는 SQL 인젝션에 대한 적절한 보안을 갖추는 데에도, 드라이버가 최상의 성능을 내도록 하는 데에도 필수적입니다.

  더 보기

  [Prepared Statement](https://en.wikipedia.org/wiki/Prepared_statement) - Wikipedia

  [bind parameters](https://use-the-index-luke.com/sql/where-clause/bind-parameters) - Use The Index, Luke!

  [매개변수 보내기](tutorial/dbapi_transactions.md#tutorial-sending-parameters) - [SQLAlchemy 통합 튜토리얼](tutorial/index.md#unified-tutorial)에 있음

**반복 가능한 읽기(repeatable read)**
  네 가지 데이터베이스 [격리](#term-isolation) 수준 중 하나인 반복 가능한 읽기는 [커밋된 읽기](#term-read-committed)의 모든 격리를 갖추고 있으며, 추가로 트랜잭션 안에서 읽은 특정 행의 값이 그 시점부터 해당 트랜잭션이 지속되는 동안 이후의 외부 변경(즉 다른 동시 UPDATE 문에 의한 변경)을 받지 않음을 보장하는 특징이 있습니다.

**버전 ID 열(version id column)**
  SQLAlchemy에서 이는 행의 값이 변경됨에 따라 특정 행의 “버전”을 추적하는 특정 테이블 열의 사용을 가리킵니다. “버전 ID 열”을 서로 다른 방식으로 활용하는 다양한 종류의 관계형 패턴이 있지만, SQLAlchemy의 ORM에는 행이 새 정보로 UPDATE될 때 오래된 데이터인지 검사하는 수단으로 이러한 열을 구성할 수 있게 하는 특정 기능이 포함되어 있습니다. 행에 새 데이터를 넣으려 할 때 이 열의 마지막으로 알려진 “버전”이 행의 버전과 일치하지 않으면, 오래된 정보를 기반으로 동작하고 있음을 알 수 있습니다.

  흔히 “시간적(temporal)” 데이터라고 하는 “버전이 지정된” 행을 데이터베이스에 저장하는 다른 방법도 있습니다. SQLAlchemy의 버전 관리 기능 외에도 문서에 몇 가지 예제가 더 있습니다. 아래 링크를 참고하세요.

  더 보기

  [버전 카운터 구성하기](orm/versioning.md#mapper-version-counter) - SQLAlchemy에 내장된 버전 ID 기능.

  [객체 버전 관리](orm/examples.md#examples-versioning) - 행의 버전을 시간적으로 관리하는 다른 매핑 예제.

**복합 기본 키(composite primary key)**
  둘 이상의 열을 갖는 [기본 키](#term-primary-key)입니다. 특정 데이터베이스 행은 단일 값이 아니라 둘 이상의 열을 기준으로 고유합니다.

  더 보기

  [primary key](#term-primary-key)

**분리된(detached)**
  객체가 [Session](#term-Session) 안에서 가질 수 있는 주요 객체 상태 중 하나를 설명합니다. 분리된 객체는 데이터베이스 아이덴티티(즉 기본 키)는 있지만 어떤 세션과도 연관되지 않은 객체입니다. 이전에 [영속(persistent)](#term-persistent) 상태였다가 제외(expunge)되었거나 소유 세션이 닫혀 세션에서 제거된 객체는 분리된 상태로 이동합니다. 분리된 상태는 일반적으로 객체를 세션 사이에서 이동하거나 외부 객체 캐시로/에서 이동할 때 사용됩니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**삭제된(deleted)**
  객체가 [Session](#term-Session) 안에서 가질 수 있는 주요 객체 상태 중 하나를 설명합니다. 삭제된 객체는 이전에 영속 상태였으며, 플러시 안에서 해당 행을 삭제하는 DELETE 문이 데이터베이스로 내보내진 객체입니다. 세션의 트랜잭션이 커밋되면 객체는 [분리된(detached)](#term-detached) 상태로 이동합니다. 반대로 세션의 트랜잭션이 롤백되면 DELETE가 되돌려지고 객체는 [영속(persistent)](#term-persistent) 상태로 돌아갑니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**상관시킵니다(correlates)**

**상관 서브쿼리(correlated subquery)**

**상관 서브쿼리(correlated subqueries)**
  [서브쿼리](#term-subquery)가 둘러싼 `SELECT`의 데이터에 의존하면 상관된 것입니다.

  아래에서 서브쿼리는 `email_address` 테이블에서 집계 값 `MIN(a.id)`를 선택하며, `user_account.id`의 각 값에 대해 호출되어 이 열의 값을 `email_address.user_account_id` 열과 상관시킵니다.

  ```sql
  SELECT user_account.name, email_address.email
   FROM user_account
   JOIN email_address ON user_account.id=email_address.user_account_id
   WHERE email_address.id = (
      SELECT MIN(a.id) FROM email_address AS a
      WHERE a.user_account_id=user_account.id
   )
  ```

  위 서브쿼리는 이 중첩 쿼리의 `FROM` 절에 없는 `user_account` 테이블을 참조합니다. 대신 `user_account` 테이블은 둘러싼 쿼리에서 받으며, `user_account`에서 선택된 각 행마다 서브쿼리가 별개로 실행됩니다.

  상관 서브쿼리는 대부분의 경우 바로 둘러싼 `SELECT` 문의 [WHERE 절](#term-WHERE-clause) 또는 [열 절](#term-columns-clause)과 ORDER BY 또는 HAVING 절에 존재합니다.

  덜 흔한 경우로 상관 서브쿼리가 둘러싼 `SELECT`의 [FROM 절](#term-FROM-clause)에 존재할 수 있습니다. 이러한 경우의 상관은 일반적으로 둘러싼 `SELECT` 자체가 다음과 같이 다른 `SELECT`의 WHERE, ORDER BY, 열 또는 HAVING 절에 둘러싸여 있기 때문입니다.

  ```sql
  SELECT parent.id FROM parent
  WHERE EXISTS (
      SELECT * FROM (
          SELECT child.id AS id, child.parent_id AS parent_id, child.pos AS pos
          FROM child
          WHERE child.parent_id = parent.id ORDER BY child.pos
      LIMIT 3)
  WHERE id = 7)
  ```

  한 `SELECT`에서, 자신의 `FROM` 절을 통해 상관 쿼리를 둘러싸는 `SELECT`로 직접 상관시키는 것은 불가능합니다. 상관은 둘러싼 문의 FROM 절에서 원래 원본 행을 사용할 수 있게 된 후에만 진행될 수 있기 때문입니다.

**서브쿼리(subquery)**

**스칼라 서브쿼리(scalar subquery)**
  둘러싼 `SELECT` 안에 포함된 `SELECT` 문을 가리킵니다.

  서브쿼리는 크게 두 가지로 나뉩니다. 하나는 “스칼라 select”라고 하며 반드시 정확히 하나의 행과 하나의 열을 반환해야 하고, 다른 하나는 “파생 테이블”로 동작하며 다른 select의 FROM 절에 행의 원본으로 사용됩니다. 스칼라 select는 둘러싼 select의 [WHERE 절](#term-WHERE-clause), [열 절](#term-columns-clause), ORDER BY 절 또는 HAVING 절에 배치할 수 있으며, 파생 테이블 형태는 둘러싼 `SELECT`의 FROM 절에 배치할 수 있습니다.

  예제는 다음과 같습니다.

  1. 둘러싼 `SELECT`의 [열 절](#term-columns-clause)에 배치된 스칼라 서브쿼리입니다. 이 예제의 서브쿼리는 선택하는 행의 일부가 둘러싼 문을 통해 주어지므로 [상관 서브쿼리](#term-correlated-subquery)입니다.

     ```sql
     SELECT id, (SELECT name FROM address WHERE address.user_id=user.id)
     FROM user
     ```
  2. 둘러싼 `SELECT`의 [WHERE 절](#term-WHERE-clause)에 배치된 스칼라 서브쿼리입니다. 이 예제의 서브쿼리는 고정된 결과를 선택하므로 상관되지 않습니다.

     ```sql
     SELECT id, name FROM user
     WHERE status=(SELECT status_id FROM status_code WHERE code='C')
     ```
  3. 둘러싼 `SELECT`의 [FROM 절](#term-FROM-clause)에 배치된 파생 테이블 서브쿼리입니다. 이러한 서브쿼리에는 거의 항상 별칭 이름이 지정됩니다.

     ```sql
     SELECT user.id, user.name, ad_subq.email_address
     FROM
         user JOIN
         (select user_id, email_address FROM address WHERE address_type='Q') AS ad_subq
         ON user.id = ad_subq.user_id
     ```

**선택 가능 객체(selectable)**
  행의 컬렉션을 나타내는 SQL 구성 요소를 설명하기 위해 SQLAlchemy에서 사용하는 용어입니다. 이는 [관계 대수](#term-relational-algebra)의 “관계(relation)” 개념과 대체로 비슷합니다. SQLAlchemy에서 [`Selectable`](core/selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable") 클래스를 서브클래스화하는 객체는 SQLAlchemy Core를 사용할 때 “선택 가능 객체”로 사용할 수 있는 것으로 간주됩니다. 가장 일반적인 두 구성 요소는 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문입니다.

**센티널(sentinel)**

**삽입 센티널(insert sentinel)**
  RETURNING 등을 사용하여 다시 전달된 행에 대해 INSERT된 데이터 레코드를 추적하기 위해 대량 [insertmanyvalues](#term-insertmanyvalues) 연산에 사용할 수 있는 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 가리키는 SQLAlchemy 전용 용어입니다. 이러한 열 구성은 [insertmanyvalues](#term-insertmanyvalues) 기능이 한 번에 많은 행에 대해 최적화된 INSERT..RETURNING 문을 수행하면서도 반환된 행의 순서가 입력 데이터와 일치하도록 보장할 수 있어야 하는 경우에 필요합니다.

  일반적인 사용 사례에서 SQLAlchemy SQL 컴파일러는 대리 정수 기본 키 열을 자동으로 “삽입 센티널”로 활용할 수 있으며 사용자 구성이 필요하지 않습니다. 서버에서 생성된 다른 종류의 기본 키 값을 사용하는 덜 흔한 경우에는, 한 번에 많은 행을 삽입하는 INSERT 문을 최적화하기 위해 [테이블 메타데이터](#term-table-metadata) 안에 명시적인 “삽입 센티널” 열을 선택적으로 구성할 수 있습니다.

  더 보기

  [RETURNING 행을 매개변수 집합과 대응시키기](core/connections.md#engine-insertmanyvalues-returning-order) - [INSERT 문의 “Insert Many Values” 동작](core/connections.md#engine-insertmanyvalues) 절

**순환 복잡도(cyclomatic complexity)**
  프로그램 소스 코드를 통과할 수 있는 경로의 수를 기반으로 코드 복잡도를 측정하는 척도입니다.

  더 보기

  [순환 복잡도](https://en.wikipedia.org/wiki/Cyclomatic_complexity)

**아이덴티티 맵(identity map)**
  Python 객체와 그 데이터베이스 아이덴티티 사이의 매핑입니다. 아이덴티티 맵은 ORM [Session](#term-Session) 객체와 연관된 컬렉션이며, 아이덴티티를 키로 하여 모든 데이터베이스 객체의 단일 인스턴스를 유지합니다. 이 패턴의 장점은 특정 데이터베이스 아이덴티티에 대해 일어나는 모든 연산이 하나의 객체 인스턴스로 투명하게 조율된다는 것입니다. 아이덴티티 맵을 [격리된](#term-isolated) 트랜잭션과 함께 사용할 때, 특정 기본 키를 가진 것으로 알려진 객체에 대한 참조를 갖는 것은 실용적인 관점에서 실제 데이터베이스 행에 대한 프록시로 간주할 수 있습니다.

  더 보기

  [아이덴티티 맵(Martin Fowler)](https://martinfowler.com/eaaCatalog/identityMap.html)

  [기본 키로 가져오기](orm/session_basics.md#session-get) - 기본 키로 아이덴티티 맵에서 객체를 조회하는 방법

**아이덴티티 키(identity key)**
  데이터베이스 안에서의 기본 키 아이덴티티와 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") [아이덴티티 맵](#term-identity-map) 안에서의 고유 아이덴티티를 식별하는, ORM 매핑된 객체와 연관된 키입니다.

  SQLAlchemy에서는 [`inspect()`](core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") API를 사용하여 [`InstanceState`](orm/internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState") 추적 객체를 반환받은 다음 `InstanceState.key` 어트리뷰트를 확인하여 ORM 객체의 아이덴티티 키를 볼 수 있습니다:

  ```python
  >>> from sqlalchemy import inspect
  >>> inspect(some_object).key
  (<class '__main__.MyTable'>, (1,), None)
  ```

  더 보기

  [identity map](#term-identity-map)

**역참조(backref)**

**양방향 관계(bidirectional relationship)**
  서로 다른 두 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 객체를 상호 연관시켜, 어느 한쪽에 변경이 일어날 때 메모리에서 서로 조율하게 하는 [관계](#term-relationship) 시스템의 확장입니다. 이 두 관계를 구성하는 가장 일반적인 방법은 한쪽에 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수를 명시적으로 사용하고 `backref` 키워드를 지정하여 다른 쪽 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")이 자동으로 생성되게 하는 것입니다. [일대다](#term-one-to-many)에서 사용한 예제에 대해 이를 다음과 같이 보여 줄 수 있습니다:

  ```python
  class Department(Base):
      __tablename__ = "department"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))
      employees = relationship("Employee", backref="department")

  class Employee(Base):
      __tablename__ = "employee"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))
      dep_id = Column(Integer, ForeignKey("department.id"))
  ```

  backref는 일대다, 다대일, [다대다](#term-many-to-many)를 포함한 모든 관계에 적용할 수 있습니다.

  더 보기

  [relationship](#term-relationship)

  [일대다](#term-one-to-many)

  [다대일](#term-many-to-one)

  [다대다](#term-many-to-many)

**연결된(attached)**
  현재 특정 [Session](#term-Session)과 연관되어 있는 ORM 객체를 나타냅니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**연관 관계(association relationship)**
  중간에 있는 연관 테이블을 사용하여 두 테이블을 연결하는 2단 [관계](#term-relationship)입니다. 연관 관계는 [다대다](#term-many-to-many) 관계와 달리, 다대다의 경우처럼 [`sqlalchemy.orm.relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소가 다대다 테이블을 보이지 않게 처리하는 대신 전체 클래스가 다대다 테이블을 매핑하므로 추가 어트리뷰트를 명시적으로 사용할 수 있습니다.

  예를 들어 직원을 프로젝트와 연관시키면서 프로젝트에서 해당 직원의 구체적인 역할도 저장하려면, 관계형 스키마는 다음과 같을 수 있습니다.

  ```sql
  CREATE TABLE employee (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE project (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE employee_project (
      employee_id INTEGER PRIMARY KEY,
      project_id INTEGER PRIMARY KEY,
      role_name VARCHAR(30),
      FOREIGN KEY employee_id REFERENCES employee(id),
      FOREIGN KEY project_id REFERENCES project(id)
  )
  ```

  위 스키마에 대한 SQLAlchemy 선언적 매핑은 다음과 같을 수 있습니다:

  ```python
  class Employee(Base):
      __tablename__ = "employee"

      id = Column(Integer, primary_key=True)
      name = Column(String(30))

  class Project(Base):
      __tablename__ = "project"

      id = Column(Integer, primary_key=True)
      name = Column(String(30))

  class EmployeeProject(Base):
      __tablename__ = "employee_project"

      employee_id = Column(Integer, ForeignKey("employee.id"), primary_key=True)
      project_id = Column(Integer, ForeignKey("project.id"), primary_key=True)
      role_name = Column(String(30))

      project = relationship("Project", backref="project_employees")
      employee = relationship("Employee", backref="employee_projects")
  ```

  역할 이름을 지정하여 직원을 프로젝트에 추가할 수 있습니다:

  ```python
  proj = Project(name="Client A")

  emp1 = Employee(name="emp1")
  emp2 = Employee(name="emp2")

  proj.project_employees.extend(
      [
          EmployeeProject(employee=emp1, role_name="tech lead"),
          EmployeeProject(employee=emp2, role_name="account executive"),
      ]
  )
  ```

  더 보기

  [다대다](#term-many-to-many)

**열 절(columns clause)**
  결과 집합에 반환할 SQL 표현식을 열거하는 `SELECT` 문의 부분입니다. 표현식은 `SELECT` 키워드 바로 뒤에 오며 쉼표로 구분된 개별 표현식의 목록입니다.

  E.g.:

  ```sql
  SELECT user_account.name, user_account.email
  FROM user_account WHERE user_account.name = 'fred'
  ```

  위에서 열 목록 `user_acount.name`, `user_account.email`이 `SELECT`의 열 절입니다.

**영속(persistent)**
  객체가 [Session](#term-Session) 안에서 가질 수 있는 주요 객체 상태 중 하나를 설명합니다. 영속 객체는 데이터베이스 아이덴티티(즉 기본 키)가 있고 현재 세션과 연관된 객체입니다. 이전에 [대기(pending)](#term-pending) 상태였다가 이제 삽입된 모든 객체는 영속 상태이며, 세션이 데이터베이스에서 로드한 모든 객체도 마찬가지입니다. 영속 객체가 세션에서 제거되면 [분리된(detached)](#term-detached) 객체라고 합니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**외래 키 제약 조건(foreign key constraint)**
  두 테이블 사이의 참조 제약 조건입니다. 외래 키는 다른 테이블의 [후보 키](#term-candidate-key)와 일치하는 관계형 테이블의 필드 또는 필드 집합입니다. 외래 키는 테이블을 상호 참조하는 데 사용할 수 있습니다. (출처: Wikipedia)

  외래 키 제약 조건은 표준 SQL에서 다음과 같은 [DDL](#term-DDL)을 사용하여 테이블에 추가할 수 있습니다.

  ```sql
  ALTER TABLE employee ADD CONSTRAINT dep_id_fk
  FOREIGN KEY (employee) REFERENCES department (dep_id)
  ```

  더 보기

  [외래 키 제약 조건(Wikipedia)](https://en.wikipedia.org/wiki/Foreign_key_constraint)

**원자성(atomicity)**
  원자성은 [ACID](#term-ACID) 모델의 구성 요소 중 하나이며, 각 트랜잭션이 “전부 아니면 전무”일 것을 요구합니다. 트랜잭션의 한 부분이 실패하면 전체 트랜잭션이 실패하고 데이터베이스 상태는 변경되지 않은 채로 남습니다. 원자적 시스템은 정전, 오류, 충돌을 포함한 모든 상황에서 원자성을 보장해야 합니다. (출처: Wikipedia)

  더 보기

  [ACID](#term-ACID)

  [원자성(Wikipedia)](https://en.wikipedia.org/wiki/Atomicity_(database_systems))

**일관성(consistency)**
  일관성은 [ACID](#term-ACID) 모델의 구성 요소 중 하나이며, 모든 트랜잭션이 데이터베이스를 하나의 유효한 상태에서 다른 유효한 상태로 옮기도록 보장합니다. 데이터베이스에 기록되는 모든 데이터는 [제약 조건](#term-constraints), 캐스케이드, 트리거 및 이들의 조합을 포함하되 이에 국한되지 않는, 정의된 모든 규칙에 따라 유효해야 합니다. (출처: Wikipedia)

  더 보기

  [ACID](#term-ACID)

  [일관성(Wikipedia)](https://en.wikipedia.org/wiki/Consistency_(database_systems))

**일대다(one to many)**
  부모 매퍼 테이블의 기본 키를 관련 테이블의 외래 키에 연결하는 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 한 형태입니다. 각 고유 부모 객체는 0개 이상의 고유한 관련 객체를 참조할 수 있습니다.

  관련 객체는 다시 부모 객체에 대해 암묵적 또는 명시적인 [다대일](#term-many-to-one) 관계를 갖습니다.

  일대다 스키마의 예입니다([다대일](#term-many-to-one) 스키마와 동일하다는 점에 유의하세요).

  ```sql
  CREATE TABLE department (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30)
  )

  CREATE TABLE employee (
      id INTEGER PRIMARY KEY,
      name VARCHAR(30),
      dep_id INTEGER REFERENCES department(id)
  )
  ```

  많은 직원 레코드가 하나의 부서와 연관될 수 있으므로 `department`에서 `employee`로의 관계는 일대다입니다. SQLAlchemy 매핑은 다음과 같을 수 있습니다:

  ```python
  class Department(Base):
      __tablename__ = "department"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))
      employees = relationship("Employee")

  class Employee(Base):
      __tablename__ = "employee"
      id = Column(Integer, primary_key=True)
      name = Column(String(30))
      dep_id = Column(Integer, ForeignKey("department.id"))
  ```

  더 보기

  [relationship](#term-relationship)

  [다대일](#term-many-to-one)

  [backref](#term-backref)

**일시적(transient)**
  객체가 [Session](#term-Session) 안에서 가질 수 있는 주요 객체 상태 중 하나를 설명합니다. 일시적 객체는 데이터베이스 아이덴티티가 없고 아직 세션과 연관되지 않은 새 객체입니다. 객체가 세션에 추가되면 [대기(pending)](#term-pending) 상태로 이동합니다.

  더 보기

  [객체 상태에 대한 간단한 소개](orm/session_state_management.md#session-object-states)

**작업 단위(unit of work)**
  객체 관계 매퍼와 같은 영속화 시스템이 일련의 객체에 가해진 변경 사항의 목록을 유지하고, 대기 중인 모든 변경 사항을 주기적으로 데이터베이스에 플러시하는 소프트웨어 아키텍처입니다.

  SQLAlchemy의 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 작업 단위 패턴을 구현하며, [`Session.add()`](orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add")와 같은 메서드를 사용하여 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가된 객체는 작업 단위 스타일의 영속화에 참여합니다.

  SQLAlchemy에서 작업 단위 영속화가 어떤 모습인지 살펴보려면 [SQLAlchemy 통합 튜토리얼](tutorial/index.md#unified-tutorial)의 [ORM을 사용한 데이터 조작](tutorial/orm_data_manipulation.md#tutorial-orm-data-manipulation) 절부터 시작하세요. 그런 다음 더 자세한 내용은 일반 레퍼런스 문서의 [Session 사용의 기초](orm/session_basics.md#id1)를 참고하세요.

  더 보기

  [작업 단위(Martin Fowler)](https://martinfowler.com/eaaCatalog/unitOfWork.html)

  [ORM을 사용한 데이터 조작](tutorial/orm_data_manipulation.md#tutorial-orm-data-manipulation)

  [Session 사용의 기초](orm/session_basics.md#id1)

**제약 조건(constraint)**

**제약 조건(constraints)**

**제약된(constrained)**
  데이터의 유효성과 일관성을 보장하기 위해 관계형 데이터베이스 안에 설정하는 규칙입니다. 일반적인 제약 조건 형태로는 [기본 키 제약 조건](#term-primary-key-constraint), [외래 키 제약 조건](#term-foreign-key-constraint), [체크 제약 조건](#term-check-constraint)이 있습니다.

**즉시 로드(eager load)**

**즉시 로드(eager loads)**

**즉시 로드된(eager loaded)**

**즉시 로딩(eager loading)**

**즉시 로드하다(eagerly load)**
  객체 관계 매핑에서 “즉시 로드”는 객체 자체가 데이터베이스에서 로드되는 것과 동시에 데이터베이스 쪽 값으로 채워지는 어트리뷰트를 가리킵니다. SQLAlchemy에서 “즉시 로딩”이라는 용어는 보통 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하여 매핑 간에 연결된 객체의 관련 컬렉션과 인스턴스를 가리키지만, [상속](orm/inheritance.md#inheritance-toplevel) 매핑을 사용할 때처럼 쿼리 대상인 특정 테이블과 관련된 다른 테이블에서 추가 열 어트리뷰트를 로드하는 것을 가리킬 수도 있습니다.

  즉시 로딩은 [지연 로딩](#term-lazy-loading)의 반대입니다.

  더 보기

  [관계 로딩 기법](orm/queryguide/relationships.md)

**지속성(durability)**
  지속성은 트랜잭션이 커밋되고 나면 정전, 충돌 또는 오류가 발생하더라도 그 상태가 유지됨을 의미하는 [ACID](#term-ACID) 모델의 속성입니다. 예를 들어 관계형 데이터베이스에서는 일련의 SQL 문이 실행되면 (직후에 데이터베이스가 충돌하더라도) 결과가 영구적으로 저장되어야 합니다. (출처: Wikipedia)

  더 보기

  [ACID](#term-ACID)

  [지속성(Wikipedia)](https://en.wikipedia.org/wiki/Durability_(database_systems))

**지연 로드(lazy load)**

**지연 로드(lazy loads)**

**지연 로드된(lazy loaded)**

**지연 로딩(lazy loading)**
  객체 관계 매핑에서 “지연 로드”는 일반적으로 객체가 처음 로드될 때, 일정 기간 동안 데이터베이스 쪽 값을 포함하지 않는 어트리뷰트를 가리킵니다. 대신 어트리뷰트는 처음 사용될 때 데이터베이스로 가서 데이터를 로드하게 하는 *메모이제이션*을 받습니다. 이 패턴을 사용하면 관련 테이블의 어트리뷰트를 즉시 다룰 필요가 없으므로, 객체를 가져올 때의 복잡성과 소요 시간을 줄일 수 있는 경우가 있습니다.

  지연 로딩은 [즉시 로딩](#term-eager-loading)의 반대입니다.

  SQLAlchemy에서 지연 로딩은 ORM의 핵심 기능이며, 사용자 정의 클래스에 [매핑된](#term-mapped) 어트리뷰트에 적용됩니다. 데이터베이스 열이나 관련 객체를 참조하는 어트리뷰트에 접근했을 때 로드된 값이 없으면, ORM은 현재 객체가 [영속(persistent)](#term-persistent) 상태로 연관된 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 활용하여 현재 트랜잭션에서 SELECT 문을 내보내며, 진행 중인 트랜잭션이 없으면 새 트랜잭션을 시작합니다. 객체가 [분리된(detached)](#term-detached) 상태이고 어떤 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과도 연관되어 있지 않으면 이는 오류 상태로 간주되며, [정보를 담은 예외](errors.md#error-bhk3)가 발생합니다.

  더 보기

  [지연 로드(Martin Fowler)](https://martinfowler.com/eaaCatalog/lazyLoad.html)

  [N plus one problem](#term-N-plus-one-problem)

  [열 로딩 옵션](orm/queryguide/columns.md#loading-columns) - ORM 매핑된 열의 지연 로딩에 관한 정보 포함

  [관계 로딩 기법](orm/queryguide/relationships.md) - ORM 관련 객체의 지연 로딩에 관한 정보 포함

  [AsyncSession을 사용할 때 암묵적 IO 방지하기](orm/extensions/asyncio.md#asyncio-orm-avoid-lazyloads) - [비동기 I/O(asyncio)](orm/extensions/asyncio.md#asyncio-toplevel) 확장을 사용할 때 지연 로딩을 피하는 팁

**지연 초기화(lazy initialization)**
  객체 생성, 데이터 채우기, 다른 서비스와의 연결 설정과 같은 초기화 동작을 해당 리소스가 필요해질 때까지 지연시키는 전략입니다.

  더 보기

  [지연 초기화(Wikipedia)](https://en.wikipedia.org/wiki/Lazy_initialization)

**직렬화 가능(serializable)**
  네 가지 데이터베이스 [격리](#term-isolation) 수준 중 하나인 직렬화 가능은 [반복 가능한 읽기](#term-repeatable-read)의 모든 격리를 갖추고 있으며, 추가로 잠금 기반 접근 방식 안에서 이른바 “팬텀 읽기”가 발생할 수 없음을 보장합니다. 이는 다른 트랜잭션의 범위 안에서 INSERT되거나 DELETE된 행이 이 트랜잭션 안에서 감지되지 않음을 의미합니다. 이 트랜잭션 안에서 읽은 행은 계속 존재하는 것이 보장되고, 존재하지 않는 행은 다른 트랜잭션에서 삽입되어 나타날 수 없음이 보장됩니다.

  직렬화 가능 격리는 일반적으로 이러한 효과를 얻기 위해 행 또는 행 범위의 잠금에 의존하며, 교착 상태의 가능성을 높이고 성능을 저하시킬 수 있습니다. 잠금에 기반하지 않는 방식도 있지만, 이러한 방식은 쓰기 충돌이 감지되면 필연적으로 트랜잭션을 거부하는 것에 의존합니다.

**체크 제약 조건(check constraint)**
  체크 제약 조건은 관계형 데이터베이스의 테이블에 항목을 추가하거나 업데이트할 때 유효한 데이터를 정의하는 조건입니다. 체크 제약 조건은 테이블의 각 행에 적용됩니다.

  (출처: Wikipedia)

  체크 제약 조건은 표준 SQL에서 다음과 같은 [DDL](#term-DDL)을 사용하여 테이블에 추가할 수 있습니다.

  ```sql
  ALTER TABLE distributors ADD CONSTRAINT zipchk CHECK (char_length(zipcode) = 5);
  ```

  더 보기

  [CHECK 제약 조건(Wikipedia)](https://en.wikipedia.org/wiki/Check_constraint)

**카티션 곱(cartesian product)**
  두 집합 A와 B가 주어졌을 때, 카티션 곱은 a가 A에 속하고 b가 B에 속하는 모든 순서쌍 (a, b)의 집합입니다.

  SQL 데이터베이스의 관점에서 카티션 곱은 한 테이블의 행과 다른 테이블의 행 사이에 어떤 종류의 기준도 (직접적으로든 간접적으로든) 설정하지 않고 둘 이상의 테이블(또는 다른 서브쿼리)에서 선택할 때 발생합니다. 테이블 A와 테이블 B에서 동시에 SELECT하면, B의 첫 번째 행에 짝지어진 A의 모든 행을 얻고, 그다음 B의 두 번째 행에 짝지어진 A의 모든 행을 얻는 식으로, A의 모든 행이 B의 모든 행과 짝지어질 때까지 계속됩니다.

  카티션 곱은 엄청난 결과 집합을 생성하며, 방지하지 않으면 클라이언트 애플리케이션을 쉽게 충돌시킬 수 있습니다.

  더 보기

  [카티션 곱(Wikipedia)](https://en.wikipedia.org/wiki/Cartesian_product)

**캐스케이드(cascade)**
  특정 객체에서 일어나는 ORM 영속화 동작이 그 객체와 직접 연관된 다른 객체로 확장되는 방식을 설명하기 위해 SQLAlchemy에서 사용하는 용어입니다. SQLAlchemy에서 이러한 객체 연관은 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소를 사용하여 구성합니다. [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에는 특정 영속화 연산이 캐스케이드되는 방식에 관한 옵션을 제공하는 [`relationship.cascade`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship")라는 매개변수가 있습니다.

  “cascades”라는 용어와 SQLAlchemy에서 이 시스템의 일반적인 아키텍처는 좋든 나쁘든 Hibernate ORM에서 빌려 온 것입니다.

  더 보기

  [캐스케이드](orm/cascades.md#unitofwork-cascades)

**커밋되지 않은 읽기(read uncommitted)**
  네 가지 데이터베이스 [격리](#term-isolation) 수준 중 하나인 커밋되지 않은 읽기는, 트랜잭션 안에서 데이터베이스 데이터에 가한 변경이 트랜잭션이 커밋될 때까지 영구적이 되지 않는 특징이 있습니다. 그러나 커밋되지 않은 읽기에서는 다른 트랜잭션에서 커밋되지 않은 데이터를 또 다른 트랜잭션의 범위 안에서 볼 수 있으며, 이를 “더티 읽기”라고 합니다.

**커밋된 읽기(read committed)**
  네 가지 데이터베이스 [격리](#term-isolation) 수준 중 하나인 커밋된 읽기는, 아직 커밋되지 않은 다른 동시 트랜잭션의 데이터가 트랜잭션에 노출되지 않게 하여 이른바 “더티 읽기”를 방지하는 특징이 있습니다. 그러나 커밋된 읽기에서는 반복 불가능한 읽기가 있을 수 있습니다. 즉 다른 트랜잭션이 변경 사항을 커밋했다면 행의 데이터를 두 번째로 읽을 때 데이터가 바뀔 수 있습니다.

**커서(cursor)**
  데이터베이스의 레코드를 순회할 수 있게 하는 제어 구조입니다. Python DBAPI에서 커서 객체는 사실 문 실행의 시작점이자 결과를 가져오는 데 사용되는 인터페이스입니다.

  더 보기

  [커서 객체(pep-249)](https://www.python.org/dev/peps/pep-0249/#cursor-objects)

  [커서(Wikipedia)](https://en.wikipedia.org/wiki/Cursor_(databases))

**판별자(discriminator)**
  특정 들어오는 결과 행에 어떤 종류의 매핑된 클래스를 적용해야 하는지 결정하기 위해 [다형적](#term-polymorphic) 로딩 중에 사용되는 결과 집합 열입니다.

  더 보기

  [클래스 상속 계층 매핑하기](orm/inheritance.md#inheritance-toplevel)

**퍼사드(facade)**
  더 복잡한 기반 코드나 구조적 코드를 가리는 전면 인터페이스 역할을 하는 객체입니다.

  더 보기

  [퍼사드 패턴(Wikipedia)](https://en.wikipedia.org/wiki/Facade_pattern)

**플러그인(plugin)**

**플러그인 활성화(plugin-enabled)**

**플러그인 전용(plugin-specific)**
  “플러그인 활성화” 또는 “플러그인 전용”은 일반적으로 ORM 컨텍스트에서 사용될 때 다르게 동작하는 SQLAlchemy Core의 함수나 메서드를 나타냅니다.

  SQLAlchemy에서는 [`Select`](core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체와 같은 Core 구성 요소가 “플러그인” 시스템에 참여할 수 있으며, 이 시스템은 기본적으로 존재하지 않는 추가 동작과 기능을 객체에 주입할 수 있습니다.

  구체적으로 주된 “플러그인”은 “orm” 플러그인이며, 이는 SQLAlchemy ORM이 ORM 결과를 반환하는 SQL 쿼리를 구성하고 실행하기 위해 Core 구성 요소를 활용하는 시스템의 기반이 됩니다.

  더 보기

  [ORM Query Unified with Core Select](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-unify-select)

**플러시(flush)**

**플러시(flushing)**

**플러시된(flushed)**
  [작업 단위](#term-unit-of-work)가 변경 사항을 데이터베이스로 내보내는 데 사용하는 실제 과정을 가리킵니다. SQLAlchemy에서 이 과정은 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 통해 일어나며 보통 자동이지만 수동으로 제어할 수도 있습니다.

  더 보기

  [플러시](orm/session_basics.md#session-flushing)

**해제(release)**

**해제합니다(releases)**

**해제된(released)**
  SQLAlchemy의 맥락에서 “해제된”이라는 용어는 특정 데이터베이스 연결의 사용을 끝내는 과정을 가리킵니다. SQLAlchemy는 연결 풀을 사용하며, 이를 통해 데이터베이스 연결의 수명을 구성할 수 있습니다. 풀링된 연결을 사용할 때 이를 “닫는” 과정, 즉 `connection.close()`와 같은 문을 호출하는 것은 연결이 기존 풀로 반환되는 효과가 있을 수도 있고, 해당 연결이 가리키는 기반 TCP/IP 연결을 실제로 종료하는 효과가 있을 수도 있습니다. 어느 쪽이 일어나는지는 구성과 풀의 현재 상태에 따라 다릅니다. 그래서 “연결 사용을 마쳤을 때 연결에 대해 해야 할 일을 무엇이든 하라”는 의미로 *해제된*이라는 용어를 대신 사용했습니다.

  이 용어는 실제로 “해제”하는 것이 연결에 누적된 모든 트랜잭션 상태임을 더 명시적으로 나타내기 위해 “트랜잭션 리소스를 해제한다”는 문구로 사용되기도 합니다. 대부분의 상황에서 테이블에서 선택하고 업데이트를 내보내는 등의 과정은 해당 연결에 대한 [격리된](#term-isolated) 상태와 잠재적인 행 또는 테이블 잠금을 획득합니다. 이 상태는 모두 연결의 특정 트랜잭션에 국한되며, 롤백을 내보낼 때 해제됩니다. 연결 풀의 중요한 기능은 연결을 풀에 반환할 때 DBAPI의 `connection.rollback()` 메서드도 호출하여, 연결이 다시 사용되도록 준비될 때 이전 일련의 연산에 대한 참조가 없는 “깨끗한” 상태가 되게 하는 것입니다.

  더 보기

  [연결 풀링](core/pooling.md#pooling-toplevel)

**후보 키(candidate key)**
  행을 고유하게 식별하는 키를 형성하는 어트리뷰트 또는 어트리뷰트 집합을 가리키는 [관계 대수](#term-relational-algebra) 용어입니다. 하나의 행에는 둘 이상의 후보 키가 있을 수 있으며, 각각은 해당 행의 기본 키로 사용하기에 적합합니다. 테이블의 기본 키는 항상 후보 키입니다.

  더 보기

  [primary key](#term-primary-key)

  [후보 키(Wikipedia)](https://en.wikipedia.org/wiki/Candidate_key)

  <https://www.databasestar.com/database-keys/>
