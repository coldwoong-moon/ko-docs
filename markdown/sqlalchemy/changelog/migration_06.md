<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_06.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 0.6의 새로운 기능

이 문서에 관하여

이 문서는 2010년 1월 16일에 마지막으로 릴리스된 SQLAlchemy 버전 0.5와 2012년 5월 5일에 마지막으로 릴리스된 SQLAlchemy 버전 0.6 사이의 변경 사항을 설명합니다.

문서 날짜: 2010년 6월 6일

이 가이드는 애플리케이션을 SQLAlchemy 0.5 시리즈에서 0.6으로 마이그레이션하는 사용자에게 영향을 주는 API 변경을 문서화합니다. SQLAlchemy 0.6은 0.5 시리즈 전체에 걸쳐 사용 중단되었던 일부 동작을 제거하고, 0.5에 특화된 더 많은 동작을 사용 중단한다는 점에 유의하세요.

## 플랫폼 지원

- 2.xx 시리즈 전체의 cPython 버전 2.4 이상
- Jython 2.5.1 - Jython에 포함된 zxJDBC DBAPI를 사용합니다.
- cPython 3.x - python3용으로 빌드하는 방법은 [source:sqlalchemy/trunk/README.py3k]를 참조하세요.

## 새로운 방언 시스템

방언 모듈이 이제 단일 데이터베이스 백엔드의 범위 안에서 별개의 하위 구성 요소로 나뉩니다. 방언 구현은 이제 `sqlalchemy.dialects` 패키지에 있습니다. `sqlalchemy.databases` 패키지는 단순한 임포트에 대해 어느 정도의 하위 호환성을 제공하기 위한 자리 표시자로 아직 존재합니다.

지원되는 각 데이터베이스마다 `sqlalchemy.dialects` 안에 하위 패키지가 있으며, 그 안에 여러 파일이 들어 있습니다. 각 패키지에는 해당 데이터베이스가 사용하는 특정 SQL 방언을 정의하는 `base.py`라는 모듈이 있습니다. 또한 각각 특정 DBAPI에 대응하는 하나 이상의 “드라이버” 모듈이 있습니다. 이 파일들은 `pysqlite`, `cx_oracle`, `pyodbc`처럼 DBAPI 자체에 대응하는 이름을 갖습니다. SQLAlchemy 방언이 사용하는 클래스는 먼저 `base.py` 모듈에 선언되며, 데이터베이스가 정의하는 모든 동작 특성을 정의합니다. 여기에는 “시퀀스 지원”, “returning 지원” 같은 기능 매핑, 타입 정의, SQL 컴파일 규칙이 포함됩니다. 그런 다음 각 “드라이버” 모듈은 해당 DBAPI의 추가 기능, 동작, 특이점에 맞추어 기본 동작을 재정의하는 서브클래스를 필요에 따라 제공합니다. 여러 백엔드를 지원하는 DBAPI(pyodbc, zxJDBC, mxODBC)의 경우, 방언 모듈은 모든 백엔드에 걸쳐 해당 DBAPI에 공통된 기능을 제공하는 `sqlalchemy.connectors` 패키지의 믹스인을 사용하며, 이는 주로 연결 인수를 다룹니다. 이는 pyodbc, zxJDBC 또는 (구현되면) mxODBC를 사용한 연결이 지원되는 백엔드 전체에서 매우 일관됨을 의미합니다.

`create_engine()`이 사용하는 URL 형식이 JDBC의 방식에서 영감을 받은 체계를 사용하여 특정 백엔드에 대한 임의 개수의 DBAPI를 처리하도록 개선되었습니다. 이전 형식도 여전히 동작하며, psycopg2를 사용하게 되는 아래의 PostgreSQL URL처럼 “기본” DBAPI 구현을 선택합니다.

```python
create_engine("postgresql://scott:tiger@localhost/test")
```

그러나 pg8000 같은 특정 DBAPI 백엔드를 지정하려면 더하기 기호 “+”를 사용하여 URL의 “프로토콜” 부분에 추가하세요.

```python
create_engine("postgresql+pg8000://scott:tiger@localhost/test")
```

중요한 방언 링크:

- 연결 인수에 관한 문서: <https://www.sqlalchemy.org/docs/06/dbengine.html#create-engine-url-arguments>.
- 개별 방언에 대한 참조 문서: <https://www.sqlalchemy.org/docs/06/reference/dialects/index.html>.
- DatabaseNotes의 팁과 요령.

방언에 관한 그 밖의 참고 사항:

- SQLAlchemy 0.6에서 타입 시스템이 극적으로 변경되었습니다. 이는 명명 규칙, 동작, 구현과 관련하여 모든 방언에 영향을 줍니다. 아래의 “타입” 절을 참조하세요.
- `ResultProxy` 객체가 이제 몇 가지 리팩터링 덕분에 일부 경우 2배의 속도 향상을 제공합니다.
- `RowProxy`, 즉 개별 결과 행 객체를 이제 직접 피클할 수 있습니다.
- 외부 방언을 찾는 데 사용되는 setuptools 엔트리 포인트의 이름이 이제 `sqlalchemy.dialects`입니다. 0.4나 0.5를 기준으로 작성된 외부 방언은 어차피 0.6에서 동작하도록 수정해야 하므로, 이 변경이 추가적인 어려움을 더하지는 않습니다.
- 방언이 이제 연결 프로퍼티를 결정하기 위해 최초 연결 시 initialize() 이벤트를 받습니다.
- 컴파일러가 생성하는 함수와 연산자가 이제 사용자 정의 처리를 제공하기 위해 “visit_<opname>”과 “visit_<funcname>_fn” 형태의 (거의) 일반적인 디스패치 함수를 사용합니다. 이는 컴파일러 서브클래스에서 “functions”와 “operators” 딕셔너리를 복사해야 하던 것을 단순한 방문자 메서드로 대체하며, 전체 _Function 또는 _BinaryExpression 객체가 전달되므로 컴파일러 서브클래스가 렌더링을 완전히 제어할 수 있게 합니다.

### 방언 임포트

방언의 임포트 구조가 변경되었습니다. 각 방언은 이제 기본 “dialect” 클래스와 해당 방언에서 지원되는 전체 SQL 타입 집합을 `sqlalchemy.dialects.<name>`을 통해 내보냅니다. 예를 들어 PG 타입 모음을 임포트하려면 다음과 같이 합니다.

```python
from sqlalchemy.dialects.postgresql import (
    INTEGER,
    BIGINT,
    SMALLINT,
    VARCHAR,
    MACADDR,
    DATE,
    BYTEA,
)
```

위에서 `INTEGER`는 실제로 `sqlalchemy.types`의 일반 `INTEGER` 타입이지만, PG 방언은 `BYTEA`와 `MACADDR`처럼 PG에 특화된 타입과 같은 방식으로 이를 사용할 수 있게 합니다.

## 표현식 언어 변경

### 표현식 언어의 중요한 주의점

일부 애플리케이션에 영향을 줄 수 있는, 표현식 언어의 상당히 중요한 동작 변경이 하나 있습니다. Python 불리언 표현식, 즉 `==`, `!=` 등의 불리언 값이 이제 비교되는 두 절 객체에 관해 정확하게 평가됩니다.

알다시피 `ClauseElement`를 다른 객체와 비교하면 또 다른 `ClauseElement`가 반환됩니다.

```python
>>> from sqlalchemy.sql import column
>>> column("foo") == 5
<sqlalchemy.sql.expression._BinaryExpression object at 0x1252490>
```

이는 Python 표현식이 문자열로 변환될 때 SQL 표현식을 만들어 내도록 하기 위한 것입니다.

```python
>>> str(column("foo") == 5)
'foo = :foo_1'
```

그런데 다음과 같이 하면 어떻게 될까요?

```python
>>> if column("foo") == 5:
...     print("yes")
```

이전 버전의 SQLAlchemy에서 반환된 `_BinaryExpression`은 `True`로 평가되는 일반 Python 객체였습니다. 이제는 실제 `ClauseElement`가 비교 대상과 같은 해시 값을 가져야 하는지 여부로 평가됩니다. 즉 다음과 같습니다.

```python
>>> bool(column("foo") == 5)
False
>>> bool(column("foo") == column("foo"))
False
>>> c = column("foo")
>>> bool(c == c)
True
>>>
```

이는 다음과 같은 코드가

```python
if expression:
    print("the expression is:", expression)
```

`expression`이 이항 절이면 평가되지 않는다는 뜻입니다. 위 패턴은 절대 사용해서는 안 되므로, 기본 `ClauseElement`는 이제 불리언 컨텍스트에서 호출되면 예외를 발생시킵니다.

```python
>>> bool(c)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  ...
    raise TypeError("Boolean value of this clause is not defined")
TypeError: Boolean value of this clause is not defined
```

`ClauseElement` 표현식이 있는지 확인하려는 코드는 대신 다음과 같이 작성해야 합니다.

```python
if expression is not None:
    print("the expression is:", expression)
```

**이것은 Table과 Column 객체에도 적용된다는 점**을 기억하세요.

이 변경의 근거는 두 가지입니다.

- 이제 `if c1 == c2: <do something>` 형태의 비교를 실제로 작성할 수 있습니다
- `ClauseElement` 객체의 올바른 해싱에 대한 지원이 이제 다른 플랫폼, 즉 Jython에서도 동작합니다. 지금까지 SQLAlchemy는 이 점에서 cPython의 특정 동작에 크게 의존했습니다(그런데도 가끔 문제가 있었습니다).

### 더 엄격해진 “executemany” 동작

SQLAlchemy의 “executemany”는 바인드 매개변수 집합의 모음을 전달하는 `execute()` 호출에 해당합니다.

```python
connection.execute(table.insert(), {"data": "row1"}, {"data": "row2"}, {"data": "row3"})
```

`Connection` 객체는 주어진 `insert()` 구성체를 컴파일하도록 보낼 때, 문의 VALUES 절 구성을 결정하기 위해 전달된 첫 번째 바인드 집합에 있는 키 이름을 컴파일러에 전달합니다. 이 구성체에 익숙한 사용자라면 나머지 딕셔너리에 있는 추가 키는 아무런 영향을 주지 않는다는 것을 알 것입니다. 이제 달라진 점은 이후의 모든 딕셔너리가 적어도 첫 번째 딕셔너리에 있는 *모든* 키를 포함해야 한다는 것입니다. 이는 다음과 같은 호출이 더 이상 동작하지 않는다는 뜻입니다.

```python
connection.execute(
    table.insert(),
    {"timestamp": today, "data": "row1"},
    {"timestamp": today, "data": "row2"},
    {"data": "row3"},
)
```

세 번째 행이 ‘timestamp’ 열을 지정하지 않기 때문입니다. 이전 버전의 SQLAlchemy는 이런 누락된 열에 단순히 NULL을 삽입했습니다. 그러나 위 예제의 `timestamp` 열에 Python 측 기본값이나 함수가 있었다면 그것은 사용되지 *않았습니다*. “executemany” 작업은 엄청나게 많은 매개변수 집합에 대해 최대 성능을 내도록 최적화되어 있어, 누락된 키에 대한 Python 측 기본값을 평가하려고 시도하지 않기 때문입니다. 기본값은 흔히 INSERT 문에 인라인으로 포함되는 SQL 표현식으로 구현되거나, 역시 INSERT 문자열의 구조에 따라 작동하는 서버 측 표현식으로 구현됩니다. 이들은 정의상 각 매개변수 집합에 따라 조건부로 작동할 수 없으므로, Python 측 기본값이 SQL/서버 측 기본값과 다르게 동작한다면 일관성이 없을 것입니다. (SQL 표현식 기반 기본값은 0.5 시리즈부터 인라인으로 포함되는데, 이 역시 엄청나게 많은 매개변수 집합의 영향을 최소화하기 위한 것입니다).

따라서 SQLAlchemy 0.6은 이후의 매개변수 집합이 어떤 필드도 비워 두지 못하게 하여 예측 가능한 일관성을 확립합니다. 이로써 Python 측 기본값과 함수가 더 이상 조용히 실패하지 않으며, 또한 SQL 및 서버 측 기본값과 일관된 동작을 유지할 수 있습니다.

### UNION 및 그 밖의 “복합” 구성체가 일관되게 괄호로 감싸짐

SQLite를 돕기 위해 고안되었던 규칙, 즉 다른 복합 요소 안의 첫 번째 복합 요소(예: `except_()` 안의 `union()`)를 괄호로 감싸지 않는 규칙이 제거되었습니다. 이는 일관성이 없고, INTERSECTION에 관한 우선순위 규칙이 있는 PostgreSQL에서 잘못된 결과를 만들어 내며, 대체로 놀라움을 줍니다. SQLite에서 복잡한 복합 구성을 사용할 때는 이제 첫 번째 요소를 서브쿼리로 바꿔야 합니다(이는 PG와도 호환됩니다). 새로운 예제가 [<https://www.sqlalchemy.org/docs/06/sqlexpression.html> #unions-and-other-set-operations] 의 SQL 표현식 튜토리얼 끝부분에 있습니다. 자세한 배경은 [#1665](https://www.sqlalchemy.org/trac/ticket/1665)와 r6690을 참조하세요.

## 결과 가져오기를 위한 C 확장

`ResultProxy`와 관련 요소가 성능을 위해 선택적 C 확장으로 다시 구현되었으며, 여기에는 유니코드 변환, 숫자/불리언 변환, 날짜 구문 분석 같은 가장 일반적인 “행 처리” 함수가 포함됩니다. 이는 SQLAlchemy가 “어둠의 편”으로 향하는 여정의 시작이며, 핵심 구간을 C로 다시 구현하여 성능을 계속 개선하기를 바랍니다. 확장은 `--with-cextensions`를 지정하여, 즉 `python setup.py --with- cextensions install`로 빌드할 수 있습니다.

확장은 `ResultProxy`에 직접 접근하는 결과 가져오기, 즉 `engine.execute()`, `connection.execute()`, `session.execute()`가 반환하는 결과를 가져올 때 가장 극적인 영향을 줍니다. ORM `Query` 객체가 반환하는 결과에서는 결과 가져오기가 오버헤드에서 차지하는 비율이 그만큼 높지 않으므로, ORM 성능은 좀 더 완만하게, 주로 큰 결과 집합을 가져오는 영역에서 개선됩니다. 성능 개선은 사용 중인 dbapi와 각 행의 열에 접근하는 데 사용하는 구문에 크게 좌우됩니다(예: `row['name']`이 `row.name`보다 훨씬 빠릅니다). 현재 확장은 삽입/업데이트/삭제의 속도에 영향을 주지 않으며 SQL 실행의 지연 시간도 개선하지 않습니다. 즉, 결과 집합이 매우 작은 많은 문을 실행하는 데 대부분의 시간을 쓰는 애플리케이션에서는 큰 개선이 보이지 않을 것입니다.

확장과 관계없이 0.6의 성능은 0.5에 비해 개선되었습니다. 다음은 SQLite에서 거의 직접적인 SQLite 접근, `ResultProxy`, 단순한 매핑된 ORM 객체를 사용하여 연결하고 50,000개의 행을 가져올 때의 모습을 간단히 살펴본 것입니다.

```text
sqlite select/native: 0.260s

0.6 / C extension

sqlalchemy.sql select: 0.360s
sqlalchemy.orm fetch: 2.500s

0.6 / Pure Python

sqlalchemy.sql select: 0.600s
sqlalchemy.orm fetch: 3.000s

0.5 / Pure Python

sqlalchemy.sql select: 0.790s
sqlalchemy.orm fetch: 4.030s
```

위에서 ORM은 파이썬 내부의 성능 개선 덕분에 0.5보다 33% 빠르게 행을 가져옵니다. C 확장을 사용하면 20%를 더 얻습니다. 그러나 `ResultProxy` 가져오기는 C 확장을 사용하면 사용하지 않을 때에 비해 67% 개선됩니다. 다른 테스트에서는 문자열 변환이 많이 일어나는 시나리오 등 일부 시나리오에서 최대 200%의 속도 향상이 보고되었습니다.

## 새로운 스키마 기능

`sqlalchemy.schema` 패키지가 오랫동안 필요했던 관심을 받았습니다. 가장 눈에 띄는 변경은 새로 확장된 DDL 시스템입니다. SQLAlchemy에서는 버전 0.5부터 사용자 정의 DDL 문자열을 만들어 테이블이나 메타데이터 객체와 연결할 수 있었습니다.

```python
from sqlalchemy.schema import DDL

DDL("CREATE TRIGGER users_trigger ...").execute_at("after-create", metadata)
```

이제 CREATE TABLE, ADD CONSTRAINT 등을 포함한 전체 DDL 구성체 모음을 같은 시스템에서 사용할 수 있습니다.

```python
from sqlalchemy.schema import Constraint, AddConstraint

AddContraint(CheckConstraint("value > 5")).execute_at("after-create", mytable)
```

또한 모든 DDL 객체가 이제 다른 SQLAlchemy 표현식 객체와 마찬가지로 일반 `ClauseElement` 객체입니다.

```python
from sqlalchemy.schema import CreateTable

create = CreateTable(mytable)

# dumps the CREATE TABLE as a string
print(create)

# executes the CREATE TABLE statement
engine.execute(create)
```

그리고 `sqlalchemy.ext.compiler` 확장을 사용하여 직접 만들 수도 있습니다.

```python
from sqlalchemy.schema import DDLElement
from sqlalchemy.ext.compiler import compiles

class AlterColumn(DDLElement):
    def __init__(self, column, cmd):
        self.column = column
        self.cmd = cmd

@compiles(AlterColumn)
def visit_alter_column(element, compiler, **kw):
    return "ALTER TABLE %s ALTER COLUMN %s %s ..." % (
        element.column.table.name,
        element.column.name,
        element.cmd,
    )

engine.execute(AlterColumn(table.c.mycolumn, "SET DEFAULT 'test'"))
```

### 사용 중단/제거된 스키마 요소

스키마 패키지도 크게 간소화되었습니다. 0.5 전체에 걸쳐 사용 중단되었던 많은 옵션과 메서드가 제거되었습니다. 잘 알려지지 않은 다른 접근자와 메서드도 제거되었습니다.

- `Table`에서 “owner” 키워드 인수가 제거되었습니다. 테이블 이름 앞에 붙일 네임스페이스를 나타내려면 “schema”를 사용하세요.
- 사용 중단되었던 `MetaData.connect()`와 `ThreadLocalMetaData.connect()`가 제거되었습니다. 메타데이터를 바인드하려면 “bind” 어트리뷰트를 사용하세요.
- 사용 중단되었던 metadata.table_iterator() 메서드가 제거되었습니다(sorted_tables를 사용하세요)
- `DefaultGenerator`와 그 서브클래스에서 “metadata” 인수가 제거되었지만, DDL에서 독립적인 구성체인 `Sequence`에는 로컬로 남아 있습니다.
- `PassiveDefault`가 사용 중단되었습니다. `DefaultClause`를 사용하세요.
- `Index`와 `Constraint` 객체에서 공개적인 변경 기능을 제거했습니다:

  - `ForeignKeyConstraint.append_element()`
  - `Index.append_column()`
  - `UniqueConstraint.append_column()`
  - `PrimaryKeyConstraint.add()`
  - `PrimaryKeyConstraint.remove()`

이들은 선언적으로(즉 한 번의 생성으로) 구성해야 합니다.

- 그 밖에 제거된 것:

  - `Table.key` (무엇을 위한 것이었는지 전혀 모르겠습니다)
  - `Column.bind` (column.table.bind로 얻으세요)
  - `Column.metadata` (column.table.metadata로 얻으세요)
  - `Column.sequence` (column.default를 사용하세요)

### 그 밖의 동작 변경

- `UniqueConstraint`, `Index`, `PrimaryKeyConstraint`가 모두 열 이름 또는 열 객체의 리스트를 인수로 받습니다.
- `ForeignKey`의 `use_alter` 플래그는 이제 `DDL()` 이벤트 시스템을 사용해 직접 구성할 수 있는 작업의 단축 옵션입니다. 이 리팩터링의 부수 효과로, 외래 키에 대한 ALTER를 지원하지 않는 SQLite에서는 `use_alter=True`인 `ForeignKeyConstraint` 객체가 내보내지지 *않습니다*. SQLite는 실제로 FOREIGN KEY 제약 조건을 따르지 않으므로 이는 SQLite의 동작에 영향을 주지 않습니다.
- `Table.primary_key`는 할당할 수 없습니다. `table.append_constraint(PrimaryKeyConstraint(...))`를 사용하세요
- `Column(name, ForeignKey(sometable.c.somecol))`처럼 `ForeignKey`가 있고 타입이 없는 `Column` 정의는 참조된 열의 타입을 얻곤 했습니다. 이제 이 자동 타입 추론에 대한 지원은 부분적이며 모든 경우에 동작하지는 않을 수 있습니다.

## 개방된 로깅

여기저기서 메서드 호출이 몇 번 늘어나는 대가로, 엔진, 풀 또는 매퍼가 생성된 뒤에 INFO와 DEBUG의 로그 수준을 설정할 수 있으며 그러면 로깅이 시작됩니다. 이제 `isEnabledFor(INFO)` 메서드는 `Connection`마다 호출되고, 부모 연결에서 이미 활성화된 경우 `isEnabledFor(DEBUG)`가 `ResultProxy`마다 호출됩니다. 풀 로깅은 확인 없이 `log.info()`와 `log.debug()`로 보냅니다. 풀 체크아웃/체크인은 일반적으로 트랜잭션당 한 번이라는 점에 유의하세요.

## 리플렉션/Inspector API

`Table('sometable', metadata, autoload=True)`를 통해 테이블 열을 리플렉션할 수 있게 하는 리플렉션 시스템이 자체적인 세밀한 API로 개방되어, 테이블, 열, 제약 조건, 인덱스 등의 데이터베이스 요소를 직접 검사할 수 있습니다. 이 API는 반환 값을 문자열의 단순한 리스트, 딕셔너리, `TypeEngine` 객체로 표현합니다. `autoload=True`의 내부는 이제 이 시스템을 기반으로 하므로, 원시 데이터베이스 정보를 `sqlalchemy.schema` 구성체로 변환하는 작업이 중앙화되고 개별 방언의 규약이 크게 단순해져, 여러 백엔드에 걸친 버그와 불일치가 대폭 줄어듭니다.

인스펙터를 사용하려면 다음과 같이 합니다.

```python
from sqlalchemy.engine.reflection import Inspector

insp = Inspector.from_engine(my_engine)

print(insp.get_schema_names())
```

`from_engine()` 메서드는 경우에 따라 추가 기능을 갖춘 백엔드별 인스펙터를 제공합니다. 예를 들어 PostgreSQL의 인스펙터는 `get_table_oid()` 메서드를 제공합니다.

```python
my_engine = create_engine("postgresql://...")
pg_insp = Inspector.from_engine(my_engine)

print(pg_insp.get_table_oid("my_table"))
```

## RETURNING 지원

`insert()`, `update()`, `delete()` 구성체가 이제 PostgreSQL, Oracle, MS-SQL, Firebird가 지원하는 SQL RETURNING 절에 해당하는 `returning()` 메서드를 지원합니다. 현재 다른 백엔드에서는 지원되지 않습니다.

`select()` 구성체와 같은 방식으로 열 표현식의 목록이 주어지면, 이 열들의 값이 일반 결과 집합으로 반환됩니다.

```python
result = connection.execute(
    table.insert().values(data="some data").returning(table.c.id, table.c.timestamp)
)
row = result.first()
print("ID:", row["id"], "Timestamp:", row["timestamp"])
```

지원되는 네 백엔드에서 RETURNING의 구현은 크게 다릅니다. Oracle의 경우 OUT 매개변수를 복잡하게 사용하여 “모의” 결과 집합으로 다시 라우팅해야 하고, MS-SQL의 경우 어색한 SQL 구문을 사용합니다. RETURNING의 사용에는 다음과 같은 제한이 있습니다.

- “executemany()” 방식의 실행에서는 동작하지 않습니다. 이는 지원되는 모든 DBAPI의 제한입니다.
- Oracle 같은 일부 백엔드는 단일 행을 반환하는 RETURNING만 지원합니다. 여기에는 UPDATE와 DELETE 문도 포함되므로, update() 또는 delete() 구성체는 단일 행에만 일치해야 하며 그렇지 않으면 (SQLAlchemy가 아니라 Oracle에서) 오류가 발생합니다.

RETURNING은 사용할 수 있고 명시적 `returning()` 호출로 달리 지정되지 않은 경우, 단일 행 INSERT 문에서 새로 생성된 기본 키 값을 가져오기 위해 SQLAlchemy가 자동으로 사용하기도 합니다. 이는 기본 키 값이 필요한 insert 문에 대해 “SELECT nextval(sequence)”를 미리 실행하는 일이 더 이상 없다는 뜻입니다. 사실대로 말하면, 암시적 RETURNING 기능은 시퀀스 값을 얻기 위해 간단하고 투박한 cursor.execute()를 사용하던 이전의 “select nextval()” 시스템보다 메서드 오버헤드가 더 크며, Oracle의 경우 out 매개변수를 추가로 바인딩해야 합니다. 따라서 메서드/프로토콜 오버헤드가 추가적인 데이터베이스 왕복보다 비용이 더 큰 것으로 드러나면, `create_engine()`에 `implicit_returning=False`를 지정하여 이 기능을 비활성화할 수 있습니다.

## 타입 시스템 변경

### 새로운 아키텍처

타입 시스템은 다음 두 가지 목표를 달성하기 위해 보이지 않는 곳에서 완전히 다시 작업되었습니다.

- 일반적으로 DBAPI의 요구 사항인 바인드 매개변수와 결과 행 값의 처리를, 데이터베이스의 요구 사항인 타입 자체의 SQL 명세와 분리합니다. 이는 데이터베이스 SQL 동작을 DBAPI와 분리하는 전반적인 방언 리팩터링과 일관됩니다.
- `TypeEngine` 객체로부터 DDL을 생성하고 열 리플렉션을 바탕으로 `TypeEngine` 객체를 구성하기 위한 명확하고 일관된 규약을 확립합니다.

이 변경 사항의 주요 내용은 다음과 같습니다.

- 방언 안에서 타입을 구성하는 방식을 전면 개편했습니다. 방언은 이제 공개적으로 사용할 수 있는 타입을 대문자 이름으로만 정의하고, 내부 구현 타입은 밑줄 식별자를 사용하여 정의합니다(즉 비공개입니다). SQL과 DDL에서 타입을 표현하는 시스템은 컴파일러 시스템으로 옮겨졌습니다. 그 결과 대부분의 방언에서 타입 객체가 훨씬 적어졌습니다. 방언 작성자를 위한 이 아키텍처의 자세한 문서는 [source:/lib/sqlalc hemy/dialects/type_migration_guidelines.txt]에 있습니다.
- 타입 리플렉션이 이제 types.py에 있는 정확한 대문자 타입을 반환하거나, 표준 SQL 타입이 아니면 방언 자체에 있는 대문자 타입을 반환합니다. 이는 리플렉션이 이제 리플렉션된 타입에 대해 더 정확한 정보를 반환한다는 뜻입니다.
- `TypeEngine`을 상속하고 `get_col_spec()`을 제공하려는 사용자 정의 타입은 이제 `UserDefinedType`을 상속해야 합니다.
- 모든 타입 클래스의 `result_processor()` 메서드가 이제 추가 인수 `coltype`을 받습니다. 이는 cursor.description에 붙어 있는 DBAPI 타입 객체이며, 어떤 종류의 결과 처리 콜러블을 반환해야 하는지 더 나은 결정을 내리기 위해 적용 가능한 경우 사용해야 합니다. 이상적으로는 결과 처리기 함수가 이 수준에서 비용이 큰 호출인 `isinstance()`를 사용할 필요가 전혀 없어야 합니다.

### 네이티브 유니코드 모드

Python 유니코드 객체를 직접 반환하는 것을 지원하는 DBAPI가 늘어남에 따라, 기본 방언은 이제 첫 연결 시 VARCHAR 값의 기본적인 select에 대해 DBAPI가 Python 유니코드 객체를 반환하는지 확인합니다. 그렇다면 `String` 타입과 모든 서브클래스(즉 `Text`, `Unicode` 등)는 결과 행을 받을 때 “유니코드” 확인/변환 단계를 건너뜁니다. 이는 큰 결과 집합에서 극적인 성능 향상을 제공합니다. “유니코드 모드”는 현재 다음에서 동작하는 것으로 알려져 있습니다.

- sqlite3 / pysqlite
- psycopg2 - SQLA 0.6은 이제 기본적으로 각 psycopg2 연결 객체에서 “UNICODE” 타입 확장을 사용합니다
- pg8000
- cx_oracle (출력 처리기를 사용합니다 - 멋진 기능입니다!)

MS-SQL과 함께 사용할 때의 `NVARCHAR` 타입처럼, 다른 타입은 필요에 따라 유니코드 처리를 비활성화할 수 있습니다.

특히 이전에 유니코드가 아닌 문자열을 반환하던 DBAPI 기반의 애플리케이션을 이식하는 경우, “네이티브 유니코드” 모드는 기본 동작이 확연히 다릅니다. `String` 또는 `VARCHAR`로 선언된 열은 이전에는 문자열을 반환했지만 이제 기본적으로 유니코드를 반환합니다. 이는 유니코드가 아닌 문자열을 기대하는 코드를 깨뜨릴 수 있습니다. psycopg2의 “네이티브 유니코드” 모드는 `create_engine()`에 `use_native_unicode=False`를 전달하여 비활성화할 수 있습니다.

유니코드 객체를 명시적으로 원하지 않는 문자열 열에 대한 더 일반적인 해결책은, 유니코드를 다시 utf-8이나 원하는 형식으로 변환하는 `TypeDecorator`를 사용하는 것입니다.

```python
class UTF8Encoded(TypeDecorator):
    """Unicode type which coerces to utf-8."""

    impl = sa.VARCHAR

    def process_result_value(self, value, dialect):
        if isinstance(value, unicode):
            value = value.encode("utf-8")
        return value
```

`assert_unicode` 플래그는 이제 사용 중단되었다는 점에 유의하세요. SQLAlchemy는 가능한 경우 사용 중인 DBAPI와 백엔드 데이터베이스가 유니코드 매개변수를 처리하게 하며, 들어오는 타입을 확인하여 작업 오버헤드를 더하지 않습니다. sqlite와 PostgreSQL 같은 최신 시스템은 유효하지 않은 데이터가 전달되면 자체적으로 인코딩 오류를 발생시킵니다. SQLAlchemy가 바인드 매개변수를 Python 유니코드에서 인코딩된 문자열로 강제 변환해야 하는 경우나 Unicode 타입을 명시적으로 사용하는 경우, 객체가 바이트 문자열이면 경고가 발생합니다. 이 경고는 <https://docs.python.org/library/warnings.html> 에 문서화된 Python 경고 필터를 사용하여 억제하거나 예외로 변환할 수 있습니다.

### 일반 Enum 타입

이제 `types` 모듈에 `Enum`이 있습니다. 이는 가능한 값을 주어진 레이블로 제한하는 “레이블” 모음이 주어지는 문자열 타입입니다. 기본적으로 이 타입은 가장 큰 레이블의 크기를 사용하는 `VARCHAR`를 생성하고, CREATE TABLE 문 안에서 테이블에 CHECK 제약 조건을 적용합니다. MySQL을 사용하면 이 타입은 기본적으로 MySQL의 ENUM 타입을 사용하고, PostgreSQL을 사용하면 `CREATE TYPE <mytype> AS ENUM`을 사용하여 사용자 정의 타입을 생성합니다. PostgreSQL에서 타입을 생성하려면 생성자에 `name` 매개변수를 지정해야 합니다. 이 타입은 모든 데이터베이스에 VARCHAR/CHECK 전략을 적용하는 `native_enum=False` 옵션도 받습니다. PostgreSQL ENUM 타입은 현재 pg8000이나 zxjdbc에서 동작하지 않는다는 점에 유의하세요.

### 리플렉션이 방언별 타입을 반환함

리플렉션이 이제 데이터베이스에서 얻을 수 있는 가장 구체적인 타입을 반환합니다. 즉, `String`을 사용하여 테이블을 만든 다음 다시 리플렉션하면, 리플렉션된 열은 아마 `VARCHAR`가 될 것입니다. 더 구체적인 형태의 타입을 지원하는 방언에서는 그 형태를 얻게 됩니다. 따라서 `Text` 타입은 Oracle에서 `oracle.CLOB`으로 돌아오고, `LargeBinary`는 `mysql.MEDIUMBLOB`이 될 수 있습니다. 여기서의 분명한 장점은 리플렉션이 데이터베이스가 제공한 정보를 최대한 보존한다는 것입니다.

테이블 메타데이터를 많이 다루는 일부 애플리케이션은 리플렉션된 테이블 및/또는 리플렉션되지 않은 테이블 사이에서 타입을 비교하고자 할 수 있습니다. `TypeEngine`에는 `_type_affinity`라는 반쯤 비공개인 접근자와 이에 연관된 비교 도우미 `_compare_type_affinity`가 있습니다. 이 접근자는 타입이 대응하는 “일반” `types` 클래스를 반환합니다.

```python
>>> String(50)._compare_type_affinity(postgresql.VARCHAR(50))
True
>>> Integer()._compare_type_affinity(mysql.REAL)
False
```

### 기타 API 변경

일반적으로 쓰이는 시스템은 여전히 통상적인 “일반” 타입, 즉 `String`, `Float`, `DateTime`입니다. 여기에는 몇 가지 변경 사항이 있습니다.

- 타입이 더 이상 기본 매개변수를 추측하지 않습니다. 특히 `Numeric`, `Float`와 그 서브클래스인 NUMERIC, FLOAT, DECIMAL은 지정하지 않는 한 길이나 스케일을 생성하지 않습니다. 여기에는 논란이 있는 `String`과 `VARCHAR` 타입도 계속 포함됩니다(다만 MySQL 방언은 길이 없는 VARCHAR를 렌더링하도록 요청받으면 선제적으로 예외를 발생시킵니다). 기본값은 가정하지 않으며, 이들을 CREATE TABLE 문에서 사용할 때 기반 데이터베이스가 길이 없는 버전의 타입을 허용하지 않으면 오류가 발생합니다.
- `Binary` 타입의 이름이 BLOB/BYTEA/비슷한 타입을 위한 `LargeBinary`로 변경되었습니다. `BINARY`와 `VARBINARY`는 `types.BINARY`, `types.VARBINARY`로 직접 제공되며, MySQL과 MS-SQL 방언에도 있습니다.
- 타입에 비교 함수를 담은 “comparator” 인수를 지정하지 않는 한, `PickleType`이 이제 mutable=True일 때 값의 비교에 ==를 사용합니다. 사용자 정의 객체를 피클하는 경우, 값 기반 비교가 정확하도록 `__eq__()` 메서드를 구현해야 합니다.
- Numeric과 Float의 기본 “precision” 및 “scale” 인수가 제거되어 이제 기본값이 None입니다. 이 값들을 제공하지 않으면 NUMERIC과 FLOAT은 기본적으로 숫자 인수 없이 렌더링됩니다.
- SQLite의 DATE, TIME, DATETIME 타입이 이제 선택적 “storage_format” 및 “regexp” 인수를 받을 수 있습니다. “storage_format”은 이 타입들을 사용자 정의 문자열 형식으로 저장하는 데 사용할 수 있습니다. “regexp”는 데이터베이스의 문자열 값과 일치시키는 데 사용자 정의 정규 표현식을 사용할 수 있게 합니다.
- SQLite `Time` 및 `DateTime` 타입의 `__legacy_microseconds__`는 더 이상 지원되지 않습니다. 대신 새로운 “storage_format” 인수를 사용해야 합니다.
- SQLite의 `DateTime` 타입이 이제 기본적으로 데이터베이스의 문자열과 일치시킬 때 더 엄격한 정규 표현식을 사용합니다. 레거시 형식으로 저장된 데이터를 사용한다면 새로운 “regexp” 인수를 사용하세요.

## ORM 변경

ORM의 동작은 거의 동일하게 유지되므로, ORM 애플리케이션을 0.5에서 0.6으로 업그레이드할 때는 변경이 거의 또는 전혀 필요하지 않을 것입니다. 일부 기본 인수와 이름이 변경되었고, 일부 로딩 동작이 개선되었습니다.

### 새로운 작업 단위

주로 `topological.py`와 `unitofwork.py`인 작업 단위의 내부가 완전히 다시 작성되어 대폭 단순해졌습니다. 플러시 중의 기존 동작이 모두 정확히 유지되었으므로(또는 적어도 테스트 스위트와 이를 집중적으로 테스트한 소수의 프로덕션 환경에서 확인된 범위에서는), 이는 사용에 아무런 영향을 주지 않을 것입니다. flush()는 이제 메서드 호출을 20-30% 적게 사용하며 메모리도 더 적게 사용할 것입니다. 이제 소스 코드의 의도와 흐름을 따라가기가 꽤 쉬워졌고, 플러시의 아키텍처는 이 시점에서 상당히 개방적이어서 새롭게 정교화될 수 있는 영역에 여지를 만들어 줍니다. 플러시 과정이 더 이상 재귀에 의존하지 않으므로 임의의 크기와 복잡도를 가진 플러시 계획도 플러시할 수 있습니다. 또한 INSERT 및 UPDATE 문을 실행하는 매퍼의 “저장” 과정이 이제 두 문의 “컴파일된” 형태를 캐시하므로, 매우 큰 플러시에서 호출 횟수가 더욱 극적으로 줄어듭니다.

이전 버전의 0.6 또는 0.5와 비교하여 플러시에서 관찰된 동작 변경은 가능한 한 빨리 보고해 주세요. 어떤 기능도 손실되지 않도록 하겠습니다.

### `query.update()`와 `query.delete()`의 변경 사항

- query.update()의 ‘expire’ 옵션 이름이 ‘fetch’로 변경되어 query.delete()의 옵션과 일치합니다
- `query.update()`와 `query.delete()`의 synchronize 전략 기본값이 모두 ‘evaluate’입니다.
- update()와 delete()의 ‘synchronize’ 전략이 실패 시 오류를 발생시킵니다. “fetch”로의 암시적 대체는 없습니다. 평가의 실패는 조건의 구조에 기반하므로, 성공/실패는 코드 구조에 따라 결정적입니다.

### `relation()`의 공식 이름이 `relationship()`으로 정해짐

이는 관계 대수 용어에서 “relation”이 “테이블 또는 파생 테이블”을 의미한다는 오랜 문제를 해결하기 위한 것입니다. 입력하기 더 짧은 `relation()`이라는 이름은 당분간 남아 있으므로, 이 변경은 전혀 불편을 주지 않을 것입니다.

### 서브쿼리 즉시 로딩

“서브쿼리” 로딩이라는 새로운 종류의 즉시 로딩이 추가되었습니다. 이는 첫 번째 SQL 쿼리 직후에 두 번째 쿼리를 내보내어 첫 번째 쿼리에 있는 모든 부모의 전체 컬렉션을 로드하는 방식이며, INNER JOIN을 사용하여 부모 쪽으로 거슬러 올라가며 조인합니다. 서브쿼리 로딩은 현재의 조인된 즉시 로딩과 비슷하게 사용하며, ``` `subqueryload()`` ``` 및 ``` ``subqueryload_all()`` ``` 옵션과 ``` ``lazy='subquery'`` ``` 설정( ``` ``relationship()` ``` 에 지정)을 사용합니다. 서브쿼리 로드는 무조건 INNER JOIN을 사용하고 부모 행을 다시 로드하지도 않으므로, 대개 더 큰 컬렉션을 많이 로드할 때 훨씬 효율적입니다.

### ``` `eagerload()`` ```, ``` ``eagerload_all()`` ``` is now ``` ``joinedload()`` ```, ``` ``joinedload_all()` ```

새로운 서브쿼리 로드 기능에 자리를 내주기 위해, 기존 ``` `eagerload()`` ```/``` ``eagerload_all()`` ``` 옵션은 이제 ``` ``joinedload()`` ``` 및 ``` ``joinedload_all()`` ``` 옵션으로 대체됩니다. 이전 이름은 ``` ``relation()` ``` 과 마찬가지로 당분간 남아 있습니다.

### ``` `lazy=False|None|True|'dynamic'`` ``` now accepts ``` ``lazy='noload'|'joined'|'subquery'|'select'|'dynamic'` ```

개방된 로더 전략이라는 주제를 이어서, ``` `lazy`` ``` 옵션( ``` ``relationship()`` ``` 에 지정)의 표준 키워드는 이제 다음과 같습니다. ``` ``select`` ``` 는 지연 로딩(어트리뷰트 접근 시 실행되는 SELECT를 통해), ``` ``joined`` ``` 는 조인된 즉시 로딩, ``` ``subquery`` ``` 는 서브쿼리 즉시 로딩, ``` ``noload`` ``` 는 로딩이 일어나지 않아야 함, ``` ``dynamic`` ``` 은 “동적” 관계를 위한 것입니다. 이전의 ``` ``True`` ```, ``` ``False`` ```, ``` ``None` ``` 인수도 이전과 동일한 동작으로 계속 받습니다.

### relation, joinedload의 innerjoin=True

조인된 즉시 로딩으로 로드되는 스칼라와 컬렉션에 이제 OUTER JOIN 대신 INNER JOIN을 사용하도록 지시할 수 있습니다. PostgreSQL에서는 일부 쿼리에서 300-600%의 속도 향상을 제공하는 것으로 관찰되었습니다. NULL을 허용하지 않는 외래 키에 대한 모든 다대일에 이 플래그를 설정하고, 마찬가지로 관련 항목이 반드시 존재하는 모든 컬렉션에도 설정하세요.

매퍼 수준:

```python
mapper(Child, child)
mapper(
    Parent,
    parent,
    properties={"child": relationship(Child, lazy="joined", innerjoin=True)},
)
```

쿼리 시점 수준:

```python
session.query(Parent).options(joinedload(Parent.child, innerjoin=True)).all()
```

`relationship()` 수준의 `innerjoin=True` 플래그는 값을 재정의하지 않는 모든 `joinedload()` 옵션에도 적용됩니다.

### 다대일 개선 사항

- 다대일 관계가 이제 더 적은 경우에 지연 로드를 실행하며, 새 값으로 교체될 때 대부분의 경우 “이전” 값을 가져오지 않는 것도 여기에 포함됩니다.
- 조인된 테이블 서브클래스에 대한 다대일 관계, 즉 `Related`->``Sub(Base)``가 이제 기본 테이블 기준으로 primaryjoin 조건을 다시 정의할 필요 없이 단순 로드에 get()을 사용합니다(“use_get” 조건이라고 합니다). [ticket:1186]
- 선언적 열로 외래 키를 지정해도, 즉 `ForeignKey(MyRelatedClass.id)`로 지정해도 “use_get” 조건의 성립이 깨지지 않습니다 [ticket:1492]
- relationship(), joinedload(), joinedload_all()에 이제 “innerjoin”이라는 옵션이 있습니다. `True` 또는 `False`를 지정하여 즉시 조인을 INNER 조인으로 구성할지 OUTER 조인으로 구성할지 제어합니다. 기본값은 늘 그렇듯 `False`입니다. 매퍼 옵션은 relationship()에 지정된 설정을 재정의합니다. 조인 성능을 높이려면 일반적으로 다대일이면서 null을 허용하지 않는 외래 키 관계에 설정해야 합니다. [ticket:1544]
- LIMIT/OFFSET이 있으면 기본 쿼리를 서브쿼리로 감싸던 조인된 즉시 로딩의 동작에서, 이제 모든 즉시 로드가 다대일 조인인 경우는 예외로 합니다. 다대일 조인은 결과에 행을 추가하지 않으므로, 이런 경우 즉시 조인은 서브쿼리라는 추가 오버헤드 없이 limit/offset과 함께 부모 테이블에 직접 적용됩니다.

  예를 들어 0.5에서 다음 쿼리는

  ```python
  session.query(Address).options(eagerload(Address.user)).limit(10)
  ```

  다음과 같은 SQL을 만들어 냈습니다.

  ```sql
  SELECT * FROM
    (SELECT * FROM addresses LIMIT 10) AS anon_1
    LEFT OUTER JOIN users AS users_1 ON users_1.id = anon_1.addresses_user_id
  ```

  이는 즉시 로더가 하나라도 있으면 그중 일부 또는 전부가 여러 행의 컬렉션과 관련될 수 있음을 시사하고, 그렇다면 LIMIT처럼 행 수에 민감한 모든 종류의 수정자를 서브쿼리 안에 감싸야 하기 때문입니다.

  0.6에서는 이 로직이 더 세심해져 모든 즉시 로더가 다대일을 나타내는지 감지할 수 있으며, 이 경우 즉시 조인은 행 수에 영향을 주지 않습니다.

  ```sql
  SELECT * FROM addresses LEFT OUTER JOIN users AS users_1 ON users_1.id = addresses.user_id LIMIT 10
  ```

### 조인된 테이블 상속에서 변경 가능한 기본 키

자식 테이블의 PK가 부모 PK를 외래 키로 참조하는 조인된 테이블 상속 구성을 이제 PostgreSQL처럼 CASCADE를 지원하는 데이터베이스에서 업데이트할 수 있습니다. `mapper()`에 이제 이 외래 키가 자동으로 업데이트됨을 나타내는 `passive_updates=True` 옵션이 있습니다. SQLite나 MySQL/MyISAM처럼 캐스케이드를 지원하지 않는 데이터베이스라면 이 플래그를 `False`로 설정하세요. 향후 기능 개선에서는 사용 중인 방언/테이블 방식에 따라 이 플래그가 자동으로 설정되도록 시도할 것입니다.

### Beaker 캐싱

Beaker 통합의 유망한 새 예제가 `examples/beaker_caching`에 있습니다. 이는 `Query`의 결과 생성 엔진 안에 Beaker 캐시를 적용하는 간단한 레시피입니다. 캐시 매개변수는 `query.options()`를 통해 제공되며, 캐시의 내용을 완전히 제어할 수 있게 합니다. SQLAlchemy 0.6에는 이 레시피와 비슷한 레시피들을 지원하고 대부분의 시나리오에서 성능을 크게 높이기 위한 `Session.merge()` 메서드의 개선 사항이 포함되어 있습니다.

### 그 밖의 변경 사항

- 여러 열/엔터티를 선택할 때 `Query`가 반환하는 “행 튜플” 객체를 이제 피클할 수 있으며, 성능도 더 높아졌습니다.
- 더 일관된 동작과 더 큰 유연성을 제공하도록 `query.join()`을 다시 작업했습니다([ticket:1537] 포함)
- `query.select_from()`이 여러 절을 받아 FROM 절 안에 쉼표로 구분된 여러 항목을 만들어 냅니다. 여러 곳에서 시작하는 join() 절에서 조회할 때 유용합니다.
- `Session.merge()`의 “dont_load=True” 플래그가 사용 중단되었으며 이제 “load=False”입니다.
- 영속/ 분리된 인스턴스를 일시적 인스턴스로 변환하는(즉 instance_key를 삭제하고 모든 세션에서 제거하는) “make_transient()” 도우미 함수를 추가했습니다. [ticket:1052]
- mapper()의 allow_null_pks 플래그가 사용 중단되었으며 이름이 allow_partial_pks로 변경되었습니다. 기본적으로 “켜져” 있습니다. 이는 기본 키 열 중 하나라도 null이 아닌 값을 가진 행을 식별자로 간주한다는 뜻입니다. 이 시나리오는 일반적으로 외부 조인에 매핑할 때만 필요합니다. False로 설정하면 NULL이 있는 PK를 기본 키로 간주하지 않습니다. 특히 이는 결과 행이 None으로 돌아오거나 컬렉션에 채워지지 않는다는 뜻이며, 0.6에서 새로 추가된 것으로 session.merge()가 그런 PK 값에 대해 데이터베이스 왕복을 실행하지 않는다는 뜻이기도 합니다. [ticket:1680]
- “backref”의 메커니즘이 더 세분화된 “back_populates” 시스템으로 완전히 통합되었으며, 전부 `RelationProperty`의 `_generate_backref()` 메서드 안에서 이루어집니다. 이로써 `RelationProperty`의 초기화 절차가 더 단순해지고, 설정(예: `RelationProperty`의 서브클래스의 설정)을 역참조로 전파하기가 더 쉬워집니다. 내부 `BackRef()`는 사라졌고, `backref()`는 `RelationProperty`가 이해하는 일반 튜플을 반환합니다.
- `ResultProxy`의 keys 어트리뷰트가 이제 메서드이므로, 이에 대한 참조(`result.keys`)를 메서드 호출(`result.keys()`)로 바꿔야 합니다
- `ResultProxy.last_inserted_ids`가 이제 사용 중단되었습니다. 대신 `ResultProxy.inserted_primary_key`를 사용하세요.

### 사용 중단/제거된 ORM 요소

0.5 전체에 걸쳐 사용 중단되어 사용 중단 경고를 발생시키던 대부분의 요소가 (몇 가지 예외를 제외하고) 제거되었습니다. “사용 중단 예정”으로 표시되었던 모든 요소는 이제 사용 중단되었으며 사용하면 경고를 발생시킵니다.

- sessionmaker() 등의 ‘transactional’ 플래그가 제거되었습니다. ‘transactional=False’를 나타내려면 ‘autocommit=True’를 사용하세요.
- mapper()의 ‘polymorphic_fetch’ 인수가 제거되었습니다. 로딩은 ‘with_polymorphic’ 옵션으로 제어할 수 있습니다.
- mapper()의 ‘select_table’ 인수가 제거되었습니다. 이 기능에는 ‘with_polymorphic=(“*”, <some selectable>)’을 사용하세요.
- synonym()의 ‘proxy’ 인수가 제거되었습니다. “프록시 생성” 동작이 이제 자동이므로, 이 플래그는 0.5 전체에 걸쳐 아무 일도 하지 않았습니다.
- joinedload(), joinedload_all(), contains_eager(), lazyload(), defer(), undefer()에 여러 위치 인수 *args 대신 요소의 단일 리스트를 전달하는 것이 사용 중단되었습니다.
- query.order_by(), query.group_by(), query.join(), query.outerjoin()에 여러 위치 인수 *args 대신 요소의 단일 리스트를 전달하는 것이 사용 중단되었습니다.
- `query.iterate_instances()`가 제거되었습니다. `query.instances()`를 사용하세요.
- `Query.query_from_parent()`가 제거되었습니다. sqlalchemy.orm.with_parent() 함수를 사용하여 “parent” 절을 만들거나, 대신 `query.with_parent()`를 사용하세요.
- `query._from_self()`가 제거되었습니다. 대신 `query.from_self()`를 사용하세요.
- composite()의 “comparator” 인수가 제거되었습니다. “comparator_factory”를 사용하세요.
- `RelationProperty._get_join()`이 제거되었습니다.
- Session의 ‘echo_uow’ 플래그가 제거되었습니다. “sqlalchemy.orm.unitofwork” 이름에 대한 로깅을 사용하세요.
- `session.clear()`가 제거되었습니다. `session.expunge_all()`을 사용하세요.
- `session.save()`, `session.update()`, `session.save_or_update()`가 제거되었습니다. `session.add()`와 `session.add_all()`을 사용하세요.
- session.flush()의 “objects” 플래그는 사용 중단된 상태로 남아 있습니다.
- session.merge()의 “dont_load=True” 플래그가 “load=False”로 대체되어 사용 중단되었습니다.
- `ScopedSession.mapper`는 사용 중단된 상태로 남아 있습니다. 사용 레시피는 <https://www.sqlalchemy.org/trac/wiki/Usag> eRecipes/SessionAwareMapper 를 참조하세요
- `attributes.init_collection()` 또는 `attributes.get_history()`에 `InstanceState`(SQLAlchemy 내부 상태 객체)를 전달하는 것이 사용 중단되었습니다. 이 함수들은 공개 API이며 일반적으로 보통의 매핑된 객체 인스턴스를 기대합니다.
- `declarative_base()`의 ‘engine’ 매개변수가 제거되었습니다. ‘bind’ 키워드 인수를 사용하세요.

## 확장

### SQLSoup

SQLSoup이 잘 정의된 세션 통합을 포함하여 0.5/0.6의 공통 기능을 반영하도록 현대화되고 갱신되었습니다. [<https://www.sqlalchemy.org/docs/06/reference/ext/sqlsoup.html>] 의 새 문서를 읽어 보세요.

### Declarative

`DeclarativeMeta`(`declarative_base`의 기본 메타클래스)는 이전에 서브클래스가 `dict_`를 수정하여 클래스 어트리뷰트(예: 열)를 추가할 수 있게 했습니다. 이는 더 이상 동작하지 않으며, `DeclarativeMeta` 생성자는 이제 `dict_`를 무시합니다. 대신 `cls.id=Column(...)`처럼 클래스 어트리뷰트를 직접 할당하거나, 메타클래스 방식 대신 [믹스인 클래스](https://www.sqlalchemy.org/docs/reference/ext/declarative.html#mix-in-classes) 방식을 사용해야 합니다.
