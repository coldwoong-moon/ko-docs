<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_20.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 2.0 - 주요 마이그레이션 가이드

독자를 위한 참고 사항

SQLAlchemy 2.0의 전환 문서는 **두 개**의 문서로 나뉩니다. 하나는 1.x에서 2.x 시리즈로의 주요 API 전환을 자세히 설명하고, 다른 하나는 SQLAlchemy 1.4 대비 새로운 기능과 동작을 자세히 설명합니다.

- [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](#migration-20-toplevel) - 이 문서, 1.x에서 2.x로의 API 전환
- [SQLAlchemy 2.0의 새로운 기능](whatsnew_20.md#whatsnew-20-toplevel) - SQLAlchemy 2.0의 새 기능과 동작

이미 1.4 애플리케이션을 SQLAlchemy 2.0의 엔진 및 ORM 규칙에 맞게 업데이트한 독자는 [SQLAlchemy 2.0의 새로운 기능](whatsnew_20.md#whatsnew-20-toplevel)로 이동하여 새로운 기능과 역량의 개요를 볼 수 있습니다.

이 문서에 대하여

이 문서는 SQLAlchemy 버전 1.4와 SQLAlchemy 버전 2.0 사이의 변경 사항을 설명합니다.

SQLAlchemy 2.0은 Core와 ORM 구성 요소 모두에서 매우 다양한 핵심 SQLAlchemy 사용 패턴에 대한 큰 전환을 제시합니다. 이 릴리스의 목표는 초창기부터 이어진 SQLAlchemy의 가장 근본적인 가정 일부를 약간 재조정하고, Core와 ORM 구성 요소 사이에서 훨씬 더 최소주의적이고 일관되며 더 유능하기를 바라는, 새롭게 간소화된 사용 모델을 제공하는 것입니다. Python이 Python 3 전용으로 이동한 것과 Python 3를 위한 점진적 타이핑 시스템이 등장한 것이 이 전환의 최초의 영감이며, 이제 열성적인 데이터베이스 프로그래머뿐 아니라 데이터 과학자와 여러 분야의 학생으로 이루어진 거대한 새 커뮤니티까지 포함하게 된 Python 커뮤니티의 변화하는 성격도 마찬가지입니다.

SQLAlchemy는 컨텍스트 관리자도 함수 데코레이터도 없고, 유니코드는 부차적인 기능이었으며, 오늘날에는 생소할 여러 다른 단점이 있던 Python 2.3에서 시작했습니다. SQLAlchemy 2.0의 가장 큰 변경은 SQLAlchemy 개발 초기부터 남아 있던 가정과, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 및 Declarative 같은 핵심 API 기능이 점진적으로 도입되면서 남은 산물을 대상으로 합니다. 또한 매우 효과적인 것으로 입증된 일부 새로운 기능을 표준화하기를 바랍니다.

## 1.4->2.0 마이그레이션 경로

“SQLAlchemy 2.0”으로 간주되는 가장 두드러진 아키텍처 기능과 API 변경은, 1.x에서 2.x 시리즈로의 깔끔한 업그레이드 경로를 제공하고 기능 자체의 베타 플랫폼 역할도 하도록 실제로 1.4 시리즈 안에서 완전히 사용할 수 있는 상태로 릴리스되었습니다. 이러한 변경은 다음과 같습니다.

- [새로운 ORM 문 패러다임](migration_14.md#change-5159)
- [Core와 ORM 전반의 SQL 캐싱](migration_14.md#change-4639)
- [새로운 Declarative 기능, ORM 통합](migration_14.md#change-5508)
- [새로운 Result 객체](migration_14.md#change-result-14-core)
- [select() / case()가 위치 표현식을 허용](migration_14.md#change-5284)
- [Core와 ORM의 asyncio 지원](migration_14.md#change-3414)

위 항목은 [SQLAlchemy 1.4의 새로운 기능](migration_14.md#migration-14-toplevel) 문서에 있는, SQLAlchemy 1.4에서 도입된 이러한 새 패러다임에 대한 설명으로 연결됩니다.

SQLAlchemy 2.0에서는 [2.0에서 사용 중단](migration_14.md#deprecation-20-mode)으로 표시된 모든 API 기능과 동작이 이제 확정되었습니다. 특히 **더 이상 존재하지 않는** 주요 API는 다음과 같습니다.

- [바인딩된 MetaData와 연결 없는 실행](#migration-20-implicit-execution)
- [Connection의 에뮬레이션된 자동 커밋](#migration-20-autocommit)
- [Session.autocommit 매개변수/모드](#migration-20-session-autocommit)
- [select()의 리스트/키워드 인수](#migration-20-5284)
- Python 2 지원

위 항목은 2.0 릴리스에서 확정된, 하위 호환성이 완전히 없는 가장 두드러진 변경을 가리킵니다. 애플리케이션이 이러한 변경과 다른 변경을 수용하기 위한 마이그레이션 경로는, 먼저 “2.0” 방식의 작업을 제공하는 “future” API를 사용할 수 있는 SQLAlchemy 1.4 시리즈로 전환하고, 그다음 더 이상 사용되지 않는 위의 API와 다른 API가 제거된 2.0 시리즈로 전환하는 경로로 구성됩니다.

이 마이그레이션 경로의 전체 단계는 이 문서 뒷부분의 [1.x -> 2.x 마이그레이션 개요](#migration-20-overview)에 있습니다.

## 1.x -> 2.x 마이그레이션 개요

SQLAlchemy 2.0 전환은 SQLAlchemy 1.4 릴리스에서, 규모나 복잡성에 관계없이 모든 애플리케이션을 점진적이고 반복적인 과정을 통해 SQLAlchemy 2.0으로 마이그레이션할 수 있게 하는 일련의 단계로 제시됩니다. Python 2에서 Python 3로의 전환에서 얻은 교훈은, “호환성을 깨는” 변경이나 전체에 한꺼번에 적용하거나 아예 적용하지 않아야 하는 변경을 가능한 한 요구하지 않으려는 시스템에 영감을 주었습니다.

2.0 아키텍처를 입증하고 완전히 반복적인 전환 환경을 가능하게 하는 수단으로, 2.0의 새로운 API와 기능 전체가 1.4 시리즈 안에 존재하며 사용할 수 있습니다. 여기에는 SQL 캐싱 시스템, 새로운 ORM 문 실행 모델, ORM과 Core 모두를 위한 새로운 트랜잭션 패러다임, 클래식 매핑과 declarative 매핑을 통합하는 새로운 ORM declarative 시스템, Python 데이터클래스 지원, Core와 ORM의 asyncio 지원과 같은 주요 신규 기능 영역이 포함됩니다.

2.0 마이그레이션을 달성하는 단계는 다음 하위 섹션에 있습니다. 전반적인 전략은, 애플리케이션이 모든 경고 플래그를 켠 상태로 1.4에서 실행되고 2.0 사용 중단 경고를 내보내지 않으면 이제 SQLAlchemy 2.0과 **대체로** 교차 호환된다는 것입니다. **SQLAlchemy 2.0에서 실행할 때 다르게 동작할 수 있는 추가적인 API 및 동작 변경이 있을 수 있으니, 마이그레이션의 마지막 단계로 항상 실제 SQLAlchemy 2.0 릴리스에 대해 코드를 테스트하십시오**.

### 첫 번째 전제 조건, 1단계 - 동작하는 1.3 애플리케이션

기존 애플리케이션을 1.4로 옮기는 첫 단계는, 일반적인 어느 정도 규모 있는 애플리케이션의 경우 SQLAlchemy 1.3에서 사용 중단 경고 없이 실행되도록 하는 것입니다. 1.4 릴리스에는 이전 버전에서 경고하는 조건과 연결된 몇 가지 변경이 있으며, 여기에는 1.3에서 도입된 일부 경고, 특히 [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 및 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship") 플래그의 동작에 대한 일부 변경이 포함됩니다.

최상의 결과를 얻으려면 애플리케이션이 최신 SQLAlchemy 1.3 릴리스에서 SQLAlchemy 사용 중단 경고 없이 실행되거나 모든 테스트를 통과할 수 있어야 합니다. 이는 [`SADeprecationWarning`](../core/exceptions.md#sqlalchemy.exc.SADeprecationWarning "sqlalchemy.exc.SADeprecationWarning") 클래스에 대해 표시되는 경고입니다.

### 첫 번째 전제 조건, 2단계 - 동작하는 1.4 애플리케이션

애플리케이션이 SQLAlchemy 1.3에서 문제없이 준비되면, 다음 단계는 SQLAlchemy 1.4에서 실행되도록 하는 것입니다. 대부분의 경우 애플리케이션은 SQLAlchemy 1.3에서 1.4로 문제없이 실행됩니다. 하지만 1.x와 1.y 릴리스 사이에는 언제나 API와 동작이 미묘하게, 또는 경우에 따라 조금 덜 미묘하게 변경되며, SQLAlchemy 프로젝트는 처음 몇 달 동안 항상 상당수의 회귀 보고를 받습니다.

1.x->1.y 릴리스 과정에는 보통 거의 사용되지 않을 것으로 예상되는 사용 사례에 관한, 조금 더 극적인 주변부 변경이 몇 가지 있습니다. 1.4에서 이 영역에 속하는 것으로 확인된 변경은 다음과 같습니다.

- [URL 객체가 이제 불변임](migration_14.md#change-5526) - 이는 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 조작하는 코드에 영향을 주며, [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin") 확장 지점을 사용하는 코드에도 영향을 줄 수 있습니다. 흔하지 않은 경우이지만, 특히 특수한 데이터베이스 프로비저닝 로직을 사용하는 일부 테스트 모음에 영향을 줄 수 있습니다. 비교적 새롭고 잘 알려지지 않은 [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin") 클래스를 사용하는 코드를 github에서 검색한 결과, 변경의 영향을 받지 않는 프로젝트 두 개를 찾았습니다.
- [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](migration_14.md#change-4617) - 이 변경은 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구문에서 대체로 쓸모없던 동작에 어떤 식으로든 의존하던 코드에 영향을 줄 수 있습니다. 이 구문은 보통 혼란스럽고 동작하지 않는 이름 없는 서브쿼리를 생성했습니다. SQLite를 제외하면 보통 이름이 필요하므로 이러한 서브쿼리는 어차피 대부분의 데이터베이스에서 거부되지만, 일부 애플리케이션은 의도치 않게 이에 의존하는 쿼리를 조정해야 할 수 있습니다.
- [select().join()과 outerjoin()은 서브쿼리를 생성하는 대신 현재 쿼리에 JOIN 조건을 추가함](migration_14.md#change-select-join) - 어느 정도 관련된 것으로, [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 클래스에는 암시적으로 서브쿼리를 생성한 다음 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 구문을 반환하는 `.join()`과 `.outerjoin()` 메서드가 있었으며, 이 역시 대체로 쓸모없고 많은 혼란을 일으켰습니다. 훨씬 더 유용한 2.0 스타일의 조인 구성 접근 방식으로 나아가기로 결정했으며, 이제 이러한 메서드는 ORM의 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드와 같은 방식으로 동작합니다.
- [이제 많은 Core 및 ORM 문 객체가 구성과 유효성 검사의 상당 부분을 컴파일 단계에서 수행함](migration_14.md#change-deferred-construction) - [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 또는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 구성과 관련된 일부 오류 메시지는 구성 시점이 아니라 컴파일/실행 시점까지 표시되지 않을 수 있습니다. 이는 실패 모드를 테스트하는 일부 테스트 모음에 영향을 줄 수 있습니다.

SQLAlchemy 1.4 변경 사항의 전체 개요는 [SQLAlchemy 1.4의 새로운 기능](migration_14.md) 문서를 참조하십시오.

### 2.0으로의 마이그레이션 1단계 - Python 3 전용(2.0 호환을 위해 최소 Python 3.7)

SQLAlchemy 2.0은 처음에 Python 2의 EOL이 2020년이라는 사실에서 영감을 받았습니다. SQLAlchemy는 Python 2.7 지원을 중단하는 데 다른 주요 프로젝트보다 더 긴 시간을 들이고 있습니다. 하지만 SQLAlchemy 2.0을 사용하려면 애플리케이션이 최소 **Python 3.7**에서 실행될 수 있어야 합니다. SQLAlchemy 1.4는 Python 3 시리즈에서 Python 3.6 이상을 지원합니다. 1.4 시리즈 전체에 걸쳐 애플리케이션은 Python 2.7 또는 최소 Python 3.6에서 계속 실행될 수 있습니다. 하지만 버전 2.0은 Python 3.7부터 시작합니다.

### 2.0으로의 마이그레이션 2단계 - RemovedIn20Warnings 켜기

SQLAlchemy 1.4는 실행 중인 애플리케이션의 레거시 패턴을 알려 주는 Python “-3” 플래그에서 영감을 받은 조건부 사용 중단 경고 시스템을 갖추고 있습니다. SQLAlchemy 1.4에서 `RemovedIn20Warning` 사용 중단 클래스는 환경 변수 `SQLALCHEMY_WARN_20`이 `true` 또는 `1` 중 하나로 설정된 경우에만 표시됩니다.

아래 예제 프로그램이 있을 때:

```python
from sqlalchemy import column
from sqlalchemy import create_engine
from sqlalchemy import select
from sqlalchemy import table

engine = create_engine("sqlite://")

engine.execute("CREATE TABLE foo (id integer)")
engine.execute("INSERT INTO foo (id) VALUES (1)")

foo = table("foo", column("id"))
result = engine.execute(select([foo.c.id]))

print(result.fetchall())
```

위 프로그램은 많은 사용자가 이미 “레거시”로 인식할 여러 패턴, 즉 “연결 없는 실행” API의 일부인 `Engine.execute()` 메서드를 사용합니다. 위 프로그램을 1.4에서 실행하면 한 줄을 반환합니다.

```text
$ python test3.py
[(1,)]
```

“2.0 사용 중단 모드”를 활성화하려면 `SQLALCHEMY_WARN_20=1` 변수를 활성화하고, 추가로 어떤 경고도 억제하지 않는 [warnings filter](https://docs.python.org/3/library/warnings.html#the-warnings-filter)가 선택되도록 합니다.

```text
SQLALCHEMY_WARN_20=1 python -W always::DeprecationWarning test3.py
```

보고되는 경고 위치가 항상 정확한 것은 아니므로, 전체 스택 트레이스 없이는 문제가 되는 코드를 찾기 어려울 수 있습니다. 이는 Python 옵션 `-W error::DeprecationWarning`을 사용하여 `error` 경고 필터를 지정함으로써 경고를 예외로 변환하여 해결할 수 있습니다.

경고를 켜면 이제 프로그램이 할 말이 많습니다.

```text
$ SQLALCHEMY_WARN_20=1 python -W always::DeprecationWarning test3.py
test3.py:9: RemovedIn20Warning: The Engine.execute() function/method is considered legacy as of the 1.x series of SQLAlchemy and will be removed in 2.0. All statement execution in SQLAlchemy 2.0 is performed by the Connection.execute() method of Connection, or in the ORM by the Session.execute() method of Session. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9) (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  engine.execute("CREATE TABLE foo (id integer)")
/home/classic/dev/sqlalchemy/lib/sqlalchemy/engine/base.py:2856: RemovedIn20Warning: Passing a string to Connection.execute() is deprecated and will be removed in version 2.0.  Use the text() construct, or the Connection.exec_driver_sql() method to invoke a driver-level SQL string. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  return connection.execute(statement, *multiparams, **params)
/home/classic/dev/sqlalchemy/lib/sqlalchemy/engine/base.py:1639: RemovedIn20Warning: The current statement is being autocommitted using implicit autocommit.Implicit autocommit will be removed in SQLAlchemy 2.0.   Use the .begin() method of Engine or Connection in order to use an explicit transaction for DML and DDL statements. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  self._commit_impl(autocommit=True)
test3.py:10: RemovedIn20Warning: The Engine.execute() function/method is considered legacy as of the 1.x series of SQLAlchemy and will be removed in 2.0. All statement execution in SQLAlchemy 2.0 is performed by the Connection.execute() method of Connection, or in the ORM by the Session.execute() method of Session. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9) (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  engine.execute("INSERT INTO foo (id) VALUES (1)")
/home/classic/dev/sqlalchemy/lib/sqlalchemy/engine/base.py:2856: RemovedIn20Warning: Passing a string to Connection.execute() is deprecated and will be removed in version 2.0.  Use the text() construct, or the Connection.exec_driver_sql() method to invoke a driver-level SQL string. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  return connection.execute(statement, *multiparams, **params)
/home/classic/dev/sqlalchemy/lib/sqlalchemy/engine/base.py:1639: RemovedIn20Warning: The current statement is being autocommitted using implicit autocommit.Implicit autocommit will be removed in SQLAlchemy 2.0.   Use the .begin() method of Engine or Connection in order to use an explicit transaction for DML and DDL statements. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  self._commit_impl(autocommit=True)
/home/classic/dev/sqlalchemy/lib/sqlalchemy/sql/selectable.py:4271: RemovedIn20Warning: The legacy calling style of select() is deprecated and will be removed in SQLAlchemy 2.0.  Please use the new calling style described at select(). (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9) (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  return cls.create_legacy_select(*args, **kw)
test3.py:14: RemovedIn20Warning: The Engine.execute() function/method is considered legacy as of the 1.x series of SQLAlchemy and will be removed in 2.0. All statement execution in SQLAlchemy 2.0 is performed by the Connection.execute() method of Connection, or in the ORM by the Session.execute() method of Session. (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9) (Background on SQLAlchemy 2.0 at: https://sqlalche.me/e/b8d9)
  result = engine.execute(select([foo.c.id]))
[(1,)]
```

위의 안내를 따르면 프로그램이 2.0 스타일을 사용하도록 마이그레이션할 수 있으며, 덤으로 프로그램이 훨씬 명확해집니다:

```python
from sqlalchemy import column
from sqlalchemy import create_engine
from sqlalchemy import select
from sqlalchemy import table
from sqlalchemy import text

engine = create_engine("sqlite://")

# don't rely on autocommit for DML and DDL
with engine.begin() as connection:
    # use connection.execute(), not engine.execute()
    # use the text() construct to execute textual SQL
    connection.execute(text("CREATE TABLE foo (id integer)"))
    connection.execute(text("INSERT INTO foo (id) VALUES (1)"))

foo = table("foo", column("id"))

with engine.connect() as connection:
    # use connection.execute(), not engine.execute()
    # select() now accepts column / table expressions positionally
    result = connection.execute(select(foo.c.id))

    print(result.fetchall())
```

“2.0 사용 중단 모드”의 목표는, “2.0 사용 중단 모드”를 켠 상태에서 `RemovedIn20Warning` 경고 없이 실행되는 프로그램이 SQLAlchemy 2.0에서 실행될 준비를 갖추게 하는 것입니다.

### 2.0으로의 마이그레이션 3단계 - 모든 RemovedIn20Warnings 해결

이러한 경고를 해결하도록 코드를 반복적으로 개발할 수 있습니다. SQLAlchemy 프로젝트 자체에서 취한 접근 방식은 다음과 같습니다.

1. 테스트 모음에서 `SQLALCHEMY_WARN_20=1` 환경 변수를 활성화합니다. SQLAlchemy의 경우 이는 tox.ini 파일에 있습니다
2. 테스트 모음의 설정 안에서, 특정 경고 하위 집합을 선택하여 예외를 발생시키거나 무시(또는 로깅)하도록 하는 일련의 경고 필터를 설정합니다. 한 번에 하나의 경고 하위 그룹만 다룹니다. 아래에서는 모든 테스트를 통과하려면 Core 수준 `.execute()` 호출에 대한 변경이 필요하지만, 다른 모든 2.0 스타일 경고는 억제되는 애플리케이션에 대한 경고 필터를 구성합니다.

   ```python
   import warnings
   from sqlalchemy import exc

   # for warnings not included in regex-based filter below, just log
   warnings.filterwarnings("always", category=exc.RemovedIn20Warning)

   # for warnings related to execute() / scalar(), raise
   for msg in [
       r"The (?:Executable|Engine)\.(?:execute|scalar)\(\) function",
       r"The current statement is being autocommitted using implicit autocommit,",
       r"The connection.execute\(\) method in SQLAlchemy 2.0 will accept "
       "parameters as a single dictionary or a single sequence of "
       "dictionaries only.",
       r"The Connection.connect\(\) function/method is considered legacy",
       r".*DefaultGenerator.execute\(\)",
   ]:
       warnings.filterwarnings(
           "error",
           message=msg,
           category=exc.RemovedIn20Warning,
       )
   ```
3. 애플리케이션에서 경고의 각 하위 범주가 해결되면, “always” 필터가 포착한 새 경고를 해결할 “errors” 목록에 추가할 수 있습니다.
4. 더 이상 경고가 표시되지 않으면 필터를 제거할 수 있습니다.

### 2.0으로의 마이그레이션 4단계 - Engine에서 `future` 플래그 사용

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체는 버전 2.0에서 업데이트된 트랜잭션 수준 API를 갖추고 있습니다. 1.4에서 이 새 API는 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에 `future=True` 플래그를 전달하여 사용할 수 있습니다.

[`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그를 사용하면 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 2.0 API를 완전히 지원하고 레거시 기능은 전혀 지원하지 않습니다. 여기에는 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")의 새로운 인수 형식, “암시적 자동 커밋”의 제거, [`Connection.exec_driver_sql()`](../core/connections.md#sqlalchemy.engine.Connection.exec_driver_sql "sqlalchemy.engine.Connection.exec_driver_sql") 메서드를 사용하지 않는 한 문자열 문에 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문이 필요하다는 점, [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서의 연결 없는 실행 제거가 포함됩니다.

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 사용에 관한 모든 `RemovedIn20Warning` 경고가 해결되었다면, [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그를 활성화할 수 있으며 오류가 발생하지 않아야 합니다.

새 엔진은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 설명되어 있으며 새로운 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 제공합니다. 위 변경에 더해 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 새로운 “진행하면서 커밋(commit-as-you-go)” 작업 모드를 지원하는 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit")과 [`Connection.rollback()`](../core/connections.md#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드를 제공합니다:

```python
from sqlalchemy import create_engine

engine = create_engine("postgresql+psycopg2:///")

with engine.connect() as conn:
    conn.execute(text("insert into table (x) values (:some_x)"), {"some_x": 10})

    conn.commit()  # commit as you go
```

### 2.0으로의 마이그레이션 5단계 - Session에서 `future` 플래그 사용

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체도 버전 2.0에서 업데이트된 트랜잭션/연결 수준 API를 갖추고 있습니다. 이 API는 1.4에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 또는 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")에 [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그를 사용하여 이용할 수 있습니다.

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 그 자체로 “future” 모드를 지원하며, 다음 변경이 수반됩니다.

1. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 연결에 사용할 엔진을 결정할 때 더 이상 “바인딩된 메타데이터”를 지원하지 않습니다. 즉, [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 **반드시** 생성자에 전달해야 합니다(레거시 스타일 또는 future 스타일 객체 모두 가능).
2. [`Session.begin.subtransactions`](../orm/session_api.md#sqlalchemy.orm.Session.begin.params.subtransactions "sqlalchemy.orm.Session.begin") 플래그는 더 이상 지원되지 않습니다.
3. [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드는 “하위 트랜잭션”을 조정하려고 시도하는 대신 항상 데이터베이스에 COMMIT을 내보냅니다.
4. [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드는 “하위 트랜잭션”을 유지하려고 시도하는 대신 항상 트랜잭션 스택 전체를 한 번에 롤백합니다.

또한 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 1.4에서 더 유연한 생성 패턴을 지원하며, 이는 이제 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 사용하는 패턴과 밀접하게 일치합니다. 주요 특징으로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 컨텍스트 관리자로 사용할 수 있습니다:

```python
from sqlalchemy.orm import Session

with Session(engine) as session:
    session.add(MyObject())
    session.commit()
```

또한 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 객체는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 생성하고 하나의 블록 안에서 트랜잭션을 시작/커밋하는 [`sessionmaker.begin()`](../orm/session_api.md#sqlalchemy.orm.sessionmaker.begin "sqlalchemy.orm.sessionmaker.begin") 컨텍스트 관리자를 지원합니다:

```python
from sqlalchemy.orm import sessionmaker

Session = sessionmaker(engine)

with Session.begin() as session:
    session.add(MyObject())
```

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 생성 패턴과 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 생성 패턴을 비교한 내용은 [세션 수준 트랜잭션 제어와 엔진 수준 트랜잭션 제어](../orm/session_transaction.md#orm-session-vs-engine) 섹션을 참조하십시오.

`SQLALCHEMY_WARN_20=1`을 설정하고 모든 `exc.RemovedIn20Warning` 발생이 오류를 일으키도록 설정한 상태에서 애플리케이션이 모든 테스트를 통과하고 실행되면, **애플리케이션은 준비가 된 것입니다!**.

이어지는 섹션에서는 모든 주요 API 수정에 대해 이루어져야 할 구체적인 변경을 자세히 설명합니다.

### 2.0으로의 마이그레이션 6단계 - 명시적으로 타입이 지정된 ORM 모델에 `__allow_unmapped__` 추가

SQLAlchemy 2.0은 ORM 모델의 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 어노테이션을 런타임에 해석하는 새로운 지원을 제공합니다. 이러한 어노테이션의 요구 사항은 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 제네릭 컨테이너를 사용해야 한다는 것입니다. [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 같은 구문에 연결되면서 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않는 어노테이션은 잘못된 구성을 시사하므로 Python에서 오류를 발생시킵니다.

어노테이션에 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않는 명시적 어노테이션과 함께 Mypy 플러그인을 사용하는 SQLAlchemy 애플리케이션은, 아래 예제에서처럼 이러한 오류가 발생할 수 있습니다:

```python
Base = declarative_base()

class Foo(Base):
    __tablename__ = "foo"

    id: int = Column(Integer, primary_key=True)

    # will raise
    bars: List["Bar"] = relationship("Bar", back_populates="foo")

class Bar(Base):
    __tablename__ = "bar"

    id: int = Column(Integer, primary_key=True)
    foo_id = Column(ForeignKey("foo.id"))

    # will raise
    foo: Foo = relationship(Foo, back_populates="bars", cascade="all")
```

위에서 `Foo.bars`와 `Bar.foo` [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 선언은 [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않으므로 클래스 구성 시점에 오류를 발생시킵니다(반면 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 사용하는 어노테이션은 레거시 구성 스타일로 인식할 수 있으므로 2.0에서 무시됩니다). [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하지 않는 모든 어노테이션이 오류 없이 통과하도록 허용하려면, 클래스나 모든 서브클래스에 `__allow_unmapped__` 어트리뷰트를 사용할 수 있습니다. 그러면 이러한 경우의 어노테이션이 새로운 Declarative 시스템에서 완전히 무시됩니다.

참고

`__allow_unmapped__` 지시문은 ORM의 *런타임* 동작에**만** 적용됩니다. Mypy의 동작에는 영향을 주지 않으며, 작성된 그대로의 위 매핑은 여전히 Mypy 플러그인을 설치해야 합니다. 플러그인 *없이* Mypy에서 올바르게 타입이 지정되는 완전한 2.0 스타일 ORM 모델을 만들려면 [기존 매핑 마이그레이션](whatsnew_20.md#whatsnew-20-orm-typing-migration)의 마이그레이션 단계를 따르십시오.

아래 예제는 Declarative `Base` 클래스에 `__allow_unmapped__`를 적용하는 방법을 보여 줍니다. 여기서는 `Base`를 상속하는 모든 클래스에 효력이 있습니다:

```python
# qualify the base with __allow_unmapped__.  Can also be
# applied to classes directly if preferred
class Base:
    __allow_unmapped__ = True

Base = declarative_base(cls=Base)

# existing mapping proceeds, Declarative will ignore any annotations
# which don't include ``Mapped[]``
class Foo(Base):
    __tablename__ = "foo"

    id: int = Column(Integer, primary_key=True)

    bars: List["Bar"] = relationship("Bar", back_populates="foo")

class Bar(Base):
    __tablename__ = "bar"

    id: int = Column(Integer, primary_key=True)
    foo_id = Column(ForeignKey("foo.id"))

    foo: Foo = relationship(Foo, back_populates="bars", cascade="all")
```

버전 2.0.0beta3에서 변경: - improved the `__allow_unmapped__`
attribute support to allow for 1.4-style explicit annotated relationships
that don’t use [`Mapped`](../orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") to remain usable.

### 2.0으로의 마이그레이션 7단계 - SQLAlchemy 2.0 릴리스에 대해 테스트

앞서 언급했듯이 SQLAlchemy 2.0에는 하위 호환되도록 의도되었지만 그럼에도 일부 비호환성을 가져올 수 있는 추가적인 API 및 동작 변경이 있습니다. 따라서 전체 포팅 과정이 완료된 후 마지막 단계는 SQLAlchemy 2.0의 최신 릴리스에 대해 테스트하여 남아 있을 수 있는 문제를 바로잡는 것입니다.

[SQLAlchemy 2.0의 새로운 기능](whatsnew_20.md#whatsnew-20-toplevel) 가이드는 기본적인 1.4->2.0 API 변경 집합을 넘어서는 SQLAlchemy 2.0의 새로운 기능과 동작에 대한 개요를 제공합니다.

## 2.0 마이그레이션 - Core 연결/트랜잭션

### 라이브러리 수준(드라이버 수준은 아님)의 “자동 커밋”이 Core와 ORM 모두에서 제거됨

**개요**

SQLAlchemy 1.x에서 다음 문은 하위 DBAPI 트랜잭션을 자동으로 커밋하지만, SQLAlchemy 2.0에서는 그렇지 않습니다:

```python
conn = engine.connect()

# won't autocommit in 2.0
conn.execute(some_table.insert().values(foo="bar"))
```

이것도 자동 커밋되지 않습니다:

```python
conn = engine.connect()

# won't autocommit in 2.0
conn.execute(text("INSERT INTO table (foo) VALUES ('bar')"))
```

커밋이 필요한 사용자 정의 DML에 대한 일반적인 우회 방법인 “autocommit” 실행 옵션은 제거됩니다:

```python
conn = engine.connect()

# won't autocommit in 2.0
conn.execute(text("EXEC my_procedural_thing()").execution_options(autocommit=True))
```

**2.0으로의 마이그레이션**

[1.x style](../glossary.md#term-1.x-style)과 [2.0 style](../glossary.md#term-2.0-style) 실행에 모두 교차 호환되는 방법은 [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드나 [`Engine.begin()`](../core/connections.md#sqlalchemy.engine.Engine.begin "sqlalchemy.engine.Engine.begin") 컨텍스트 관리자를 활용하는 것입니다:

```python
with engine.begin() as conn:
    conn.execute(some_table.insert().values(foo="bar"))
    conn.execute(some_other_table.insert().values(bat="hoho"))

with engine.connect() as conn:
    with conn.begin():
        conn.execute(some_table.insert().values(foo="bar"))
        conn.execute(some_other_table.insert().values(bat="hoho"))

with engine.begin() as conn:
    conn.execute(text("EXEC my_procedural_thing()"))
```

[`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그와 함께 [2.0 style](../glossary.md#term-2.0-style)을 사용할 때는 “진행하면서 커밋” 스타일도 사용할 수 있습니다. [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에는 **자동 시작(autobegin)** 동작이 있기 때문이며, 이는 [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin")을 명시적으로 호출하지 않은 상태에서 문이 처음 호출될 때 일어납니다:

```python
with engine.connect() as conn:
    conn.execute(some_table.insert().values(foo="bar"))
    conn.execute(some_other_table.insert().values(bat="hoho"))

    conn.commit()
```

[2.0 사용 중단 모드](#migration-20-deprecations-mode)가 활성화되면, 사용 중단된 “자동 커밋” 기능이 일어날 때 경고가 표시되어 명시적 트랜잭션을 기술해야 하는 위치를 알려 줍니다.

**논의**

SQLAlchemy의 첫 릴리스들은 트랜잭션의 “암시적 시작”과 “명시적 커밋”에 대한 [**PEP 249**](https://peps.python.org/pep-0249/)의 강조를 숨기려 했다는 점에서 Python DBAPI([**PEP 249**](https://peps.python.org/pep-0249/))의 정신과 상충했습니다. 15년이 지난 지금 우리는 이것이 본질적으로 실수였음을 압니다. 트랜잭션의 존재를 “숨기려는” SQLAlchemy의 많은 패턴은 일관성 없이 동작하고, 특히 관계형 데이터베이스와 ACID 트랜잭션 전반에 익숙하지 않은 사용자에게 극도로 혼란스러운 더 복잡한 API를 만들기 때문입니다. SQLAlchemy 2.0은 트랜잭션을 암시적으로 커밋하려는 모든 시도를 없애며, 사용 패턴에서는 항상 사용자가 어떤 방식으로든 트랜잭션의 “시작”과 “끝”을 구분해야 합니다. 이는 Python에서 파일을 읽거나 쓸 때 “시작”과 “끝”이 있는 것과 같습니다.

순수 텍스트 문에 대한 자동 커밋의 경우, 실제로 자동 커밋을 감지하기 위해 모든 문을 파싱하는 정규 표현식이 있습니다! 당연하게도 이 정규식은 데이터베이스에 대한 “쓰기”를 암시하는 여러 종류의 문과 저장 프로시저를 계속해서 수용하지 못하며, 어떤 문은 데이터베이스에 결과를 만들어 내고 어떤 문은 그렇지 않아 지속적인 혼란으로 이어집니다. 사용자가 트랜잭션 개념을 인식하지 못하게 함으로써 이에 대한 버그 보고가 많이 들어옵니다. 어떤 계층이 자동 커밋을 하든 하지 않든 데이터베이스는 항상 트랜잭션을 사용한다는 것을 사용자가 이해하지 못하기 때문입니다.

SQLAlchemy 2.0은 모든 수준의 모든 데이터베이스 작업에서 트랜잭션이 어떻게 사용되어야 하는지를 명시하도록 요구합니다. 대부분의 Core 사용 사례에서 이는 이미 권장되는 패턴입니다:

```python
with engine.begin() as conn:
    conn.execute(some_table.insert().values(foo="bar"))
```

오늘날 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 일반적으로 사용되는 방식과 비슷한 “진행하면서 커밋하거나, 대신 롤백하는” 사용법을 위해, “future” 버전의 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 즉 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그를 사용하여 생성된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 반환하는 연결에는 새로운 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 및 [`Connection.rollback()`](../core/connections.md#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 메서드가 포함됩니다. 이 메서드들은 이제 문이 처음 호출될 때 자동으로 시작되는 트랜잭션에 작용합니다:

```python
# 1.4 / 2.0 code

from sqlalchemy import create_engine

engine = create_engine(..., future=True)

with engine.connect() as conn:
    conn.execute(some_table.insert().values(foo="bar"))
    conn.commit()

    conn.execute(text("some other SQL"))
    conn.rollback()
```

위에서 `engine.connect()` 메서드는 **자동 시작(autobegin)** 기능을 갖춘 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 반환합니다. 이는 execute 메서드가 처음 사용될 때 `begin()` 이벤트가 발생한다는 뜻입니다(단, Python DBAPI에는 실제 “BEGIN”이 없다는 점에 유의하십시오). “자동 시작”은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체 모두가 갖춘 SQLAlchemy 1.4의 새로운 패턴입니다. 자동 시작에서는 트랜잭션의 시작을 구분하려는 방식을 위해 객체를 처음 획득했을 때 [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드를 명시적으로 호출할 수 있지만, 메서드를 호출하지 않으면 객체에서 처음 작업이 수행될 때 암시적으로 일어납니다.

“자동 커밋”의 제거는 [“암시적” 실행과 “연결 없는” 실행, “바인딩된 메타데이터” 제거](#migration-20-implicit-execution)에서 논의하는 “연결 없는” 실행의 제거와 밀접하게 관련되어 있습니다. 이러한 레거시 패턴은 모두 SQLAlchemy가 처음 만들어졌을 때 Python에 컨텍스트 관리자나 데코레이터가 없었고, 따라서 리소스의 사용을 구분하는 편리한 관용적 패턴이 없었다는 사실에서 생겨났습니다.

#### 드라이버 수준의 자동 커밋은 계속 사용 가능

이제 진정한 “자동 커밋” 동작은 대부분의 DBAPI 구현에서 널리 사용할 수 있으며, SQLAlchemy는 [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](../core/connections.md#dbapi-autocommit)에서 논의하는 대로 [`Connection.execution_options.isolation_level`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.isolation_level "sqlalchemy.engine.Connection.execution_options") 매개변수를 통해 이를 지원합니다. 진정한 자동 커밋은 “격리 수준”으로 취급되므로, 자동 커밋을 사용하더라도 애플리케이션 코드의 구조가 바뀌지 않습니다. [`Connection.begin()`](../core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 컨텍스트 관리자와 [`Connection.commit()`](../core/connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 같은 메서드는 계속 사용할 수 있으며, DBAPI 수준의 자동 커밋이 켜져 있으면 데이터베이스 드라이버 수준에서 아무 작업도 하지 않을 뿐입니다.

### “암시적” 실행과 “연결 없는” 실행, “바인딩된 메타데이터” 제거

**개요**

[`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 연결하여 이른바 “연결 없는” 실행 패턴을 사용할 수 있게 하던 기능이 제거되었습니다:

```python
from sqlalchemy import MetaData

metadata_obj = MetaData(bind=engine)  # no longer supported

metadata_obj.create_all()  # requires Engine or Connection

metadata_obj.reflect()  # requires Engine or Connection

t = Table("t", metadata_obj, autoload=True)  # use autoload_with=engine

result = engine.execute(t.select())  # no longer supported

result = t.select().execute()  # no longer supported
```

**2.0으로의 마이그레이션**

스키마 수준의 패턴에서는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 또는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 명시적으로 사용해야 합니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 여전히 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 작업이나 autoload 작업의 연결 소스로 직접 사용할 수 있습니다. 문을 실행할 때는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에만 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드가 있습니다(ORM 수준의 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드와 별도로):

```python
from sqlalchemy import MetaData

metadata_obj = MetaData()

# engine level:

# create tables
metadata_obj.create_all(engine)

# reflect all tables
metadata_obj.reflect(engine)

# reflect individual table
t = Table("t", metadata_obj, autoload_with=engine)

# connection level:

with engine.connect() as connection:
    # create tables, requires explicit begin and/or commit:
    with connection.begin():
        metadata_obj.create_all(connection)

    # reflect all tables
    metadata_obj.reflect(connection)

    # reflect individual table
    t = Table("t", metadata_obj, autoload_with=connection)

    # execute SQL statements
    result = connection.execute(t.select())
```

**논의**

Core 문서는 이미 여기서 권장하는 패턴으로 표준화되어 있으므로, 대부분의 최신 애플리케이션은 어차피 크게 변경할 필요가 없을 것입니다. 하지만 여전히 `engine.execute()` 호출에 의존하여 조정이 필요한 애플리케이션도 많을 것입니다.

“연결 없는” 실행은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 `.execute()`를 호출하는, 여전히 꽤 널리 쓰이는 패턴을 가리킵니다:

```python
result = engine.execute(some_statement)
```

위 작업은 암시적으로 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 확보하고 그 객체에서 `.execute()` 메서드를 실행합니다. 이는 단순한 편의 기능처럼 보이지만 여러 문제를 일으키는 것으로 나타났습니다.

- `engine.execute()` 호출이 길게 이어지는 프로그램이 널리 퍼져, 드물게 사용하도록 의도된 기능을 남용하고 비효율적이며 트랜잭션이 없는 애플리케이션으로 이어졌습니다. 새 사용자는 `engine.execute()`와 `connection.execute()`의 차이를 혼동하며, 두 접근 방식 사이의 미묘한 차이를 이해하지 못하는 경우가 많습니다.
- 이 기능이 의미가 있으려면 “애플리케이션 수준 자동 커밋” 기능에 의존해야 하는데, 이 기능 자체도 [비효율적이고 오해를 일으키므로](#migration-20-autocommit) 제거됩니다.
- 결과 집합을 처리하기 위해 `Engine.execute`는 소비되지 않은 커서 결과를 가진 결과 객체를 반환합니다. 이 커서 결과는 필연적으로 열린 트랜잭션 안에 머물러 있는 DBAPI 연결과 여전히 연결되어 있으며, 결과 집합이 커서 안에서 대기 중인 행을 완전히 소비해야만 모두 해제됩니다. 즉, `Engine.execute`는 호출이 완료되었을 때 자신이 관리한다고 주장하는 연결 리소스를 실제로 닫지 않습니다. SQLAlchemy의 “자동 닫기” 동작은 충분히 잘 조율되어 있어 사용자가 일반적으로 이 시스템의 부정적인 영향을 보고하지 않지만, 이는 여전히 SQLAlchemy의 초기 릴리스에서 남겨진, 지나치게 암시적이고 비효율적인 시스템입니다.

“연결 없는” 실행의 제거는 그보다 더 오래된 레거시 패턴인 “암시적이고 연결 없는” 실행의 제거로 이어집니다:

```python
result = some_statement.execute()
```

위 패턴은 “연결 없는” 실행의 모든 문제를 안고 있을 뿐 아니라, SQLAlchemy가 수년간 덜 강조하려 노력해 온 “바인딩된 메타데이터” 패턴에 의존합니다. 이는 버전 0.1에서 SQLAlchemy가 맨 처음 내세운 사용 모델이었지만, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 도입되자 거의 즉시 구식이 되었고, 이후 Python 컨텍스트 관리자가 고정된 범위 안에서 리소스를 사용하는 더 나은 패턴을 제공했습니다.

암시적 실행이 제거되면서 “바인딩된 메타데이터” 자체도 이 시스템 안에서 더 이상 목적이 없습니다. 현대적인 사용에서 “바인딩된 메타데이터”는 [`MetaData.create_all()`](../core/metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 호출이나 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체로 작업할 때 여전히 어느 정도 편리한 경향이 있지만, 이러한 함수가 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 명시적으로 받게 하면 애플리케이션 설계가 더 명확해집니다.

#### 많은 선택지가 하나의 선택지로

전반적으로 위의 실행 패턴은 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 존재하기도 전인 SQLAlchemy의 맨 첫 0.1 릴리스에서 도입되었습니다. 수년간 이러한 패턴을 덜 강조해 온 끝에 “암시적이고 연결 없는” 실행과 “바인딩된 메타데이터”는 더 이상 널리 사용되지 않습니다. 따라서 2.0에서는 마침내 Core에서 문을 실행하는 방법의 선택지 수를 “많은 선택지”에서:

```python
# many choices

# bound metadata?
metadata_obj = MetaData(engine)

# or not?
metadata_obj = MetaData()

# execute from engine?
result = engine.execute(stmt)

# or execute the statement itself (but only if you did
# "bound metadata" above, which means you can't get rid of "bound" if any
# part of your program uses this form)
result = stmt.execute()

# execute from connection, but it autocommits?
conn = engine.connect()
conn.execute(stmt)

# execute from connection, but autocommit isn't working, so use the special
# option?
conn.execution_options(autocommit=True).execute(stmt)

# or on the statement ?!
conn.execute(stmt.execution_options(autocommit=True))

# or execute from connection, and we use explicit transaction?
with conn.begin():
    conn.execute(stmt)
```

“하나의 선택지”로 줄이려고 합니다. 여기서 “하나의 선택지”란 “명시적 트랜잭션을 동반한 명시적 연결”을 의미하며, 필요에 따라 트랜잭션 블록을 구분하는 방법은 여전히 몇 가지 있습니다. “하나의 선택지”는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 확보한 다음, 작업이 쓰기 작업인 경우 트랜잭션을 명시적으로 구분하는 것입니다:

```python
# one choice - work with explicit connection, explicit transaction
# (there remain a few variants on how to demarcate the transaction)

# "begin once" - one transaction only per checkout
with engine.begin() as conn:
    result = conn.execute(stmt)

# "commit as you go" - zero or more commits per checkout
with engine.connect() as conn:
    result = conn.execute(stmt)
    conn.commit()

# "commit as you go" but with a transaction block instead of autobegin
with engine.connect() as conn:
    with conn.begin():
        result = conn.execute(stmt)
```

### execute() 메서드가 더 엄격해지고 실행 옵션이 더 부각됨

**개요**

SQLAlchemy 2.0에서 [`sqlalchemy.engine.Connection()`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") execute 메서드에 사용할 수 있는 인수 패턴은 매우 단순해졌으며, 이전에 사용할 수 있던 많은 인수 패턴이 제거되었습니다. 1.4 시리즈의 새 API는 [`sqlalchemy.engine.Connection()`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 설명되어 있습니다. 아래 예제는 수정이 필요한 패턴을 보여 줍니다:

```python
connection = engine.connect()

# direct string SQL not supported; use text() or exec_driver_sql() method
result = connection.execute("select * from table")

# positional parameters no longer supported, only named
# unless using exec_driver_sql()
result = connection.execute(table.insert(), ("x", "y", "z"))

# **kwargs no longer accepted, pass a single dictionary
result = connection.execute(table.insert(), x=10, y=5)

# multiple *args no longer accepted, pass a list
result = connection.execute(
    table.insert(), {"x": 10, "y": 5}, {"x": 15, "y": 12}, {"x": 9, "y": 8}
)
```

**2.0으로의 마이그레이션**

새로운 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드는 이제 1.x [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드가 받던 인수 스타일의 부분 집합을 받으므로, 다음 코드는 1.x와 2.0 사이에서 교차 호환됩니다:

```python
connection = engine.connect()

from sqlalchemy import text

result = connection.execute(text("select * from table"))

# pass a single dictionary for single statement execution
result = connection.execute(table.insert(), {"x": 10, "y": 5})

# pass a list of dictionaries for executemany
result = connection.execute(
    table.insert(), [{"x": 10, "y": 5}, {"x": 15, "y": 12}, {"x": 9, "y": 8}]
)
```

**논의**

`*args`와 `**kwargs`의 사용은 메서드에 어떤 종류의 인수가 전달되었는지 추측하는 복잡성을 없애고, 다른 옵션, 즉 이제 문 단위로 옵션을 제공하는 데 사용할 수 있는 [`Connection.execute.execution_options`](../core/connections.md#sqlalchemy.engine.Connection.execute.params.execution_options "sqlalchemy.engine.Connection.execute") 딕셔너리를 위한 자리를 마련하기 위해 제거되었습니다. 또한 이 메서드는 사용 패턴이 2.0 스타일에서 훨씬 더 중요한 API인 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드의 사용 패턴과 일치하도록 수정되었습니다.

직접 문자열 SQL의 제거는 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")와 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 사이의 불일치를 해결하기 위한 것입니다. 전자의 경우 문자열이 드라이버에 원시 상태로 전달되고, 후자의 경우 먼저 [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문으로 변환됩니다. [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text")만 허용함으로써 허용되는 매개변수 형식도 “위치 기반”이 아닌 “이름 기반”으로 제한됩니다. 마지막으로, 문자열 SQL 사용 사례는 보안 관점에서 점점 더 면밀한 검토의 대상이 되고 있으며, [`text()`](../core/sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 구문은 신뢰할 수 없는 사용자 입력에 주의를 기울여야 하는 텍스트 SQL 영역으로 들어가는 명시적 경계를 나타내게 되었습니다.

### 결과 행이 이름 있는 튜플처럼 동작함

**개요**

버전 1.4는 [완전히 새로운 Result 객체](migration_14.md#change-result-14-core)를 도입하며, 이 객체는 “future” 모드를 사용할 때 이름 있는 튜플처럼 동작하는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 반환합니다:

```python
engine = create_engine(..., future=True)  # using future mode

with engine.connect() as conn:
    result = conn.execute(text("select x, y from table"))

    row = result.first()  # suppose the row is (1, 2)

    "x" in row  # evaluates to False, in 1.x / future=False, this would be True

    1 in row  # evaluates to True, in 1.x / future=False, this would be False
```

**2.0으로의 마이그레이션**

행에 특정 키가 있는지 검사하는 애플리케이션 코드나 테스트 모음은 대신 `row.keys()` 컬렉션을 검사해야 합니다. 하지만 결과 행은 보통 그 안에 어떤 열이 있는지 이미 아는 코드에서 사용되므로, 이는 드문 사용 사례입니다.

**논의**

이미 1.4에 포함된 내용으로, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에서 행을 선택할 때 사용되던 이전의 `KeyedTuple` 클래스는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스로 대체되었습니다. 이 클래스는 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그를 사용할 때 Core 문 결과로 돌아오는 것과 같은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 기반입니다([`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 플래그가 설정되지 않은 경우 Core 결과 집합은 `__contains__()` 메서드에 대해 하위 호환되는 동작을 유지하는 `LegacyRow` 서브클래스를 사용하며, ORM은 오직 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스를 직접 사용합니다).

이 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")는 시퀀스로 동작하면서 `row.some_column`과 같은 어트리뷰트 이름 접근도 지원한다는 점에서 이름 있는 튜플처럼 동작합니다. 하지만 특수 어트리뷰트 `row._mapping`을 통해 이전의 “매핑” 동작도 제공합니다. 이 어트리뷰트는 `row["some_column"]`과 같은 키 접근을 사용할 수 있도록 Python 매핑을 만들어 냅니다.

처음부터 결과를 매핑으로 받으려면 결과에 `mappings()` 한정자를 사용할 수 있습니다:

```python
from sqlalchemy.future.orm import Session

session = Session(some_engine)

result = session.execute(stmt)
for row in result.mappings():
    print("the user is: %s" % row["User"])
```

ORM이 사용하는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스는 엔터티나 어트리뷰트를 통한 접근도 지원합니다:

```python
from sqlalchemy.future import select

stmt = select(User, Address).join(User.addresses)

for row in session.execute(stmt).mappings():
    print("the user is: %s  the address is: %s" % (row[User], row[Address]))
```

더 보기

[RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](migration_14.md#change-4710-core)

## 2.0 마이그레이션 - Core 사용법

### select()가 더 이상 다양한 생성자 인수를 받지 않으며, 열은 위치 인수로 전달됨

**개요**

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문과 관련 메서드 [`FromClause.select()`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.select "sqlalchemy.sql.expression.FromClause.select")는 더 이상 WHERE 절, FROM 목록, ORDER BY와 같은 요소를 구성하기 위한 키워드 인수를 받지 않습니다. 이제 열 목록은 리스트가 아니라 위치 인수로 전달할 수 있습니다. 또한 이제 [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구문은 WHEN 조건을 리스트가 아니라 위치 인수로 받습니다:

```python
# select_from / order_by keywords no longer supported
stmt = select([1], select_from=table, order_by=table.c.id)

# whereclause parameter no longer supported
stmt = select([table.c.x], table.c.id == 5)

# whereclause parameter no longer supported
stmt = table.select(table.c.id == 5)

# list emits a deprecation warning
stmt = select([table.c.x, table.c.y])

# list emits a deprecation warning
case_clause = case(
    [(table.c.x == 5, "five"), (table.c.x == 7, "seven")],
    else_="neither five nor seven",
)
```

**2.0으로의 마이그레이션**

[`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 “생성형(generative)” 스타일만 지원됩니다. SELECT할 열/테이블 목록은 위치 인수로 전달해야 합니다. SQLAlchemy 1.4의 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문은 자동 감지 방식을 사용하여 레거시 스타일과 새 스타일을 모두 받으므로, 아래 코드는 1.4와 2.0에서 교차 호환됩니다:

```python
# use generative methods
stmt = select(1).select_from(table).order_by(table.c.id)

# use generative methods
stmt = select(table).where(table.c.id == 5)

# use generative methods
stmt = table.select().where(table.c.id == 5)

# pass columns clause expressions positionally
stmt = select(table.c.x, table.c.y)

# case conditions passed positionally
case_clause = case(
    (table.c.x == 5, "five"), (table.c.x == 7, "seven"), else_="neither five nor seven"
)
```

**논의**

SQLAlchemy는 수년에 걸쳐 인수를 리스트 또는 위치 인수로 받는 SQL 구문에 대한 규칙을 발전시켜 왔습니다. 이 규칙에 따르면 **구조적** 요소, 즉 SQL 문의 구조를 이루는 요소는 **위치 인수로** 전달해야 합니다. 반대로 **데이터** 요소, 즉 SQL 문의 매개변수화된 데이터를 이루는 요소는 **리스트로** 전달해야 합니다. 수년간 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문은 “WHERE” 절을 위치 인수로 전달하는 매우 오래된 레거시 호출 패턴 때문에 이 규칙에 매끄럽게 참여할 수 없었습니다. SQLAlchemy 2.0은 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문이 “생성형” 스타일만 받도록 변경하여 마침내 이를 해결합니다. 이 스타일은 수년 동안 Core 튜토리얼에 문서화된 유일한 스타일이었습니다.

“구조적” 요소와 “데이터” 요소의 예는 다음과 같습니다:

```python
# table columns for CREATE TABLE - structural
table = Table("table", metadata_obj, Column("x", Integer), Column("y", Integer))

# columns in a SELECT statement - structural
stmt = select(table.c.x, table.c.y)

# literal elements in an IN clause - data
stmt = stmt.where(table.c.y.in_([1, 2, 3]))
```

더 보기

[select(), case()가 이제 위치 표현식을 받음](migration_14.md#change-5284)

[select() construct created in “legacy” mode; keyword arguments, etc.](../errors.md#error-c9ae)

### insert/update/delete DML이 더 이상 키워드 생성자 인수를 받지 않음

**개요**

앞의 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 변경과 비슷하게, [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert"), [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update"), [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")의 생성자 인수 중 테이블 인수를 제외한 것은 사실상 제거되었습니다:

```python
# no longer supported
stmt = insert(table, values={"x": 10, "y": 15}, inline=True)

# no longer supported
stmt = insert(table, values={"x": 10, "y": 15}, returning=[table.c.x])

# no longer supported
stmt = table.delete(table.c.x > 15)

# no longer supported
stmt = table.update(table.c.x < 15, preserve_parameter_order=True).values(
    [(table.c.y, 20), (table.c.x, table.c.y + 10)]
)
```

**2.0으로의 마이그레이션**

다음 예제는 위 예제에 대해 생성형 메서드를 사용하는 방법을 보여 줍니다:

```python
# use generative methods, **kwargs OK for values()
stmt = insert(table).values(x=10, y=15).inline()

# use generative methods, dictionary also still  OK for values()
stmt = insert(table).values({"x": 10, "y": 15}).returning(table.c.x)

# use generative methods
stmt = table.delete().where(table.c.x > 15)

# use generative methods, ordered_values() replaces preserve_parameter_order
stmt = (
    table.update()
    .where(
        table.c.x < 15,
    )
    .ordered_values((table.c.y, 20), (table.c.x, table.c.y + 10))
)
```

**논의**

DML 구문의 API와 내부 구조는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문과 비슷한 방식으로 단순화되고 있습니다.

## 2.0 마이그레이션 - ORM 구성

### Declarative가 일급 API가 됨

**개요**

`sqlalchemy.ext.declarative` 패키지는 일부 예외를 제외하고 대부분 `sqlalchemy.orm` 패키지로 이동합니다. [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")와 [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") 함수는 동작 변경 없이 존재합니다. [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")라고 하는 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base")의 새로운 상위 구현이 이제 최상위 ORM 구성 구문 역할을 하며, 데코레이터 기반 declarative와 declarative 레지스트리와 통합되는 클래식 매핑에 대한 새로운 지원도 제공합니다.

**2.0으로의 마이그레이션**

임포트를 다음에서:

```python
from sqlalchemy.ext import declarative_base, declared_attr
```

다음으로 변경합니다:

```python
from sqlalchemy.orm import declarative_base, declared_attr
```

**논의**

약 10년간 인기를 누린 `sqlalchemy.ext.declarative` 패키지는 이제 `sqlalchemy.orm` 네임스페이스에 통합되었습니다. 단, Declarative 확장으로 남아 있는 declarative “확장” 클래스는 예외입니다. 이 변경은 1.4 마이그레이션 가이드의 [Declarative가 새 기능과 함께 ORM에 통합됨](migration_14.md#change-5508)에 더 자세히 설명되어 있습니다.

더 보기

[ORM 매핑된 클래스 개요](../orm/mapping_styles.md#orm-mapping-classes-toplevel) - Declarative, 클래식 매핑, 데이터클래스, attrs 등에 대한 완전히 새로운 통합 문서

[Declarative가 새 기능과 함께 ORM에 통합됨](migration_14.md#change-5508)

### 원래의 “mapper()” 함수가 이제 Declarative의 핵심 요소가 되고 이름이 변경됨

**개요**

독립형 함수 `sqlalchemy.orm.mapper()`는 무대 뒤로 이동하여 더 높은 수준의 API가 호출하게 됩니다. 이 함수의 새 버전은 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에서 가져온 [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드입니다.

**2.0으로의 마이그레이션**

클래식 매핑을 사용하는 코드는 임포트와 코드를 다음에서:

```python
from sqlalchemy.orm import mapper

mapper(SomeClass, some_table, properties={"related": relationship(SomeRelatedClass)})
```

중앙 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에서 동작하도록 변경해야 합니다:

```python
from sqlalchemy.orm import registry

mapper_reg = registry()

mapper_reg.map_imperatively(
    SomeClass, some_table, properties={"related": relationship(SomeRelatedClass)}
)
```

위의 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")는 declarative 매핑의 소스이기도 하며, 이제 클래식 매핑도 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 문자열 기반 구성을 포함하여 이 레지스트리에 접근할 수 있습니다:

```python
from sqlalchemy.orm import registry

mapper_reg = registry()

Base = mapper_reg.generate_base()

class SomeRelatedClass(Base):
    __tablename__ = "related"

    # ...

mapper_reg.map_imperatively(
    SomeClass,
    some_table,
    properties={
        "related": relationship(
            "SomeRelatedClass",
            primaryjoin="SomeRelatedClass.related_id == SomeClass.id",
        )
    },
)
```

**논의**

많은 요청에 따라 “클래식 매핑”은 계속 유지됩니다. 다만 그 새로운 형태는 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에 기반하며 [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively")로 사용할 수 있습니다.

또한 “클래식 매핑”을 사용하는 주된 근거는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 설정을 클래스와 분리해 두는 것입니다. Declarative는 이른바 [하이브리드 declarative](../orm/declarative_tables.md#orm-imperative-table-configuration)를 사용하여 항상 이 스타일을 허용해 왔습니다. 하지만 기반 클래스 요구 사항을 없애기 위해 일급 [데코레이터](../orm/declarative_mapping.md#declarative-config-toplevel) 형식이 추가되었습니다.

별개이지만 관련된 또 다른 개선으로, declarative 데코레이터와 클래식 매핑 형식 모두에 [Python 데이터클래스](../orm/dataclasses.md#orm-declarative-dataclasses)에 대한 지원도 추가되었습니다.

더 보기

[ORM 매핑된 클래스 개요](../orm/mapping_styles.md#orm-mapping-classes-toplevel) - Declarative, 클래식 매핑, 데이터클래스, attrs 등에 대한 완전히 새로운 통합 문서

## 2.0 마이그레이션 - ORM 사용법

SQLAlchemy 2.0에서 가장 눈에 띄는 변경은 ORM 쿼리를 실행할 때 [`Session.query()`](../orm/session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query")를 사용하는 대신 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")와 함께 사용하는 것입니다. 다른 곳에서 언급했듯이 [`Session.query()`](../orm/session_api.md#sqlalchemy.orm.Session.query "sqlalchemy.orm.Session.query") API 자체를 실제로 제거할 계획은 없습니다. 이제 내부적으로 새 API를 사용하여 구현되었으므로 레거시 API로 남아 있을 것이며, 두 API를 모두 자유롭게 사용할 수 있습니다.

아래 표는 호출 형식의 전반적인 변경을 소개하며, 제시된 각 기법의 문서 링크를 함께 제공합니다. 개별 마이그레이션 참고 사항은 표 다음에 포함된 섹션에 있으며, 여기에 요약되지 않은 추가 참고 사항이 있을 수 있습니다.

**주요 ORM 쿼리 패턴 개요**

| [1.x style](../glossary.md#term-1.x-style) 형식 | [2.0 style](../glossary.md#term-2.0-style) 형식 | 참고 항목 |
| --- | --- | --- |
| ```python session.query(User).get(42) ``` | ```python session.get(User, 42) ``` | [ORM Query - get() 메서드가 Session으로 이동](#migration-20-get-to-session) |
| ```python session.query(User).all() ``` | ```python session.execute(   select(User) ).scalars().all()  # or  session.scalars(   select(User) ).all() ``` | [ORM Query가 Core Select와 통합됨](#migration-20-unify-select)  [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars") [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") |
| ```python session.query(User).\   filter_by(name="some user").\   one() ``` | ```python session.execute(   select(User).   filter_by(name="some user") ).scalar_one() ``` | [ORM Query가 Core Select와 통합됨](#migration-20-unify-select)  [`Result.scalar_one()`](../core/connections.md#sqlalchemy.engine.Result.scalar_one "sqlalchemy.engine.Result.scalar_one") |
| ```python session.query(User).\   filter_by(name="some user").\   first() ``` | ```python session.scalars(   select(User).   filter_by(name="some user").   limit(1) ).first() ``` | [ORM Query가 Core Select와 통합됨](#migration-20-unify-select)  [`Result.first()`](../core/connections.md#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first") |
| ```python session.query(User).options(   joinedload(User.addresses) ).all() ``` | ```python session.scalars(   select(User).   options(     joinedload(User.addresses)   ) ).unique().all() ``` | [ORM 행의 중복이 기본적으로 제거되지 않음](#joinedload-not-uniqued) |
| ```python session.query(User).\   join(Address).\   filter(     Address.email == "e@sa.us"   ).\   all() ``` | ```python session.execute(   select(User).   join(Address).   where(     Address.email == "e@sa.us"   ) ).scalars().all() ``` | [ORM Query가 Core Select와 통합됨](#migration-20-unify-select)  [조인](../orm/queryguide/select.md#orm-queryguide-joins) |
| ```python session.query(User).\   from_statement(     text("select * from users")   ).\   all() ``` | ```python session.scalars(   select(User).   from_statement(     text("select * from users")   ) ).all() ``` | [텍스트 문에서 ORM 결과 얻기](../orm/queryguide/select.md#orm-queryguide-selecting-text) |
| ```python session.query(User).\   join(User.addresses).\   options(     contains_eager(User.addresses)   ).\   populate_existing().all() ``` | ```python session.execute(   select(User)   .join(User.addresses)   .options(     contains_eager(User.addresses)   )   .execution_options(       populate_existing=True   ) ).scalars().all() ``` | [ORM 실행 옵션](../orm/queryguide/api.md#orm-queryguide-execution-options)  [기존 객체 채우기(populate_existing)](../orm/queryguide/api.md#orm-queryguide-populate-existing) |
| ```python session.query(User).\   filter(User.name == "foo").\   update(     {"fullname": "Foo Bar"},     synchronize_session="evaluate"   ) ``` | ```python session.execute(   update(User)   .where(User.name == "foo")   .values(fullname="Foo Bar")   .execution_options(     synchronize_session="evaluate"   ) ) ``` | [ORM을 사용하는 INSERT, UPDATE, DELETE 문](../orm/queryguide/dml.md#orm-expression-update-delete) |
| ```python session.query(User).count() ``` | ```python session.scalar(   select(func.count()).   select_from(User) )  # or  session.scalar(   select(func.count(User.id)) ) ``` | [`Session.scalar()`](../orm/session_api.md#sqlalchemy.orm.Session.scalar "sqlalchemy.orm.Session.scalar") |

### ORM Query가 Core Select와 통합됨

**개요**

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체(그리고 [`BakedQuery`](../orm/extensions/baked.md#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 및 [`ShardedQuery`](../orm/extensions/horizontal_shard.md#sqlalchemy.ext.horizontal_shard.ShardedQuery "sqlalchemy.ext.horizontal_shard.ShardedQuery") 확장)는 장기적인 레거시 객체가 되며, [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드와 함께 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문을 직접 사용하는 방식으로 대체됩니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 객체나 튜플의 리스트, 또는 스칼라 ORM 객체 형태로 반환되던 결과는, [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에서 Core 실행과 일관된 인터페이스를 갖춘 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체로 균일하게 반환됩니다.

레거시 코드 예제는 아래와 같습니다:

```python
session = Session(engine)

# becomes legacy use case
user = session.query(User).filter_by(name="some user").one()

# becomes legacy use case
user = session.query(User).filter_by(name="some user").first()

# becomes legacy use case
user = session.query(User).get(5)

# becomes legacy use case
for user in (
    session.query(User).join(User.addresses).filter(Address.email == "some@email.com")
):
    ...

# becomes legacy use case
users = session.query(User).options(joinedload(User.addresses)).order_by(User.id).all()

# becomes legacy use case
users = session.query(User).from_statement(text("select * from users")).all()

# etc
```

**2.0으로의 마이그레이션**

대부분의 ORM 애플리케이션이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용할 것으로 예상되고, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 인터페이스를 사용할 수 있다는 점이 새 인터페이스에 영향을 주지 않으므로, 이 객체는 2.0에서도 유지됩니다. 하지만 더 이상 문서의 일부가 아니며 대체로 지원되지도 않습니다. 이제 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문은 Core와 ORM 사용 사례 모두에 적합하며, [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 메서드를 통해 호출하면 ORM 지향 결과, 즉 요청한 것이 ORM 객체라면 ORM 객체를 반환합니다.

[`Select()`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구문은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와의 호환성을 위해 **많은 새 메서드를 추가합니다**. 여기에는 [`Select.filter()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter "sqlalchemy.sql.expression.Select.filter") [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by"), 새로 재작업된 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 및 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin") 메서드, [`Select.options()`](../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 등이 포함됩니다. [`Query.populate_existing()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.populate_existing "sqlalchemy.orm.Query.populate_existing")과 같은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 더 보조적인 다른 메서드는 실행 옵션을 통해 구현됩니다.

반환 결과는 SQLAlchemy `ResultProxy` 객체의 새 버전인 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체로 제공됩니다. 이 객체도 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와의 호환성을 위해 [`Result.one()`](../core/connections.md#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one"), [`Result.all()`](../core/connections.md#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all"), [`Result.first()`](../core/connections.md#sqlalchemy.engine.Result.first "sqlalchemy.engine.Result.first"), [`Result.one_or_none()`](../core/connections.md#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none") 등을 포함한 많은 새 메서드를 추가합니다.

하지만 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체에는 몇 가지 다른 호출 패턴이 필요합니다. 처음 반환될 때 **항상 튜플을 반환하며** **메모리에서 결과의 중복을 제거하지 않기** 때문입니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")처럼 단일 ORM 객체를 반환하려면 먼저 [`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") 한정자를 호출해야 합니다. 조인된 즉시 로딩을 사용할 때 필요한 것처럼 중복이 제거된 객체를 반환하려면 먼저 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 한정자를 호출해야 합니다.

실행 옵션 등을 포함한 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 모든 새 기능에 대한 문서는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)에 있습니다.

아래는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")로 마이그레이션하는 방법의 몇 가지 예입니다:

```python
session = Session(engine)

user = session.execute(select(User).filter_by(name="some user")).scalar_one()

# for first(), no LIMIT is applied automatically; add limit(1) if LIMIT
# is desired on the query
user = (
    session.execute(select(User).filter_by(name="some user").limit(1)).scalars().first()
)

# get() moves to the Session directly
user = session.get(User, 5)

for user in session.execute(
    select(User).join(User.addresses).filter(Address.email == "some@email.case")
).scalars():
    ...

# when using joinedload() against collections, use unique() on the result
users = (
    session.execute(select(User).options(joinedload(User.addresses)).order_by(User.id))
    .unique()
    .all()
)

# select() has ORM-ish methods like from_statement() that only work
# if the statement is against ORM entities
users = (
    session.execute(select(User).from_statement(text("select * from users")))
    .scalars()
    .all()
)
```

**논의**

SQLAlchemy에 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문과, 극도로 비슷하지만 근본적으로 호환되지 않는 인터페이스를 가진 별도의 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 모두 있다는 사실은 아마도 SQLAlchemy의 가장 큰 불일치일 것입니다. 이는 시간이 지나며 작은 점진적 추가가 쌓여 서로 갈라진 두 개의 주요 API가 된 결과로 생겨났습니다.

SQLAlchemy의 첫 릴리스들에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 전혀 존재하지 않았습니다. 원래의 아이디어는 [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper") 구문 자체가 행을 선택할 수 있고, 클래스가 아닌 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 사용하여 Core 스타일의 접근 방식으로 여러 조건을 만든다는 것이었습니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 SQLAlchemy의 역사가 몇 달/몇 년 흐른 뒤, 원래 `SelectResults`라고 불리던 새로운 “구성 가능한” 쿼리 객체에 대한 사용자 제안이 받아들여지면서 등장했습니다. `SelectResults`가 `.filter()`라고 부르던 `.where()` 메서드와 같은 개념은 이전의 SQLAlchemy에는 없었으며, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문은 이제 [select()가 더 이상 다양한 생성자 인수를 받지 않으며, 열은 위치 인수로 전달됨](#migration-20-5284)에서 사용 중단된 “한꺼번에” 구성하는 스타일만 사용했습니다.

새로운 접근 방식이 인기를 얻으면서, 개별 열을 선택하는 기능, 여러 엔터티를 한 번에 선택하는 기능, [`select`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체가 아닌 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에서 서브쿼리를 만드는 기능과 같은 새 기능이 추가되어 이 객체는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체로 발전했습니다. 목표는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 [`select`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")의 전체 기능을 갖추어, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 명시적으로 사용할 필요 없이 SELECT 문을 온전히 구성할 수 있게 하는 것이 되었습니다. 동시에 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")도 [`Select.where()`](../core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 및 [`Select.order_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")와 같은 “생성형” 메서드를 발전시켰습니다.

현대의 SQLAlchemy에서 이 목표는 달성되었으며, 이제 두 객체는 기능이 완전히 겹칩니다. 이 객체들을 통합하는 데 가장 큰 과제는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체가 **ORM에 전혀 구애받지 않는** 상태를 유지해야 한다는 것이었습니다. 이를 위해 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 로직 대부분이 SQL 컴파일 단계로 옮겨졌습니다. 이 단계에서 ORM 전용 컴파일러 플러그인이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구문을 받아 그 내용을 ORM 스타일 쿼리의 관점에서 해석한 다음, SQL 문자열을 만들기 위해 Core 수준 컴파일러로 넘깁니다. 새로운 [SQL 컴파일 캐싱 시스템](migration_14.md#change-4639)의 등장으로 이 ORM 로직의 대부분도 캐시됩니다.

더 보기

[ORM Query가 내부적으로 select, update, delete와 통합되고 2.0 스타일 실행을 사용할 수 있음](migration_14.md#change-5159)

### ORM Query - get() 메서드가 Session으로 이동

**개요**

[`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드는 레거시 목적으로 남아 있지만, 이제 주된 인터페이스는 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드입니다:

```python
# legacy usage
user_obj = session.query(User).get(5)
```

**2.0으로의 마이그레이션**

1.4 / 2.0에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체는 새로운 [`Session.get()`](../orm/session_api.md#sqlalchemy.orm.Session.get "sqlalchemy.orm.Session.get") 메서드를 추가합니다:

```python
# 1.4 / 2.0 cross-compatible use
user_obj = session.get(User, 5)
```

**논의**

이제 ORM 쿼리를 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 객체를 사용하여 수행할 수 있으므로, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 2.0에서 레거시 객체가 됩니다. [`Query.get()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get") 메서드는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과의 특별한 상호 작용을 정의하고 반드시 쿼리를 내보내는 것도 아니므로, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 일부가 되는 것이 더 적절합니다. 거기서 이 메서드는 [`refresh`](../orm/session_api.md#sqlalchemy.orm.Session.refresh "sqlalchemy.orm.Session.refresh") 및 [`merge`](../orm/session_api.md#sqlalchemy.orm.Session.merge "sqlalchemy.orm.Session.merge")와 같은 다른 “식별성(identity)” 메서드와 비슷합니다.

SQLAlchemy는 원래 Hibernate의 `Session.load()` 메서드와 비슷하게 하려고 “get()”을 포함했습니다. 흔히 그렇듯이 우리는 이를 조금 잘못 이해했습니다. 이 메서드는 실제로 SQL 쿼리를 작성하는 것보다 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 관한 것이기 때문입니다.

### ORM Query - 관계에 대한 조인/로딩에 문자열이 아닌 어트리뷰트 사용

**개요**

이는 현재 문자열 어트리뷰트 이름과 실제 클래스 어트리뷰트를 섞어서 받는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 같은 패턴과, [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 같은 쿼리 옵션을 가리킵니다. 문자열 형식은 2.0에서 모두 제거됩니다:

```python
# string use removed
q = session.query(User).join("addresses")

# string use removed
q = session.query(User).options(joinedload("addresses"))

# string use removed
q = session.query(Address).filter(with_parent(u1, "addresses"))
```

**2.0으로의 마이그레이션**

최신 SQLAlchemy 1.x 버전은 매핑된 어트리뷰트를 사용하는 권장 기법을 지원합니다:

```python
# compatible with all modern SQLAlchemy versions

q = session.query(User).join(User.addresses)

q = session.query(User).options(joinedload(User.addresses))

q = session.query(Address).filter(with_parent(u1, User.addresses))
```

같은 기법이 [2.0-style](../glossary.md#term-1) 스타일 사용에도 적용됩니다:

```python
# SQLAlchemy 1.4 / 2.0 cross compatible use

stmt = select(User).join(User.addresses)
result = session.execute(stmt)

stmt = select(User).options(joinedload(User.addresses))
result = session.execute(stmt)

stmt = select(Address).where(with_parent(u1, User.addresses))
result = session.execute(stmt)
```

**논의**

문자열 호출 형식은 모호하며, 적절한 경로를 결정하고 올바른 매핑된 프로퍼티를 가져오기 위해 내부에서 추가 작업을 해야 합니다. ORM 매핑 어트리뷰트를 직접 전달하면 필요한 정보가 미리 전달될 뿐 아니라, 어트리뷰트에 타입이 지정되어 IDE 및 pep-484 통합과 호환될 가능성도 더 커집니다.

### ORM Query - 개별 호출이 아닌 어트리뷰트 리스트를 사용한 체이닝 제거

**개요**

리스트로 여러 매핑된 어트리뷰트를 받는 “체이닝된” 형식의 조인 및 로더 옵션은 제거됩니다:

```python
# chaining removed
q = session.query(User).join("orders", "items", "keywords")
```

**2.0으로의 마이그레이션**

1.x/2.0 교차 호환 사용을 위해서는 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 개별적으로 호출합니다:

```python
q = session.query(User).join(User.orders).join(Order.items).join(Item.keywords)
```

[2.0-style](../glossary.md#term-1) 사용의 경우 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 같은 동작을 가지며, 왼쪽을 명시할 수 있는 새로운 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 메서드도 제공합니다:

```python
# 1.4 / 2.0 cross compatible

stmt = select(User).join(User.orders).join(Order.items).join(Item.keywords)
result = session.execute(stmt)

# join_from can also be helpful
stmt = select(User).join_from(User, Order).join_from(Order, Item, Order.items)
result = session.execute(stmt)
```

**논의**

어트리뷰트 체이닝의 제거는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 같은 메서드의 호출 인터페이스를 단순화하는 방향과 일치합니다.

### ORM Query - join(…, aliased=True), from_joinpoint 제거

**개요**

[`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 `aliased=True` 옵션이 `from_joinpoint` 플래그와 함께 제거됩니다:

```python
# no longer supported
q = (
    session.query(Node)
    .join("children", aliased=True)
    .filter(Node.name == "some sub child")
    .join("children", from_joinpoint=True, aliased=True)
    .filter(Node.name == "some sub sub child")
)
```

**2.0으로의 마이그레이션**

대신 명시적 별칭을 사용합니다:

```python
n1 = aliased(Node)
n2 = aliased(Node)

q = (
    select(Node)
    .join(Node.children.of_type(n1))
    .where(n1.name == "some sub child")
    .join(n1.children.of_type(n2))
    .where(n2.name == "some sub child")
)
```

**논의**

이 기능의 실제 사용 사례를 찾기 위한 광범위한 코드 검색에 따르면, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")의 `aliased=True` 옵션은 거의 사용되지 않는 것으로 보이는 또 하나의 기능입니다. `aliased=True` 플래그가 요구하는 내부 복잡성은 **엄청나며**, 2.0에서 사라질 것입니다.

대부분의 사용자는 이 플래그에 익숙하지 않지만, 이 플래그를 사용하면 조인을 따라 요소에 자동으로 별칭을 지정하고, 필터 조건에도 자동 별칭을 적용합니다. 원래의 사용 사례는 위 예제와 같은 긴 자기 참조 조인 체인을 돕는 것이었습니다. 하지만 필터 조건의 자동 조정은 내부적으로 엄청나게 복잡하며 실제 애플리케이션에서는 거의 사용되지 않습니다. 이 패턴은 체인의 각 연결마다 필터 조건을 추가해야 하는 경우와 같은 문제도 일으킵니다. 그러면 이 패턴은 `from_joinpoint` 플래그를 사용해야 하는데, SQLAlchemy 개발자들은 실제 애플리케이션에서 이 매개변수가 사용된 사례를 단 하나도 찾을 수 없었습니다.

`aliased=True`와 `from_joinpoint` 매개변수는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 아직 관계 어트리뷰트를 따라 조인하는 좋은 기능을 갖추지 못했고, [`PropComparator.of_type()`](../orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")과 같은 함수가 존재하지 않았으며, 초기에는 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문 자체도 존재하지 않던 시기에 개발되었습니다.

### 추가 열과 함께 DISTINCT를 사용하지만 엔터티만 선택하기

**개요**

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 distinct를 사용할 때 ORDER BY에 있는 열을 자동으로 추가합니다. 다음 쿼리는 모든 User 열과 “address.email_address”를 선택하지만 User 객체만 반환합니다:

```python
# 1.xx code

result = (
    session.query(User)
    .join(User.addresses)
    .distinct()
    .order_by(Address.email_address)
    .all()
)
```

버전 2.0에서는 “email_address” 열이 열 절에 자동으로 추가되지 않으며, 위 쿼리는 실패합니다. 관계형 데이터베이스는 DISTINCT를 사용할 때 “address.email_address”가 열 절에도 있지 않으면 이 열로 ORDER BY하는 것을 허용하지 않기 때문입니다.

**2.0으로의 마이그레이션**

2.0에서는 열을 명시적으로 추가해야 합니다. 추가 열 없이 주 엔터티 객체만 반환하는 문제를 해결하려면 [`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") 메서드를 사용합니다:

```python
# 1.4 / 2.0 code

stmt = (
    select(User, Address.email_address)
    .join(User.addresses)
    .distinct()
    .order_by(Address.email_address)
)

result = session.execute(stmt).columns(User).all()
```

**논의**

이 경우는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 제한된 유연성 때문에 암시적이고 “마법 같은” 동작을 추가해야 했던 사례입니다. “email_address” 열이 암시적으로 열 절에 추가되고, 추가적인 내부 로직이 실제로 반환되는 결과에서 그 열을 생략합니다.

새로운 접근 방식은 상호 작용을 단순화하고 무슨 일이 일어나는지 명시적으로 보여 주면서도, 불편 없이 원래 사용 사례를 충족할 수 있게 합니다.

### 쿼리 자체를 서브쿼리로 선택하기, 예: “from_self()”

**개요**

`Query.from_self()` 메서드는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에서 제거됩니다:

```python
# from_self is removed
q = (
    session.query(User, Address.email_address)
    .join(User.addresses)
    .from_self(User)
    .order_by(Address.email_address)
)
```

**2.0으로의 마이그레이션**

[`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문을 사용하여 임의의 selectable에 기반한 엔터티에 대해 ORM 쿼리를 내보낼 수 있습니다. 버전 1.4에서는 같은 서브쿼리에 대해 서로 다른 엔터티로 여러 번 사용하는 것도 매끄럽게 수용하도록 개선되었습니다. 이는 아래와 같이 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 사용하는 [1.x style](../glossary.md#term-1.x-style)에서 사용할 수 있습니다. 최종 쿼리가 `User`와 `Address` 엔터티 모두를 기준으로 쿼리하려고 하므로, 두 개의 별도 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문이 생성된다는 점에 유의하십시오:

```python
from sqlalchemy.orm import aliased

subq = session.query(User, Address.email_address).join(User.addresses).subquery()

ua = aliased(User, subq)

aa = aliased(Address, subq)

q = session.query(ua, aa).order_by(aa.email_address)
```

같은 형식을 [2.0 style](../glossary.md#term-2.0-style)에서도 사용할 수 있습니다:

```python
from sqlalchemy.orm import aliased

subq = select(User, Address.email_address).join(User.addresses).subquery()

ua = aliased(User, subq)

aa = aliased(Address, subq)

stmt = select(ua, aa).order_by(aa.email_address)

result = session.execute(stmt)
```

**논의**

`Query.from_self()` 메서드는 드물게 사용되는 매우 복잡한 메서드입니다. 이 메서드의 목적은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 서브쿼리로 변환한 다음, 그 서브쿼리에서 SELECT하는 새 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 반환하는 것입니다. 이 메서드의 정교한 측면은, 반환된 쿼리가 ORM 엔터티와 열을 자동으로 변환하여 SELECT에서 서브쿼리를 기준으로 기술되게 하고, SELECT 대상이 되는 엔터티와 열을 수정할 수 있게 한다는 것입니다.

`Query.from_self()`는 생성하는 SQL에 엄청난 양의 암시적 변환을 담고 있으므로, 특정 종류의 패턴을 매우 간결하게 실행할 수 있게 해 주기는 하지만, 이해하기 간단하지 않아 실제로는 이 메서드를 드물게 사용합니다.

새로운 접근 방식은 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구문을 활용하므로, ORM 내부에서 어떤 엔터티와 열을 어떤 방식으로 조정해야 하는지 추측할 필요가 없습니다. 위 예제에서 둘 다 `AliasedClass` 인스턴스인 `ua`와 `aa` 객체는, 서브쿼리가 어디에서 참조되어야 하는지, 그리고 쿼리의 특정 구성 요소에서 어떤 엔터티 열이나 관계가 고려되고 있는지에 대한 명확한 표지를 내부에 제공합니다.

SQLAlchemy 1.4는 서로 다른 테이블의 같은 이름을 가진 열을 구분하기 위해 테이블 이름이 포함된 긴 레이블을 사용할 필요가 없는 개선된 레이블 스타일도 제공합니다. 위 예제에서 `User`와 `Address` 엔터티에 겹치는 열 이름이 있더라도, 특정 레이블을 지정하지 않고 두 엔터티에서 한 번에 선택할 수 있습니다:

```python
# 1.4 / 2.0 code

subq = select(User, Address).join(User.addresses).subquery()

ua = aliased(User, subq)
aa = aliased(Address, subq)

stmt = select(ua, aa).order_by(aa.email_address)
result = session.execute(stmt)
```

위 쿼리는 `User`와 `Address`의 `.id` 열을 구분하며, `Address.id`는 `id_1`로 렌더링되고 추적됩니다.

```sql
SELECT anon_1.id AS anon_1_id, anon_1.id_1 AS anon_1_id_1,
       anon_1.user_id AS anon_1_user_id,
       anon_1.email_address AS anon_1_email_address
FROM (
  SELECT "user".id AS id, address.id AS id_1,
  address.user_id AS user_id, address.email_address AS email_address
  FROM "user" JOIN address ON "user".id = address.user_id
) AS anon_1 ORDER BY anon_1.email_address
```

[#5221](https://www.sqlalchemy.org/trac/ticket/5221)

### 대체 selectable에서 엔터티 선택하기, Query.select_entity_from()

**개요**

`Query.select_entity_from()` 메서드는 2.0에서 제거됩니다:

```python
subquery = session.query(User).filter(User.id == 5).subquery()

user = session.query(User).select_entity_from(subquery).first()
```

**2.0으로의 마이그레이션**

[쿼리 자체를 서브쿼리로 선택하기, 예: “from_self()”](#migration-20-query-from-self)에서 설명한 경우와 마찬가지로, [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체는 “서브쿼리에서 엔터티 선택”과 같은 작업을 수행할 수 있는 단일 지점을 제공합니다. [1.x style](../glossary.md#term-1.x-style)을 사용하면 다음과 같습니다:

```python
from sqlalchemy.orm import aliased

subquery = session.query(User).filter(User.name.like("%somename%")).subquery()

ua = aliased(User, subquery)

user = session.query(ua).order_by(ua.id).first()
```

[2.0 style](../glossary.md#term-2.0-style)을 사용하면 다음과 같습니다:

```python
from sqlalchemy.orm import aliased

subquery = select(User).where(User.name.like("%somename%")).subquery()

ua = aliased(User, subquery)

# note that LIMIT 1 is not automatically supplied, if needed
user = session.execute(select(ua).order_by(ua.id).limit(1)).scalars().first()
```

**논의**

여기서의 요점은 [쿼리 자체를 서브쿼리로 선택하기, 예: “from_self()”](#migration-20-query-from-self)에서 논의한 것과 기본적으로 같습니다. `Query.select_from_entity()` 메서드는 대체 selectable에서 특정 ORM 매핑 엔터티의 행을 로드하도록 쿼리에 지시하는 또 다른 방법이었으며, 이후 WHERE 절이나 ORDER BY 등 쿼리에서 그 엔터티가 사용되는 모든 곳에 ORM이 자동 별칭을 적용해야 했습니다. 이 극도로 복잡한 기능은 이런 방식으로 거의 사용되지 않습니다. `Query.from_self()`의 경우와 마찬가지로, 명시적 [`aliased()`](../orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 사용하면 사용자 관점에서나 SQLAlchemy ORM 내부가 이를 처리하는 방식 면에서나 무슨 일이 일어나는지 따라가기가 훨씬 쉽습니다.

### `in_()`/`not_in()`을 사용한 필터링이 더 이상 명시적 서브쿼리를 받지 않음

**개요**

[`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 및 [`ColumnOperators.not_in()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in")과 같은 특정 필터링 연산에서 명시적 서브쿼리를 받는 지원이 2.0에서 제거되었습니다. 다음과 같은 레거시 사용법은 경고를 발생시키며 타입 검사 시스템과 호환되지 않습니다:

```python
subq = (session.query(User.id).filter(User.name == "foo")).subquery()
q = session.query(User).filter(User.id.in_(subq))
```

**2.0으로의 마이그레이션**

2.0에서 SQLAlchemy는 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 및 [`ColumnOperators.not_in()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in")에 전달된 완전히 구성된 쿼리를 암시된 컨텍스트에 기반하여 자동으로 서브쿼리로 해석합니다:

```python
subq = select(User.id).filter(User.name == "foo")
stmt = session.execute(select(User).filter(User.id.in_(subq)))
```

**부분 마이그레이션 참고 사항**

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")를 계속 활용하는 2.0으로의 부분 마이그레이션도 새 API를 준수하도록 업데이트해야 합니다:

```python
subq = session.query(User.id).filter(User.name == "foo")
q = session.query(User).filter(User.id.in_(subq))
```

### ORM 행의 중복이 기본적으로 제거되지 않음

**개요**

`session.execute(stmt)`가 반환하는 ORM 행은 더 이상 자동으로 “중복 제거”되지 않습니다. 이는 보통 환영할 만한 변경이지만, “조인된 즉시 로딩” 로더 전략을 컬렉션과 함께 사용하는 경우는 예외입니다:

```python
# In the legacy API, many rows each have the same User primary key, but
# only one User per primary key is returned
users = session.query(User).options(joinedload(User.addresses))

# In the new API, uniquing is available but not implicitly
# enabled
result = session.execute(select(User).options(joinedload(User.addresses)))

# this actually will raise an error to let the user know that
# uniquing should be applied
rows = result.all()
```

**2.0으로 마이그레이션하기**

컬렉션의 조인된 로드를 사용할 때는 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드를 반드시 호출해야 합니다. 명시성을 유지하면서 조인된 즉시 로드 컬렉션이 중복 행을 반환하지 않도록 보장하기 위해, ORM은 실제로 이를 호출하지 않으면 오류를 발생시키는 기본 행 핸들러를 설정합니다:

```python
# 1.4 / 2.0 code

stmt = select(User).options(joinedload(User.addresses))

# statement will raise if unique() is not used, due to joinedload()
# of a collection.  in all other cases, unique() is not needed.
# By stating unique() explicitly, confusion over discrepancies between
# number of objects/ rows returned vs. "SELECT COUNT(*)" is resolved
rows = session.execute(stmt).unique().all()
```

**논의**

여기의 상황은 조금 특이합니다. SQLAlchemy가 실제로는 자동으로 완전히 수행할 수 있는 메서드를 호출하도록 요구하기 때문입니다. 메서드 호출을 요구하는 이유는 개발자가 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드의 사용에 “옵트인”하도록 하여, 단순한 행 개수가 실제 결과 집합의 레코드 개수와 충돌하지 않을 때 혼란스럽지 않게 하려는 것입니다. 이는 수년간 사용자 혼란과 버그 보고의 오랜 원인이었습니다. 다른 경우에는 기본적으로 중복 제거가 일어나지 않으므로 성능이 향상되고, 자동 중복 제거가 혼란스러운 결과를 일으키던 경우의 명확성도 향상됩니다.

조인된 즉시 로드 컬렉션을 사용할 때 [`Result.unique()`](../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")를 호출해야 하는 것이 불편하다면, 현대의 SQLAlchemy에서 [`selectinload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 전략은 대부분의 측면에서 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")보다 우수한 컬렉션 지향 즉시 로더를 제공하므로 이를 사용하는 것이 좋습니다.

### “Dynamic” 관계 로더가 “Write Only”로 대체됨

**개요**

[동적 관계 로더](../orm/large_collections.md#dynamic-relationship)에서 논의하는 `lazy="dynamic"` 관계 로더 전략은 2.0에서 레거시인 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용합니다. “dynamic” 관계는 우회 방법 없이는 asyncio와 직접 호환되지 않으며, 순회가 암시적으로 일어나는 동작이 여러 가지 있으므로 큰 컬렉션의 순회를 방지한다는 원래의 목적도 충족하지 못합니다.

`lazy="write_only"`라고 하는 새로운 로더 전략이 도입되었습니다. 이 전략은 [`WriteOnlyCollection`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection") 컬렉션 클래스를 통해 “암시적 순회가 없는” 매우 엄격한 API를 제공하고, 2.0 스타일 문 실행과도 통합되어 asyncio를 지원하며 새로운 [ORM 활성화 대량 DML](whatsnew_20.md#change-8360) 기능 집합과 직접 통합됩니다.

동시에 `lazy="dynamic"`은 버전 2.0에서 **완전히 지원되는** 상태로 유지됩니다. 애플리케이션은 완전히 2.0 시리즈로 옮겨 갈 때까지 이 특정 패턴의 마이그레이션을 미룰 수 있습니다.

**2.0으로의 마이그레이션**

새로운 “쓰기 전용” 기능은 SQLAlchemy 2.0에서만 사용할 수 있으며 1.4에는 포함되지 않습니다. 동시에 `lazy="dynamic"` 로더 전략은 버전 2.0에서 완전히 지원되는 상태로 유지되며, 새로운 pep-484 및 어노테이션 매핑 지원까지 포함합니다.

따라서 “dynamic”에서 마이그레이션하는 최선의 전략은 **애플리케이션이 완전히 2.0에서 실행될 때까지 기다린** 다음, “dynamic” 전략이 사용하는 컬렉션 타입인 [`AppenderQuery`](../orm/large_collections.md#sqlalchemy.orm.AppenderQuery "sqlalchemy.orm.AppenderQuery")에서 “write_only” 전략이 사용하는 컬렉션 타입인 [`WriteOnlyCollection`](../orm/large_collections.md#sqlalchemy.orm.WriteOnlyCollection "sqlalchemy.orm.WriteOnlyCollection")으로 직접 마이그레이션하는 것입니다.

하지만 1.4에서 `lazy="dynamic"`을 더 “2.0” 스타일로 사용할 수 있는 몇 가지 기법이 있습니다. 특정 관계를 기준으로 하는 2.0 스타일 쿼리를 달성하는 방법은 두 가지입니다.

- 기존 `lazy="dynamic"` 관계에서 [`Query.statement`](../orm/queryguide/query.md#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement") 어트리뷰트를 활용합니다. 다음과 같이 dynamic 로더와 함께 [`Session.scalars()`](../orm/session_api.md#sqlalchemy.orm.Session.scalars "sqlalchemy.orm.Session.scalars")와 같은 메서드를 바로 사용할 수 있습니다:

  ```python
  class User(Base):
      __tablename__ = "user"

      posts = relationship(Post, lazy="dynamic")

  jack = session.get(User, 5)

  # filter Jack's blog posts
  posts = session.scalars(jack.posts.statement.where(Post.headline == "this is a post"))
  ```
- [`with_parent()`](../orm/queryguide/api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent") 함수를 사용하여 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구문을 직접 구성합니다:

  ```python
  from sqlalchemy.orm import with_parent

  jack = session.get(User, 5)

  posts = session.scalars(
      select(Post)
      .where(with_parent(jack, User.posts))
      .where(Post.headline == "this is a post")
  )
  ```

**논의**

원래의 아이디어는 [`with_parent()`](../orm/queryguide/api.md#sqlalchemy.orm.with_parent "sqlalchemy.orm.with_parent") 함수로 충분하다는 것이었습니다. 하지만 관계 자체의 특수 어트리뷰트를 계속 활용하는 것은 여전히 매력적이며, 여기서도 2.0 스타일 구문이 동작하게 만들지 못할 이유가 없습니다.

새로운 “write_only” 로더 전략은 암시적 순회나 항목 접근을 지원하지 않는 새로운 종류의 컬렉션을 제공합니다. 대신 컬렉션의 내용을 읽을 때는 적절한 SELECT 문을 구성하는 데 도움을 주는 `.select()` 메서드를 호출합니다. 이 컬렉션에는 컬렉션의 항목에 대해 대량 DML 문을 내보내는 데 사용할 수 있는 `.insert()`, `.update()`, `.delete()` 메서드도 포함됩니다. “dynamic” 기능과 비슷한 방식으로, 작업 단위 과정을 사용하여 개별 멤버의 추가나 제거를 대기열에 넣는 `.add()`, `.add_all()`, `.remove()` 메서드도 있습니다. 새 기능에 대한 소개는 [새로운 “쓰기 전용” 관계 전략이 “dynamic”을 대체함](whatsnew_20.md#change-7123)에 있습니다.

더 보기

[새로운 “쓰기 전용” 관계 전략이 “dynamic”을 대체함](whatsnew_20.md#change-7123)

[쓰기 전용 관계](../orm/large_collections.md#write-only-relationship)

### Session에서 자동 커밋 모드가 제거되고 자동 시작 지원이 추가됨

**개요**

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 더 이상 “자동 커밋” 모드, 즉 다음 패턴을 지원하지 않습니다:

```python
from sqlalchemy.orm import Session

sess = Session(engine, autocommit=True)

# no transaction begun, but emits SQL, won't be supported
obj = sess.query(Class).first()

# session flushes in a transaction that it begins and
# commits, won't be supported
sess.flush()
```

**2.0으로의 마이그레이션**

[`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 “자동 커밋” 모드로 사용하는 주된 이유는 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 사용할 수 있게 하여, 프레임워크 통합과 이벤트 훅이 이 이벤트가 일어나는 시점을 제어할 수 있게 하기 위한 것입니다. 1.4에서 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이제 이 문제를 해결하는 [자동 시작 동작](migration_14.md#change-5074)을 갖추고 있으며, 이제 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 호출할 수 있습니다:

```python
from sqlalchemy.orm import Session

sess = Session(engine)

sess.begin()  # begin explicitly; if not called, will autobegin
# when database access is needed

sess.add(obj)

sess.commit()
```

**논의**

“자동 커밋” 모드는 SQLAlchemy의 첫 버전들에서 남겨진 또 하나의 유물입니다. 이 플래그는 주로 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")의 명시적 사용을 허용하는 것을 지원하고(이는 이제 1.4에서 해결됨), “하위 트랜잭션”의 사용을 허용하기 위해 유지되어 왔으며, 하위 트랜잭션도 2.0에서 제거됩니다.

### 세션 “하위 트랜잭션” 동작 제거

**개요**

autocommit 모드와 함께 자주 사용되던 “서브트랜잭션(subtransaction)” 패턴도 1.4에서 사용 중단되었습니다. 이 패턴은 트랜잭션이 이미 시작된 상태에서도 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 메서드를 사용할 수 있게 하여 “서브트랜잭션”이라는 구성 요소를 만들었는데, 이는 본질적으로 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드가 실제로 커밋하지 못하도록 막는 블록이었습니다.

**2.0으로의 마이그레이션**

이 패턴을 사용하는 애플리케이션에 하위 호환성을 제공하려면 다음 컨텍스트 관리자나 데코레이터를 기반으로 한 유사한 구현을 사용할 수 있습니다:

```python
import contextlib

@contextlib.contextmanager
def transaction(session):
    if not session.in_transaction():
        with session.begin():
            yield
    else:
        yield
```

위의 컨텍스트 관리자는 다음 예제와 같이 “서브트랜잭션” 플래그가 동작하던 것과 같은 방식으로 사용할 수 있습니다:

```python
# method_a starts a transaction and calls method_b
def method_a(session):
    with transaction(session):
        method_b(session)

# method_b also starts a transaction, but when
# called from method_a participates in the ongoing
# transaction.
def method_b(session):
    with transaction(session):
        session.add(SomeObject("bat", "lala"))

Session = sessionmaker(engine)

# create a Session and call method_a
with Session() as session:
    method_a(session)
```

권장되는 관용적 패턴과 비교하면, begin 블록은 가장 바깥쪽 수준에 있어야 합니다. 이렇게 하면 개별 함수나 메서드가 트랜잭션 경계 설정의 세부 사항을 신경 쓸 필요가 없어집니다:

```python
def method_a(session):
    method_b(session)

def method_b(session):
    session.add(SomeObject("bat", "lala"))

Session = sessionmaker(engine)

# create a Session and call method_a
with Session() as session:
    with session.begin():
        method_a(session)
```

**논의**

이 패턴은 실제 애플리케이션에서 혼란을 일으키는 것으로 나타났으며, 애플리케이션은 최상위 수준의 데이터베이스 작업이 하나의 begin/commit 쌍으로 수행되도록 하는 것이 바람직합니다.

## 2.0 마이그레이션 - ORM 확장 및 레시피 변경 사항

### Dogpile 캐시 레시피와 수평 샤딩에서 새로운 Session API 사용

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 레거시가 됨에 따라, 이전에 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 서브클래싱에 의존하던 이 두 레시피는 이제 [`SessionEvents.do_orm_execute()`](../orm/events.md#sqlalchemy.orm.SessionEvents.do_orm_execute "sqlalchemy.orm.SessionEvents.do_orm_execute") 훅을 사용합니다. 예제는 [문 다시 실행하기](../orm/session_events.md#do-orm-execute-re-executing) 섹션을 참조하십시오.

### 내장 캐싱으로 대체된 Baked Query 확장

baked query 확장은 내장 캐싱 시스템으로 대체되었으며 ORM 내부에서 더 이상 사용되지 않습니다.

새로운 캐싱 시스템에 대한 전체 배경은 [SQL 컴파일 캐싱](../core/connections.md#sql-caching)을 참조하십시오.

## Asyncio 지원

SQLAlchemy 1.4에는 Core와 ORM 모두에 대한 asyncio 지원이 포함되어 있습니다. 새 API는 위에서 언급한 “future” 패턴만을 사용합니다. 배경은 [Core 및 ORM의 비동기 IO 지원](migration_14.md#change-3414)를 참조하십시오.
