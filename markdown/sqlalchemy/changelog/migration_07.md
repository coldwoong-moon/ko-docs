<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_07.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.7의 새로운 기능

이 문서에 관하여

이 문서는 2012년 5월 5일에 마지막으로 릴리스된 SQLAlchemy 버전 0.6과, 2012년 10월 현재 유지 관리 릴리스가 진행 중인 SQLAlchemy 버전 0.7 사이의 변경 사항을 설명합니다.

문서 날짜: 2011년 7월 27일

## 소개

이 가이드는 SQLAlchemy 버전 0.7의 새로운 내용을 소개하고, SQLAlchemy 0.6 시리즈에서 0.7로 애플리케이션을 마이그레이션하는 사용자에게 영향을 주는 변경 사항도 설명합니다.

가능한 한 0.6용으로 구축된 애플리케이션과의 호환성을 깨지 않는 방식으로 변경합니다. 불가피하게 하위 호환되지 않는 변경은 매우 적으며, 변경 가능한 어트리뷰트 기본값에 대한 변경 하나를 제외하면 모두 극히 일부의 애플리케이션에만 영향을 줄 것입니다. 많은 변경은 공개되지 않은 API와 일부 사용자가 사용하려 했을 수 있는 문서화되지 않은 편법에 관한 것입니다.

하위 호환되지 않는 변경 중 더 작은 두 번째 부류도 문서화되어 있습니다. 이 부류의 변경은 적어도 버전 0.5부터 사용 중단되었고 사용 중단 이후 경고를 발생시켜 온 기능과 동작에 관한 것입니다. 이러한 변경은 여전히 0.4 또는 초기 0.5 방식의 API를 사용하는 애플리케이션에만 영향을 줍니다. 프로젝트가 성숙해지면서 0.x 수준 릴리스에서 이런 종류의 변경은 점점 줄어들고 있습니다. 이는 해결하려던 사용 사례에 이상적이지 않은 기능이 API에서 계속 줄어들고 있기 때문입니다.

기존의 여러 기능이 SQLAlchemy 0.7에서 대체되었습니다. “대체됨(superseded)”과 “사용 중단됨(deprecated)”이라는 용어 사이에는 큰 차이가 없지만, 전자는 이전 기능이 언젠가 제거될 것이라는 암시가 훨씬 약합니다. 0.7에서는 `synonym`과 `comparable_property` 같은 기능은 물론 모든 `Extension` 및 기타 이벤트 클래스가 대체되었습니다. 하지만 이러한 “대체된” 기능은 구현이 대부분 코어 ORM 코드 외부에 있도록 다시 구현되었으므로, 이들이 계속 “남아 있는” 것이 내부를 더욱 간소화하고 다듬는 SQLAlchemy의 능력에 영향을 주지 않으며, 당분간 API 안에 유지될 것으로 예상합니다.

## 새로운 기능

### 새로운 이벤트 시스템

SQLAlchemy는 초기에 매퍼의 영속성 주기에 훅을 제공하는 `MapperExtension` 클래스로 시작했습니다. SQLAlchemy가 빠르게 더 컴포넌트화되면서 매퍼가 구성 역할에 더 집중하게 되었고, 다양한 활동 가로채기 사용 사례를 임시방편으로 해결하기 위해 훨씬 더 많은 “extension”, “listener”, “proxy” 클래스가 생겨났습니다. 여기에는 활동의 다양성이 일부 작용했습니다. `ConnectionProxy` 객체는 문과 매개변수를 재작성하는 시스템을 제공하고자 했고, `AttributeExtension`은 들어오는 값을 교체하는 시스템을 제공했으며, `DDL` 객체에는 방언을 구분하는 콜러블로 전환할 수 있는 이벤트가 있었습니다.

0.7은 이러한 거의 모든 플러그인 지점을 새롭고 통합된 접근 방식으로 다시 구현합니다. 이 방식은 서로 다른 시스템의 모든 기능을 유지하면서 더 많은 유연성과 더 적은 상용구를 제공하고, 성능이 더 좋으며, 이벤트 하위 시스템마다 완전히 다른 API를 배울 필요를 없앱니다. 기존 클래스 `MapperExtension`, `SessionExtension`, `AttributeExtension`, `ConnectionProxy`, `PoolListener`와 `DDLElement.execute_at` 메서드는 사용 중단되었으며 이제 새로운 시스템을 기반으로 구현됩니다. 이러한 API는 완전히 동작하며 당분간 그대로 유지될 것으로 예상됩니다.

새로운 접근 방식은 이름이 지정된 이벤트와 사용자 정의 콜러블을 사용하여 활동을 이벤트와 연결합니다. API의 모양과 느낌은 JQuery, Blinker, Hibernate 같은 다양한 출처에서 영향을 받았으며, Twitter에서 수십 명의 사용자와 의견을 나누면서 여러 차례 추가로 수정되었습니다. 이런 질문에 대해서는 Twitter의 응답률이 메일링 리스트보다 훨씬 높은 것 같습니다.

또한 개방적인 대상 지정 시스템을 갖추고 있어, 모든 `Session`이나 `Engine` 객체 같은 API 클래스, 특정 `Pool`이나 `Mapper` 같은 API 클래스의 특정 인스턴스는 물론, 매핑된 사용자 정의 클래스 같은 관련 객체나 매핑된 부모 클래스의 특정 서브클래스 인스턴스에 있는 어떤 어트리뷰트처럼 구체적인 것에도 이벤트를 연결할 수 있습니다. 개별 리스너 하위 시스템은 들어오는 사용자 정의 리스너 함수에 래퍼를 적용하여 호출 방식을 수정할 수 있습니다. 매퍼 이벤트는 작업 대상 객체의 인스턴스나 그 기반 `InstanceState` 객체 중 하나를 받을 수 있습니다. 어트리뷰트 이벤트는 새 값을 반환하는 책임을 질지 여부를 선택할 수 있습니다.

이제 새로운 “변경 가능한 어트리뷰트” API와 복합 어트리뷰트를 포함한 여러 시스템이 새로운 이벤트 API를 기반으로 구축됩니다. 이벤트에 더 큰 비중을 두면서 어트리뷰트 만료 및 새로 고침 작업, 피클 loads/dumps 작업, 매퍼 구성 완료 작업을 포함한 몇 가지 새로운 이벤트도 도입되었습니다.

더 보기

[이벤트](../core/event.md#event-toplevel)

[#1902](https://www.sqlalchemy.org/trac/ticket/1902)

### 하이브리드 어트리뷰트, synonym(), comparable_property()를 구현/대체

“파생 어트리뷰트” 예제가 이제 공식 확장이 되었습니다. `synonym()`의 전형적인 사용 사례는 매핑된 열에 디스크립터 접근을 제공하는 것이고, `comparable_property()`의 사용 사례는 어떤 디스크립터에서든 `PropComparator`를 반환할 수 있게 하는 것입니다. 실제로 “파생” 방식은 사용하기 더 쉽고, 확장성이 더 좋으며, 임포트가 거의 없는 순수 Python 수십 줄로 구현되고, ORM 코어가 이를 알 필요조차 없습니다. 이 기능은 이제 “하이브리드 어트리뷰트” 확장이라고 합니다.

`synonym()`과 `comparable_property()`는 여전히 ORM의 일부이지만, 구현은 하이브리드 확장과 비슷한 접근 방식을 바탕으로 바깥쪽으로 옮겨졌습니다. 따라서 그 외에는 코어 ORM의 mapper/query/property 모듈이 이들을 사실상 알지 못합니다.

더 보기

[하이브리드 어트리뷰트](../orm/extensions/hybrid.md#hybrids-toplevel)

[#1903](https://www.sqlalchemy.org/trac/ticket/1903)

### 속도 개선

모든 주요 SQLA 릴리스에서 관례적으로 그러하듯이, 오버헤드와 호출 횟수를 줄이기 위해 내부를 폭넓게 손보아 일반적인 시나리오에 필요한 작업을 더욱 줄였습니다. 이번 릴리스의 주요 내용은 다음과 같습니다.

- 플러시 과정은 이제 기본 키가 이미 있는 행에 대해 INSERT 문을 배치로 묶어 `cursor.executemany()`에 전달합니다. 특히 이는 보통 조인 테이블 상속 구성의 “자식” 테이블에 적용됩니다. 즉 조인 테이블 객체를 대량으로 삽입할 때 `cursor.execute` 호출 횟수를 절반으로 줄일 수 있으며, `cursor.executemany()`에 전달된 문에 대해 준비된 문 재사용 같은 네이티브 DBAPI 최적화가 이루어질 수 있습니다.
- 이미 로드된 관련 객체에 대한 다대일 참조에 접근할 때 호출되는 코드 경로가 크게 단순해졌습니다. 먼저 새로운 `Query` 객체를 생성할 필요 없이 아이덴티티 맵을 직접 확인합니다. 메모리에 있는 수천 개의 다대일에 접근하는 상황에서는 이 객체 생성에 비용이 많이 듭니다. 또한 대부분의 지연 어트리뷰트 로드에 호출마다 구성되는 “loader” 객체를 더 이상 사용하지 않습니다.
- 복합의 재작성으로, 매퍼 내부가 플러시 안에서 매핑된 어트리뷰트에 접근할 때 더 짧은 코드 경로를 사용할 수 있습니다.
- “save-update”와 그 밖의 캐스케이드 작업이 어트리뷰트와 연관된 데이터 멤버의 전체 범위에 걸쳐 전파되어야 할 때, 새로운 인라인 어트리뷰트 접근 함수가 이전의 “history” 사용을 대체합니다. 이로써 속도가 중요한 이 작업에서 새로운 `History` 객체를 생성하는 오버헤드가 줄어듭니다.
- 문 실행에 대응하는 객체인 `ExecutionContext`의 내부가 인라인화되고 단순화되었습니다.
- 각 문 실행마다 타입이 생성하는 `bind_processor()`와 `result_processor()` 콜러블이 이제 해당 타입의 수명 동안 캐시되어(임시 타입과 방언에서 메모리 누수가 발생하지 않도록 신중하게), 문당 호출 오버헤드를 더욱 줄입니다.
- 문의 특정 `Compiled` 인스턴스에 대한 “바인드 프로세서” 컬렉션도 `Compiled` 객체에 캐시됩니다. 플러시 과정이 INSERT, UPDATE, DELETE 문의 동일한 컴파일된 형태를 재사용하는 데 사용하는 “컴파일된 캐시”를 더욱 활용합니다.

샘플 벤치마크 스크립트를 포함한 호출 횟수 감소 시연은 <https://techspot.zzzeek.org/2010/12/12/a-tale-of-three-profiles/> 에 있습니다

### 복합의 재작성

“composite” 기능은 `synonym()` 및 `comparable_property()`와 마찬가지로, ORM 내부에 내장하는 대신 디스크립터와 이벤트에 기반한 더 가벼운 구현을 사용하도록 재작성되었습니다. 이로써 매퍼/작업 단위 내부에서 일부 지연 시간을 제거할 수 있었고 composite의 동작이 단순해졌습니다. 복합 어트리뷰트는 이제 더 이상 기반 열을 숨기지 않으며, 기반 열은 일반 어트리뷰트로 남습니다. 복합은 `Column()` 어트리뷰트뿐만 아니라 `relationship()`의 프록시로도 동작할 수 있습니다.

복합의 하위 호환되지 않는 주요 변경은 제자리 변경을 감지하기 위해 더 이상 `mutable=True` 시스템을 사용하지 않는다는 것입니다. 기존 복합 사용에 제자리 변경 이벤트를 설정하려면 [변경 추적](https://www.sqlalchemy.org/docs/07/orm/extensions/mutable.html) 확장을 사용하세요.

더 보기

[복합 열 타입](../orm/composites.md#mapper-composite)

[변경 추적](../orm/extensions/mutable.md#mutable-toplevel)

[#2008](https://www.sqlalchemy.org/trac/ticket/2008) [#2024](https://www.sqlalchemy.org/trac/ticket/2024)

### 더 간결한 형태의 query.join(target, onclause)

명시적 onclause를 사용하여 대상에 `query.join()`을 실행하는 기본 방법은 이제 다음과 같습니다.

```python
query.join(SomeClass, SomeClass.id == ParentClass.some_id)
```

0.6에서는 이 사용법을 오류로 간주했습니다. `join()`이 여러 JOIN 절에 대응하는 여러 인수를 받기 때문입니다. 인수가 하나인 조인 대상과 둘인 조인 대상을 구분하려면 인수 두 개짜리 형태를 튜플로 묶어야 했습니다. 이 특정 호출 방식이 매우 흔했기 때문에 0.6 중간에 이에 대한 감지와 오류 메시지를 추가했습니다. 0.7에서는 어차피 정확한 패턴을 감지하고 있고 아무 이유 없이 튜플을 입력해야 하는 것은 매우 성가시므로, 튜플이 아닌 방식이 이제 “일반적인” 방법이 됩니다. “다중 JOIN” 사용 사례는 단일 조인에 비해 극히 드물며, 요즘은 여러 번의 `join()` 호출로 다중 조인을 더 명확하게 나타냅니다.

튜플 형태는 하위 호환성을 위해 남아 있습니다.

`query.join()`의 다른 모든 형태는 변경 없이 유지된다는 점에 유의하세요.

```python
query.join(MyClass.somerelation)
query.join("somerelation")
query.join(MyTarget)
# ... etc
```

[Querying with Joins](https://www.sqlalchemy.org/docs/07/orm/tutorial.html#querying-with-joins)

[#1923](https://www.sqlalchemy.org/trac/ticket/1923)

### 변경 이벤트 확장, “mutable=True”를 대체

새로운 확장인 [변경 추적](../orm/extensions/mutable.md#mutable-toplevel)은 사용자 정의 데이터 타입이 자신을 소유한 하나 이상의 부모에게 변경 이벤트를 다시 제공할 수 있는 메커니즘을 제공합니다. 이 확장에는 [`PickleType`](../core/type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType"), `postgresql.ARRAY` 또는 그 밖의 사용자 정의 `MutableType` 클래스가 관리하는 것 같은 스칼라 데이터베이스 값을 위한 접근 방식과, [`composite()`](../orm/composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")를 사용하여 구성된 ORM “복합”을 위한 접근 방식이 포함됩니다.

더 보기

[변경 추적](../orm/extensions/mutable.md#mutable-toplevel)

### NULLS FIRST / NULLS LAST 연산자

이는 `asc()` 및 `desc()` 연산자의 확장으로 구현되며, `nullsfirst()`와 `nullslast()`라고 합니다.

더 보기

[`nullsfirst()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullsfirst "sqlalchemy.sql.expression.nullsfirst")

[`nullslast()`](../core/sqlelement.md#sqlalchemy.sql.expression.nullslast "sqlalchemy.sql.expression.nullslast")

[#723](https://www.sqlalchemy.org/trac/ticket/723)

### select.distinct(), query.distinct()가 PostgreSQL DISTINCT ON을 위해 *args를 받음

이는 `select()`의 `distinct` 키워드 인수에 표현식 리스트를 전달하여 이미 사용할 수 있었습니다. 이제 `select()`와 `Query`의 `distinct()` 메서드가 위치 인수를 받으며, PostgreSQL 백엔드를 사용할 때 DISTINCT ON으로 렌더링됩니다.

[distinct()](https://www.sqlalchemy.org/docs/07/core/expression_api.html#sqlalchemy.sql.expression.Select.distinct)

[Query.distinct()](https://www.sqlalchemy.org/docs/07/orm/query.html#sqlalchemy.orm.query.Query.distinct)

[#1069](https://www.sqlalchemy.org/trac/ticket/1069)

### `Index()`를 `Table`, `__table_args__` 안에 인라인으로 배치할 수 있음

Table 외부에서 인덱스를 생성하는 것의 대안으로, 문자열을 열 이름으로 사용하여 Table 정의와 함께 인라인으로 Index() 구성 요소를 생성할 수 있습니다. 즉 다음과 같습니다.

```python
Table(
    "mytable",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(50), nullable=False),
    Index("idx_name", "name"),
)
```

여기의 주된 근거는 선언적 `__table_args__`, 특히 믹스인과 함께 사용할 때의 이점을 위한 것입니다.

```python
class HasNameMixin(object):
    name = Column("name", String(50), nullable=False)

    @declared_attr
    def __table_args__(cls):
        return (Index("name"), {})

class User(HasNameMixin, Base):
    __tablename__ = "user"
    id = Column("id", Integer, primary_key=True)
```

[Indexes](https://www.sqlalchemy.org/docs/07/core/schema.html#indexes)

### 윈도 함수 SQL 구성 요소

“윈도 함수”는 결과 집합이 생성될 때 그에 관한 정보를 문에 제공합니다. 이로써 “행 번호”, “순위” 등 다양한 것에 대한 조건을 사용할 수 있습니다. 적어도 PostgreSQL, SQL Server, Oracle에서 지원되는 것으로 알려져 있으며 다른 데이터베이스에서도 지원될 수 있습니다.

윈도 함수에 관한 가장 좋은 소개는 버전 8.4부터 윈도 함수를 지원해 온 PostgreSQL의 사이트에 있습니다.

<https://www.postgresql.org/docs/current/static/tutorial-window.html>

SQLAlchemy는 보통 기존 함수 절에서 `over()` 메서드를 사용하여 호출하는 단순한 구성 요소를 제공합니다. 이 메서드는 `order_by`와 `partition_by` 키워드 인수를 받습니다. 아래에서는 PG 튜토리얼의 첫 번째 예제를 재현합니다.

```python
from sqlalchemy.sql import table, column, select, func

empsalary = table("empsalary", column("depname"), column("empno"), column("salary"))

s = select(
    [
        empsalary,
        func.avg(empsalary.c.salary)
        .over(partition_by=empsalary.c.depname)
        .label("avg"),
    ]
)

print(s)
```

SQL:

```sql
SELECT empsalary.depname, empsalary.empno, empsalary.salary,
avg(empsalary.salary) OVER (PARTITION BY empsalary.depname) AS avg
FROM empsalary
```

[sqlalchemy.sql.expression.over](https://www.sqlalchemy.org/docs/07/core/expression_api.html#sqlalchemy.sql.expression.over)

[#1844](https://www.sqlalchemy.org/trac/ticket/1844)

### Connection의 execution_options()가 “isolation_level” 인수를 받음

이는 단일 `Connection`의 트랜잭션 격리 수준을, 해당 `Connection`이 닫히고 기반 DBAPI 리소스가 연결 풀로 반환될 때까지 설정합니다. 반환되면 격리 수준은 다시 기본값으로 재설정됩니다. 기본 격리 수준은 `create_engine()`의 `isolation_level` 인수를 사용하여 설정합니다.

트랜잭션 격리는 현재 PostgreSQL과 SQLite 백엔드에서만 지원됩니다.

[execution_options()](https://www.sqlalchemy.org/docs/07/core/connections.html#sqlalchemy.engine.base.Connection.execution_options)

[#2001](https://www.sqlalchemy.org/trac/ticket/2001)

### `TypeDecorator`가 정수 기본 키 열과 함께 동작

`Integer`의 동작을 확장하는 `TypeDecorator`를 기본 키 열과 함께 사용할 수 있습니다. `Column`의 “autoincrement” 기능이 이제 기반 데이터베이스 열이 여전히 정수임을 인식하므로 lastrowid 메커니즘이 계속 동작합니다. `TypeDecorator` 자체의 결과 값 프로세서가 DBAPI `cursor.lastrowid` 접근자로 받은 것을 포함하여 새로 생성된 기본 키에 적용됩니다.

[#2005](https://www.sqlalchemy.org/trac/ticket/2005) [#2006](https://www.sqlalchemy.org/trac/ticket/2006)

### `TypeDecorator`가 “sqlalchemy” 임포트 공간에 존재

더 이상 `sqlalchemy.types`에서 임포트할 필요가 없으며, 이제 `sqlalchemy`에 미러링됩니다.

### 새로운 방언

다음 방언이 추가되었습니다.

- Drizzle 데이터베이스용 MySQLdb 드라이버:

  [Drizzle](https://www.sqlalchemy.org/docs/07/dialects/drizzle.html)
- pymysql DBAPI 지원:

  [pymsql Notes](https://www.sqlalchemy.org/docs/07/dialects/mysql.html#module-sqlalchemy.dialects.mysql.pymysql)
- psycopg2가 이제 Python 3에서 동작

## 동작 변경(하위 호환)

### C 확장을 기본적으로 빌드

이는 0.7b4부터 적용됩니다. cPython 2.xx가 감지되면 확장이 빌드됩니다. windows 설치에서처럼 빌드가 실패하면 해당 조건을 포착하여 C를 사용하지 않는 설치가 진행됩니다. Python 3이나 PyPy를 사용하면 C 확장은 빌드되지 않습니다.

### Query.count() 단순화, 사실상 항상 동작

`Query.count()` 안에서 이루어지던 아주 오래된 추측이 `.from_self()`를 사용하도록 현대화되었습니다. 즉 `query.count()`는 이제 다음과 동일합니다.

```python
query.from_self(func.count(literal_column("1"))).scalar()
```

이전에는 내부 로직이 쿼리 자체의 columns 절을 재작성하려고 시도했으며, 집계가 있을 수 있는 열 기반 쿼리나 DISTINCT가 있는 쿼리 같은 “서브쿼리” 조건을 감지하면 columns 절을 재작성하는 복잡한 과정을 거쳤습니다. 이 로직은 특히 조인 테이블 상속과 관련된 복잡한 조건에서 실패했으며, 더 포괄적인 `.from_self()` 호출로 인해 이미 오래전에 쓸모없어졌습니다.

`query.count()`가 내보내는 SQL은 이제 항상 다음 형태입니다.

```sql
SELECT count(1) AS count_1 FROM (
    SELECT user.id AS user_id, user.name AS user_name from user
) AS anon_1
```

즉 원래 쿼리가 서브쿼리 안에 온전히 보존되며, count를 어떻게 적용해야 하는지 더 이상 추측하지 않습니다.

[#2093](https://www.sqlalchemy.org/trac/ticket/2093)

#### 서브쿼리가 아닌 형태의 count() 내보내기

MySQL 사용자들은 놀랍지 않게도 이 단순한 변경으로 MyISAM 엔진이 완전히 무너진다고 이미 보고했습니다. 단순한 서브쿼리를 처리하지 못하는 DB에 최적화된 단순 `count()`에는 `func.count()`를 사용해야 한다는 점에 유의하세요.

```python
from sqlalchemy import func

session.query(func.count(MyClass.id)).scalar()
```

또는 `count(*)`의 경우:

```python
from sqlalchemy import func, literal_column

session.query(func.count(literal_column("*"))).select_from(MyClass).scalar()
```

### LIMIT/OFFSET 절이 이제 바인드 매개변수를 사용

LIMIT 및 OFFSET 절 또는 백엔드의 상응하는 구문(즉 TOP, ROW NUMBER OVER 등)은 이를 지원하는 모든 백엔드(Sybase를 제외한 대부분)에서 실제 값에 바인드 매개변수를 사용합니다. LIMIT/OFFSET만 다른 여러 문의 텍스트 문자열이 이제 동일하므로 쿼리 최적화기의 성능이 향상됩니다.

[#805](https://www.sqlalchemy.org/trac/ticket/805)

### 로깅 개선

Vinay Sajip님이 로깅 시스템에 대한 패치를 제공하여, `echo` 플래그가 올바르게 동작하는 데 엔진과 풀의 로깅 문에 포함된 “16진 문자열”이 더 이상 필요하지 않습니다. 필터링된 로깅 객체를 사용하는 새로운 시스템 덕분에, 개별 엔진에 국한된 추가 식별 문자열 없이도 `echo`가 개별 엔진에 국한되는 현재 동작을 유지할 수 있습니다.

[#1926](https://www.sqlalchemy.org/trac/ticket/1926)

### 단순화된 polymorphic_on 할당

상속 시나리오에서 사용될 때 열에 매핑된 `polymorphic_on` 어트리뷰트의 값 채우기가, 이제 init 이벤트를 사용하여 객체가 구성될 때, 즉 `__init__` 메서드가 호출될 때 이루어집니다. 이후 이 어트리뷰트는 열에 매핑된 다른 어트리뷰트와 동일하게 동작합니다. 이전에는 플러시 중에 특수 로직이 실행되어 이 열을 채웠으며, 이 때문에 사용자 코드가 동작을 수정할 수 없었습니다. 새로운 접근 방식은 이를 세 가지 면에서 개선합니다. 1. 객체가 구성되는 즉시 다형성 아이덴티티가 객체에 존재합니다. 2. 열에 매핑된 다른 어트리뷰트와 동작 차이 없이 사용자 코드가 다형성 아이덴티티를 변경할 수 있습니다. 3. 플러시 중 매퍼의 내부가 단순해지고 더 이상 이 열에 대해 특수한 검사를 할 필요가 없습니다.

[#1895](https://www.sqlalchemy.org/trac/ticket/1895)

### contains_eager()가 여러 경로에 걸쳐 체인으로 연결됨(즉 “all()”)

이제 ``` `contains_eager()`` ``` 수정자는 개별 ``` ``contains_eager()` ``` 호출을 내보낼 필요 없이 더 긴 경로에 대해 스스로 체인으로 연결됩니다. 다음과 같이 하는 대신:

```python
session.query(A).options(contains_eager(A.b), contains_eager(A.b, B.c))
```

다음과 같이 할 수 있습니다.

```python
session.query(A).options(contains_eager(A.b, B.c))
```

[#2032](https://www.sqlalchemy.org/trac/ticket/2032)

### 부모가 없는 고아의 플러시 허용

오래전부터 플러시 중에 이른바 “고아”를 확인하는 동작이 있었습니다. 고아란 “delete-orphan” 캐스케이드를 지정하는 `relationship()`과 연관되어 있고, INSERT를 위해 세션에 새로 추가되었으며, 부모 관계가 설정되지 않은 객체를 말합니다. 이 검사는 고아 동작의 일관성을 테스트하는 몇 가지 테스트 사례를 수용하기 위해 수년 전에 추가되었습니다. 현대의 SQLA에서는 Python 측에서 이 검사가 더 이상 필요하지 않습니다. “고아 검사”와 동등한 동작은 객체의 부모 행에 대한 외래 키 참조를 NOT NULL로 만들어 달성할 수 있으며, 이때 데이터베이스는 SQLA가 다른 대부분의 작업에 맡기는 것과 같은 방식으로 데이터 일관성을 확립하는 역할을 합니다. 객체의 부모 외래 키가 null을 허용하면 행을 삽입할 수 있습니다. “고아” 동작은 객체가 특정 부모와 함께 저장된 다음 그 부모와의 연관이 해제될 때 실행되어, 해당 객체에 대한 DELETE 문이 내보내집니다.

[#1912](https://www.sqlalchemy.org/trac/ticket/1912)

### 컬렉션 멤버, 스칼라 참조 대상이 플러시의 일부가 아닐 때 경고 생성

“dirty”로 표시된 부모 객체에서 로드된 `relationship()`을 통해 참조되는 관련 객체가 현재 `Session`에 없으면 이제 경고가 발생합니다.

`save-update` 캐스케이드는 객체가 `Session`에 추가되거나 객체가 처음 부모와 연관될 때 적용되므로, 보통 객체와 그와 관련된 모든 것이 같은 `Session`에 존재합니다. 하지만 특정 `relationship()`에 대해 `save-update` 캐스케이드가 비활성화되어 있으면 이 동작이 일어나지 않으며, 플러시 과정은 이를 바로잡으려 하지 않고 구성된 캐스케이드 동작을 일관되게 따릅니다. 이전에는 플러시 중에 이러한 객체가 감지되면 조용히 건너뛰었습니다. 새로운 동작은 경고를 발생시키는 것으로, 예상치 못한 동작의 원인이 되는 경우가 더 많은 상황을 알리기 위한 것입니다.

[#1973](https://www.sqlalchemy.org/trac/ticket/1973)

### 설치 시 더 이상 Nose 플러그인을 설치하지 않음

nose로 옮긴 이후로는 `nosetests` 스크립트가 SQLA의 플러그인 코드를 자동으로 실행하도록 setuptools를 통해 설치되는 플러그인을 사용해 왔습니다. 이 코드는 테스트가 완전한 환경을 갖추는 데 필요합니다. 0.6 중간에, 여기의 임포트 패턴 때문에 Nose의 “coverage” 플러그인이 손상된다는 것을 깨달았습니다. “coverage”는 측정 대상 모듈이 임포트되기 전에 시작되어야 하기 때문입니다. 그래서 0.6 중간에 이를 극복하려고 빌드에 별도의 `sqlalchemy-nose` 패키지를 추가하여 상황을 더 악화시켰습니다.

0.7에서는 `nosetests`가 자동으로 동작하게 하려는 시도를 중단했습니다. SQLAlchemy 모듈이 SQLAlchemy 자체의 단위 테스트뿐 아니라 `nosetests`의 모든 사용에 대해 수많은 nose 설정 옵션을 만들어 냈고, 추가로 `sqlalchemy-nose`를 설치하는 방식은 Python 환경에 별도의 패키지를 만들어 내는 더 나쁜 생각이었기 때문입니다. 이제 nose로 테스트를 실행하는 방법은 0.7의 `sqla_nose.py` 스크립트뿐입니다.

[#1949](https://www.sqlalchemy.org/trac/ticket/1949)

### `Table`에서 파생되지 않은 구성체도 매핑할 수 있음

함수처럼 어떤 `Table`에도 대응하지 않는 구성체도 매핑할 수 있습니다.

```python
from sqlalchemy import select, func
from sqlalchemy.orm import mapper

class Subset(object):
    pass

selectable = select(["x", "y", "z"]).select_from(func.some_db_function()).alias()
mapper(Subset, selectable, primary_key=[selectable.c.x])
```

[#1876](https://www.sqlalchemy.org/trac/ticket/1876)

### aliased()가 `FromClause` 요소를 받음

이것은 편의를 위한 도우미로, `select`, `Table`, `join` 같은 일반 `FromClause`가 `orm.aliased()` 구성체에 전달되면 ORM 수준의 `AliasedClass`를 만들지 않고 해당 from 구성체의 `.alias()` 메서드로 그대로 넘깁니다.

[#2018](https://www.sqlalchemy.org/trac/ticket/2018)

### Session.connection(), Session.execute()가 ‘bind’를 받음

이는 execute/connection 작업이 엔진의 열린 트랜잭션에 명시적으로 참여할 수 있게 하기 위한 것입니다. 또한 자체 `get_bind()` 메서드와 인수를 구현하는 `Session`의 사용자 정의 서브클래스가 그 사용자 정의 인수를 `execute()`와 `connection()` 메서드 모두에서 동일하게 사용할 수 있게 합니다.

[Session.connection](https://www.sqlalchemy.org/docs/07/orm/session.html#sqlalchemy.orm.session.Session.connection)
[Session.execute](https://www.sqlalchemy.org/docs/07/orm/session.html#sqlalchemy.orm.session.Session.execute)

[#1996](https://www.sqlalchemy.org/trac/ticket/1996)

### columns 절의 독립적인 바인드 매개변수에 자동으로 레이블이 붙습니다.

select의 “columns 절”에 있는 바인드 매개변수가 이제 다른 “익명” 절처럼 자동으로 레이블이 지정됩니다. 이로써 특히 결과 행 프로세서에서처럼 행을 가져올 때 “타입”이 의미를 갖게 됩니다.

### SQLite - 상대 파일 경로가 os.path.abspath()를 통해 정규화됨

현재 디렉터리를 변경하는 스크립트가 이후 SQLite 연결을 맺을 때도 계속 같은 위치를 대상으로 하도록 하기 위한 것입니다.

[#2036](https://www.sqlalchemy.org/trac/ticket/2036)

### MS-SQL - `String`/`Unicode`/`VARCHAR`/`NVARCHAR`/`VARBINARY`가 길이가 없을 때 “max”를 내보냄

MS-SQL 백엔드에서 String/Unicode 타입과 그에 대응하는 VARCHAR/ NVARCHAR, 그리고 VARBINARY([#1833](https://www.sqlalchemy.org/trac/ticket/1833))는 길이가 지정되지 않으면 길이로 “max”를 내보냅니다. 이로써 길이가 지정되지 않으면 마찬가지로 제한이 없는 PostgreSQL의 VARCHAR 타입과 호환성이 더 높아집니다. SQL Server는 길이가 지정되지 않으면 이 타입들의 길이를 기본값 ‘1’로 둡니다.

## 동작 변경(하위 호환되지 않음)

다시 말하지만, 기본 변경 가능성(mutability)의 변경을 제외하면 이 변경 사항들은 대부분 *매우 사소하며* 대다수 사용자에게 영향을 주지 않습니다.

### `PickleType`과 ARRAY의 변경 가능성이 기본적으로 꺼짐

이 변경은 `PickleType` 또는 `postgresql.ARRAY` 데이터 타입을 가진 열을 매핑할 때 ORM의 기본 동작에 관한 것입니다. `mutable` 플래그는 이제 기본적으로 `False`로 설정됩니다. 기존 애플리케이션이 이 타입들을 사용하며 제자리(in-place) 변경 감지에 의존한다면, 0.6의 동작을 복원하기 위해 타입 객체를 `mutable=True`로 생성해야 합니다.

```python
Table(
    "mytable",
    metadata,
    # ....
    Column("pickled_data", PickleType(mutable=True)),
)
```

`mutable=True` 플래그는 새로운 [Mutation Tracking](https://www.sqlalchemy.org/docs/07/orm/extensions/mutable.html) 확장으로 대체되면서 단계적으로 폐지되고 있습니다. 이 확장은 사용자 정의 데이터 타입이 자신을 소유한 하나 이상의 부모에게 변경 이벤트를 전달할 수 있는 메커니즘을 제공합니다.

`mutable=True`를 사용하던 이전 방식은 변경 이벤트를 제공하지 않습니다. 그 대신 ORM은 `flush()`가 호출될 때마다 세션에 있는 모든 변경 가능한 값을 훑으며 원래 값과 비교해 변경 여부를 확인해야 하는데, 이는 시간이 매우 많이 걸리는 작업입니다. 이것은 `flush()`가 자동이 아니었고 이력 추적 시스템이 지금만큼 정교하지 않았던 SQLAlchemy 아주 초기 시절의 잔재입니다.

`PickleType`, `postgresql.ARRAY` 또는 그 밖의 `MutableType` 서브클래스를 사용하며 제자리 변경 감지가 필요한 기존 애플리케이션은 새로운 변경 추적 시스템으로 마이그레이션해야 합니다. `mutable=True`는 앞으로 사용 중단될 가능성이 높기 때문입니다.

[#1980](https://www.sqlalchemy.org/trac/ticket/1980)

### `composite()`의 변경 가능성 감지에는 Mutation Tracking 확장이 필요함

[Composite Column Types](https://www.sqlalchemy.org/docs/07/orm/mapper_config.html#composite-column-types) 에서 설명하는 기법으로 설정하는, 이른바 “복합(composite)” 매핑 어트리뷰트는 ORM 내부가 더 이상 그 존재를 알지 못하도록 다시 구현되었습니다(그 결과 핵심 구간의 코드 경로가 더 짧고 효율적이 되었습니다). 복합 타입은 일반적으로 불변 값 객체로 취급되도록 의도되었지만, 이것이 강제된 적은 없습니다. 변경 가능한 복합 타입을 사용하는 애플리케이션을 위해 [Mutation Tracking](https://www.sqlalchemy.org/docs/07/orm/extensions/mutable.html) 확장은 사용자 정의 복합 타입이 각 객체를 소유한 하나 이상의 부모에게 변경 이벤트 메시지를 보내는 메커니즘을 확립하는 기본 클래스를 제공합니다.

복합 타입을 사용하고 이 객체들의 제자리 변경 감지에 의존하는 애플리케이션은 “변경 추적” 확장으로 마이그레이션하거나, 제자리 변경이 더 이상 필요하지 않도록 복합 타입의 사용 방식을 바꿔야 합니다(즉, 불변 값 객체로 취급해야 합니다).

### SQLite - SQLite 방언이 이제 파일 기반 데이터베이스에 `NullPool`을 사용함

이 변경은 연결 풀의 여러 연결에 걸쳐 임시 테이블을 사용하는 경우가 아니라면 **99.999% 하위 호환됩니다**.

파일 기반 SQLite 연결은 대단히 빠르며, `NullPool`을 사용하면 `Engine.connect`를 호출할 때마다 새로운 pysqlite 연결이 생성됩니다.

이전에는 `SingletonThreadPool`이 사용되었는데, 이는 한 스레드에서 특정 엔진에 대한 모든 연결이 같은 연결이 된다는 뜻이었습니다. 새로운 방식은 특히 여러 연결을 사용할 때 더 직관적이도록 의도되었습니다.

`:memory:` 데이터베이스를 사용할 때는 여전히 `SingletonThreadPool`이 기본 엔진입니다.

SQLite가 임시 테이블을 처리하는 방식 때문에 이 변경은 **여러 Session 커밋에 걸쳐 사용되는 임시 테이블을 깨뜨린다는** 점에 유의하세요. 풀 연결 하나의 범위를 넘어서는 임시 테이블이 필요하다면 <https://www.sqlalchemy.org/docs/dialects/sqlite.html#using>- temporary-tables-with-sqlite 의 참고 사항을 확인하세요.

[#1921](https://www.sqlalchemy.org/trac/ticket/1921)

### `Session.merge()`가 버전이 관리되는 매퍼의 버전 id를 확인함

Session.merge()는 매핑이 버전 id를 사용하고 들어오는 상태에 version_id가 할당되어 있는 경우, 들어오는 상태의 버전 id를 데이터베이스의 버전 id와 비교해 확인하고 일치하지 않으면 StaleDataError를 발생시킵니다. 들어오는 상태에 오래된 버전 id가 들어 있다면 그 상태는 오래된 것으로 보아야 하므로 이것이 올바른 동작입니다.

버전이 관리되는 상태에 데이터를 병합하는 경우 버전 id 어트리뷰트를 정의하지 않은 채로 둘 수 있으며, 그러면 버전 확인이 이루어지지 않습니다.

이 확인 동작은 Hibernate가 하는 방식을 살펴보고 확정한 것입니다. `merge()`와 버전 관리 기능은 모두 원래 Hibernate에서 차용한 것입니다.

[#2027](https://www.sqlalchemy.org/trac/ticket/2027)

### Query의 튜플 레이블 이름 개선

이 개선은 이전 동작에 의존하던 애플리케이션에는 약간 하위 호환되지 않을 수 있습니다.

각각 `spam` 열을 가진 두 매핑된 클래스 `Foo`와 `Bar`가 있다고 합시다.

```python
qa = session.query(Foo.spam)
qb = session.query(Bar.spam)

qu = qa.union(qb)
```

`qu`가 산출하는 단일 열에 주어지는 이름은 `spam`이 됩니다. 이전에는 `union`이 항목을 결합하는 방식 때문에 `foo_spam` 같은 이름이 되었는데, 이는 union을 사용하지 않는 쿼리에서의 이름 `spam`과 일관되지 않습니다.

[#1942](https://www.sqlalchemy.org/trac/ticket/1942)

### 매핑된 열 어트리뷰트가 가장 구체적인 열을 먼저 참조

이것은 매핑된 열 어트리뷰트가 여러 열을 참조할 때의 동작에 대한 변경으로, 특히 조인된 테이블 서브클래스에 있는 어트리뷰트가 슈퍼클래스에 있는 어트리뷰트와 같은 이름을 가진 경우에 관한 것입니다.

declarative를 사용하면 시나리오는 다음과 같습니다.

```python
class Parent(Base):
    __tablename__ = "parent"
    id = Column(Integer, primary_key=True)

class Child(Parent):
    __tablename__ = "child"
    id = Column(Integer, ForeignKey("parent.id"), primary_key=True)
```

위에서 어트리뷰트 `Child.id`는 `child.id` 열과 `parent.id`를 모두 참조합니다. 이는 어트리뷰트의 이름 때문입니다. 클래스에서 `Child.child_id`처럼 다른 이름을 붙였다면 이는 `child.id`에 별도로 매핑되고, `Child.id`는 `Parent.id`와 같은 어트리뷰트가 됩니다.

`id` 어트리뷰트가 `parent.id`와 `child.id`를 모두 참조하게 되면 이들을 순서 있는 리스트에 저장합니다. 그러면 `Child.id` 같은 표현식은 렌더링될 때 그 열들 중 *하나만* 참조합니다. 0.6까지 이 열은 `parent.id`였습니다. 0.7에서는 덜 놀라운 `child.id`입니다.

이 동작의 유래는 이제는 사실상 적용되지 않는 ORM의 동작 및 제한과 관련이 있습니다. 필요한 것은 순서를 뒤집는 것뿐이었습니다.

이 방식의 주된 장점은 로컬 열을 참조하는 `primaryjoin` 표현식을 구성하기가 더 쉬워졌다는 것입니다.

```python
class Child(Parent):
    __tablename__ = "child"
    id = Column(Integer, ForeignKey("parent.id"), primary_key=True)
    some_related = relationship(
        "SomeRelated", primaryjoin="Child.id==SomeRelated.child_id"
    )

class SomeRelated(Base):
    __tablename__ = "some_related"
    id = Column(Integer, primary_key=True)
    child_id = Column(Integer, ForeignKey("child.id"))
```

0.7 이전에는 `Child.id` 표현식이 `Parent.id`를 참조했으므로 `child.id`를 별개의 어트리뷰트에 매핑해야 했습니다.

또한 다음과 같은 쿼리의 동작이 바뀐다는 뜻이기도 합니다.

```python
session.query(Parent).filter(Child.id > 7)
```

0.6에서는 다음과 같이 렌더링됩니다.

```sql
SELECT parent.id AS parent_id
FROM parent
WHERE parent.id > :id_1
```

0.7에서는 다음과 같이 됩니다.

```sql
SELECT parent.id AS parent_id
FROM parent, child
WHERE child.id > :id_1
```

이것이 카테시안 곱이라는 점을 알 수 있을 것입니다. 이 동작은 이제 `Child`에 로컬인 다른 모든 어트리뷰트의 동작과 동등합니다. `Child`에 대한 조건으로 모든 `Parent` 객체를 조회하는 쿼리를 렌더링하려면 0.5 및 0.6과 같은 방식으로 `with_polymorphic()` 메서드 또는 기반 `Table` 객체를 명시적으로 조인하는 비슷한 전략을 사용합니다.

```python
print(s.query(Parent).with_polymorphic([Child]).filter(Child.id > 7))
```

이것은 0.6과 0.7 모두에서 다음과 같이 렌더링됩니다.

```sql
SELECT parent.id AS parent_id, child.id AS child_id
FROM parent LEFT OUTER JOIN child ON parent.id = child.id
WHERE child.id > :id_1
```

이 변경의 또 다른 효과는 두 테이블에 걸친 조인 상속 로드가 부모 테이블의 값이 아니라 자식 테이블의 값으로 채워진다는 것입니다. 드문 경우로, `with_polymorphic="*"`를 사용해 “Parent”를 조회하는 쿼리는 “child”에 대한 LEFT OUTER JOIN과 함께 “parent”에 대한 쿼리를 실행합니다. 행이 “Parent”에서 발견되고 다형성 식별자가 “Child”에 해당하는 것으로 확인되지만, “child”의 실제 행이 *삭제되었다고* 가정해 봅시다. 이러한 손상 때문에 그 행은 “child”에 해당하는 모든 열이 NULL로 설정된 채로 들어옵니다. 이제 부모 테이블의 값이 아니라 이 값이 채워집니다.

[#1892](https://www.sqlalchemy.org/trac/ticket/1892)

### 같은 이름의 열이 둘 이상 있는 조인에 매핑하려면 명시적 선언이 필요

이것은 앞의 [#1892](https://www.sqlalchemy.org/trac/ticket/1892) 변경과 어느 정도 관련이 있습니다. 조인에 매핑할 때 이름이 같은 열은 [Mapping a Class Against Multiple Tables](http://www.sqlalchemy.org/docs/07/orm/mapper_config.html#mapping-a-class-against-multiple-tables) 에서 설명하는 대로 매핑된 어트리뷰트에 명시적으로 연결해야 합니다.

각각 기본 키 열 `id`를 가진 두 테이블 `foo`와 `bar`가 있을 때, 이제 다음은 오류를 일으킵니다.

```python
foobar = foo.join(bar, foo.c.id == bar.c.foo_id)
mapper(FooBar, foobar)
```

이는 `mapper()`가 `FooBar.id`의 기본 표현이 어떤 열인지, 즉 `foo.c.id`인지 아니면 `bar.c.id`인지 추측하기를 거부하기 때문입니다. 어트리뷰트는 명시적이어야 합니다.

```python
foobar = foo.join(bar, foo.c.id == bar.c.foo_id)
mapper(FooBar, foobar, properties={"id": [foo.c.id, bar.c.id]})
```

[#1896](https://www.sqlalchemy.org/trac/ticket/1896)

### 매퍼는 polymorphic_on 열이 매핑된 selectable에 존재할 것을 요구

이것은 0.6에서는 경고였으나 0.7에서는 오류입니다. `polymorphic_on`에 지정한 열은 매핑된 selectable에 있어야 합니다. 이는 다음과 같이 간혹 발생하는 사용자 오류를 막기 위한 것입니다.

```python
mapper(SomeClass, sometable, polymorphic_on=some_lookup_table.c.id)
```

위에서 polymorphic_on은 `sometable` 열에 대한 것이어야 하며, 이 경우에는 아마 `sometable.c.some_lookup_id`일 것입니다. 비슷한 실수가 가끔 발생하는 “다형성 union” 시나리오도 있습니다.

이런 설정 오류는 언제나 “잘못된” 것이었으며, 위의 매핑은 지정한 대로 동작하지 않습니다. 해당 열은 무시되었습니다. 그러나 드물게 애플리케이션이 자신도 모르게 이 동작에 의존해 온 경우에는 하위 호환되지 않을 가능성이 있습니다.

[#1875](https://www.sqlalchemy.org/trac/ticket/1875)

### `DDL()` 구성체가 이제 퍼센트 기호를 이스케이프함

이전에는 `pyformat` 또는 `format` 바인드를 받는 DBAPI(예: psycopg2, mysql-python)의 경우 `DDL()` 문자열의 퍼센트 기호를 DBAPI에 따라 `%%`처럼 이스케이프해야 했는데, 이는 이를 자동으로 처리하는 `text()` 구성체와 일관되지 않았습니다. 이제 `DDL()`에도 `text()`와 같은 이스케이프가 이루어집니다.

[#1897](https://www.sqlalchemy.org/trac/ticket/1897)

### `Table.c` / `MetaData.tables`를 조금 다듬어 직접 변경을 허용하지 않음

이것은 일부 사용자가 실제로는 기대한 대로 동작하지 않는 방식으로 이리저리 손대던 또 다른 영역이지만, 어떤 애플리케이션이 이 동작에 의존하고 있을 극히 작은 가능성은 남아 있었습니다. `Table`의 `.c` 어트리뷰트와 `MetaData`의 `.tables` 어트리뷰트가 반환하는 구성체는 명시적으로 변경 불가능합니다. 이 구성체의 “변경 가능한” 버전은 이제 비공개입니다. `.c`에 열을 추가하려면 `Table`의 `append_column()` 메서드를 사용하며, 이 메서드는 항목이 적절한 방식으로 부모 `Table`과 연결되도록 보장합니다. 마찬가지로 `MetaData.tables`는 이 딕셔너리에 저장된 `Table` 객체와 맺은 규약이 있고, 모든 스키마 이름의 `set()`을 추적한다는 점에서 약간의 새로운 관리 작업도 있는데, 이는 공개 `Table` 생성자와 `Table.tometadata()`를 사용해야만 충족됩니다.

물론 이 어트리뷰트들이 참조하는 `ColumnCollection`과 `dict` 컬렉션이 언젠가 모든 변경 메서드에 이벤트를 구현하여 컬렉션을 직접 변경할 때 적절한 관리 작업이 이루어지게 할 수도 있습니다. 하지만 누군가 수십 개의 새로운 단위 테스트와 함께 그 모든 것을 구현할 의욕을 갖기 전까지는, 이 컬렉션을 변경하는 경로를 좁혀 두는 것이 현재 지원되지 않는 사용 방식에 의존하려는 애플리케이션이 없도록 보장해 줍니다.

[#1893](https://www.sqlalchemy.org/trac/ticket/1893) [#1917](https://www.sqlalchemy.org/trac/ticket/1917)

### server_default가 모든 inserted_primary_key 값에 대해 일관되게 None을 반환함

Integer PK 열에 server_default가 있을 때의 일관성을 확립했습니다. SQLA는 이 값을 미리 가져오지 않으며, 이 값은 cursor.lastrowid(DBAPI)로도 돌아오지 않습니다. 모든 백엔드가 이에 대해 result.inserted_primary_key에서 일관되게 None을 반환하도록 했습니다. 일부 백엔드는 이전에 값을 반환했을 수 있습니다. 기본 키 열에 server_default를 사용하는 것은 매우 드문 일입니다. 특수한 함수나 SQL 표현식으로 기본 키 기본값을 생성한다면 server_default 대신 Python 측 “default”로 설정해야 합니다.

이 경우의 리플렉션과 관련하여, server_default가 있는 int PK 열을 리플렉션하면 “autoincrement” 플래그가 False로 설정됩니다. 단, 시퀀스 기본값이 감지된 PG SERIAL 열은 예외입니다.

[#2020](https://www.sqlalchemy.org/trac/ticket/2020) [#2021](https://www.sqlalchemy.org/trac/ticket/2021)

### sys.modules의 `sqlalchemy.exceptions` 별칭이 제거됨

몇 년 동안 “`import sqlalchemy.exceptions`” 같은 문이 동작하도록 문자열 `sqlalchemy.exceptions`를 `sys.modules`에 추가해 왔습니다. 핵심 예외 모듈의 이름은 오래전부터 `exc`였으므로, 이 모듈의 권장 임포트 방식은 다음과 같습니다.

```python
from sqlalchemy import exc
```

`from sqlalchemy import exceptions`라고 작성했을 수 있는 애플리케이션을 위해 `exceptions`라는 이름은 “`sqlalchemy`”에 아직 남아 있지만, 이런 애플리케이션도 `exc` 이름을 사용하기 시작해야 합니다.

### 쿼리 시간 측정 레시피 변경

SQLAlchemy 자체의 일부는 아니지만, `ConnectionProxy`가 새로운 이벤트 시스템으로 개편되면서 “Timing all Queries” 레시피에는 더 이상 적합하지 않다는 점을 언급해 둘 만합니다. 쿼리 타이머가 `before_cursor_execute()`와 `after_cursor_execute()` 이벤트를 사용하도록 조정하세요. 갱신된 레시피 UsageRecipes/Profiling에서 그 방법을 보여 줍니다.

## 사용 중단된 API

### 타입의 기본 생성자가 인수를 받지 않음

핵심 types 모듈의 `Integer`, `Date` 등 단순한 타입은 인수를 받지 않습니다. 모든 인수를 받아들이고 무시하는 `\*args, \**kwargs` 기본 생성자가 0.7b4/0.7.0부터 복원되었지만, 사용 중단 경고를 내보냅니다.

`Integer` 같은 핵심 타입에 인수를 사용하고 있다면, 예를 들어 “display_width” 인수를 받는 `sqlalchemy.dialects.mysql.INTEGER` 같은 방언별 타입을 사용하려던 것일 수 있습니다.

### compile_mappers()의 이름이 configure_mappers()로 변경되고, 구성 내부가 단순화됨

이 시스템은 개별 매퍼에 국한되어 구현된 작고 이름이 부적절한 것에서, 전역 “레지스트리” 수준의 함수에 더 가까우면서 여전히 이름이 부적절한 것으로 서서히 변해 왔습니다. 그래서 구현을 `Mapper` 밖으로 완전히 옮기고 이름을 `configure_mappers()`로 바꾸어 두 문제를 모두 해결했습니다. 물론 어트리뷰트나 쿼리 접근으로 매핑이 필요해지는 즉시 이 과정이 필요에 따라 일어나므로, 일반적으로 애플리케이션이 `configure_mappers()`를 호출할 필요는 없습니다.

[#1966](https://www.sqlalchemy.org/trac/ticket/1966)

### Core 리스너/프록시가 이벤트 리스너로 대체됨

`PoolListener`, `ConnectionProxy`, `DDLElement.execute_at`은 각각 `PoolEvents`, `EngineEvents`, `DDLEvents` 디스패치 대상을 사용하는 `event.listen()`으로 대체됩니다.

### ORM 확장이 이벤트 리스너로 대체됨

`MapperExtension`, `AttributeExtension`, `SessionExtension`은 각각 `MapperEvents`/`InstanceEvents`, `AttributeEvents`, `SessionEvents` 디스패치 대상을 사용하는 `event.listen()`으로 대체됩니다.

### MySQL용 select()에서 ‘distinct’에 문자열을 전달하는 것은 prefixes로 해야 함

이 잘 알려지지 않은 기능은 MySQL 백엔드에서 다음과 같은 패턴을 허용합니다.

```python
select([mytable], distinct="ALL", prefixes=["HIGH_PRIORITY"])
```

비표준이거나 특이한 접두사에는 `prefixes` 키워드 또는 `prefix_with()` 메서드를 사용해야 합니다.

```python
select([mytable]).prefix_with("HIGH_PRIORITY", "ALL")
```

### `useexisting`이 `extend_existing`과 `keep_existing`으로 대체됨

Table의 `useexisting` 플래그는 새로운 플래그 쌍인 `keep_existing`과 `extend_existing`으로 대체되었습니다. `extend_existing`은 `useexisting`과 동등합니다. 즉, 기존 Table이 반환되고 추가 생성자 요소가 더해집니다. `keep_existing`을 사용하면 기존 Table이 반환되지만 추가 생성자 요소는 더해지지 않습니다. 이 요소들은 Table이 새로 생성될 때만 적용됩니다.

## 하위 호환되지 않는 API 변경

### `bindparam()`에 전달된 콜러블이 평가되지 않음 - Beaker 예제에 영향을 줌

[#1950](https://www.sqlalchemy.org/trac/ticket/1950)

이것은 Beaker 캐싱 예제에 영향을 주며, 이 예제에서 `_params_from_query()` 함수의 동작을 약간 조정해야 했습니다. Beaker 예제의 코드를 사용하고 있다면 이 변경을 적용해야 합니다.

### types.type_map이 이제 비공개 types._type_map

일부 사용자가 Python 타입을 SQL 타입과 연결하는 지름길로 `sqlalchemy.types` 안의 이 딕셔너리를 이용하는 것을 발견했습니다. 이 딕셔너리의 내용이나 형식은 보장할 수 없으며, 더구나 Python 타입을 일대일로 연결하는 일에는 개별 애플리케이션이 결정하는 것이 가장 좋은 애매한 영역이 있으므로 이 어트리뷰트에 밑줄을 붙였습니다.

[#1870](https://www.sqlalchemy.org/trac/ticket/1870)

### 독립 함수 `alias()`의 `alias` 키워드 인수 이름을 `name`으로 변경

이는 키워드 인수 `name`이 모든 `FromClause` 객체의 `alias()` 메서드의 인수, 그리고 `Query.subquery()`의 `name` 인수와 일치하도록 하기 위한 것입니다.

메서드로 바인드된 함수가 아니라 독립 함수 `alias()`를 사용하면서, 별칭 이름을 위치 인수가 아닌 명시적 키워드 이름 `alias`로 전달하는 코드만 수정이 필요합니다.

### 비공개 `Pool` 메서드에 밑줄을 붙임

공개적으로 사용하도록 의도되지 않은 `Pool` 및 서브클래스의 모든 메서드는 밑줄이 붙은 이름으로 변경되었습니다. 이전에 이런 식으로 이름이 붙지 않았던 것은 버그였습니다.

이제 밑줄이 붙거나 제거된 풀링 메서드는 다음과 같습니다.

`Pool.create_connection()` ->
`Pool._create_connection()`

`Pool.do_get()` -> `Pool._do_get()`

`Pool.do_return_conn()` -> `Pool._do_return_conn()`

`Pool.do_return_invalid()` -> 제거됨, 사용되지 않았음

`Pool.return_conn()` -> `Pool._return_conn()`

`Pool.get()` -> `Pool._get()`, 공개 API는 `Pool.connect()`

`SingletonThreadPool.cleanup()` -> `_cleanup()`

`SingletonThreadPool.dispose_local()` -> 제거됨, `conn.invalidate()` 사용

[#1982](https://www.sqlalchemy.org/trac/ticket/1982)

## 이전에 사용 중단되었고 이제 제거됨

### Query.join(), Query.outerjoin(), eagerload(), eagerload_all() 등이 더 이상 어트리뷰트 리스트를 인수로 허용하지 않음

어트리뷰트 또는 어트리뷰트 이름의 리스트를 `Query.join`, `eagerload()` 등에 전달하는 것은 0.5부터 사용 중단되었습니다.

```python
# old way, deprecated since 0.5
session.query(Houses).join([Houses.rooms, Room.closets])
session.query(Houses).options(eagerload_all([Houses.rooms, Room.closets]))
```

이 메서드들은 0.5 시리즈부터 모두 *args를 받습니다.

```python
# current way, in place since 0.5
session.query(Houses).join(Houses.rooms, Room.closets)
session.query(Houses).options(eagerload_all(Houses.rooms, Room.closets))
```

### `ScopedSession.mapper`가 제거됨

이 기능은 클래스 기반 기능을 특정 `ScopedSession`과 연결하는 매퍼 확장을 제공했으며, 특히 새 객체 인스턴스가 해당 세션과 자동으로 연결되는 동작을 제공했습니다. 이 기능은 튜토리얼과 프레임워크에서 남용되었고 그 암묵적인 동작 때문에 사용자들에게 큰 혼란을 일으켜 0.5.5에서 사용 중단되었습니다. 이 기능을 재현하는 기법은 [wiki:UsageRecipes/SessionAwareMapper]에 있습니다.
