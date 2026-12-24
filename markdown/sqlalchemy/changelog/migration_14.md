<!-- 원문: https://docs.sqlalchemy.org/en/21/changelog/migration_14.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# SQLAlchemy 1.4의 새로운 기능

이 문서에 관하여

이 문서는 SQLAlchemy 버전 1.3과 SQLAlchemy 버전 1.4 사이의 변경 사항을 설명합니다.

버전 1.4는 다른 SQLAlchemy 릴리스와 초점이 다릅니다. 여러 면에서, 현재 SQLAlchemy 릴리스 2.0에 계획된 더 극적인 일련의 API 변경을 위한 잠재적 마이그레이션 지점 역할을 하려고 하기 때문입니다. SQLAlchemy 2.0의 초점은 오랫동안 권장되지 않아 온 많은 사용 패턴을 제거하고 SQLAlchemy의 가장 좋은 아이디어를 일급 API 기능으로 주류화하는, 현대화되고 간소화된 API입니다. 목표는 API 사용 방법의 모호성을 훨씬 줄이고, 내부를 복잡하게 만들고 성능을 저해하는 일련의 암묵적 동작과 거의 사용되지 않는 API 플래그를 제거하는 것입니다.

SQLAlchemy 2.0의 현재 상태는 [SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)을 참고하세요.

## 주요 API 변경 사항 및 기능 - 일반

### Python 3.6이 최소 Python 3 버전이며 Python 2.7은 계속 지원됨

Python 3.5가 2020년 9월에 EOL에 도달함에 따라, SQLAlchemy 1.4는 이제 최소 Python 3 버전을 3.6으로 정합니다. Python 2.7은 여전히 지원되지만, SQLAlchemy 1.4 시리즈가 Python 2를 지원하는 마지막 시리즈가 될 것입니다.

### ORM Query가 내부적으로 select, update, delete와 통합되고 2.0 스타일 실행을 사용할 수 있음

버전 2.0, 그리고 본질적으로 1.4에서도 SQLAlchemy의 가장 큰 개념적 변화는 Core의 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 ORM의 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 사이의 큰 분리가 제거되었다는 것입니다. 또한 [`Query.update()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.update "sqlalchemy.orm.Query.update") 및 [`Query.delete()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.delete "sqlalchemy.orm.Query.delete") 메서드가 [`Update`](../core/dml.md#sqlalchemy.sql.expression.Update "sqlalchemy.sql.expression.Update") 및 [`Delete`](../core/dml.md#sqlalchemy.sql.expression.Delete "sqlalchemy.sql.expression.Delete")와 관련되는 방식에서의 분리도 제거되었습니다.

[`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 경우, 이 두 객체는 여러 버전에 걸쳐 비슷하고 대체로 겹치는 API를 가졌고 서로 간에 전환할 수 있는 능력도 일부 있었지만, 사용 패턴과 동작은 매우 달랐습니다. 역사적 배경을 보면, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 ORM 객체를 쿼리하는 방식의 핵심이었던 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 단점을 극복하기 위해 도입되었습니다. 당시 ORM 객체는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터만을 기준으로 쿼리해야 했습니다. 하지만 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에는 객체를 로드하기 위한 단순한 인터페이스만 있었고, 많은 주요 릴리스를 거치고 나서야 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체가 가진 유연성의 대부분을 갖추게 되었습니다. 이는 두 객체가 매우 비슷해졌으면서도 여전히 대체로 서로 호환되지 않는다는 지속적인 어색함으로 이어졌습니다.

버전 1.4에서는 모든 Core 및 ORM SELECT 문이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에서 직접 렌더링됩니다. [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용하면 문 호출 시점에 그 상태를 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")로 복사하고, 이어서 [2.0 style](../glossary.md#term-2.0-style) 실행을 사용하여 내부적으로 호출합니다. 앞으로 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 레거시 전용이 되며, 애플리케이션은 Core 구성 요소를 ORM 엔티티에 자유롭게 사용할 수 있는 [2.0 style](../glossary.md#term-2.0-style) 실행으로 이동하도록 권장됩니다:

```python
with Session(engine, future=True) as sess:
    stmt = (
        select(User)
        .where(User.name == "sandy")
        .join(User.addresses)
        .where(Address.email_address.like("%gmail%"))
    )

    result = sess.execute(stmt)

    for user in result.scalars():
        print(user)
```

위 예제에서 주목할 점은 다음과 같습니다.

- [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 및 [`sessionmaker`](../orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker") 객체는 이제 완전한 컨텍스트 관리자(즉 `with:` 문) 기능을 제공합니다. 예제는 개정된 문서 [Session 열고 닫기](../orm/session_basics.md#session-getting)을 참고하세요.
- 1.4 시리즈에서 모든 [2.0 style](../glossary.md#term-2.0-style) ORM 호출은 [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그가 `True`로 설정된 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용합니다. 이 플래그는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 2.0 스타일 동작을 가져야 함을 나타내며, 여기에는 [`execute`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")에서 ORM 쿼리를 호출할 수 있다는 점과 트랜잭션 기능의 일부 변경이 포함됩니다. 버전 2.0에서 이 플래그는 항상 `True`입니다.
- [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 더 이상 열 절을 대괄호로 감쌀 필요가 없습니다. 이 개선의 배경은 [select(), case()가 이제 위치 표현식을 받음](#change-5284)를 참고하세요.
- [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") / [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 메서드처럼 동작하고 (Core와 ORM 사이의 분리를 깨지 않으면서!) ORM 관계 어트리뷰트까지 수용하는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드가 있습니다. 배경은 [select().join()과 outerjoin()은 서브쿼리를 생성하는 대신 현재 쿼리에 JOIN 조건을 추가함](#change-select-join)을 참고하세요.
- ORM 엔티티를 다루며 ORM 결과를 반환할 것으로 예상되는 문은 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 호출합니다. 입문 설명은 [쿼리하기](../orm/session_basics.md#session-querying-20)을 참고하세요. 다음 참고 사항인 [ORM Session.execute()는 모든 경우에 “future” 스타일 Result 집합을 사용함](#change-session-execute-result)도 참고하세요.
- 일반 리스트가 아니라 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체가 반환됩니다. 이 객체는 그 자체로 이전 `ResultProxy` 객체의 훨씬 정교한 버전이며, 이제 Core와 ORM 결과 모두에 사용됩니다. 이에 대한 정보는 [새로운 Result 객체](#change-result-14-core), [RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](#change-4710-core), [Query가 반환하는 “KeyedTuple” 객체가 Row로 교체됨](#change-4710-orm)을 참고하세요.

SQLAlchemy 문서 전반에 걸쳐 [1.x style](../glossary.md#term-1.x-style) 및 [2.0 style](../glossary.md#term-2.0-style) 실행에 대한 언급이 많이 나옵니다. 이는 두 쿼리 스타일을 구별하고 앞으로 사용할 새로운 호출 스타일을 미리 문서화하려는 것입니다. SQLAlchemy 2.0에서 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 레거시 구성 요소로 남을 수 있지만, 더 이상 대부분의 문서에서 다루어지지 않습니다.

“대량 업데이트 및 삭제”에도 비슷한 조정이 이루어져 Core [`update()`](../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 및 [`delete()`](../core/dml.md#sqlalchemy.sql.expression.delete "sqlalchemy.sql.expression.delete")를 대량 작업에 사용할 수 있습니다. 다음과 같은 대량 업데이트는:

```python
session.query(User).filter(User.name == "sandy").update(
    {"password": "foobar"}, synchronize_session="fetch"
)
```

이제 [2.0 style](../glossary.md#term-2.0-style)로 다음과 같이 수행할 수 있습니다(실제로 위 코드는 내부적으로 이 방식으로 실행됩니다):

```python
with Session(engine, future=True) as sess:
    stmt = (
        update(User)
        .where(User.name == "sandy")
        .values(password="foobar")
        .execution_options(synchronize_session="fetch")
    )

    sess.execute(stmt)
```

ORM 관련 옵션을 전달하기 위해 [`Executable.execution_options()`](../core/selectable.md#sqlalchemy.sql.expression.Executable.execution_options "sqlalchemy.sql.expression.Executable.execution_options") 메서드를 사용하는 점에 유의하세요. “실행 옵션”의 사용은 이제 Core와 ORM 모두에서 훨씬 더 널리 쓰이며, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 많은 ORM 관련 메서드가 이제 실행 옵션으로 구현되어 있습니다(몇 가지 예는 [`Query.execution_options()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options")를 참고하세요).

더 보기

[SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)

[#5159](https://www.sqlalchemy.org/trac/ticket/5159)

### ORM `Session.execute()`는 모든 경우에 “future” 스타일 `Result` 집합을 사용함

[RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](#change-4710-core)에 언급된 대로, [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 및 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 매개변수가 `True`로 설정된 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 함께 사용할 때 이제 “네임드 튜플” 동작을 제공합니다. 특히 이 “네임드 튜플” 행에는 동작 변경이 포함되는데, 다음과 같이 `in`을 사용하는 Python 포함 여부 표현식의 경우입니다:

```python
>>> engine = create_engine("...", future=True)
>>> conn = engine.connect()
>>> row = conn.execute.first()
>>> "name" in row
True
```

위 포함 여부 검사는 **키 포함 여부**가 아니라 **값 포함 여부**를 사용합니다. `True`를 반환하려면 `row`에 “name”이라는 **값**이 있어야 합니다.

SQLAlchemy 1.4에서 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 매개변수가 `False`로 설정된 경우, 이전 SQLAlchemy 버전의 부분적 네임드 튜플 동작을 제공하는 레거시 스타일 `LegacyRow` 객체가 반환되며, 포함 여부 검사는 계속 키 포함 여부를 사용합니다. `"name" in row`는 행에 “name”이라는 값이 아니라 “name”이라는 이름의 **열**이 있으면 True를 반환합니다.

[`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")를 사용하면 완전한 네임드 튜플 스타일이 **무조건** 활성화됩니다. 즉 `"name" in row`는 키 포함 여부가 **아니라** **값 포함 여부**를 검사에 사용합니다. 이는 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")가 이제 ORM 결과도 수용하는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환한다는 점에 맞춘 것입니다. ORM 결과에서는 [`Query.all()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.all "sqlalchemy.orm.Query.all")이 반환하는 것과 같은 레거시 ORM 결과 행조차 값 포함 여부를 사용합니다.

이는 SQLAlchemy 1.3에서 1.4로의 동작 변경입니다. 키 포함 여부를 사용하는 컬렉션을 계속 받으려면 [`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") 메서드를 사용하여 행을 딕셔너리로 반환하는 [`MappingResult`](../core/connections.md#sqlalchemy.engine.MappingResult "sqlalchemy.engine.MappingResult")를 받으세요:

```python
for dict_row in session.execute(text("select id from table")).mappings():
    assert "id" in dict_row
```

### Core와 ORM의 모든 DQL, DML 문에 투명한 SQL 컴파일 캐싱 추가

단일 SQLAlchemy 버전에 반영된 것 중 가장 광범위한 변경의 하나로, Core의 기반부터 ORM에 이르기까지 모든 쿼리 시스템을 여러 달에 걸쳐 재구성하고 리팩터링했습니다. 이제 사용자가 구성한 문에서 SQL 문자열과 관련 문 메타데이터를 생성하는 데 필요한 Python 연산의 대부분을 메모리에 캐시할 수 있어, 동일한 문 구성 요소를 이후에 호출할 때 CPU 자원을 35~60% 적게 사용합니다.

이 캐싱은 SQL 문자열의 구성을 넘어 SQL 구성 요소를 결과 집합에 연결하는 결과 가져오기 구조의 구성까지 포함합니다. ORM에서는 ORM 지원 어트리뷰트 로더, 관계 즉시 로더 및 기타 옵션, 그리고 ORM 쿼리가 결과 집합에서 ORM 객체를 실행하고 구성하려 할 때마다 구축해야 하는 객체 생성 루틴의 수용도 포함합니다.

이 기능의 전반적인 개념을 소개하기 위해, 매우 간단한 쿼리를 “n”번 호출하는 [성능](../orm/examples.md#examples-performance) 모음의 다음 코드를 살펴보겠습니다. n의 기본값은 10000입니다. 이 쿼리는 단일 행만 반환하는데, 줄이려는 오버헤드가 **다수의 작은 쿼리**의 오버헤드이기 때문입니다. 많은 행을 반환하는 쿼리에서는 최적화 효과가 그만큼 크지 않습니다:

```python
session = Session(bind=engine)
for id_ in random.sample(ids, n):
    result = session.query(Customer).filter(Customer.id == id_).one()
```

Linux를 실행하는 Dell XPS13에서 SQLAlchemy 1.3 릴리스로 이 예제를 실행하면 다음과 같이 완료됩니다.

```text
test_orm_query : (10000 iterations); total time 3.440652 sec
```

1.4에서는 위 코드가 수정 없이 다음과 같이 완료됩니다.

```text
test_orm_query : (10000 iterations); total time 2.367934 sec
```

이 첫 번째 테스트는 캐싱을 사용할 때 일반 ORM 쿼리가 많은 반복에 걸쳐 **30% 더 빠른** 범위로 실행될 수 있음을 나타냅니다.

이 기능의 두 번째 변형은 쿼리 자체의 구성을 지연하기 위해 Python 람다를 선택적으로 사용하는 것입니다. 이는 버전 1.0.0에서 도입된 “Baked Query” 확장이 사용하는 접근 방식의 더 정교한 변형입니다. “lambda” 기능은 baked 쿼리와 매우 비슷한 스타일로 사용할 수 있지만, 모든 SQL 구성 요소에 대해 필요할 때 바로(ad-hoc) 사용할 수 있다는 점이 다릅니다. 또한 호출할 때마다 바뀌는 바인딩된 리터럴 값을 찾기 위해 람다의 각 호출을 검사하는 능력과, 매번 다른 엔티티나 열에서 쿼리하는 것과 같은 다른 구성 요소의 변경을 검사하는 능력도 포함하면서, 매번 실제 코드를 실행할 필요는 여전히 없습니다.

이 API를 사용하는 방법은 다음과 같습니다:

```python
session = Session(bind=engine)
for id_ in random.sample(ids, n):
    stmt = lambda_stmt(lambda: future_select(Customer))
    stmt += lambda s: s.where(Customer.id == id_)
    session.execute(stmt).scalar_one()
```

위 코드는 다음과 같이 완료됩니다.

```text
test_orm_query_newstyle_w_lambdas : (10000 iterations); total time 1.247092 sec
```

이 테스트는 새로운 “select()” 스타일의 ORM 쿼리를, 전체 구성을 캐시하는 완전한 “baked” 스타일 호출과 함께 사용하면 많은 반복에 걸쳐 **60% 더 빠른** 범위로 실행될 수 있음을 나타냅니다. 이는 이제 네이티브 캐싱 시스템으로 대체된 baked 쿼리 시스템과 거의 같은 성능을 제공합니다.

새 시스템은 기존 [`Connection.execution_options.compiled_cache`](../core/connections.md#sqlalchemy.engine.Connection.execution_options.params.compiled_cache "sqlalchemy.engine.Connection.execution_options") 실행 옵션을 활용하고, [`Engine.query_cache_size`](../core/connections.md#sqlalchemy.engine.Engine.params.query_cache_size "sqlalchemy.engine.Engine") 매개변수로 구성되는 캐시를 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 직접 추가합니다.

1.4 전반의 API 및 동작 변경 중 상당 부분은 이 새 기능을 지원하기 위해 이루어졌습니다.

더 보기

[SQL 컴파일 캐싱](../core/connections.md#sql-caching)

[#4639](https://www.sqlalchemy.org/trac/ticket/4639)
[#5380](https://www.sqlalchemy.org/trac/ticket/5380)
[#4645](https://www.sqlalchemy.org/trac/ticket/4645)
[#4808](https://www.sqlalchemy.org/trac/ticket/4808)
[#5004](https://www.sqlalchemy.org/trac/ticket/5004)

### Declarative가 새 기능과 함께 ORM에 통합됨

10년 가까이 인기를 끌어 온 `sqlalchemy.ext.declarative` 패키지가 이제 `sqlalchemy.orm` 네임스페이스에 통합되었습니다. 단, 선언적 “확장” 클래스는 Declarative 확장으로 남아 있습니다.

`sqlalchemy.orm`에 추가된 새 클래스는 다음과 같습니다.

- [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") - “선언적 기반” 클래스의 역할을 대체하는 새 클래스로, [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 호출 안에서 문자열 이름으로 참조할 수 있는 매핑된 클래스의 레지스트리 역할을 하며, 특정 클래스가 어떤 스타일로 매핑되었는지에 구애받지 않습니다.
- [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") - 선언적 시스템의 전체 기간에 걸쳐 사용되어 온 것과 같은 선언적 기반 클래스이지만, 이제 내부적으로 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체를 참조하며, [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")에서 직접 호출할 수 있는 [`registry.generate_base()`](../orm/mapping_api.md#sqlalchemy.orm.registry.generate_base "sqlalchemy.orm.registry.generate_base") 메서드로 구현됩니다. [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 함수가 이 레지스트리를 자동으로 생성하므로 기존 코드에는 영향이 없습니다. `sqlalchemy.ext.declarative.declarative_base` 이름은 여전히 존재하며, [2.0 사용 중단 모드](#deprecation-20-mode)가 활성화되면 2.0 사용 중단 경고를 내보냅니다.
- [`declared_attr()`](../orm/mapping_api.md#sqlalchemy.orm.declared_attr "sqlalchemy.orm.declared_attr") - 같은 “declared attr” 함수 호출이 이제 `sqlalchemy.orm`의 일부입니다. `sqlalchemy.ext.declarative.declared_attr` 이름은 여전히 존재하며, [2.0 사용 중단 모드](#deprecation-20-mode)가 활성화되면 2.0 사용 중단 경고를 내보냅니다.
- `sqlalchemy.orm`으로 이동한 다른 이름으로는 [`has_inherited_table()`](../orm/mapping_api.md#sqlalchemy.orm.has_inherited_table "sqlalchemy.orm.has_inherited_table"), [`synonym_for()`](../orm/mapping_api.md#sqlalchemy.orm.synonym_for "sqlalchemy.orm.synonym_for"), `DeclarativeMeta`, [`as_declarative()`](../orm/mapping_api.md#sqlalchemy.orm.as_declarative "sqlalchemy.orm.as_declarative")가 있습니다.

또한 `instrument_declarative()` 함수는 사용 중단되었으며 [`registry.map_declaratively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_declaratively "sqlalchemy.orm.registry.map_declaratively")로 대체되었습니다. [`ConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.ConcreteBase "sqlalchemy.ext.declarative.ConcreteBase"), [`AbstractConcreteBase`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.AbstractConcreteBase "sqlalchemy.ext.declarative.AbstractConcreteBase"), [`DeferredReflection`](../orm/extensions/declarative/index.md#sqlalchemy.ext.declarative.DeferredReflection "sqlalchemy.ext.declarative.DeferredReflection") 클래스는 [Declarative 확장](../orm/extensions/declarative/index.md#declarative-toplevel) 패키지의 확장으로 남아 있습니다.

매핑 스타일은 이제 모두 [`registry`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry") 객체에서 확장되도록 정리되었으며, 다음 범주로 나뉩니다.

- **[선언적 매핑](../orm/mapping_styles.md#orm-declarative-mapping)**
    - **메타클래스가 있는 [`declarative_base()`](../orm/mapping_api.md#sqlalchemy.orm.declarative_base "sqlalchemy.orm.declarative_base") 기반 클래스 사용**
        - [mapped_column()을 사용하는 선언적 테이블](../orm/declarative_tables.md#orm-declarative-table)
        - [명령형 테이블(일명 “하이브리드 테이블”)](../orm/declarative_tables.md#orm-imperative-table-configuration)
    - **[`registry.mapped()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 선언적 데코레이터 사용**
        - 선언적 테이블
        - **명령형 테이블(하이브리드)**
            - [기존 데이터클래스에 ORM 매핑 적용하기 (레거시 데이터클래스 사용법)](../orm/dataclasses.md#orm-declarative-dataclasses)
- **[명령형(일명 “고전적” 매핑)](../orm/mapping_styles.md#orm-imperative-mapping)**
    - **[`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 사용**
        - [명령형 매핑으로 기존 데이터클래스 매핑하기](../orm/dataclasses.md#orm-imperative-dataclasses)

기존의 고전적 매핑 함수 `sqlalchemy.orm.mapper()`는 남아 있지만, `sqlalchemy.orm.mapper()`를 직접 호출하는 것은 사용 중단되었습니다. 이제 새로운 [`registry.map_imperatively()`](../orm/mapping_api.md#sqlalchemy.orm.registry.map_imperatively "sqlalchemy.orm.registry.map_imperatively") 메서드가 요청을 [`sqlalchemy.orm.registry()`](../orm/mapping_api.md#sqlalchemy.orm.registry "sqlalchemy.orm.registry")를 통해 라우팅하여 다른 선언적 매핑과 모호함 없이 통합됩니다.

새로운 접근 방식은 매핑 과정이 일어나기 전에 반드시 클래스에 대해 이루어져야 하는 서드파티 클래스 계측 시스템과 상호 운용됩니다. 선언적 기반 클래스 대신 데코레이터를 통해 선언적 매핑이 작동할 수 있으므로, [dataclasses](https://docs.python.org/3/library/dataclasses.html)와 [attrs](https://pypi.org/project/attrs/) 같은 패키지를 고전적 매핑뿐 아니라 선언적 매핑에도 사용할 수 있습니다.

Declarative 문서는 이제 ORM 매퍼 구성 문서에 완전히 통합되었으며, 모든 매핑 스타일의 예제가 한곳에 정리되어 있습니다. 새로 재구성된 문서의 시작은 [ORM 매핑된 클래스 개요](../orm/mapping_styles.md#orm-mapping-classes-toplevel) 절을 참고하세요.

더 보기

[ORM 매핑된 클래스 개요](../orm/mapping_styles.md#orm-mapping-classes-toplevel)

[선언적, 명령형 매핑에서 Python Dataclasses, attrs 지원](#change-5027)

[#5508](https://www.sqlalchemy.org/trac/ticket/5508)

### 선언적, 명령형 매핑에서 Python Dataclasses, attrs 지원

[Declarative가 새 기능과 함께 ORM에 통합됨](#change-5508)에서 도입된 새로운 선언적 데코레이터 스타일과 함께, [`Mapper`](../orm/mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")는 이제 Python `dataclasses` 모듈을 명시적으로 인식합니다. 이 방식으로 구성된 어트리뷰트를 알아보고, 이전처럼 건너뛰지 않고 매핑을 진행합니다. `attrs` 모듈의 경우 `attrs`가 이미 클래스에서 자체 어트리뷰트를 제거하므로 SQLAlchemy 고전적 매핑과 이미 호환되었습니다. [`registry.mapped()`](../orm/mapping_api.md#sqlalchemy.orm.registry.mapped "sqlalchemy.orm.registry.mapped") 데코레이터가 추가되면서 두 어트리뷰트 시스템 모두 이제 Declarative 매핑과도 상호 운용할 수 있습니다.

더 보기

[기존 데이터클래스에 ORM 매핑 적용하기 (레거시 데이터클래스 사용법)](../orm/dataclasses.md#orm-declarative-dataclasses)

[명령형 매핑으로 기존 데이터클래스 매핑하기](../orm/dataclasses.md#orm-imperative-dataclasses)

[#5027](https://www.sqlalchemy.org/trac/ticket/5027)

### Core 및 ORM의 비동기 IO 지원

SQLAlchemy는 이제 완전히 새로운 asyncio 프런트엔드 인터페이스를 사용하여 Python `asyncio` 호환 데이터베이스 드라이버를 지원합니다. Core에서는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 대해, ORM에서는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대해 이 인터페이스를 제공하며, [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 및 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 객체를 사용합니다.

참고

새로운 asyncio 기능은 SQLAlchemy 1.4의 초기 릴리스에서 **알파 수준**으로 간주해야 합니다. 이전에는 낯설었던 몇 가지 프로그래밍 기법을 사용하는 매우 새로운 기능입니다.

지원되는 최초의 데이터베이스 API는 PostgreSQL용 asyncio 드라이버 [asyncpg](../dialects/postgresql.md#dialect-postgresql-asyncpg)입니다.

SQLAlchemy의 내부 기능은 [greenlet](https://greenlet.readthedocs.io/en/latest/) 라이브러리를 활용하여 완전히 통합됩니다. 이 라이브러리로 SQLAlchemy 내부의 실행 흐름을 조정하여, asyncio `await` 키워드를 데이터베이스 드라이버에서 `async` 메서드를 제공하는 최종 사용자 API까지 바깥쪽으로 전파합니다. 이 접근 방식을 통해 asyncpg 드라이버는 SQLAlchemy 자체 테스트 스위트에서 완전히 작동하며, 대부분의 psycopg2 기능과 호환됩니다. 이 접근 방식은 greenlet 프로젝트 개발자들이 검토하고 개선해 주었으며, SQLAlchemy는 이에 감사드립니다.

greenlet은 좋은 것입니다

[greenlet](https://greenlet.readthedocs.io/en/latest/) 라이브러리를 그 위에 구축된 `gevent`나 `eventlet` 같은 이벤트 기반 IO 라이브러리와 혼동하지 마세요. SQLAlchemy와 함께 이러한 라이브러리를 사용하는 일은 흔하지만, SQLAlchemy의 asyncio 통합은 이러한 이벤트 기반 시스템을 어떤 식으로도 사용하지 **않습니다**. asyncio API는 추가 스레드나 이벤트 시스템을 사용하지 않고 사용자가 제공한 이벤트 루프, 일반적으로 Python 자체의 asyncio 이벤트 루프와 통합됩니다. 이 접근 방식은 `await` 호출마다 단일 greenlet 컨텍스트 전환을 수반하며, 이를 가능하게 하는 확장은 20줄 미만의 코드입니다.

사용자용 `async` API 자체는 [`AsyncEngine.connect()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine.connect "sqlalchemy.ext.asyncio.AsyncEngine.connect") 및 [`AsyncConnection.execute()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.execute "sqlalchemy.ext.asyncio.AsyncConnection.execute") 같은 IO 지향 메서드에 중점을 둡니다. 새로운 Core 구성 요소는 엄격하게 [2.0 style](../glossary.md#term-2.0-style) 사용만 지원합니다. 즉 모든 문은 연결 객체, 이 경우에는 [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")이 주어진 상태에서 호출해야 합니다.

ORM에서는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소를 [`AsyncSession.execute()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.execute "sqlalchemy.ext.asyncio.AsyncSession.execute")와 함께 사용하는 [2.0 style](../glossary.md#term-2.0-style) 쿼리 실행이 지원됩니다. 레거시 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 자체는 [`AsyncSession`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 클래스에서 지원되지 않습니다.

관련 어트리뷰트의 지연 로딩이나 만료된 어트리뷰트의 만료 해제 같은 ORM 기능은 Python `getattr()` 연산의 범위 안에서 암묵적으로 실행되는 IO 작업을 나타내므로, 전통적인 asyncio 프로그래밍 모델에서는 정의상 허용되지 않습니다. 이를 극복하려면 **전통적인** asyncio 애플리케이션은 이러한 로드가 필요하지 않도록 [즉시 로딩](../orm/queryguide/relationships.md#loading-toplevel) 기법을 적절히 활용하고 [커밋 시 만료](../orm/session_basics.md#session-committing) 같은 기능의 사용을 포기해야 합니다.

전통에서 **벗어나기로 선택한** asyncio 애플리케이션 개발자를 위해, 새 API는 **엄격하게 선택적인 기능**을 제공합니다. 이러한 ORM 기능을 활용하려는 애플리케이션은 데이터베이스 관련 코드를 함수로 정리한 다음 [`AsyncSession.run_sync()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.run_sync "sqlalchemy.ext.asyncio.AsyncSession.run_sync") 메서드를 사용하여 greenlet 안에서 실행할 수 있습니다. 시연은 [Asyncio 통합](../orm/examples.md#examples-asyncio)의 `greenlet_orm.py` 예제를 참고하세요.

비동기 커서에 대한 지원도 새 메서드 [`AsyncConnection.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.stream "sqlalchemy.ext.asyncio.AsyncConnection.stream") 및 [`AsyncSession.stream()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession.stream "sqlalchemy.ext.asyncio.AsyncSession.stream")을 통해 제공됩니다. 이 메서드들은 새로운 [`AsyncResult`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult "sqlalchemy.ext.asyncio.AsyncResult") 객체를 지원하며, 이 객체는 [`AsyncResult.all()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.all "sqlalchemy.ext.asyncio.AsyncResult.all") 및 [`AsyncResult.fetchmany()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncResult.fetchmany "sqlalchemy.ext.asyncio.AsyncResult.fetchmany") 같은 일반적인 메서드의 어웨이터블 버전을 제공합니다. Core와 ORM 모두 이 기능과 통합되어 있으며, 이는 기존 SQLAlchemy의 “서버 측 커서” 사용에 해당합니다.

더 보기

[비동기 I/O(asyncio)](../orm/extensions/asyncio.md#asyncio-toplevel)

[Asyncio 통합](../orm/examples.md#examples-asyncio)

[#3414](https://www.sqlalchemy.org/trac/ticket/3414)

### 이제 많은 Core 및 ORM 문 객체가 구성과 유효성 검사의 상당 부분을 컴파일 단계에서 수행함

1.4 시리즈의 주요 계획 중 하나는 Core SQL 문과 ORM Query 모두의 모델을 문 생성과 컴파일의 효율적이고 캐시 가능한 모델이 되도록 다루는 것입니다. 이 모델에서 컴파일 단계는 생성된 문 객체가 만드는 캐시 키를 기반으로 캐시되며, 문 객체 자체는 사용할 때마다 새로 생성됩니다. 이 목표를 위해, 문을 구성하는 동안 일어나는 Python 연산의 상당 부분, 특히 ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 ORM 쿼리를 호출하는 데 사용될 때의 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소의 연산을 문의 컴파일 단계로 옮기고 있습니다. 컴파일 단계는 문이 호출된 뒤에만, 그리고 문의 컴파일된 형태가 아직 캐시되지 않은 경우에만 일어납니다.

최종 사용자의 관점에서 이는 객체에 전달된 인수에 따라 발생할 수 있는 오류 메시지 중 일부가 더 이상 즉시 발생하지 않고, 대신 문이 처음 호출될 때에만 발생함을 의미합니다. 이러한 조건은 항상 구조적이며 데이터에 좌우되지 않으므로, 캐시된 문 때문에 이러한 조건을 놓칠 위험은 없습니다.

이 범주에 속하는 오류 조건은 다음과 같습니다.

- `_selectable.CompoundSelect`가 구성될 때(예: UNION, EXCEPT 등) 전달된 SELECT 문의 열 개수가 같지 않으면, 이제 이를 알리는 [`CompileError`](../core/exceptions.md#sqlalchemy.exc.CompileError "sqlalchemy.exc.CompileError")가 발생합니다. 이전에는 문 구성 즉시 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생했습니다.
- [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 호출할 때 발생할 수 있는 다양한 오류 조건은 메서드가 처음 호출될 때가 아니라 문 컴파일 시점에 평가됩니다.

변경될 수 있는 다른 사항은 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체와 직접 관련됩니다.

- [`Query.statement`](../orm/queryguide/query.md#sqlalchemy.orm.Query.statement "sqlalchemy.orm.Query.statement") 접근자를 호출할 때의 동작이 약간 다를 수 있습니다. 반환되는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체는 이제 ORM 전용 컴파일이 수행되지 않은 채(즉 극적으로 더 빠르게), [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 있던 것과 같은 상태의 직접적인 복사본입니다. 그러나 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")는 1.3에서와 같은 내부 상태를 갖지 않습니다. 예를 들어 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 FROM 절이 명시적으로 지정되지 않은 경우 이를 명시적으로 표기하는 것 등이 그렇습니다. 따라서 [`Select.with_only_columns()`](../core/selectable.md#sqlalchemy.sql.expression.Select.with_only_columns "sqlalchemy.sql.expression.Select.with_only_columns") 같은 메서드를 호출하는 등 이 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 문을 조작하는 데 의존하는 코드는 FROM 절을 고려해야 할 수 있습니다.

더 보기

[Core와 ORM의 모든 DQL, DML 문에 투명한 SQL 컴파일 캐싱 추가](#change-4639)

### 코드 린터가 올바르게 작동할 수 있도록 내부 임포트 규칙을 수정함

SQLAlchemy는 상호 의존하는 모듈 임포트를 해결하기 위해 오랫동안 다음과 같은 매개변수 주입 데코레이터를 사용해 왔습니다:

```python
@util.dependency_for("sqlalchemy.sql.dml")
def insert(self, dml, *args, **kw): ...
```

위 함수는 바깥쪽에서 더 이상 `dml` 매개변수를 갖지 않도록 다시 작성되었습니다. 이 때문에 코드 린팅 도구가 함수에 매개변수가 누락된 것으로 오인하는 혼란이 있었습니다. 내부적으로 새로운 접근 방식을 구현하여, 함수의 시그니처가 더 이상 수정되지 않고 모듈 객체를 대신 함수 안에서 얻습니다.

[#4656](https://www.sqlalchemy.org/trac/ticket/4656)

[#4689](https://www.sqlalchemy.org/trac/ticket/4689)

### SQL 정규 표현식 연산자 지원

오랫동안 기다려 온 기능으로, [`ColumnOperators.like()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 및 [`ColumnOperators.match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 연산 모음을 보완하는 데이터베이스 정규 표현식 연산자에 대한 기본적인 지원을 추가했습니다. 새 기능에는 정규 표현식 일치와 유사한 함수를 구현하는 [`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")와 정규 표현식 문자열 치환 함수를 구현하는 [`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")가 포함됩니다.

지원되는 백엔드에는 SQLite, PostgreSQL, MySQL / MariaDB, Oracle이 포함됩니다. SQLite 백엔드는 “regexp_match”만 지원하고 “regexp_replace”는 지원하지 않습니다.

정규 표현식 구문과 플래그는 **백엔드에 종속적입니다**. 향후 기능으로 여러 정규 표현식 구문을 한 번에 지정하여 서로 다른 백엔드 사이를 즉석에서 전환할 수 있게 될 것입니다.

SQLite의 경우 추가 인수 없는 Python의 `re.search()` 함수가 구현으로 설정됩니다.

더 보기

[`ColumnOperators.regexp_match()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

[`ColumnOperators.regexp_replace()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

[정규 표현식 지원](../dialects/sqlite.md#pysqlite-regexp) - SQLite 구현 참고 사항

[#1390](https://www.sqlalchemy.org/trac/ticket/1390)

### SQLAlchemy 2.0 사용 중단 모드

1.4 릴리스의 주요 목표 중 하나는 애플리케이션이 점진적으로 SQLAlchemy 2.0으로 마이그레이션할 수 있도록 “과도기적” 릴리스를 제공하는 것입니다. 이를 위한 릴리스 1.4의 주요 기능이 “2.0 사용 중단 모드”입니다. 이는 버전 2.0에서 다르게 작동할 모든 감지 가능한 API 패턴에 대해 발생하는 일련의 사용 중단 경고입니다. 이 경고는 모두 `RemovedIn20Warning` 클래스를 사용합니다. 이러한 경고는 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 및 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 구성 요소를 비롯한 기본적인 패턴에 영향을 주므로, 단순한 애플리케이션도 적절한 API 변경이 이루어질 때까지 많은 경고를 생성할 수 있습니다. 따라서 이 경고 모드는 개발자가 환경 변수 `SQLALCHEMY_WARN_20=1`을 활성화할 때까지 기본적으로 꺼져 있습니다.

2.0 사용 중단 모드의 사용에 대한 전체 안내는 [2.0으로의 마이그레이션 2단계 - RemovedIn20Warnings 켜기](migration_20.md#migration-20-deprecations-mode)를 참고하세요.

더 보기

[SQLAlchemy 2.0 - 주요 마이그레이션 가이드](migration_20.md#migration-20-toplevel)

[2.0으로의 마이그레이션 2단계 - RemovedIn20Warnings 켜기](migration_20.md#migration-20-deprecations-mode)

## API 및 동작 변경 사항 - Core

### SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음

이 변경은 여러 해에 걸친 SQLAlchemy의 큰 개념적 변경 중 하나이지만, MySQL과 PostgreSQL 같은 데이터베이스가 어차피 요구하는 것과 더 가깝게 일치하므로 최종 사용자에 대한 영향은 비교적 작을 것으로 기대합니다.

가장 바로 눈에 띄는 영향은 내부 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 먼저 명시적으로 서브쿼리로 바꾸지 않고는 더 이상 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 다른 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 안에 직접 포함할 수 없다는 것입니다. 이 작업은 역사적으로 [`SelectBase.alias()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드를 사용하여 수행되었습니다. 이 메서드는 남아 있지만, 새 메서드 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")를 사용하는 것이 더 명시적으로 알맞습니다. 두 메서드는 같은 일을 합니다. 반환되는 객체는 이제 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")이며, 이는 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체와 매우 비슷하고 공통 기반 클래스 [`AliasedReturnsRows`](../core/selectable.md#sqlalchemy.sql.expression.AliasedReturnsRows "sqlalchemy.sql.expression.AliasedReturnsRows")를 공유합니다.

즉 다음 코드는 이제 예외를 발생시킵니다:

```python
stmt1 = select(user.c.id, user.c.name)
stmt2 = select(addresses, stmt1).select_from(addresses.join(stmt1))
```

다음 예외가 발생합니다.

```text
sqlalchemy.exc.ArgumentError: Column expression or FROM clause expected,
got <...Select object ...>. To create a FROM clause from a <class
'sqlalchemy.sql.selectable.Select'> object, use the .subquery() method.
```

올바른 호출 형식은 대신 다음과 같습니다([select()에 더 이상 대괄호가 필요하지 않다는 점](#change-5284)에도 유의하세요):

```python
sq1 = select(user.c.id, user.c.name).subquery()
stmt2 = select(addresses, sq1).select_from(addresses.join(sq1))
```

위에서 [`SelectBase.subquery()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드는 본질적으로 [`SelectBase.alias()`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드를 사용하는 것과 동등하다는 점에 유의하세요.

이 변경의 근거는 다음과 같습니다.

- [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 통합을 지원하려면 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에 기존 FROM 절에 실제로 JOIN 조건을 추가하는 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 및 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin") 메서드가 필요합니다. 이는 어차피 사용자가 항상 기대해 온 동작입니다. 이전 동작은 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")의 동작에 맞춰야 했으므로 이름 없는 서브쿼리를 생성한 다음 여기에 JOIN하는 것이었습니다. 이는 불운하게도 이를 시도한 사용자를 혼란스럽게만 하는 전혀 쓸모없는 기능이었습니다. 이 변경은 [select().join()과 outerjoin()은 서브쿼리를 생성하는 대신 현재 쿼리에 JOIN 조건을 추가함](#change-select-join)에서 논의합니다.
- 별칭이나 서브쿼리를 먼저 만들지 않고 다른 SELECT의 FROM 절에 SELECT를 포함하는 동작은 이름 없는 서브쿼리를 생성하게 됩니다. 표준 SQL은 이 구문을 지원하지만, 실제로는 대부분의 데이터베이스에서 거부됩니다. 예를 들어 MySQL과 PostgreSQL은 모두 이름 없는 서브쿼리의 사용을 전면적으로 거부합니다.

  ```sql
  # MySQL / MariaDB:

  MariaDB [(none)]> select * from (select 1);
  ERROR 1248 (42000): Every derived table must have its own alias

  # PostgreSQL:

  test=> select * from (select 1);
  ERROR:  subquery in FROM must have an alias
  LINE 1: select * from (select 1);
                        ^
  HINT:  For example, FROM (SELECT ...) [AS] foo.
  ```

  SQLite 같은 데이터베이스는 이를 받아들이지만, 그래도 이러한 서브쿼리에서 생성되는 이름이 너무 모호하여 유용하지 않은 경우가 많습니다.

  ```sql
  sqlite> CREATE TABLE a(id integer);
  sqlite> CREATE TABLE b(id integer);
  sqlite> SELECT * FROM a JOIN (SELECT * FROM b) ON a.id=id;
  Error: ambiguous column name: id
  sqlite> SELECT * FROM a JOIN (SELECT * FROM b) ON a.id=b.id;
  Error: no such column: b.id

  # use a name
  sqlite> SELECT * FROM a JOIN (SELECT * FROM b) AS anon_1 ON a.id=anon_1.id;
  ```

[`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase") 객체는 더 이상 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체가 아니므로, `.c` 어트리뷰트 같은 어트리뷰트와 `.select()` 같은 메서드는 서브쿼리의 암묵적 생성을 의미하기 때문에 이제 사용 중단되었습니다. `.join()` 및 `.outerjoin()` 메서드는 이제 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 비슷한 방식으로 [기존 쿼리에 JOIN 조건을 추가하도록 용도가 변경되었습니다](#change-select-join). 이는 어차피 사용자가 이 메서드들에 항상 기대해 온 동작입니다.

`.c` 어트리뷰트 대신 새 어트리뷰트 [`SelectBase.selected_columns`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns")가 추가되었습니다. 이 어트리뷰트는 대부분의 사람이 `.c`가 해 주기를 바라는(그러나 실제로는 하지 않는) 일, 즉 SELECT 문의 열 절에 있는 열을 참조하는 열 컬렉션으로 해석됩니다. 초보자가 흔히 저지르는 실수는 다음과 같은 코드입니다:

```python
stmt = select(users)
stmt = stmt.where(stmt.c.name == "foo")
```

위 코드는 직관적으로 보이며 “SELECT * FROM users WHERE name=’foo‘“를 생성할 것처럼 보이지만, 숙련된 SQLAlchemy 사용자라면 실제로는 “SELECT * FROM (SELECT * FROM users) WHERE name=’foo‘“와 비슷한 쓸모없는 서브쿼리를 생성한다는 것을 알아볼 것입니다.

그러나 새로운 [`SelectBase.selected_columns`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 어트리뷰트는 위 사용 사례에 **적합합니다**. 위와 같은 경우 `users.c` 컬렉션에 있는 열에 직접 연결되기 때문입니다:

```python
stmt = select(users)
stmt = stmt.where(stmt.selected_columns.name == "foo")
```

[#4617](https://www.sqlalchemy.org/trac/ticket/4617)

### select().join()과 outerjoin()은 서브쿼리를 생성하는 대신 현재 쿼리에 JOIN 조건을 추가함

특히 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")의 [2.0 style](../glossary.md#term-2.0-style) 사용을 위해 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 통합하려는 목표를 이루려면, [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드처럼 동작하는 제대로 된 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드가 반드시 필요했습니다. 이 메서드는 기존 SELECT의 FROM 절에 추가 항목을 더한 다음, 이후 수정을 위해 새로운 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 반환합니다. 객체를 이름 없는 서브쿼리 안에 감싸고 그 서브쿼리에서 JOIN을 반환하는 동작은 사용자에게 항상 사실상 쓸모없고 완전히 오해를 불러일으키는 것이었습니다.

이를 가능하게 하기 위해 먼저 [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](#change-4617)을 구현하여 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")가 [`FromClause`](../core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause")여야 한다는 점을 분리했습니다. 이로써 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")이 FROM 절에 새 JOIN을 포함하는 해당 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 새 버전이 아니라 [`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체를 반환해야 한다는 요구 사항이 사라졌습니다.

그 시점부터 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")에는 기존 동작이 있었으므로, 원래 계획은 이 메서드들을 사용 중단하고, 새로운 “유용한” 버전의 메서드를 별도로 임포트할 수 있는 대안적인 “future” [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체에서 제공하는 것이었습니다.

그러나 이 특정 코드베이스로 한동안 작업한 뒤, 일부 메서드의 동작 방식에 미묘한 차이가 있을 뿐 95%의 동작이 같은 두 종류의 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체가 떠다니는 것이, 이 두 메서드의 동작 방식을 단번에 변경하는 것보다 더 오해를 불러일으키고 불편할 것이라고 판단했습니다. [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")의 기존 동작이 본질적으로 전혀 사용되지 않으며 혼란만 일으킨다는 점을 고려한 것입니다.

현재 동작이 얼마나 쓸모없는지, 그리고 새 동작이 얼마나 유용하고 중요한지를 고려하여, 또 한 해를 기다리며 그동안 더 어색한 API를 유지하는 대신 이 한 영역에서 **단번에 동작을 변경**하기로 했습니다. SQLAlchemy 개발자들은 이처럼 호환성을 완전히 깨는 변경을 가볍게 여기지 않습니다. 하지만 이는 매우 특별한 경우이며, 이 메서드들의 이전 구현이 사용되고 있었을 가능성은 극히 낮습니다. [SELECT 문은 더 이상 암묵적으로 FROM 절로 간주되지 않음](#change-4617)에 언급된 대로, MySQL과 PostgreSQL 같은 주요 데이터베이스는 어차피 이름 없는 서브쿼리를 허용하지 않습니다. 구문의 관점에서도 이름 없는 서브쿼리 안의 열을 모호하지 않게 참조하기가 매우 어려우므로, 이름 없는 서브쿼리에서의 JOIN이 유용하기는 거의 불가능합니다.

새 구현에서 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Select.outerjoin()`](../core/selectable.md#sqlalchemy.sql.expression.Select.outerjoin "sqlalchemy.sql.expression.Select.outerjoin")은 이제 [`Query.join()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")과 매우 비슷하게 동작하여, 왼쪽 엔티티와 맞추어 기존 문에 JOIN 조건을 추가합니다:

```python
stmt = select(user_table).join(
    addresses_table, user_table.c.id == addresses_table.c.user_id
)
```

다음을 생성합니다.

```sql
SELECT user.id, user.name FROM user JOIN address ON user.id=address.user_id
```

[`Join`](../core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join")의 경우와 마찬가지로, 가능하면 ON 절이 자동으로 결정됩니다:

```python
stmt = select(user_table).join(addresses_table)
```

문에 ORM 엔티티를 사용하는 경우, 이것이 본질적으로 [2.0 style](../glossary.md#term-2.0-style) 호출을 사용하여 ORM 쿼리를 구축하는 방식입니다. ORM 엔티티는 내부적으로 문에 “플러그인”을 할당하여, 문이 SQL 문자열로 컴파일될 때 ORM 관련 컴파일 규칙이 적용되도록 합니다. 더 직접적으로는, [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드가 Core와 ORM 내부의 엄격한 분리를 깨지 않으면서 ORM 관계를 수용할 수 있습니다:

```python
stmt = select(User).join(User.addresses)
```

또 다른 새 메서드 [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from")도 추가되어, 조인의 왼쪽과 오른쪽을 한 번에 더 쉽게 지정할 수 있습니다:

```python
stmt = select(Address.email_address, User.name).join_from(User, Address)
```

다음을 생성합니다.

```sql
SELECT address.email_address, user.name FROM user JOIN address ON user.id == address.user_id
```

### URL 객체가 이제 불변임

[`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체가 정식화되어 이제 고정된 개수의 불변 필드가 있는 `namedtuple`로 나타납니다. 또한 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 어트리뷰트가 나타내는 딕셔너리도 불변 매핑입니다. [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체의 변경은 공식적으로 지원되거나 문서화된 사용 사례가 아니었으며, 이 때문에 잘못된 사용을 가로채기 매우 어렵게 만드는 제한 없는 사용 사례가 생겨났습니다. 가장 흔한 것은 문자열이 아닌 요소를 포함하도록 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리를 변경하는 것이었습니다. 또한 기본적인 데이터 객체에 가변성을 허용할 때의 모든 흔한 문제, 즉 다른 곳에서의 원치 않는 변경이 URL이 바뀔 것으로 예상하지 않은 코드로 새어 들어가는 문제로도 이어졌습니다. 마지막으로, namedtuple 설계는 파싱된 객체를 네임드 튜플로 반환하는 Python의 `urllib.parse.urlparse()`에서 영감을 받았습니다.

API를 곧바로 변경하기로 한 결정은 다음 요소를 저울질한 결과입니다. 한편으로는 사용 중단 과정을 거치는 것이 현실적으로 어려웠습니다. 그렇게 하려면 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리를, 모든 종류의 표준 라이브러리 변경 메서드가 호출될 때 사용 중단 경고를 내보내는 특별한 딕셔너리로 바꿔야 하고, 딕셔너리가 요소의 리스트를 담는 경우 그 리스트도 변경 시 사용 중단 경고를 내보내야 했습니다. 다른 한편으로는 애초에 프로젝트가 이미 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 변경하고 있을 사용 사례의 가능성이 낮았고, [#5341](https://www.sqlalchemy.org/trac/ticket/5341)과 같은 작은 변경도 어차피 하위 비호환성을 만들어 내고 있었습니다. [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 변경하는 주된 사례는 [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin") 확장 지점 안에서 플러그인 인수를 파싱하는 것입니다. 이 확장 지점 자체도 비교적 최근에 추가된 것으로, Github 코드 검색에 따르면 두 개의 저장소에서 사용되고 있으며 둘 다 실제로 URL 객체를 변경하지는 않습니다.

[`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체는 이제 새로운 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 검사하고 생성하는 풍부한 인터페이스를 제공합니다. [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 만드는 기존 메커니즘인 [`make_url()`](../core/engines.md#sqlalchemy.engine.make_url "sqlalchemy.engine.make_url") 함수는 그대로 유지됩니다:

```python
>>> from sqlalchemy.engine import make_url
>>> url = make_url("postgresql+psycopg2://user:pass@host/dbname")
```

프로그래밍 방식으로 구성하는 경우, [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 생성자나 `__init__` 메서드를 직접 사용하던 코드는 인수가 정확한 7-튜플이 아니라 키워드 인수로 전달되면 사용 중단 경고를 받습니다. 키워드 스타일 생성자는 이제 [`URL.create()`](../core/engines.md#sqlalchemy.engine.URL.create "sqlalchemy.engine.URL.create") 메서드를 통해 사용할 수 있습니다:

```python
>>> from sqlalchemy.engine import URL
>>> url = URL.create("postgresql", "user", "pass", host="host", database="dbname")
>>> str(url)
'postgresql://user:pass@host/dbname'
```

필드는 일반적으로 [`URL.set()`](../core/engines.md#sqlalchemy.engine.URL.set "sqlalchemy.engine.URL.set") 메서드를 사용하여 변경할 수 있으며, 이 메서드는 변경 사항이 적용된 새 [`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL") 객체를 반환합니다:

```python
>>> mysql_url = url.set(drivername="mysql+pymysql")
>>> str(mysql_url)
'mysql+pymysql://user:pass@host/dbname'
```

[`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 딕셔너리의 내용을 변경하려면 [`URL.update_query_dict()`](../core/engines.md#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict") 같은 메서드를 사용할 수 있습니다:

```python
>>> url.update_query_dict({"sslcert": "/path/to/crt"})
postgresql://user:***@host/dbname?sslcert=%2Fpath%2Fto%2Fcrt
```

이러한 필드를 직접 변경하는 코드를 업그레이드할 때 **하위 및 상위 호환되는 접근 방식**은 다음 스타일처럼 덕 타이핑을 사용하는 것입니다:

```python
def set_url_drivername(some_url, some_drivername):
    # check for 1.4
    if hasattr(some_url, "set"):
        return some_url.set(drivername=some_drivername)
    else:
        # SQLAlchemy 1.3 or earlier, mutate in place
        some_url.drivername = some_drivername
        return some_url

def set_ssl_cert(some_url, ssl_cert):
    # check for 1.4
    if hasattr(some_url, "update_query_dict"):
        return some_url.update_query_dict({"sslcert": ssl_cert})
    else:
        # SQLAlchemy 1.3 or earlier, mutate in place
        some_url.query["sslcert"] = ssl_cert
        return some_url
```

쿼리 문자열은 문자열에서 문자열로의 딕셔너리라는 기존 형식을 유지하며, 여러 매개변수를 나타낼 때는 문자열 시퀀스를 사용합니다. 예를 들면 다음과 같습니다:

```python
>>> from sqlalchemy.engine import make_url
>>> url = make_url(
...     "postgresql://user:pass@host/dbname?alt_host=host1&alt_host=host2&sslcert=%2Fpath%2Fto%2Fcrt"
... )
>>> url.query
immutabledict({'alt_host': ('host1', 'host2'), 'sslcert': '/path/to/crt'})
```

모든 값이 시퀀스로 정규화되도록 [`URL.query`](../core/engines.md#sqlalchemy.engine.URL.query "sqlalchemy.engine.URL.query") 어트리뷰트의 내용을 다루려면 [`URL.normalized_query`](../core/engines.md#sqlalchemy.engine.URL.normalized_query "sqlalchemy.engine.URL.normalized_query") 어트리뷰트를 사용하세요:

```python
>>> url.normalized_query
immutabledict({'alt_host': ('host1', 'host2'), 'sslcert': ('/path/to/crt',)})
```

쿼리 문자열은 [`URL.update_query_dict()`](../core/engines.md#sqlalchemy.engine.URL.update_query_dict "sqlalchemy.engine.URL.update_query_dict"), [`URL.update_query_pairs()`](../core/engines.md#sqlalchemy.engine.URL.update_query_pairs "sqlalchemy.engine.URL.update_query_pairs"), [`URL.update_query_string()`](../core/engines.md#sqlalchemy.engine.URL.update_query_string "sqlalchemy.engine.URL.update_query_string") 같은 메서드를 통해 추가할 수 있습니다:

```python
>>> url.update_query_dict({"alt_host": "host3"}, append=True)
postgresql://user:***@host/dbname?alt_host=host1&alt_host=host2&alt_host=host3&sslcert=%2Fpath%2Fto%2Fcrt
```

더 보기

[`URL`](../core/engines.md#sqlalchemy.engine.URL "sqlalchemy.engine.URL")

#### CreateEnginePlugin의 변경 사항

[`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")도 이 변경의 영향을 받습니다. 사용자 정의 플러그인 문서에는 소비한 인수를 URL 객체에서 제거하기 위해 `dict.pop()` 메서드를 사용해야 한다고 되어 있었기 때문입니다. 이제는 [`CreateEnginePlugin.update_url()`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin.update_url "sqlalchemy.engine.CreateEnginePlugin.update_url") 메서드를 사용하여 이 작업을 수행해야 합니다. 하위 호환되는 접근 방식은 다음과 같습니다:

```python
from sqlalchemy.engine import CreateEnginePlugin

class MyPlugin(CreateEnginePlugin):
    def __init__(self, url, kwargs):
        # check for 1.4 style
        if hasattr(CreateEnginePlugin, "update_url"):
            self.my_argument_one = url.query["my_argument_one"]
            self.my_argument_two = url.query["my_argument_two"]
        else:
            # legacy
            self.my_argument_one = url.query.pop("my_argument_one")
            self.my_argument_two = url.query.pop("my_argument_two")

        self.my_argument_three = kwargs.pop("my_argument_three", None)

    def update_url(self, url):
        # this method runs in 1.4 only and should be used to consume
        # plugin-specific arguments
        return url.difference_update_query(["my_argument_one", "my_argument_two"])
```

이 클래스의 사용 방법에 대한 전체 세부 정보는 [`CreateEnginePlugin`](../core/connections.md#sqlalchemy.engine.CreateEnginePlugin "sqlalchemy.engine.CreateEnginePlugin")의 독스트링을 참고하세요.

[#5526](https://www.sqlalchemy.org/trac/ticket/5526)

### select(), case()가 이제 위치 표현식을 받음

이 문서의 다른 곳에서도 볼 수 있듯이, [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 이제 “열 절” 인수를 리스트로 전달하도록 요구하는 대신 위치 인수로 받습니다:

```python
# new way, supports 2.0
stmt = select(table.c.col1, table.c.col2, ...)
```

인수를 위치로 보낼 때는 다른 키워드 인수가 허용되지 않습니다. SQLAlchemy 2.0에서는 위 호출 스타일이 지원되는 유일한 호출 스타일이 됩니다.

1.4 기간 동안에는 열이나 다른 표현식의 목록을 리스트로 전달하는 이전 호출 스타일도 계속 작동합니다:

```python
# old way, still works in 1.4
stmt = select([table.c.col1, table.c.col2, ...])
```

위의 레거시 호출 스타일은 대부분의 서술형 문서에서 제거된 이전 키워드 인수도 받습니다. 애초에 열 절이 리스트로 전달되었던 이유가 바로 이러한 키워드 인수의 존재입니다:

```python
# very much the old way, but still works in 1.4
stmt = select([table.c.col1, table.c.col2, ...], whereclause=table.c.col1 == 5)
```

두 스타일은 첫 번째 위치 인수가 리스트인지 여부를 기준으로 구별합니다. 안타깝게도 “whereclause”의 키워드가 생략된 다음과 같은 사용이 여전히 일부 있을 수 있습니다:

```python
# very much the old way, but still works in 1.4
stmt = select([table.c.col1, table.c.col2, ...], table.c.col1 == 5)
```

이 변경의 일부로 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소는 갱신된 [`Select.join()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드와 [`Select.filter_by()`](../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by"), [`Select.join_from()`](../core/selectable.md#sqlalchemy.sql.expression.Select.join_from "sqlalchemy.sql.expression.Select.join_from") 같은 메서드를 포함하는 2.0 스타일 “future” API도 갖추게 되었습니다.

관련된 변경으로, [`case()`](../core/sqlelement.md#sqlalchemy.sql.expression.case "sqlalchemy.sql.expression.case") 구성 요소도 WHEN 절의 목록을 위치 인수로 받도록 수정되었으며, 이전 호출 스타일에 대해서는 비슷한 사용 중단 과정을 거칩니다:

```python
stmt = select(users_table).where(
    case(
        (users_table.c.name == "wendy", "W"),
        (users_table.c.name == "jack", "J"),
        else_="E",
    )
)
```

SQLAlchemy 구성 요소가 `*args`를 받는지, 아니면 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 같은 구성 요소의 경우처럼 값의 리스트를 받는지에 대한 규칙은 **위치 인수는 구조 지정에 사용하고, 리스트는 데이터 지정에 사용한다**는 것입니다.

더 보기

[select()가 더 이상 다양한 생성자 인수를 받지 않으며, 열은 위치 인수로 전달됨](migration_20.md#migration-20-5284)

[select() construct created in “legacy” mode; keyword arguments, etc.](../errors.md#error-c9ae)

[#5284](https://www.sqlalchemy.org/trac/ticket/5284)

### 모든 IN 표현식은 리스트의 각 값에 대한 매개변수를 즉석에서 렌더링함(예: 확장 매개변수)

[늦게 확장되는 IN 매개변수 집합으로 캐시된 문에서 IN 표현식 허용](migration_12.md#change-3953)에서 처음 도입된 “expanding IN” 기능은 IN 표현식을 렌더링하는 이전 방법보다 분명히 우수할 정도로 충분히 성숙했습니다. 빈 값 리스트를 처리하도록 접근 방식이 개선됨에 따라, 이제 이는 Core / ORM이 IN 매개변수 목록을 렌더링하는 데 사용하는 유일한 수단입니다.

SQLAlchemy의 첫 릴리스부터 있던 이전 접근 방식은, 값의 리스트가 [`ColumnOperators.in_()`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드에 전달되면 문 구성 시점에 리스트가 일련의 개별 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체로 확장되는 것이었습니다. 여기에는 매개변수 딕셔너리를 기반으로 문 실행 시점에 매개변수 목록을 바꿀 수 없다는 제한이 있었습니다. 이는 문자열 SQL 문을 매개변수와 독립적으로 캐시할 수 없음을, 그리고 IN 표현식을 포함하는 문에는 일반적으로 매개변수 딕셔너리를 완전히 사용할 수 없음을 의미했습니다.

[베이크드 쿼리(Baked Query)](../orm/extensions/baked.md#baked-toplevel)에 설명된 “baked 쿼리” 기능을 지원하려면 캐시할 수 있는 버전의 IN이 필요했으며, 이것이 “expanding IN” 기능이 만들어진 계기입니다. 문 구성 시점에 매개변수 목록이 개별 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체로 확장되는 기존 동작과 달리, 이 기능은 값의 리스트를 한 번에 저장하는 단일 [`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")를 사용합니다. [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 문을 실행할 때 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 호출에 전달된 매개변수를 기반으로 이를 즉석에서 개별 바인드 매개변수 위치로 “확장”하며, 이전 실행에서 가져왔을 수 있는 기존 SQL 문자열을 정규 표현식을 사용하여 현재 매개변수 집합에 맞게 수정합니다. 이를 통해 렌더링된 문자열 문을 저장하는 동일한 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 객체를, IN 표현식에 전달되는 리스트 내용을 바꾸는 서로 다른 매개변수 집합에 대해 여러 번 호출할 수 있으며, 개별 스칼라 매개변수가 DBAPI에 전달되는 동작도 여전히 유지됩니다. 일부 DBAPI는 이 기능을 직접 지원하지만 일반적으로 사용할 수 있는 것은 아닙니다. “expanding IN” 기능은 이제 모든 백엔드에서 이 동작을 일관되게 지원합니다.

1.4의 주요 초점은 “baked” 시스템의 어색함 없이 Core와 ORM에서 진정한 문 캐싱을 가능하게 하는 것이고, “expanding IN” 기능은 어차피 표현식을 구축하는 더 단순한 접근 방식이므로, 이제 값의 리스트가 IN 표현식에 전달될 때마다 이 기능이 자동으로 호출됩니다:

```python
stmt = select(A.id, A.data).where(A.id.in_([1, 2, 3]))
```

실행 전 문자열 표현은 다음과 같습니다.

```pycon+sql
>>> print(stmt)
SELECT a.id, a.data
FROM a
WHERE a.id IN ([POSTCOMPILE_id_1])
```

값을 직접 렌더링하려면 이전과 마찬가지로 `literal_binds`를 사용하세요.

```pycon+sql
>>> print(stmt.compile(compile_kwargs={"literal_binds": True}))
SELECT a.id, a.data
FROM a
WHERE a.id IN (1, 2, 3)
```

현재 바인딩된 값이 데이터베이스에 전달되는 모습대로 렌더링되도록 돕는 새 플래그 “render_postcompile”이 추가되었습니다.

```pycon+sql
>>> print(stmt.compile(compile_kwargs={"render_postcompile": True}))
SELECT a.id, a.data
FROM a
WHERE a.id IN (:id_1_1, :id_1_2, :id_1_3)
```

엔진 로깅 출력에도 최종 렌더링된 문이 표시됩니다.

```sql
INFO sqlalchemy.engine.base.Engine SELECT a.id, a.data
FROM a
WHERE a.id IN (?, ?, ?)
INFO sqlalchemy.engine.base.Engine (1, 2, 3)
```

이 변경의 일부로, 리스트 매개변수가 비어 있는 “빈 IN” 표현식의 동작은 이제 이른바 “빈 집합”에 대해 IN 연산자를 사용하는 것으로 표준화되었습니다. 빈 집합에 대한 표준 SQL 구문이 없으므로 행을 반환하지 않는 SELECT를 사용하며, 데이터베이스가 이를 빈 집합으로 취급하도록 백엔드마다 특정한 방식으로 조정합니다. 이 기능은 버전 1.3에서 처음 도입되었으며 [이제 expanding IN 기능이 빈 리스트를 지원함](migration_13.md#change-4271)에 설명되어 있습니다. 이전 IN 시스템에서 이 경우를 처리하던 방식에서 마이그레이션하기 위한 수단으로 버전 1.2에서 도입된 [`create_engine.empty_in_strategy`](../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine") 매개변수는 이제 사용 중단되었으며, 이 플래그는 더 이상 효과가 없습니다. [IN / NOT IN 연산자의 빈 컬렉션 동작을 이제 구성할 수 있음, 기본 표현식 단순화](migration_12.md#change-3907)에 설명된 대로 이 플래그를 사용하면 방언이 두 시스템 사이를 전환할 수 있었습니다. 하나는 열을 자기 자신과 비교하는 원래 시스템으로 막대한 성능 문제가 있는 것으로 드러났고, 다른 하나는 “false” 표현식을 만들기 위해 “1 != 1”을 비교하는 더 새로운 시스템입니다. 이제 모든 경우에 적용되는 1.3에서 도입된 동작은 IN 연산자를 여전히 사용하므로 두 접근 방식보다 더 정확하며, 원래 시스템의 성능 문제도 없습니다.

또한 “expanding” 매개변수 시스템이 일반화되어, DBAPI나 기반 데이터베이스가 매개변수를 수용할 수 없는 다른 방언별 사용 사례도 지원합니다. 자세한 내용은 [Oracle, SQL Server에서 LIMIT/OFFSET에 새로운 “컴파일 후” 바인드 매개변수 사용](#change-4808)을 참고하세요.

더 보기

[Oracle, SQL Server에서 LIMIT/OFFSET에 새로운 “컴파일 후” 바인드 매개변수 사용](#change-4808)

[이제 expanding IN 기능이 빈 리스트를 지원함](migration_13.md#change-4271)

[`BindParameter`](../core/sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")

[#4645](https://www.sqlalchemy.org/trac/ticket/4645)

### 내장 FROM 린팅이 SELECT 문의 잠재적 카테시안 곱에 대해 경고함

Core 표현식 언어와 ORM은 쿼리의 어느 부분이든 특정 FROM 절을 참조하면 해당 절이 자동으로 추가되는 “암묵적 FROM” 모델을 기반으로 구축되어 있습니다. 이 때문에 흔히 생기는 문제는 최상위 문이든 포함된 서브쿼리이든 SELECT 문에 쿼리의 나머지 FROM 요소와 조인되지 않은 FROM 요소가 들어 있어, 결과 집합에 이른바 “카테시안 곱”, 즉 달리 조인되지 않은 각 FROM 요소의 행으로 만들 수 있는 모든 조합이 생기는 경우입니다. 관계형 데이터베이스에서 이는 중복되고 상관관계 없는 데이터로 가득 찬 거대한 결과 집합을 만들기 때문에 거의 항상 바람직하지 않은 결과입니다.

SQLAlchemy는 훌륭한 기능이 많지만 이런 종류의 문제가 특히 발생하기 쉽습니다. 다른 절에 나타난 모든 테이블의 요소가 SELECT 문의 FROM 절에 자동으로 추가되기 때문입니다. 일반적인 시나리오는 다음과 같습니다. 두 테이블이 함께 JOIN되어 있지만, 아마도 실수로 이 두 테이블과 맞지 않는 WHERE 절의 추가 항목이 FROM 항목을 하나 더 만듭니다:

```python
address_alias = aliased(Address)

q = (
    session.query(User)
    .join(address_alias, User.addresses)
    .filter(Address.email_address == "foo")
)
```

위 쿼리는 `User`와 `address_alias`의 JOIN에서 선택하며, 후자는 `Address` 엔티티의 별칭입니다. 그러나 WHERE 절 안에서 `Address` 엔티티를 직접 사용하므로 위 코드는 다음 SQL을 만듭니다.

```sql
SELECT
    users.id AS users_id, users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM addresses, users JOIN addresses AS addresses_1 ON users.id = addresses_1.user_id
WHERE addresses.email_address = :email_address_1
```

위 SQL에서 SQLAlchemy 개발자들이 “두려운 쉼표”라고 부르는 것을 볼 수 있습니다. FROM 절의 “FROM addresses, users JOIN addresses”는 카테시안 곱의 전형적인 징후입니다. 쿼리가 FROM 절을 함께 조인하기 위해 JOIN을 활용하지만, 그중 하나가 조인되지 않아 쉼표를 사용하는 경우입니다. 위 쿼리는 “id / user_id” 열로 “user”와 “addresses” 테이블을 조인한 전체 행 집합을 반환한 다음, 그 모든 행을 “addresses” 테이블의 모든 행과 직접 카테시안 곱으로 결합합니다. 즉 사용자 행이 10개이고 addresses에 행이 100개 있다면, 위 쿼리는 예상되는 결과 행(모든 주소 행이 선택되므로 100개일 가능성이 높음)에 다시 100을 곱한 만큼을 반환하여 전체 결과 크기가 10000행이 됩니다.

“table1, table2 JOIN table3” 패턴은 SQLAlchemy ORM에서도 꽤 자주 발생합니다. 특히 조인된 즉시 로딩이나 조인된 테이블 상속과 관련된 ORM 기능을 미묘하게 잘못 적용했을 때, 그리고 같은 시스템 안의 SQLAlchemy ORM 버그 때문에 발생합니다. JOIN 키워드를 사용하지 않고 각 FROM 요소를 WHERE 절을 통해 다른 요소와 연결하는 “암묵적 조인”을 사용하는 SELECT 문에도 비슷한 문제가 적용됩니다.

몇 년 전부터 Wiki에는 쿼리 실행 시점에 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 그래프 알고리즘을 적용하여 연결되지 않은 이러한 FROM 절을 찾기 위해 쿼리 구조를 검사하는 레시피가 있었습니다. 이 레시피는 WHERE 절과 모든 JOIN 절을 파싱하여 FROM 요소가 서로 어떻게 연결되어 있는지 파악하고, 모든 FROM 요소가 단일 그래프로 연결되어 있는지 확인합니다. 이제 이 레시피는 [`SQLCompiler`](../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 자체의 일부가 되도록 조정되었으며, 이 조건이 감지되면 문에 대한 경고를 선택적으로 내보냅니다. 이 경고는 [`create_engine.enable_from_linting`](../core/engines.md#sqlalchemy.create_engine.params.enable_from_linting "sqlalchemy.create_engine") 플래그로 활성화하며 기본적으로 활성화되어 있습니다. 린터의 연산 오버헤드는 매우 낮고, 문 컴파일 중에만 발생하므로 캐시된 SQL 문에서는 한 번만 발생합니다.

이 기능을 사용하면 위의 ORM 쿼리는 경고를 내보냅니다:

```python
>>> q.all()
SAWarning: SELECT statement has a cartesian product between FROM
element(s) "addresses_1", "users" and FROM element "addresses".
Apply join condition(s) between each element to resolve.
```

린터 기능은 JOIN 절로 연결된 테이블뿐 아니라 WHERE 절로 연결된 테이블도 수용합니다. 위 예에서 새로운 `Address` 엔티티를 이전의 `address_alias` 엔티티와 연결하는 WHERE 절을 추가하면 경고가 사라집니다:

```python
q = (
    session.query(User)
    .join(address_alias, User.addresses)
    .filter(Address.email_address == "foo")
    .filter(Address.id == address_alias.id)
)  # resolve cartesian products,
# will no longer warn
```

카테시안 곱 경고는 최종 결과 집합이 여전히 낭비적이더라도 두 FROM 절 사이의 **모든** 종류의 연결을 해결된 것으로 간주합니다. 린터는 전혀 예상하지 못한 FROM 절이라는 흔한 경우를 감지하기 위한 것일 뿐이기 때문입니다. FROM 절이 다른 곳에서 명시적으로 참조되고 다른 FROM과 연결되어 있으면 경고가 발생하지 않습니다:

```python
q = (
    session.query(User)
    .join(address_alias, User.addresses)
    .filter(Address.email_address == "foo")
    .filter(Address.id > address_alias.id)
)  # will generate a lot of rows,
# but no warning
```

명시적으로 지정한 경우 완전한 카테시안 곱도 허용됩니다. 예를 들어 `User`와 `Address`의 카테시안 곱을 원한다면 [`true()`](../core/sqlelement.md#sqlalchemy.sql.expression.true "sqlalchemy.sql.expression.true")로 JOIN하여 모든 행이 서로 일치하도록 할 수 있습니다. 다음 쿼리는 모든 행을 반환하며 경고를 생성하지 않습니다:

```python
from sqlalchemy import true

# intentional cartesian product
q = session.query(User).join(Address, true())  # intentional cartesian product
```

기본적으로 이 경고는 문이 실행을 위해 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 의해 컴파일될 때만 생성됩니다. [`ClauseElement.compile()`](../core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 호출하면 린팅 플래그를 제공하지 않는 한 경고가 발생하지 않습니다.

```pycon+sql
>>> from sqlalchemy.sql import FROM_LINTING
>>> print(q.statement.compile(linting=FROM_LINTING))
SAWarning: SELECT statement has a cartesian product between FROM element(s) "addresses" and FROM element "users".  Apply join condition(s) between each element to resolve.
SELECT users.id, users.name, users.fullname, users.nickname
FROM addresses, users JOIN addresses AS addresses_1 ON users.id = addresses_1.user_id
WHERE addresses.email_address = :email_address_1
```

[#4737](https://www.sqlalchemy.org/trac/ticket/4737)

### 새로운 Result 객체

SQLAlchemy 2.0의 주요 목표는 ORM과 Core 사이에서 “결과”를 처리하는 방식을 통합하는 것입니다. 이 목표를 위해 버전 1.4는 처음부터 SQLAlchemy의 일부였던 `ResultProxy` 및 `RowProxy` 객체 모두의 새 버전을 도입합니다.

새 객체는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 및 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에 문서화되어 있으며, Core 결과 집합뿐 아니라 ORM 안의 [2.0 style](../glossary.md#term-2.0-style) 결과에도 사용됩니다.

이 결과 객체는 `ResultProxy`와 완전히 호환되며, 이제 Core와 ORM 결과 모두에 동일하게 적용되는 많은 새 기능을 포함합니다. 다음과 같은 메서드가 있습니다.

[`Result.one()`](../core/connections.md#sqlalchemy.engine.Result.one "sqlalchemy.engine.Result.one") - 정확히 단일 행을 반환하거나 예외를 발생시킴

```python
with engine.connect() as conn:
    row = conn.execute(table.select().where(table.c.id == 5)).one()
```

[`Result.one_or_none()`](../core/connections.md#sqlalchemy.engine.Result.one_or_none "sqlalchemy.engine.Result.one_or_none") - 위와 같지만 행이 없으면 None을 반환함

[`Result.all()`](../core/connections.md#sqlalchemy.engine.Result.all "sqlalchemy.engine.Result.all") - 모든 행을 반환함

[`Result.partitions()`](../core/connections.md#sqlalchemy.engine.Result.partitions "sqlalchemy.engine.Result.partitions") - 행을 묶음 단위로 가져옴

```python
with engine.connect() as conn:
    result = conn.execute(
        table.select().order_by(table.c.id),
        execution_options={"stream_results": True},
    )
    for chunk in result.partitions(500):
        # process up to 500 records
        ...
```

[`Result.columns()`](../core/connections.md#sqlalchemy.engine.Result.columns "sqlalchemy.engine.Result.columns") - 행을 슬라이싱하고 재구성할 수 있게 함

```python
with engine.connect() as conn:
    # requests x, y, z
    result = conn.execute(select(table.c.x, table.c.y, table.c.z))

    # iterate rows as y, x
    for y, x in result.columns("y", "x"):
        print("Y: %s  X: %s" % (y, x))
```

[`Result.scalars()`](../core/connections.md#sqlalchemy.engine.Result.scalars "sqlalchemy.engine.Result.scalars") - 스칼라 객체의 리스트를 반환함. 기본적으로 첫 번째 열에서 가져오지만 선택할 수도 있음

```python
result = session.execute(select(User).order_by(User.id))
for user_obj in result.scalars():
    ...
```

[`Result.mappings()`](../core/connections.md#sqlalchemy.engine.Result.mappings "sqlalchemy.engine.Result.mappings") - 네임드 튜플 행 대신 딕셔너리를 반환함

```python
with engine.connect() as conn:
    result = conn.execute(select(table.c.x, table.c.y, table.c.z))

    for map_ in result.mappings():
        print("Y: %(y)s  X: %(x)s" % map_)
```

Core를 사용할 때 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")가 반환하는 객체는 [`CursorResult`](../core/connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")의 인스턴스이며, 삽입된 기본 키, 기본값, 행 개수 등과 관련하여 `ResultProxy`와 같은 API 기능을 계속 제공합니다. ORM의 경우 Core 행을 ORM 행으로 변환한 다음 모두 같은 작업을 수행할 수 있게 하는 [`Result`](../core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 서브클래스가 반환됩니다.

더 보기

[ORM Query가 Core Select와 통합됨](migration_20.md#migration-20-unify-select) - 2.0 마이그레이션 문서

[#5087](https://www.sqlalchemy.org/trac/ticket/5087)

[#4395](https://www.sqlalchemy.org/trac/ticket/4395)

[#4959](https://www.sqlalchemy.org/trac/ticket/4959)

### RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함

Core 결과 집합의 개별 데이터베이스 결과 행을 나타내는 `RowProxy` 클래스는 이제 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")라고 불리며 더 이상 “프록시” 객체가 아닙니다. 이는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체가 반환될 때 그 행이 데이터를 최종 형태로 담고 있는 단순한 튜플이며, 데이터 타입과 연결된 결과 행 처리 함수가 이미 처리를 마쳤음을 의미합니다(예: 데이터베이스의 날짜 문자열을 `datetime` 객체로, JSON 문자열을 Python `json.loads()` 결과로 바꾸는 것 등).

이에 대한 직접적인 근거는 행이 매핑보다는 Python 네임드 튜플처럼 동작할 수 있게 하는 것입니다. 즉 튜플에 대한 `__contains__` 연산자의 대상이 키가 아니라 튜플의 값이 됩니다. [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 네임드 튜플처럼 동작하면 ORM의 `KeyedTuple` 객체를 대체하기에 적합하며, 궁극적으로 ORM과 Core 모두 동일하게 동작하는 결과 집합을 제공하는 API로 이어집니다. ORM과 Core의 주요 패턴 통합은 SQLAlchemy 2.0의 주요 목표이며, 릴리스 1.4는 이 과정을 지원하기 위해 기반 아키텍처 패턴의 대부분 또는 전부를 갖추는 것을 목표로 합니다. [Query가 반환하는 “KeyedTuple” 객체가 Row로 교체됨](#change-4710-orm)의 참고 사항에서는 ORM의 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스 사용을 설명합니다.

릴리스 1.4에서 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스는 추가 서브클래스 `LegacyRow`를 제공합니다. 이는 Core에서 사용되며, `RowProxy`의 하위 호환 버전을 제공하면서 앞으로 이동될 API 기능과 동작에 대해 사용 중단 경고를 내보냅니다. ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 이제 `KeyedTuple`의 대체로 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")를 직접 사용합니다.

`LegacyRow` 클래스는 `__contains__` 메서드가 여전히 값이 아닌 키에 대해 검사하면서, 연산이 성공하면 사용 중단 경고를 내보내는 과도기적 클래스입니다. 또한 `LegacyRow.keys()`, `LegacyRow.items()` 등 이전 `RowProxy`의 다른 모든 매핑 형태의 메서드도 사용 중단되었습니다. 이러한 메서드와 키 지향 `__contains__` 연산자에 대한 지원을 포함하여 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체에서 매핑 형태의 동작을 얻으려면, 앞으로의 API에서는 먼저 특수 어트리뷰트 [`Row._mapping`](../core/connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping")에 접근해야 합니다. 그러면 이 어트리뷰트가 튜플 인터페이스가 아니라 행에 대한 완전한 매핑 인터페이스를 제공합니다.

#### 근거: 매핑보다는 네임드 튜플처럼 동작하기 위함

불리언 연산자와 관련한 네임드 튜플과 매핑의 차이는 다음과 같이 요약할 수 있습니다. 의사 코드로 다음과 같은 “네임드 튜플”이 주어졌다고 합시다.

```text
row = (id: 5,  name: 'some name')
```

상호 호환되지 않는 가장 큰 차이는 `__contains__`의 동작입니다:

```python
"id" in row  # True for a mapping, False for a named tuple
"some name" in row  # False for a mapping, True for a named tuple
```

1.4에서 Core 결과 집합이 `LegacyRow`를 반환하면, 위의 `"id" in row` 비교는 계속 성공하지만 사용 중단 경고가 발생합니다. “in” 연산자를 매핑처럼 사용하려면 [`Row._mapping`](../core/connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트를 사용하세요:

```python
"id" in row._mapping
```

SQLAlchemy 2.0의 결과 객체는 이러한 매핑을 직접 받을 수 있도록 `.mappings()` 수정자를 제공합니다:

```python
# using sqlalchemy.future package
for row in result.mappings():
    row["id"]
```

#### 프록시 동작이 사라지며, 이는 현대적인 사용에서도 불필요했음

[`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")가 튜플처럼 동작하도록 리팩터링하려면 모든 데이터 값을 미리 완전히 사용할 수 있어야 합니다. 이는 `RowProxy`의 동작에서 바뀐 내부 동작 변경입니다. 이전에는 결과 행 처리 함수가 행을 처음 가져올 때가 아니라 행의 요소에 접근하는 시점에 호출되었습니다. 예를 들어 SQLite에서 datetime 값을 가져올 때, `RowProxy` 객체에 존재하는 행의 데이터는 다음과 같았을 것입니다:

```python
row_proxy = (1, "2019-12-31 19:56:58.272106")
```

그런 다음 `__getitem__`으로 접근하면 `datetime.strptime()` 함수를 즉석에서 사용하여 위 문자열 날짜를 `datetime` 객체로 변환했습니다. 새 아키텍처에서는 `datetime.strptime()` 함수가 미리 단 한 번 호출되어, 튜플이 반환될 때 `datetime()` 객체가 그 안에 있습니다:

```python
row = (1, datetime.datetime(2019, 12, 31, 19, 56, 58, 272106))
```

SQLAlchemy의 `RowProxy` 및 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 SQLAlchemy C 확장 코드의 대부분이 이루어지는 곳입니다. 이 코드는 새 동작을 효율적으로 제공하도록 대폭 리팩터링되었으며, [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 설계가 이제 훨씬 단순해졌으므로 전체 성능이 개선되었습니다.

이전 동작의 근거는 결과 행에 수십 또는 수백 개의 열이 있고, 그 열의 대부분은 접근되지 않으며, 대다수의 열에는 어떤 결과 값 처리 함수가 필요하다는 사용 모델을 가정한 것이었습니다. 필요할 때만 처리 함수를 호출함으로써 많은 결과 처리 함수가 필요하지 않게 되어 성능을 높이는 것이 목표였습니다.

위 가정이 성립하지 않는 이유는 여러 가지가 있습니다.

1. 호출되는 행 처리 함수의 대다수는 Python 2에서 바이트 문자열을 Python 유니코드 문자열로 디코딩하는 것이었습니다. 이는 Python 유니코드가 막 사용되기 시작하던 때이자 Python 3가 존재하기 전이었습니다. Python 3가 도입되고 몇 년 안에 모든 Python DBAPI는 Python 2와 Python 3 모두에서 Python 유니코드 객체를 직접 전달하는 것을 지원하는 올바른 역할을 맡았습니다. 전자의 경우에는 옵션으로, 후자의 경우에는 앞으로의 유일한 방법으로 지원했습니다. 결국 대부분의 경우 Python 2에서도 이것이 기본값이 되었습니다. SQLAlchemy의 Python 2 지원은 cx_Oracle 같은 일부 DBAPI에 대해 여전히 명시적인 문자열-유니코드 변환을 활성화하지만, 이제 이 변환은 표준 SQLAlchemy 결과 행 처리 함수가 아니라 DBAPI 수준에서 수행됩니다.
2. 위의 문자열 변환은 사용될 때에도 C 확장을 통해 매우 높은 성능을 내도록 만들어졌습니다. 1.4에서조차 SQLAlchemy의 바이트-유니코드 코덱 훅이 cx_Oracle에 연결되어 있을 정도이며, cx_Oracle 자체 훅보다 성능이 더 좋은 것으로 확인되었습니다. 이는 어차피 행의 모든 문자열을 변환하는 오버헤드가 원래만큼 크지 않았음을 의미합니다.
3. 행 처리 함수는 대부분의 다른 경우에는 사용되지 않습니다. 예외는 SQLite의 datetime 지원, 일부 백엔드의 JSON 지원, 문자열을 `Decimal`로 변환하는 것과 같은 일부 숫자 핸들러입니다. `Decimal`의 경우 Python 3도 성능이 매우 높은 `cdecimal` 구현을 표준으로 삼았습니다. 반면 Python 2는 여전히 성능이 훨씬 떨어지는 순수 Python 버전을 사용합니다.
4. 몇 개의 열만 필요한데 전체 행을 가져오는 일은 실제 사용 사례에서 흔하지 않습니다. SQLAlchemy 초기에는 다른 언어에서 온 “row = fetch(‘SELECT * FROM table’)” 형태의 데이터베이스 코드가 흔했습니다. 그러나 SQLAlchemy의 표현식 언어를 사용하는, 실제로 관찰되는 코드는 일반적으로 필요한 특정 열을 사용합니다.

더 보기

[Query가 반환하는 “KeyedTuple” 객체가 Row로 교체됨](#change-4710-orm)

[ORM Session.execute()는 모든 경우에 “future” 스타일 Result 집합을 사용함](#change-session-execute-result)

[#4710](https://www.sqlalchemy.org/trac/ticket/4710)

### SELECT 객체와 파생된 FROM 절에서 중복된 열과 열 레이블을 허용함

이 변경으로 [`select()`](../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 이제 중복된 열 객체 자체뿐 아니라 중복된 열 레이블도 허용하므로, 결과 튜플이 열을 선택한 방식과 동일하게 구성되고 정렬됩니다. ORM [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 이미 이런 방식으로 작동하므로, 이 변경은 둘 사이의 상호 호환성을 높입니다. 이는 2.0 전환의 핵심 목표입니다.

```pycon+sql
>>> from sqlalchemy import column, select
>>> c1, c2, c3, c4 = column("c1"), column("c2"), column("c3"), column("c4")
>>> stmt = select(c1, c2, c3.label("c2"), c2, c4)
>>> print(stmt)
SELECT c1, c2, c3 AS c2, c2, c4
```

이 변경을 지원하기 위해 [`SelectBase`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase "sqlalchemy.sql.expression.SelectBase")와 서브쿼리 같은 파생된 FROM 절에 사용되는 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")도 중복된 열을 지원합니다. 여기에는 새로운 [`SelectBase.selected_columns`](../core/selectable.md#sqlalchemy.sql.expression.SelectBase.selected_columns "sqlalchemy.sql.expression.SelectBase.selected_columns") 어트리뷰트, 사용 중단된 `SelectBase.c` 어트리뷰트, 그리고 [`Subquery`](../core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")와 [`Alias`](../core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 같은 구성 요소에서 볼 수 있는 [`FromClause.c`](../core/selectable.md#sqlalchemy.sql.expression.FromClause.c "sqlalchemy.sql.expression.FromClause.c") 어트리뷰트가 포함됩니다.

```pycon+sql
>>> list(stmt.selected_columns)
[
    <sqlalchemy.sql.elements.ColumnClause at 0x7fa540bcca20; c1>,
    <sqlalchemy.sql.elements.ColumnClause at 0x7fa540bcc9e8; c2>,
    <sqlalchemy.sql.elements.Label object at 0x7fa540b3e2e8>,
    <sqlalchemy.sql.elements.ColumnClause at 0x7fa540bcc9e8; c2>,
    <sqlalchemy.sql.elements.ColumnClause at 0x7fa540897048; c4>
]

>>> print(stmt.subquery().select())
SELECT anon_1.c1, anon_1.c2, anon_1.c2, anon_1.c2, anon_1.c4
FROM (SELECT c1, c2, c3 AS c2, c2, c4) AS anon_1
```

[`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")은 문자열 “키”가 모호한 경우를 지원하기 위해 정수 인덱스에 의한 접근도 허용합니다:

```python
>>> stmt.selected_columns[2]
<sqlalchemy.sql.elements.Label object at 0x7fa540b3e2e8>
```

[`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 [`PrimaryKeyConstraint`](../core/constraints.md#sqlalchemy.schema.PrimaryKeyConstraint "sqlalchemy.schema.PrimaryKeyConstraint") 같은 객체에서 [`ColumnCollection`](../core/sqlelement.md#sqlalchemy.sql.expression.ColumnCollection "sqlalchemy.sql.expression.ColumnCollection")을 사용하는 경우에 맞추기 위해, 이러한 객체에 더 중요한 이전의 “중복 제거” 동작은 새 클래스 `DedupeColumnCollection`에 유지됩니다.

이 변경에는 익숙한 경고 `"Column %r on table %r being replaced by %r, which has the same key. Consider use_labels for select() statements."`가 **제거**된 것이 포함됩니다. `Select.apply_labels()`는 여전히 사용할 수 있고 ORM이 모든 SELECT 작업에 계속 사용하지만, 열 객체의 중복 제거를 의미하지는 않습니다. 다만 암묵적으로 생성된 레이블의 중복 제거는 의미합니다.

```pycon+sql
>>> from sqlalchemy import table
>>> user = table("user", column("id"), column("name"))
>>> stmt = select(user.c.id, user.c.name, user.c.id).apply_labels()
>>> print(stmt)
SELECT "user".id AS user_id, "user".name AS user_name, "user".id AS id_1
FROM "user"
```

마지막으로, 이 변경은 다음과 같은 사용 사례에서 SELECT 문의 열 개수와 위치가 주어진 그대로 반영되도록 보장하여 UNION 및 다른 `_selectable.CompoundSelect` 객체를 만들기 쉽게 해 줍니다.

```pycon+sql
>>> s1 = select(user, user.c.id)
>>> s2 = select(c1, c2, c3)
>>> from sqlalchemy import union
>>> u = union(s1, s2)
>>> print(u)
SELECT "user".id, "user".name, "user".id
FROM "user" UNION SELECT c1, c2, c3
```

[#4753](https://www.sqlalchemy.org/trac/ticket/4753)

### CAST 또는 유사한 것을 사용하는 단순 열 표현식의 열 레이블 개선

한 사용자가 PostgreSQL 데이터베이스에는 이름이 있는 열에 CAST 같은 함수를 사용할 때 결과 열의 이름이 내부 표현식과 같은 이름으로 지정되는 편리한 동작이 있다고 알려 주었습니다.

```text
test=> SELECT CAST(data AS VARCHAR) FROM foo;

data
------
 5
(1 row)
```

이를 통해 결과 행에서 열 이름(위에서는 `"data"`라는 이름 사용)을 잃지 않고 테이블 열에 CAST를 적용할 수 있습니다. 반면 MySQL/MariaDB 같은 데이터베이스와 대부분의 다른 데이터베이스에서는 열 이름을 전체 SQL 표현식에서 가져오므로 이식성이 그다지 좋지 않습니다.

```text
MariaDB [test]> SELECT CAST(data AS CHAR) FROM foo;
+--------------------+
| CAST(data AS CHAR) |
+--------------------+
| 5                  |
+--------------------+
1 row in set (0.003 sec)
```

SQLAlchemy Core 표현식에서는 위와 같은 원시 생성 이름을 다루는 일이 없습니다. SQLAlchemy가 이러한 표현식에 자동 레이블을 적용하기 때문이며, 지금까지 이는 항상 이른바 “익명” 표현식이었습니다.

```pycon+sql
>>> print(select(cast(foo.c.data, String)))
SELECT CAST(foo.data AS VARCHAR) AS anon_1     # old behavior
FROM foo
```

이러한 익명 표현식이 필요했던 이유는 SQLAlchemy의 `ResultProxy`가, 결과 행 처리 동작이 있었던 [`String`](../core/type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String") 데이터 타입 같은 데이터 타입을 올바른 열과 대응시키기 위해 결과 열 이름을 많이 사용했기 때문입니다. 따라서 가장 중요하게는 이름이 데이터베이스에 구애받지 않는 방식으로 쉽게 결정될 수 있으면서 모든 경우에 고유해야 했습니다. SQLAlchemy 1.0에서는 [#918](https://www.sqlalchemy.org/trac/ticket/918)의 일부로 결과 행의 이름 있는 열(구체적으로는 PEP-249 커서의 `cursor.description` 요소)에 대한 이 의존성이 축소되어 대부분의 Core SELECT 구성 요소에는 필요하지 않게 되었습니다. 릴리스 1.4에서는 시스템 전체가 [SELECT 객체와 파생된 FROM 절에서 중복된 열과 열 레이블을 허용함](#change-4753)에서와 같이 중복된 열 또는 레이블 이름을 가진 SELECT 문을 더 편하게 다루게 되었습니다. 그래서 이제 단일 열에 대한 단순한 수정, 가장 대표적으로 CAST에 대해 PostgreSQL의 합리적인 동작을 모방합니다.

```pycon+sql
>>> print(select(cast(foo.c.data, String)))
SELECT CAST(foo.data AS VARCHAR) AS data
FROM foo
```

이름이 없는 표현식에 대한 CAST의 경우, 이전 로직을 사용하여 일반적인 “익명” 레이블을 생성합니다.

```pycon+sql
>>> print(select(cast("hi there," + foo.c.data, String)))
SELECT CAST(:data_1 + foo.data AS VARCHAR) AS anon_1
FROM foo
```

[`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")에 대한 [`cast()`](../core/sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")는 CAST 안에서 렌더링되지 않는 레이블 표현식을 생략해야 하지만, 그럼에도 주어진 이름을 사용합니다.

```pycon+sql
>>> print(select(cast(("hi there," + foo.c.data).label("hello_data"), String)))
SELECT CAST(:data_1 + foo.data AS VARCHAR) AS hello_data
FROM foo
```

그리고 물론 항상 그랬듯이, [`Label`](../core/sqlelement.md#sqlalchemy.sql.expression.Label "sqlalchemy.sql.expression.Label")을 표현식 바깥쪽에 적용하여 “AS <name>” 레이블을 직접 적용할 수 있습니다.

```pycon+sql
>>> print(select(cast(("hi there," + foo.c.data), String).label("hello_data")))
SELECT CAST(:data_1 + foo.data AS VARCHAR) AS hello_data
FROM foo
```

[#4449](https://www.sqlalchemy.org/trac/ticket/4449)

### Oracle, SQL Server에서 LIMIT/OFFSET에 새로운 “컴파일 후” 바인드 매개변수 사용

1.4 시리즈의 주요 목표는 모든 Core SQL 구성 요소를 완전히 캐시할 수 있게 하는 것입니다. 즉 특정 [`Compiled`](../core/internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 구조는 함께 사용되는 SQL 매개변수와 관계없이 동일한 SQL 문자열을 생성하며, 여기에는 특히 일반적으로 페이지 매김과 “상위 N개” 스타일 결과에 사용되는 LIMIT 및 OFFSET 값을 지정하는 매개변수도 포함됩니다.

SQLAlchemy는 여러 해 동안 LIMIT/OFFSET 방식에 바인드 매개변수를 사용해 왔지만, 이러한 매개변수가 허용되지 않는 몇 가지 예외가 남아 있었습니다. 여기에는 다음과 같은 SQL Server “TOP N” 문이 포함됩니다.

```sql
SELECT TOP 5 mytable.id, mytable.data FROM mytable
```

Oracle의 경우도 마찬가지입니다. Oracle에서는 FIRST_ROWS() 힌트(`optimize_limits=True` 매개변수를 Oracle URL과 함께 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하면 SQLAlchemy가 사용함)가 바인드 매개변수를 허용하지 않을 뿐 아니라, ROWNUM 비교에 바인드 매개변수를 사용하면 더 느린 쿼리 계획이 생성된다고 보고되었습니다.

```sql
SELECT anon_1.id, anon_1.data FROM (
    SELECT /*+ FIRST_ROWS(5) */
    anon_2.id AS id,
    anon_2.data AS data,
    ROWNUM AS ora_rn FROM (
        SELECT mytable.id, mytable.data FROM mytable
    ) anon_2
    WHERE ROWNUM <= :param_1
) anon_1 WHERE ora_rn > :param_2
```

모든 문을 컴파일 수준에서 무조건 캐시할 수 있도록, “expanding IN 매개변수”와 같은 메커니즘을 활용하는 “컴파일 후” 매개변수라는 새로운 형태의 바인드 매개변수를 추가했습니다. 이는 DBAPI `cursor.execute()` 메서드에 보내기 전에 매개변수 값이 SQL 문자열에 문자 그대로 렌더링된다는 점을 제외하면 다른 바인드 매개변수와 동일하게 동작하는 [`bindparam()`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")입니다. 새 매개변수는 SQL Server 및 Oracle 방언이 내부적으로 사용하므로, 드라이버는 렌더링된 리터럴 값을 받지만 SQLAlchemy의 나머지 부분은 이를 여전히 바인드 매개변수로 간주할 수 있습니다. 위의 두 문을 `str(statement.compile(dialect=<dialect>))`으로 문자열화하면 이제 다음과 같습니다.

```sql
SELECT TOP [POSTCOMPILE_param_1] mytable.id, mytable.data FROM mytable
```

그리고 다음과 같습니다.

```sql
SELECT anon_1.id, anon_1.data FROM (
    SELECT /*+ FIRST_ROWS([POSTCOMPILE__ora_frow_1]) */
    anon_2.id AS id,
    anon_2.data AS data,
    ROWNUM AS ora_rn FROM (
        SELECT mytable.id, mytable.data FROM mytable
    ) anon_2
    WHERE ROWNUM <= [POSTCOMPILE_param_1]
) anon_1 WHERE ora_rn > [POSTCOMPILE_param_2]
```

`[POSTCOMPILE_<param>]` 형식은 “expanding IN”을 사용할 때도 볼 수 있습니다.

SQL 로깅 출력을 보면 문의 최종 형태를 확인할 수 있습니다.

```sql
SELECT anon_1.id, anon_1.data FROM (
    SELECT /*+ FIRST_ROWS(5) */
    anon_2.id AS id,
    anon_2.data AS data,
    ROWNUM AS ora_rn FROM (
        SELECT mytable.id AS id, mytable.data AS data FROM mytable
    ) anon_2
    WHERE ROWNUM <= 8
) anon_1 WHERE ora_rn > 3
```

“컴파일 후 매개변수” 기능은 [`bindparam.literal_execute`](../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.literal_execute "sqlalchemy.sql.expression.bindparam") 매개변수를 통해 공개 API로 노출되지만, 현재 일반적인 용도로 사용하기 위한 것은 아닙니다. 리터럴 값은 기반 데이터 타입의 [`TypeEngine.literal_processor()`](../core/type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor")를 사용하여 렌더링되는데, SQLAlchemy에서 이는 정수와 간단한 문자열 값만 지원하는 **극히 제한된** 범위를 가집니다.

[#4808](https://www.sqlalchemy.org/trac/ticket/4808)

### 서브트랜잭션에 따라 연결 수준 트랜잭션이 이제 비활성 상태가 될 수 있음

[`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에는 이제 내부 트랜잭션의 롤백으로 인해 [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 비활성 상태가 될 수 있는 동작이 포함됩니다. 그러나 [`Transaction`](../core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")은 자신이 롤백될 때까지 해제되지 않습니다.

이는 본질적으로 새로운 오류 조건으로, 내부 “서브” 트랜잭션이 롤백된 경우 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 문 실행을 진행하지 못하게 합니다. 이 동작은 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 매우 비슷하게 작동합니다. 여기서도 외부 트랜잭션이 시작된 경우 유효하지 않은 트랜잭션을 해제하려면 이를 롤백해야 하며, 이 동작은 [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](../faq/sessions.md#faq-session-rollback)에 설명되어 있습니다.

[`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")보다 덜 엄격한 동작 패턴을 가지고 있었지만, 이 변경은 서브트랜잭션이 DBAPI 트랜잭션을 롤백했는데도 외부 코드가 이를 알지 못하고 계속 진행하려 하여 실제로는 새 트랜잭션에서 작업을 실행하게 되는 경우를 식별하는 데 도움이 되므로 이루어졌습니다. [외부 트랜잭션에 Session 참여시키기 (테스트 모음 등)](../orm/session_transaction.md#session-external-transaction)에 설명된 “테스트 하네스” 패턴이 이런 일이 흔히 발생하는 곳입니다.

Core와 ORM의 “서브트랜잭션” 기능 자체가 사용 중단되었으며 버전 2.0에는 더 이상 존재하지 않습니다. 따라서 이 새로운 오류 조건도 일시적인 것이며, 서브트랜잭션이 제거되면 더 이상 적용되지 않습니다.

서브트랜잭션을 포함하지 않는 2.0 스타일 동작을 사용하려면 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.future`](../core/engines.md#sqlalchemy.create_engine.params.future "sqlalchemy.create_engine") 매개변수를 사용하세요.

이 오류 메시지는 오류 페이지의 [This connection is on an inactive transaction. Please rollback() fully before proceeding](../errors.md#error-8s2a)에 설명되어 있습니다.

### Enum 및 Boolean 데이터 타입이 더 이상 “제약 조건 생성”을 기본으로 하지 않음

[`Enum.create_constraint`](../core/type_basics.md#sqlalchemy.types.Enum.params.create_constraint "sqlalchemy.types.Enum") 및 [`Boolean.create_constraint`](../core/type_basics.md#sqlalchemy.types.Boolean.params.create_constraint "sqlalchemy.types.Boolean") 매개변수는 이제 기본값이 False입니다. 이는 이 두 데이터 타입의 이른바 “비네이티브” 버전이 생성될 때 기본적으로 CHECK 제약 조건이 생성되지 **않음**을 나타냅니다. 이러한 CHECK 제약 조건은 스키마 관리의 유지 보수를 복잡하게 하므로, 기본적으로 켜져 있기보다는 직접 선택하여 사용해야 합니다.

이러한 타입에 대해 CREATE CONSTRAINT를 내보내려면 이 플래그를 `True`로 설정하세요:

```python
class Spam(Base):
    __tablename__ = "spam"
    id = Column(Integer, primary_key=True)
    boolean = Column(Boolean(create_constraint=True))
    enum = Column(Enum("a", "b", "c", create_constraint=True))
```

[#5367](https://www.sqlalchemy.org/trac/ticket/5367)

## 새 기능 - ORM

### 열에 대한 Raiseload

로드되지 않은 어트리뷰트에 접근할 때 [`InvalidRequestError`](../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 발생시키는 “raiseload” 기능을 이제 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")의 [`defer.raiseload`](../orm/queryguide/columns.md#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") 매개변수를 통해 열 지향 어트리뷰트에도 사용할 수 있습니다. 이는 관계 로딩에 사용되는 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션과 같은 방식으로 작동합니다:

```python
book = session.query(Book).options(defer(Book.summary, raiseload=True)).first()

# would raise an exception
book.summary
```

매핑에서 열 수준 raiseload를 구성하려면 [`deferred()`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")의 [`deferred.raiseload`](../orm/queryguide/columns.md#sqlalchemy.orm.deferred.params.raiseload "sqlalchemy.orm.deferred") 매개변수를 사용할 수 있습니다. 그런 다음 쿼리 시점에 [`undefer()`](../orm/queryguide/columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 옵션을 사용하여 어트리뷰트를 즉시 로드할 수 있습니다:

```python
class Book(Base):
    __tablename__ = "book"

    book_id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    summary = deferred(Column(String(2000)), raiseload=True)
    excerpt = deferred(Column(Text), raiseload=True)

book_w_excerpt = session.query(Book).options(undefer(Book.excerpt)).first()
```

원래는 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트에 작동하는 기존 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션을 열 지향 어트리뷰트도 지원하도록 확장하는 것을 고려했습니다. 그러나 이렇게 하면 모든 관계의 로딩을 막을 수 있다고 문서화된 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")의 “와일드카드” 동작이 깨집니다:

```python
session.query(Order).options(joinedload(Order.items), raiseload("*"))
```

위에서 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 열도 수용하도록 확장했다면, 와일드카드가 열의 로딩까지 막게 되어 하위 호환되지 않는 변경이 되었을 것입니다. 또한 [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")가 열 표현식과 관계를 모두 다룬다면, 새 API를 추가하지 않고 위와 같이 관계 로드만 막는 효과를 어떻게 얻을 수 있을지도 분명하지 않습니다. 따라서 단순하게 유지하기 위해 열에 대한 옵션은 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")에 남아 있습니다.

> [`raiseload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") - 관계 로드에 대해 예외를 발생시키는 쿼리 옵션
>
> [`defer.raiseload`](../orm/queryguide/columns.md#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") - 열 표현식 로드에 대해 예외를 발생시키는 쿼리 옵션

이 변경의 일부로, 어트리뷰트 만료와 함께 사용되는 “deferred”의 동작이 변경되었습니다. 이전에는 객체가 만료된 것으로 표시된 다음 만료된 어트리뷰트 중 하나에 접근하여 만료가 해제되면, 매퍼 수준에서 “deferred”로 매핑된 어트리뷰트도 함께 로드되었습니다. 이제 매핑에서 지연된 어트리뷰트는 결코 “만료 해제”되지 않고, 지연 로더의 일부로 접근될 때만 로드되도록 변경되었습니다.

“deferred”로 매핑되지 않았지만 쿼리 시점에 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션을 통해 지연된 어트리뷰트는 객체나 어트리뷰트가 만료될 때 리셋됩니다. 즉 지연 옵션이 제거됩니다. 이는 이전에 있던 동작과 같습니다.

더 보기

[raiseload로 지연된 열 로드 방지하기](../orm/queryguide/columns.md#orm-queryguide-deferred-raiseload)

[#4826](https://www.sqlalchemy.org/trac/ticket/4826)

### psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함

[psycopg2 방언이 INSERT 문에 대해 기본적으로 RETURNING과 함께 “execute_values”를 제공함](#change-5401)의 변경은 Core에 “executemany” + “RETURNING”을 동시에 사용하는 지원을 추가하며, 이제 psycopg2 방언에서 psycopg2 `execute_values()` 확장을 사용하여 기본적으로 활성화됩니다. ORM 플러시 과정은 이제 이 기능을 활용하여, INSERT 문을 일괄 처리할 수 있는 성능상의 이점을 잃지 않으면서 새로 생성된 기본 키 값과 서버 기본값을 가져올 수 있습니다. 또한 psycopg2의 `execute_values()` 확장 자체가 psycopg2의 기본 “executemany” 구현에 비해 5배의 성능 향상을 제공합니다. 같은 문을 반복해서 호출하는 대신 하나의 문에 많은 “VALUES” 표현식을 포함하도록 INSERT 문을 다시 작성하기 때문입니다. 일반적으로 반복 호출 방식이 좋은 성능을 내려면 문을 미리 PREPARE할 것으로 기대되지만, psycopg2에는 그 기능이 없습니다.

SQLAlchemy는 예제에 [성능 테스트 모음](../orm/examples.md#examples-performance)을 포함하고 있으며, 여기서 1.3과 1.4에 대해 “batch_inserts” 러너가 생성한 시간을 비교할 수 있습니다. 대부분의 배치 삽입 유형에서 3배~5배의 속도 향상이 나타납니다.

```text
# 1.3
$ python -m examples.performance bulk_inserts --dburl postgresql://scott:tiger@localhost/test
test_flush_no_pk : (100000 iterations); total time 14.051527 sec
test_bulk_save_return_pks : (100000 iterations); total time 15.002470 sec
test_flush_pk_given : (100000 iterations); total time 7.863680 sec
test_bulk_save : (100000 iterations); total time 6.780378 sec
test_bulk_insert_mappings :  (100000 iterations); total time 5.363070 sec
test_core_insert : (100000 iterations); total time 5.362647 sec

# 1.4 with enhancement
$ python -m examples.performance bulk_inserts --dburl postgresql://scott:tiger@localhost/test
test_flush_no_pk : (100000 iterations); total time 3.820807 sec
test_bulk_save_return_pks : (100000 iterations); total time 3.176378 sec
test_flush_pk_given : (100000 iterations); total time 4.037789 sec
test_bulk_save : (100000 iterations); total time 2.604446 sec
test_bulk_insert_mappings : (100000 iterations); total time 1.204897 sec
test_core_insert : (100000 iterations); total time 0.958976 sec
```

`execute_values()` 확장은 SQLAlchemy가 로깅한 **이후에** psycopg2 계층에서 INSERT 문을 수정합니다. 따라서 SQL 로깅에서는 매개변수 집합이 일괄 처리되는 것은 볼 수 있지만, 여러 “values”가 결합되는 것은 애플리케이션 쪽에서 보이지 않습니다.

```text
2020-06-27 19:08:18,166 INFO sqlalchemy.engine.Engine INSERT INTO a (data) VALUES (%(data)s) RETURNING a.id
2020-06-27 19:08:18,166 INFO sqlalchemy.engine.Engine [generated in 0.00698s] ({'data': 'data 1'}, {'data': 'data 2'}, {'data': 'data 3'}, {'data': 'data 4'}, {'data': 'data 5'}, {'data': 'data 6'}, {'data': 'data 7'}, {'data': 'data 8'}  ... displaying 10 of 4999 total bound parameter sets ...  {'data': 'data 4998'}, {'data': 'data 4999'})
2020-06-27 19:08:18,254 INFO sqlalchemy.engine.Engine COMMIT
```

최종 INSERT 문은 PostgreSQL 쪽에서 문 로깅을 활성화하여 볼 수 있습니다.

```text
2020-06-27 19:08:18.169 EDT [26960] LOG:  statement: INSERT INTO a (data)
VALUES ('data 1'),('data 2'),('data 3'),('data 4'),('data 5'),('data 6'),('data
7'),('data 8'),('data 9'),('data 10'),('data 11'),('data 12'),
... ('data 999'),('data 1000') RETURNING a.id

2020-06-27 19:08:18.175 EDT
[26960] LOG:  statement: INSERT INTO a (data) VALUES ('data 1001'),('data
1002'),('data 1003'),('data 1004'),('data 1005 '),('data 1006'),('data
1007'),('data 1008'),('data 1009'),('data 1010'),('data 1011'), ...
```

이 기능은 기본적으로 행을 1000개 단위로 묶어 일괄 처리하며, [Psycopg2 빠른 실행 도우미](../dialects/postgresql.md#psycopg2-executemany-mode)에 문서화된 `executemany_values_page_size` 인수로 조정할 수 있습니다.

[#5263](https://www.sqlalchemy.org/trac/ticket/5263)

### ORM 대량 업데이트 및 삭제가 가능한 경우 “fetch” 전략에 RETURNING을 사용함

“fetch” 전략을 사용하는 ORM 대량 업데이트 또는 삭제는:

```python
sess.query(User).filter(User.age > 29).update(
    {"age": User.age - 10}, synchronize_session="fetch"
)
```

백엔드 데이터베이스가 지원하는 경우 이제 RETURNING을 사용합니다. 현재 여기에는 PostgreSQL과 SQL Server가 포함됩니다(Oracle 방언은 여러 행의 RETURNING을 지원하지 않습니다).

```text
UPDATE users SET age_int=(users.age_int - %(age_int_1)s) WHERE users.age_int > %(age_int_2)s RETURNING users.id
[generated in 0.00060s] {'age_int_1': 10, 'age_int_2': 29}
Col ('id',)
Row (2,)
Row (4,)
```

여러 행의 RETURNING을 지원하지 않는 백엔드의 경우, 기본 키에 대한 SELECT를 미리 내보내는 이전 접근 방식을 여전히 사용합니다.

```text
SELECT users.id FROM users WHERE users.age_int > %(age_int_1)s
[generated in 0.00043s] {'age_int_1': 29}
Col ('id',)
Row (2,)
Row (4,)
UPDATE users SET age_int=(users.age_int - %(age_int_1)s) WHERE users.age_int > %(age_int_2)s
[generated in 0.00102s] {'age_int_1': 10, 'age_int_2': 29}
```

이 변경의 까다로운 과제 중 하나는 수평 샤딩 확장 같은 사례를 지원하는 것입니다. 이 경우 단일 대량 업데이트 또는 삭제가 여러 백엔드로 다중화될 수 있으며, 그중 일부는 RETURNING을 지원하고 일부는 지원하지 않습니다. 새로운 1.4 실행 아키텍처는 이 경우를 지원하므로, 백엔드에 종속될 새로운 “returning” 전략을 추가할 필요 없이 “fetch” 전략을 그대로 두고 SELECT 사용으로 자연스럽게 대체할 수 있습니다.

이 변경의 일부로 “fetch” 전략도 훨씬 효율적이 되었습니다. SET 절에 사용된 Python 표현식을 Python에서 평가할 수 있는 경우, 더 이상 행과 일치하는 것으로 찾아낸 객체를 만료시키지 않습니다. 대신 “evaluate” 전략과 같은 방식으로 객체에 직접 할당합니다. 평가할 수 없는 SQL 표현식에 대해서만 어트리뷰트를 만료시키는 방식으로 대체합니다. “evaluate” 전략도 평가할 수 없는 값에 대해 “expire”로 대체하도록 개선되었습니다.

## 동작 변경 - ORM

### Query가 반환하는 “KeyedTuple” 객체가 Row로 교체됨

[RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](#change-4710-core)에서 논의한 대로, Core `RowProxy` 객체는 이제 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")라는 클래스로 교체되었습니다. 기반 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체는 이제 네임드 튜플처럼 더 완전하게 동작하므로, 이전의 “KeyedTuple” 클래스 대신 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 반환하는 튜플 형태 결과의 기반으로 사용됩니다.

그 근거는 SQLAlchemy 2.0까지 Core와 ORM SELECT 문이 모두 네임드 튜플처럼 동작하는 동일한 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 객체를 사용하여 결과 행을 반환하도록 하는 것입니다. 딕셔너리 형태의 기능은 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")에서 [`Row._mapping`](../core/connections.md#sqlalchemy.engine.Row._mapping "sqlalchemy.engine.Row._mapping") 어트리뷰트를 통해 사용할 수 있습니다. 그동안 Core 결과 집합은 하위 호환성을 위해 이전의 딕셔너리/튜플 혼합 동작을 유지하는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 서브클래스 `LegacyRow`를 사용하며, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 반환하는 ORM 튜플 결과에는 [`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row") 클래스를 직접 사용합니다.

[`Row`](../core/connections.md#sqlalchemy.engine.Row "sqlalchemy.engine.Row")의 기능 집합 대부분을 ORM에서도 사용할 수 있도록 노력했습니다. 즉 문자열 이름과 엔티티/열에 의한 접근이 모두 작동해야 합니다:

```python
row = s.query(User, Address).join(User.addresses).first()

row._mapping[User]  # same as row[0]
row._mapping[Address]  # same as row[1]
row._mapping["User"]  # same as row[0]
row._mapping["Address"]  # same as row[1]

u1 = aliased(User)
row = s.query(u1).only_return_tuples(True).first()
row._mapping[u1]  # same as row[0]

row = s.query(User.id, Address.email_address).join(User.addresses).first()

row._mapping[User.id]  # same as row[0]
row._mapping["id"]  # same as row[0]
row._mapping[users.c.id]  # same as row[0]
```

더 보기

[RowProxy는 더 이상 “프록시”가 아니며, 이제 Row라고 불리고 향상된 네임드 튜플처럼 동작함](#change-4710-core)

[#4710](https://www.sqlalchemy.org/trac/ticket/4710).

### Session이 새로운 “autobegin” 동작을 제공함

이전에는 기본 모드인 `autocommit=False`의 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 생성 즉시 내부적으로 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 시작했으며, [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 또는 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출할 때마다 그 뒤에 새 객체를 추가로 생성했습니다.

새 동작에서는 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 또는 [`Session.execute()`](../orm/session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute") 같은 메서드가 호출될 때 이 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체가 필요에 따라서만 생성됩니다. 그러나 이제 `autocommit=False` 모드에서도 트랜잭션을 시작하기 위해 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin")을 명시적으로 호출할 수 있으므로, future 스타일 `_base.Connection`의 동작과 일치합니다.

이것이 나타내는 동작 변경은 다음과 같습니다.

- [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 이제 `autocommit=False` 모드에서도 트랜잭션이 시작되지 않은 상태일 수 있습니다. 이전에는 이 상태를 “autocommit” 모드에서만 사용할 수 있었습니다.
- 이 상태에서 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 및 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드는 아무 작업도 하지 않습니다. 모든 객체를 만료시키기 위해 이 메서드에 의존하는 코드는 사용 사례에 맞게 [`Session.begin()`](../orm/session_api.md#sqlalchemy.orm.Session.begin "sqlalchemy.orm.Session.begin") 또는 [`Session.expire_all()`](../orm/session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 명시적으로 사용해야 합니다.
- [`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트 훅은 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 생성되는 즉시, 또는 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이나 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")이 완료된 직후에 발생하지 않습니다.
- [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드도 새로운 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")의 암묵적 시작을 의미하지 않습니다.

더 보기

[자동 시작](../orm/session_basics.md#session-autobegin)

#### 근거

`autocommit=False`라는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 기본 동작은 역사적으로 `Session.transaction` 어트리뷰트를 통해 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연결된 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체가 항상 존재함을 의미했습니다. 해당 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")이 커밋, 롤백 또는 닫기로 완료되면 즉시 새 객체로 교체되었습니다. [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 자체는 연결 지향 자원의 사용을 의미하지 않으므로, 이 오래된 동작에는 `Session.transaction`의 상태가 항상 None이 아니라고 예측할 수 있다는 특별한 우아함이 있었습니다.

그러나 참조 순환을 크게 줄이려는 [#5056](https://www.sqlalchemy.org/trac/ticket/5056) 계획의 일환으로 보면, 이 가정은 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출해도 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체에 여전히 참조 순환이 있어 정리 비용이 더 많이 든다는 것을 의미합니다. [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 생성하는 데 작은 오버헤드가 있다는 점은 말할 것도 없습니다. 예를 들어 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit")을 호출한 다음 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출하는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 불필요한 오버헤드가 생기게 됩니다.

따라서 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")는 이제 내부적으로 `self._transaction`이라고 부르는 `self.transaction`의 내부 상태를 None으로 두어야 하며, 새로운 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction")은 필요할 때만 생성해야 한다고 결정했습니다. 일관성과 코드 커버리지를 위해 이 동작은 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")가 호출될 때뿐 아니라 “autobegin”이 예상되는 모든 지점을 포함하도록 확장되었습니다.

특히 이로 인해 [`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트 훅을 구독하는 애플리케이션에는 동작 변경이 생깁니다. 이전에는 이 이벤트가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 처음 생성될 때, 그리고 이전 트랜잭션을 닫고 [`SessionEvents.after_transaction_end()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_end "sqlalchemy.orm.SessionEvents.after_transaction_end")를 내보내는 대부분의 작업에서 발생했습니다. 새 동작에서는 [`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create")가 필요에 따라 발생합니다. 즉 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 아직 새로운 [`SessionTransaction`](../orm/session_api.md#sqlalchemy.orm.SessionTransaction "sqlalchemy.orm.SessionTransaction") 객체를 생성하지 않은 상태에서 [`Session.add()`](../orm/session_api.md#sqlalchemy.orm.Session.add "sqlalchemy.orm.Session.add") 및 [`Session.delete()`](../orm/session_api.md#sqlalchemy.orm.Session.delete "sqlalchemy.orm.Session.delete") 같은 메서드를 통해 매핑된 객체가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연결될 때, `Session.transaction` 어트리뷰트가 호출될 때, [`Session.flush()`](../orm/session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 메서드에 완료할 작업이 있을 때 등에 발생합니다.

또한 모든 객체를 무조건 만료시키기 위해 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 또는 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드에 의존하는 코드는 더 이상 그렇게 할 수 없습니다. 변경이 발생하지 않았을 때 모든 객체를 만료시켜야 하는 코드는 이 경우 [`Session.expire_all()`](../orm/session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 호출해야 합니다.

[`SessionEvents.after_transaction_create()`](../orm/events.md#sqlalchemy.orm.SessionEvents.after_transaction_create "sqlalchemy.orm.SessionEvents.after_transaction_create") 이벤트가 발생하는 시점의 변경과 [`Session.commit()`](../orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 또는 [`Session.rollback()`](../orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback")이 아무 작업도 하지 않는다는 점 외에는, 이 변경이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 동작에 사용자가 볼 수 있는 다른 영향을 주지는 않습니다. [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")은 [`Session.close()`](../orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")가 호출된 뒤에도 새 작업에 계속 사용할 수 있으며, [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 및 데이터베이스 자체와 상호 작용하는 순서도 영향을 받지 않습니다. 이러한 작업은 이미 필요에 따라 수행되고 있었기 때문입니다.

[#5074](https://www.sqlalchemy.org/trac/ticket/5074)

### viewonly 관계는 backref를 동기화하지 않음

1.3.14의 [#5149](https://www.sqlalchemy.org/trac/ticket/5149)에서 SQLAlchemy는 대상 관계에 [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그와 함께 [`relationship.backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 또는 [`relationship.back_populates`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 키워드를 동시에 사용하면 경고를 내보내기 시작했습니다. “viewonly” 관계는 그 관계에 이루어진 변경을 실제로 저장하지 않으므로 오해를 일으키는 동작이 발생할 수 있었기 때문입니다. 그러나 [#5237](https://www.sqlalchemy.org/trac/ticket/5237)에서는 이 동작을 다듬고자 했습니다. viewonly 관계에 backref를 설정하는 정당한 사용 사례가 있기 때문입니다. 예를 들어 관계 지연 로더가 다른 방향의 추가 즉시 로드가 필요하지 않음을 판단하기 위해 일부 경우에 back populates 어트리뷰트를 사용하고, back populates를 매퍼 내부 검사에 사용할 수 있으며, [`backref()`](../orm/relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref")는 양방향 관계를 설정하는 편리한 방법이 될 수 있습니다.

그래서 해결책은 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship") 플래그를 사용하여 backref에서 발생하는 “변경”을 선택 사항으로 만드는 것이었습니다. 1.4에서 [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")도 설정하는 관계 대상의 경우 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship")의 기본값은 False입니다. 이는 viewonly인 관계에 이루어진 변경이 반대쪽이나 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 상태에 어떤 식으로도 영향을 주지 않음을 나타냅니다:

```python
class User(Base):
    # ...

    addresses = relationship(Address, backref=backref("user", viewonly=True))

class Address(Base): ...

u1 = session.query(User).filter_by(name="x").first()

a1 = Address()
a1.user = u1
```

위에서 `a1` 객체는 `u1.addresses` 컬렉션에 추가되지 **않으며**, `a1` 객체가 세션에 추가되지도 않습니다. 이전에는 이 두 가지가 모두 참이었습니다. 이제 이것이 기본 동작이므로, [`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")가 `False`일 때 [`relationship.sync_backref`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.sync_backref "sqlalchemy.orm.relationship")를 `False`로 설정해야 한다는 경고는 더 이상 발생하지 않습니다.

[#5237](https://www.sqlalchemy.org/trac/ticket/5237)

### cascade_backrefs 동작이 사용 중단되어 2.0에서 제거될 예정임

SQLAlchemy에는 오래전부터 backref 할당을 기반으로 객체를 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 캐스케이드하는 동작이 있었습니다. 아래의 `User`가 이미 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있을 때, 양방향 관계가 설정되어 있다고 가정하면 이를 `Address` 객체의 `Address.user` 어트리뷰트에 할당하는 시점에 `Address`도 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 들어가게 됩니다:

```python
u1 = User()
session.add(u1)

a1 = Address()
a1.user = u1  # <--- adds "a1" to the Session
```

위 동작은 backref 동작의 의도하지 않은 부수 효과였습니다. `a1.user`는 `u1.addresses.append(a1)`을 의미하므로 `a1`이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 캐스케이드되었던 것입니다. 이는 1.4 전체에 걸쳐 기본 동작으로 유지됩니다. 어느 시점에 위 동작을 비활성화하기 위한 새 플래그 [`relationship.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship")가 추가되었으며, 관계가 `relationship.backref`로 지정된 경우 이를 설정하기 위한 [`backref.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.backref.params.cascade_backrefs "sqlalchemy.orm.backref")도 함께 추가되었습니다. 이 동작이 뜻밖일 수 있고, 객체가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 너무 일찍 들어가 시기상조로 플러시되는 일부 작업을 방해하기도 하기 때문입니다.

2.0에서 기본 동작은 “cascade_backrefs”가 False인 것이며, 이는 일반적으로 바람직한 동작이 아니므로 “True” 동작은 아예 없어집니다. 2.0 사용 중단 경고가 활성화되면 “backref 캐스케이드”가 실제로 일어날 때 경고가 발생합니다. 새 동작을 얻으려면 1.3 이하에서 이미 지원되는 것처럼 대상 관계에서 [`relationship.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 및 [`backref.cascade_backrefs`](../orm/relationship_api.md#sqlalchemy.orm.backref.params.cascade_backrefs "sqlalchemy.orm.backref")를 `False`로 설정하거나, 또는 [`Session.future`](../orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그를 사용하여 [2.0-style](../glossary.md#term-1) 모드를 활용하세요:

```python
Session = sessionmaker(engine, future=True)

with Session() as session:
    u1 = User()
    session.add(u1)

    a1 = Address()
    a1.user = u1  # <--- will not add "a1" to the Session
```

[#5150](https://www.sqlalchemy.org/trac/ticket/5150)

### 즉시 로더가 만료 해제 작업 중에 실행됨

오랫동안 요구되어 온 동작은, 만료된 객체에 접근할 때 구성된 즉시 로더가 실행되어 객체가 새로 고쳐지거나 달리 만료 해제될 때 만료된 객체의 관계를 즉시 로드하는 것이었습니다. 이 동작이 이제 추가되었습니다. 따라서 만료된 객체가 만료 해제되거나 객체가 새로 고쳐질 때 joinedloader는 평소처럼 인라인 JOIN을 추가하고, selectin/subquery 로더는 주어진 관계에 대해 “immediateload” 작업을 실행합니다:

```python
>>> a1 = session.query(A).options(joinedload(A.bs)).first()
>>> a1.data = "new data"
>>> session.commit()
```

위에서 `A` 객체는 `bs` 컬렉션을 즉시 로드하기 위해 연결된 `joinedload()` 옵션과 함께 로드되었습니다. `session.commit()` 이후 객체의 상태는 만료됩니다. `.data` 열 어트리뷰트에 접근하면 객체가 새로 고쳐지며, 이제 여기에 joinedload 작업도 포함됩니다.

```pycon+sql
>>> a1.data
SELECT a.id AS a_id, a.data AS a_data, b_1.id AS b_1_id, b_1.a_id AS b_1_a_id
FROM a LEFT OUTER JOIN b AS b_1 ON a.id = b_1.a_id
WHERE a.id = ?
```

이 동작은 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 직접 적용된 로더 전략과, 객체가 원래 해당 쿼리로 로드된 경우 [`Query.options()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.options "sqlalchemy.orm.Query.options")와 함께 사용된 옵션 모두에 적용됩니다.

“보조” 즉시 로더인 “selectinload”와 “subqueryload”의 경우, 단일 객체의 어트리뷰트를 즉시 로드하는 데 이 로더들의 SQL 전략은 필요하지 않습니다. 따라서 새로 고침 시나리오에서는 대신 “immediateload” 전략을 호출합니다. 이는 “lazyload”가 내보내는 쿼리와 비슷하며 추가 쿼리로 내보내집니다.

```pycon+sql
>>> a1 = session.query(A).options(selectinload(A.bs)).first()
>>> a1.data = "new data"
>>> session.commit()
>>> a1.data
SELECT a.id AS a_id, a.data AS a_data
FROM a
WHERE a.id = ?
(1,)
SELECT b.id AS b_id, b.a_id AS b_a_id
FROM b
WHERE ? = b.a_id
(1,)
```

로더 옵션은 다른 방식으로 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 들어온 객체에는 적용되지 않는다는 점에 유의하세요. 즉 `a1` 객체가 이 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 방금 저장되었거나, 즉시 로딩 옵션이 적용되기 전에 다른 쿼리로 로드된 경우, 그 객체에는 연결된 즉시 로드 옵션이 없습니다. 이는 새로운 개념은 아니지만, 새로 고침 시 즉시 로드 동작을 찾는 사용자에게는 더 눈에 띌 수 있습니다.

[#1763](https://www.sqlalchemy.org/trac/ticket/1763)

### `deferred()`, `with_expression()` 같은 열 로더는 가장 바깥쪽의 전체 엔티티 쿼리에 지정된 경우에만 효력이 있음

참고

이 변경 사항은 이 문서의 이전 버전에는 없었지만 모든 SQLAlchemy 1.4 버전에 해당합니다.

1.3 및 이전 버전에서 한 번도 지원되지 않았지만 그럼에도 특정한 효과가 있던 동작은, 각 서브쿼리의 열 절에 어떤 SQL 표현식이 들어갈지 제어하기 위해 서브쿼리 안에서 [`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")와 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 같은 열 로더 옵션을 다른 용도로 사용하는 것이었습니다. 일반적인 예는 다음과 같은 UNION 쿼리를 구성하는 것입니다:

```python
q1 = session.query(User).options(with_expression(User.expr, literal("u1")))
q2 = session.query(User).options(with_expression(User.expr, literal("u2")))

q1.union_all(q2).all()
```

버전 1.3에서는 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션이 다음과 같이 UNION의 각 요소에 적용되었습니다.

```sql
SELECT anon_1.anon_2 AS anon_1_anon_2, anon_1.user_account_id AS anon_1_user_account_id,
anon_1.user_account_name AS anon_1_user_account_name
FROM (
    SELECT ? AS anon_2, user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
    UNION ALL
    SELECT ? AS anon_3, user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
) AS anon_1
('u1', 'u2')
```

SQLAlchemy 1.4에서는 로더 옵션의 개념이 더 엄격해져서 **쿼리의 가장 바깥쪽 부분에만** 적용됩니다. 이는 반환할 실제 ORM 엔티티를 채우기 위한 SELECT입니다. 위 쿼리는 1.4에서 다음을 생성합니다.

```sql
SELECT ? AS anon_1, anon_2.user_account_id AS anon_2_user_account_id,
anon_2.user_account_name AS anon_2_user_account_name
FROM (
    SELECT user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
    UNION ALL
    SELECT user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
) AS anon_2
('u1',)
```

즉 모든 로더 옵션은 최상위 수준에만 있어야 하므로, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 옵션은 UNION의 첫 번째 요소에서 가져왔습니다. 두 번째 쿼리의 옵션은 무시되었습니다.

#### 근거

이 동작은 이제 1.3 이하를 포함한 모든 SQLAlchemy 버전에서 [`joinedload()`](../orm/queryguide/relationships.md#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 같은 관계 로더 옵션을 비롯한 다른 종류의 로더 옵션의 동작과 더 가깝게 일치합니다. 이러한 옵션은 UNION 상황에서 이미 쿼리의 최상위 수준으로 복사되었으며, UNION의 첫 번째 요소에서만 가져오고 쿼리의 다른 부분에 있는 옵션은 버렸습니다.

위에서 상당히 임의적임을 보인 이 암묵적 복사와 선택적인 옵션 무시는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에만 있는 레거시 동작이며, [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")와 그 [`Query.union_all()`](../orm/queryguide/query.md#sqlalchemy.orm.Query.union_all "sqlalchemy.orm.Query.union_all") 적용 방식이 부족한 대표적인 예입니다. 단일 SELECT를 자기 자신과 다른 쿼리의 UNION으로 바꾸는 방법과 그 새 문에 로더 옵션을 적용하는 방법이 모호하기 때문입니다.

[`defer()`](../orm/queryguide/columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")를 사용하는 더 흔한 경우를 보면 SQLAlchemy 1.4의 동작이 1.3보다 전반적으로 우수함을 알 수 있습니다. 다음 쿼리는:

```python
q1 = session.query(User).options(defer(User.name))
q2 = session.query(User).options(defer(User.name))

q1.union_all(q2).all()
```

1.3에서는 어색하게도 내부 쿼리에 NULL을 추가한 다음 이를 SELECT했습니다.

```sql
SELECT anon_1.anon_2 AS anon_1_anon_2, anon_1.user_account_id AS anon_1_user_account_id
FROM (
    SELECT NULL AS anon_2, user_account.id AS user_account_id
    FROM user_account
    UNION ALL
    SELECT NULL AS anon_2, user_account.id AS user_account_id
    FROM user_account
) AS anon_1
```

모든 쿼리에 동일한 옵션이 설정되어 있지 않으면, 위 시나리오는 올바른 UNION을 구성할 수 없어 오류를 발생시켰습니다.

반면 1.4에서는 옵션이 최상위 계층에만 적용되어 `User.name`의 가져오기를 생략하며, 이러한 복잡성을 피할 수 있습니다.

```sql
SELECT anon_1.user_account_id AS anon_1_user_account_id
FROM (
    SELECT user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
    UNION ALL
    SELECT user_account.id AS user_account_id, user_account.name AS user_account_name
    FROM user_account
) AS anon_1
```

#### 올바른 접근 방식

[2.0-style](../glossary.md#term-1) 쿼리를 사용하면 현재 경고는 발생하지 않지만, 중첩된 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션은 로드되는 엔티티에 적용되지 않으므로 일관되게 무시되며, 어디로도 암묵적으로 복사되지 않습니다. 아래 쿼리는 [`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 호출에 대해 아무런 출력도 생성하지 않습니다:

```python
s1 = select(User).options(with_expression(User.expr, literal("u1")))
s2 = select(User).options(with_expression(User.expr, literal("u2")))

stmt = union_all(s1, s2)

session.scalars(select(User).from_statement(stmt)).all()
```

다음 SQL을 생성합니다.

```sql
SELECT user_account.id, user_account.name
FROM user_account
UNION ALL
SELECT user_account.id, user_account.name
FROM user_account
```

[`with_expression()`](../orm/queryguide/columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 `User` 엔티티에 올바르게 적용하려면, 각 SELECT의 열 절 안에 일반 SQL 표현식을 사용하고 이 옵션을 쿼리의 가장 바깥쪽 수준에 적용해야 합니다:

```python
s1 = select(User, literal("u1").label("some_literal"))
s2 = select(User, literal("u2").label("some_literal"))

stmt = union_all(s1, s2)

session.scalars(
    select(User)
    .from_statement(stmt)
    .options(with_expression(User.expr, stmt.selected_columns.some_literal))
).all()
```

그러면 예상된 SQL이 생성됩니다.

```sql
SELECT user_account.id, user_account.name, ? AS some_literal
FROM user_account
UNION ALL
SELECT user_account.id, user_account.name, ? AS some_literal
FROM user_account
```

`User` 객체 자체의 내용에는 이 표현식이 `User.expr` 아래에 포함됩니다.

### 임시(transient) 객체에서 초기화되지 않은 컬렉션 어트리뷰트에 접근해도 더 이상 __dict__를 변경하지 않음

새로 생성된 객체의 매핑된 어트리뷰트에 접근하면 `AttributeError`를 발생시키는 대신 암묵적으로 생성된 값을 반환하는 것이 항상 SQLAlchemy의 동작이었습니다. 예를 들어 스칼라 어트리뷰트에는 `None`을, 리스트를 담는 관계에는 `[]`를 반환합니다:

```python
>>> u1 = User()
>>> u1.name
None
>>> u1.addresses
[]
```

위 동작의 근거는 원래 ORM 객체를 더 쉽게 다룰 수 있게 하는 것이었습니다. ORM 객체는 아무 상태 없이 처음 생성될 때 빈 행을 나타내므로, 접근되지 않은 어트리뷰트가 스칼라의 경우 `None`(또는 SQL NULL)으로, 관계의 경우 빈 컬렉션으로 해석되는 것은 직관적입니다. 특히 빈 컬렉션을 먼저 수동으로 생성하고 할당하지 않고도 새 컬렉션을 변경할 수 있는 매우 흔한 패턴을 가능하게 합니다:

```python
>>> u1 = User()
>>> u1.addresses.append(Address())  # no need to assign u1.addresses = []
```

SQLAlchemy 버전 1.0까지는 스칼라 어트리뷰트와 컬렉션 모두에 대해 이 초기화 시스템이 `None` 또는 빈 컬렉션을 객체의 상태(예: `__dict__`)에 *채워 넣는* 방식으로 동작했습니다. 이는 다음 두 연산이 동등함을 의미했습니다:

```python
>>> u1 = User()
>>> u1.name = None  # explicit assignment

>>> u2 = User()
>>> u2.name  # implicit assignment just by accessing it
None
```

위에서 `u1`과 `u2`는 모두 `name` 어트리뷰트의 값에 `None` 값이 채워집니다. 이는 SQL NULL이므로, ORM은 SQL 수준 기본값이 있으면 그것이 적용되도록 INSERT에 이러한 값을 포함하지 않고 건너뛰며, 없으면 데이터베이스 쪽에서 값이 기본적으로 NULL이 됩니다.

버전 1.0에서는 [기존 값이 없는 어트리뷰트에 관한 어트리뷰트 이벤트 및 기타 작업의 변경](migration_10.md#migration-3061)의 일부로 이 동작이 다듬어져, `None` 값이 더 이상 `__dict__`에 채워지지 않고 반환되기만 했습니다. 이 변경은 getter 연산의 변경 부수 효과를 제거한 것 외에도, 실제로 `None`을 할당하여 서버 기본값이 있는 열을 NULL 값으로 설정할 수 있게 했습니다. 이제 이는 단순히 값을 읽는 것과 구별됩니다.

그러나 이 변경은 컬렉션을 수용하지 않았습니다. 할당되지 않은 빈 컬렉션을 반환하면 이 가변 컬렉션이 매번 달라지고, 그에 대해 호출되는 변경 연산(예: append, add 등)도 올바르게 수용할 수 없기 때문입니다. 이 동작은 대체로 누구에게도 방해가 되지 않았지만, 결국 [#4519](https://www.sqlalchemy.org/trac/ticket/4519)에서 이 빈 컬렉션이 해로울 수 있는 예외적인 경우가 확인되었습니다. 바로 객체가 세션에 병합될 때입니다:

```python
>>> u1 = User(id=1)  # create an empty User to merge with id=1 in the database
>>> merged1 = session.merge(
...     u1
... )  # value of merged1.addresses is unchanged from that of the DB

>>> u2 = User(id=2)  # create an empty User to merge with id=2 in the database
>>> u2.addresses
[]
>>> merged2 = session.merge(u2)  # value of merged2.addresses has been emptied in the DB
```

위에서 `merged1`의 `.addresses` 컬렉션에는 이미 데이터베이스에 있던 모든 `Address()` 객체가 포함됩니다. `merged2`는 그렇지 않습니다. 빈 리스트가 암묵적으로 할당되어 있으므로 `.addresses` 컬렉션이 지워집니다. 이는 이 변경 부수 효과가 실제로 데이터베이스 자체를 변경할 수 있는 예입니다.

비영속 객체의 존재하지 않는 어트리뷰트에 대해 모든 경우에 `AttributeError`를 발생시키고 모든 컬렉션을 명시적으로 할당하도록 요구하는 등, 어트리뷰트 시스템이 엄격한 “일반 Python” 동작을 사용하기 시작해야 할지도 고려했습니다. 그러나 이러한 변경은 여러 해 동안 이 동작에 의존해 온 수많은 애플리케이션에 지나치게 극단적일 가능성이 높습니다. 복잡한 배포 / 하위 호환성 문제로 이어지고, 이전 동작을 복원하는 우회 방법이 널리 퍼질 가능성도 있어, 어차피 전체 변경이 효과를 잃게 됩니다.

따라서 이 변경은 기본값을 생성하는 동작은 유지하되, 컬렉션 시스템에 추가 메커니즘을 더하여 스칼라의 비변경 동작을 마침내 컬렉션에서도 실현하는 것입니다. 빈 어트리뷰트에 접근하면 새 컬렉션이 생성되어 상태와 연결되지만, 실제로 변경될 때까지 `__dict__`에는 추가되지 않습니다:

```python
>>> u1 = User()
>>> l1 = u1.addresses  # new list is created, associated with the state
>>> assert u1.addresses is l1  # you get the same list each time you access it
>>> assert (
...     "addresses" not in u1.__dict__
... )  # but it won't go into __dict__ until it's mutated
>>> from sqlalchemy import inspect
>>> inspect(u1).attrs.addresses.history
History(added=None, unchanged=None, deleted=None)
```

리스트가 변경되면 데이터베이스에 저장될 추적된 변경 사항의 일부가 됩니다:

```python
>>> l1.append(Address())
>>> assert "addresses" in u1.__dict__
>>> inspect(u1).attrs.addresses.history
History(added=[<__main__.Address object at 0x7f49b725eda0>], unchanged=[], deleted=[])
```

이 변경은 어떤 식으로든 기존 애플리케이션에 *거의* 영향을 주지 않을 것으로 예상됩니다. 다만 일부 애플리케이션이 이 컬렉션의 암묵적 할당에 의존하고 있을 수 있음이 확인되었습니다. 예를 들어 `__dict__`를 기반으로 객체에 특정 값이 들어 있는지 단언하는 경우입니다:

```python
>>> u1 = User()
>>> u1.addresses
[]
# this will now fail, would pass before
>>> assert {k: v for k, v in u1.__dict__.items() if not k.startswith("_")} == {
...     "addresses": []
... }
```

또는 컬렉션에 접근할 때 지연 로드가 필요하지 않도록 보장하려는 (솔직히 어색한) 아래 코드도 이제 실패합니다:

```python
>>> u1 = User()
>>> u1.addresses
[]
>>> s.add(u1)
>>> s.flush()
>>> s.close()
>>> u1.addresses  # <-- will fail, .addresses is not loaded and object is detached
```

컬렉션의 암묵적 변경 동작에 의존하는 애플리케이션은 원하는 컬렉션을 명시적으로 할당하도록 변경해야 합니다:

```python
>>> u1.addresses = []
```

[#4519](https://www.sqlalchemy.org/trac/ticket/4519)

### “New instance conflicts with existing identity” 오류가 이제 경고임

SQLAlchemy에는 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 삽입될 객체의 기본 키가 이미 존재하는 객체의 기본 키와 같은 경우를 감지하는 로직이 항상 있었습니다:

```python
class Product(Base):
    __tablename__ = "product"

    id = Column(Integer, primary_key=True)

session = Session(engine)

# add Product with primary key 1
session.add(Product(id=1))
session.flush()

# add another Product with same primary key
session.add(Product(id=1))
s.commit()  # <-- will raise FlushError
```

변경 사항은 [`FlushError`](../orm/exceptions.md#sqlalchemy.orm.exc.FlushError "sqlalchemy.orm.exc.FlushError")가 경고로만 바뀐 것입니다.

```text
sqlalchemy/orm/persistence.py:408: SAWarning: New instance <Product at 0x7f1ff65e0ba8> with identity key (<class '__main__.Product'>, (1,), None) conflicts with persistent instance <Product at 0x7f1ff60a4550>
```

그 이후 이 조건에서는 데이터베이스에 행을 삽입하려고 시도하며 [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")가 발생합니다. 이는 기본 키 식별자가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 아직 존재하지 않았을 때 발생하는 것과 같은 오류입니다.

```text
sqlalchemy.exc.IntegrityError: (sqlite3.IntegrityError) UNIQUE constraint failed: product.id
```

그 근거는 세이브포인트를 사용하여 흔히 하는 것처럼, 중복을 잡아내기 위해 [`IntegrityError`](../core/exceptions.md#sqlalchemy.exc.IntegrityError "sqlalchemy.exc.IntegrityError")를 사용하는 코드가 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 기존 상태와 관계없이 작동할 수 있게 하는 것입니다:

```python
# add another Product with same primary key
try:
    with session.begin_nested():
        session.add(Product(id=1))
except exc.IntegrityError:
    print("row already exists")
```

이전에는 위 로직이 완전히 실현 가능하지 않았습니다. 기존 식별자를 가진 `Product` 객체가 이미 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 있는 경우, 코드가 [`FlushError`](../orm/exceptions.md#sqlalchemy.orm.exc.FlushError "sqlalchemy.orm.exc.FlushError")도 잡아야 했는데, 이 예외는 무결성 문제라는 특정 조건으로 걸러지지도 않기 때문입니다. 이 변경으로 위 블록은 경고도 함께 발생한다는 점을 제외하면 일관되게 동작합니다.

문제의 로직은 기본 키를 다루므로, INSERT에서 기본 키가 충돌하면 모든 데이터베이스가 무결성 오류를 발생시킵니다. 이전에는 오류가 발생했지만 이제 발생하지 않는 경우는, 매핑된 selectable에 정의한 기본 키가 데이터베이스 스키마에 실제로 구성된 것보다 더 제한적인 매핑이라는 극히 드문 시나리오입니다. 예를 들어 테이블의 조인에 매핑하거나, 데이터베이스 스키마에서 실제로 제약되지 않는 복합 기본 키의 일부로 추가 열을 정의하는 경우입니다. 그러나 이러한 상황도 기존 식별자가 데이터베이스에 여전히 있든 없든 INSERT가 이론적으로 진행된다는 점에서 더 일관되게 작동합니다. Python 경고 필터를 사용하여 이 경고가 예외를 발생시키도록 구성할 수도 있습니다.

[#4662](https://www.sqlalchemy.org/trac/ticket/4662)

### viewonly=True에서 영속성 관련 캐스케이드 작업이 허용되지 않음

[`relationship.viewonly`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship") 플래그를 사용하여 [`relationship()`](../orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 `viewonly=True`로 설정하면, 이 관계는 데이터베이스에서 데이터를 로드하는 데만 사용해야 하고 변경하거나 영속성 작업에 관여시켜서는 안 됨을 나타냅니다. 이 계약이 성공적으로 작동하도록, 관계는 더 이상 “viewonly” 관점에서 의미가 없는 [`relationship.cascade`](../orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade "sqlalchemy.orm.relationship") 설정을 지정할 수 없습니다.

여기서 주된 대상은 “delete, delete-orphan” 캐스케이드입니다. 1.3까지 이들은 viewonly가 True여도 계속 영속성에 영향을 주었으며, 이는 버그입니다. viewonly가 True여도 부모가 삭제되거나 객체가 분리되면 객체는 여전히 이 두 작업을 관련 객체로 캐스케이드했습니다. viewonly를 확인하도록 캐스케이드 작업을 수정하는 대신, 이 둘을 함께 구성하는 것을 아예 허용하지 않습니다:

```python
class User(Base):
    # ...

    # this is now an error
    addresses = relationship("Address", viewonly=True, cascade="all, delete-orphan")
```

위 코드는 다음 예외를 발생시킵니다.

```text
sqlalchemy.exc.ArgumentError: Cascade settings
"delete, delete-orphan, merge, save-update" apply to persistence
operations and should not be combined with a viewonly=True relationship.
```

이 문제가 있는 애플리케이션은 SQLAlchemy 1.3.12부터 경고가 발생하고 있을 것이며, 위 오류의 해결 방법은 viewonly 관계에서 캐스케이드 설정을 제거하는 것입니다.

[#4993](https://www.sqlalchemy.org/trac/ticket/4993)
[#4994](https://www.sqlalchemy.org/trac/ticket/4994)

### 사용자 정의 쿼리를 사용하여 상속 매핑을 쿼리할 때의 더 엄격한 동작

이 변경은 선택 대상으로 완성된 SELECT 서브쿼리가 주어졌을 때 조인 또는 단일 테이블 상속 서브클래스 엔티티를 쿼리하는 시나리오에 적용됩니다. 주어진 서브쿼리가 요청된 하나 또는 여러 다형성 식별자에 해당하지 않는 행을 반환하면 오류가 발생합니다. 이전에는 조인된 테이블 상속에서 이 조건이 조용히 통과되어 유효하지 않은 서브클래스가 반환되었습니다. 단일 테이블 상속에서는 [`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 결과를 제한하기 위해 서브쿼리에 추가 조건을 더했는데, 이는 쿼리의 의도를 부적절하게 방해할 수 있었습니다.

`Employee`, `Engineer(Employee)`, `Manager(Employee)`의 예제 매핑이 있을 때, 1.3 시리즈에서 조인된 상속 매핑에 대해 다음 쿼리를 내보낸다고 합시다:

```python
s = Session(e)

s.add_all([Engineer(), Manager()])

s.commit()

print(s.query(Manager).select_entity_from(s.query(Employee).subquery()).all())
```

서브쿼리는 `Engineer` 행과 `Manager` 행을 모두 선택하며, 외부 쿼리가 `Manager`를 대상으로 하는데도 `Manager`가 아닌 객체를 돌려받습니다.

```text
SELECT anon_1.type AS anon_1_type, anon_1.id AS anon_1_id
FROM (SELECT employee.type AS type, employee.id AS id
FROM employee) AS anon_1
2020-01-29 18:04:13,524 INFO sqlalchemy.engine.base.Engine ()
[<__main__.Engineer object at 0x7f7f5b9a9810>, <__main__.Manager object at 0x7f7f5b9a9750>]
```

새 동작에서는 이 조건이 오류를 발생시킵니다.

```text
sqlalchemy.exc.InvalidRequestError: Row with identity key
(<class '__main__.Employee'>, (1,), None) can't be loaded into an object;
the polymorphic discriminator column '%(140205120401296 anon)s.type'
refers to mapped class Engineer->engineer, which is not a sub-mapper of
the requested mapped class Manager->manager
```

위 오류는 해당 엔티티의 기본 키 열이 NULL이 아닌 경우에만 발생합니다. 행에 주어진 엔티티의 기본 키가 없으면 엔티티를 구성하려는 시도 자체가 이루어지지 않습니다.

단일 상속 매핑의 경우 동작 변경이 약간 더 복잡합니다. 위의 `Engineer`와 `Manager`가 단일 테이블 상속으로 매핑된 경우, 1.3에서는 다음 쿼리를 내보내고 `Manager` 객체만 반환합니다.

```text
SELECT anon_1.type AS anon_1_type, anon_1.id AS anon_1_id
FROM (SELECT employee.type AS type, employee.id AS id
FROM employee) AS anon_1
WHERE anon_1.type IN (?)
2020-01-29 18:08:32,975 INFO sqlalchemy.engine.base.Engine ('manager',)
[<__main__.Manager object at 0x7ff1b0200d50>]
```

[`Query`](../orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")는 서브쿼리에 “단일 테이블 상속” 조건을 추가하여, 원래 서브쿼리가 설정한 의도에 임의로 손을 댔습니다. 이 동작은 버전 1.0에서 [#3891](https://www.sqlalchemy.org/trac/ticket/3891)로 추가되었으며, “조인된” 테이블 상속과 “단일” 테이블 상속 사이에 동작 불일치를 만듭니다. 또한 상속하는 엔티티에 해당하는 열이 NULL인 추가 행을 반환하려는, 유효한 사용 사례일 수 있는 주어진 쿼리의 의도를 변경합니다. 이제 이 동작은 조인된 테이블 상속과 동등합니다. 즉 서브쿼리가 올바른 행을 반환한다고 가정하며, 예상하지 못한 다형성 식별자를 만나면 오류가 발생합니다.

```text
SELECT anon_1.type AS anon_1_type, anon_1.id AS anon_1_id
FROM (SELECT employee.type AS type, employee.id AS id
FROM employee) AS anon_1
2020-01-29 18:13:10,554 INFO sqlalchemy.engine.base.Engine ()
Traceback (most recent call last):
# ...
sqlalchemy.exc.InvalidRequestError: Row with identity key
(<class '__main__.Employee'>, (1,), None) can't be loaded into an object;
the polymorphic discriminator column '%(140700085268432 anon)s.type'
refers to mapped class Engineer->employee, which is not a sub-mapper of
the requested mapped class Manager->employee
```

위에 제시된, 1.3에서 작동했던 상황을 올바르게 조정하는 방법은 판별자 열을 기준으로 행을 올바르게 필터링하도록 주어진 서브쿼리를 조정하는 것입니다:

```python
print(
    s.query(Manager)
    .select_entity_from(
        s.query(Employee).filter(Employee.discriminator == "manager").subquery()
    )
    .all()
)
```

```sql
SELECT anon_1.type AS anon_1_type, anon_1.id AS anon_1_id
FROM (SELECT employee.type AS type, employee.id AS id
FROM employee
WHERE employee.type = ?) AS anon_1
2020-01-29 18:14:49,770 INFO sqlalchemy.engine.base.Engine ('manager',)
[<__main__.Manager object at 0x7f70e13fca90>]
```

[#5122](https://www.sqlalchemy.org/trac/ticket/5122)

## 방언 변경

### pg8000 최소 버전은 1.16.6이며 Python 3만 지원함

프로젝트 유지 관리자의 도움으로 pg8000 방언에 대한 지원이 극적으로 개선되었습니다.

API 변경으로 인해 pg8000 방언은 이제 버전 1.16.6 이상을 요구합니다. pg8000 시리즈는 1.13 시리즈부터 Python 2 지원을 중단했습니다. pg8000이 필요한 Python 2 사용자는 요구 사항을 `SQLAlchemy<1.4`로 고정해야 합니다.

[#5451](https://www.sqlalchemy.org/trac/ticket/5451)

### PostgreSQL psycopg2 방언에 psycopg2 버전 2.7 이상이 필요함

psycopg2 방언은 지난 몇 년 동안 릴리스된 psycopg2의 많은 기능에 의존합니다. 방언을 단순화하기 위해 2017년 3월에 릴리스된 버전 2.7이 이제 필요한 최소 버전입니다.

### psycopg2 방언에 더 이상 바인드 매개변수 이름에 관한 제한이 없음

SQLAlchemy 1.3은 psycopg2 방언에서 퍼센트 기호나 괄호를 포함하는 바인드 매개변수 이름을 수용할 수 없었습니다. 이는 다시, 이러한 문자를 포함하는 열 이름도 문제가 됨을 의미했습니다. INSERT 및 다른 DML 문이 열 이름과 일치하는 매개변수 이름을 생성하여 실패를 일으켰기 때문입니다. 우회 방법은 매개변수를 생성하는 데 사용될 대체 이름을 위해 [`Column.key`](../core/metadata.md#sqlalchemy.schema.Column.params.key "sqlalchemy.schema.Column") 매개변수를 사용하거나, 그렇지 않으면 [`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 수준에서 방언의 매개변수 스타일을 변경하는 것이었습니다. SQLAlchemy 1.4.0beta3부터 모든 이름 지정 제한이 제거되고 모든 시나리오에서 매개변수가 완전히 이스케이프되므로, 이러한 우회 방법은 더 이상 필요하지 않습니다.

[#5941](https://www.sqlalchemy.org/trac/ticket/5941)

[#5653](https://www.sqlalchemy.org/trac/ticket/5653)

### psycopg2 방언이 INSERT 문에 대해 기본적으로 RETURNING과 함께 “execute_values”를 제공함

Core와 ORM을 모두 사용할 때 PostgreSQL의 상당한 성능 향상을 이루는 작업의 전반부로, psycopg2 방언은 이제 컴파일된 INSERT 문에 기본적으로 `psycopg2.extras.execute_values()`를 사용하며 이 모드에서 RETURNING 지원도 구현합니다. 이 변경의 나머지 절반은 [psycopg2를 사용한 ORM 배치 삽입이 이제 대부분의 경우 RETURNING이 있는 문을 일괄 처리함](#change-5263)으로, ORM이 executemany와 함께 RETURNING(즉 INSERT 문의 일괄 처리)을 활용할 수 있게 하여 psycopg2를 사용한 ORM 대량 삽입이 세부 사항에 따라 최대 400% 빨라집니다.

이 확장 메서드는 문의 확장된 VALUES 절을 사용하여 단일 문 안에서 많은 행을 INSERT할 수 있게 합니다. SQLAlchemy의 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소는 이미 [`Insert.values()`](../core/dml.md#sqlalchemy.sql.expression.Insert.values "sqlalchemy.sql.expression.Insert.values") 메서드를 통해 이 구문을 지원하지만, 확장 메서드를 사용하면 문이 “executemany” 실행으로 실행될 때 VALUES 절의 구성이 동적으로 이루어질 수 있습니다. 이는 매개변수 딕셔너리의 리스트를 [`Connection.execute()`](../core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달할 때 일어나는 일입니다. 또한 이는 캐시 경계를 넘어서 일어나므로 VALUES가 렌더링되기 전에 INSERT 문을 캐시할 수 있습니다.

[성능](../orm/examples.md#examples-performance) 예제 모음의 `bulk_inserts.py` 스크립트를 사용하여 `execute_values()` 접근 방식을 간단히 테스트하면 약 **5배의 성능 향상**이 나타납니다.

```text
$ python -m examples.performance bulk_inserts --test test_core_insert --num 100000 --dburl postgresql://scott:tiger@localhost/test

# 1.3
test_core_insert : A single Core INSERT construct inserting mappings in bulk. (100000 iterations); total time 5.229326 sec

# 1.4
test_core_insert : A single Core INSERT construct inserting mappings in bulk. (100000 iterations); total time 0.944007 sec
```

“batch” 확장에 대한 지원은 버전 1.2의 [배치 모드 / 빠른 실행 도우미 지원](migration_12.md#change-4109)에서 추가되었으며, 1.3의 [#4623](https://www.sqlalchemy.org/trac/ticket/4623)에서 `execute_values` 확장에 대한 지원을 포함하도록 개선되었습니다. 1.4에서는 INSERT 문에 대해 `execute_values` 확장이 이제 기본적으로 켜집니다. UPDATE 및 DELETE에 대한 “batch” 확장은 여전히 기본적으로 꺼져 있습니다.

또한 `execute_values` 확장 함수는 RETURNING이 생성한 행을 집계된 리스트로 반환하는 것을 지원합니다. psycopg2 방언은 이제 주어진 [`insert()`](../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 구성 요소가 [`Insert.returning()`](../core/dml.md#sqlalchemy.sql.expression.Insert.returning "sqlalchemy.sql.expression.Insert.returning") 메서드나 생성된 기본값을 반환하기 위한 비슷한 메서드를 통해 returning을 요청하면 이 리스트를 가져옵니다. 그런 다음 행은 커서에서 직접 온 것처럼 가져올 수 있도록 결과에 설치됩니다. 이를 통해 ORM 같은 도구가 모든 경우에 일괄 삽입을 사용할 수 있으며, 이는 극적인 성능 향상을 제공할 것으로 예상됩니다.

psycopg2 방언의 `executemany_mode` 기능이 다음과 같이 변경되었습니다.

- 새 모드 `"values_only"`가 추가되었습니다. 이 모드는 executemany()로 실행되는 컴파일된 INSERT 문에 성능이 매우 좋은 `psycopg2.extras.execute_values()` 확장 메서드를 사용하지만, UPDATE 및 DELETE 문에는 `execute_batch()`를 사용하지 않습니다. 이 새 모드가 이제 psycopg2 방언의 기본 설정입니다.
- 기존 `"values"` 모드의 이름이 이제 `"values_plus_batch"`입니다. 이 모드는 INSERT 문에 `execute_values`를, UPDATE 및 DELETE 문에 `execute_batch`를 사용합니다. 이 모드는 `executemany()`로 실행되는 UPDATE 및 DELETE 문에서 `cursor.rowcount`가 올바르게 작동하지 못하게 하므로 기본적으로 활성화되어 있지 않습니다.
- INSERT 문에 대해 `"values_only"`와 `"values"`에서 RETURNING 지원이 활성화됩니다. psycopg2 방언은 fetch=True 플래그를 사용하여 psycopg2에서 행을 돌려받고, 커서에서 직접 온 것처럼 결과 집합에 설치합니다(궁극적으로는 실제로 커서에서 온 것이지만, psycopg2의 확장 함수가 여러 배치를 하나의 리스트로 집계한 것입니다).
- `execute_values`의 기본 “page_size” 설정이 100에서 1000으로 증가했습니다. `execute_batch` 함수의 기본값은 100으로 유지됩니다. 이 두 매개변수는 이전과 마찬가지로 모두 수정할 수 있습니다.
- 이 기능의 1.2 버전에 포함되었던 `use_batch_mode` 플래그가 제거되었습니다. 동작은 1.3에서 추가된 `executemany_mode` 플래그로 계속 제어할 수 있습니다.
- Core 엔진과 방언이 새로운 [`CursorResult.inserted_primary_key_rows`](../core/connections.md#sqlalchemy.engine.CursorResult.inserted_primary_key_rows "sqlalchemy.engine.CursorResult.inserted_primary_key_rows") 및 `CursorResult.returned_default_rows` 접근자를 제공하여 executemany와 returning을 함께 사용하는 모드를 지원하도록 개선되었습니다. 이 모드는 현재 psycopg2에서만 사용할 수 있습니다.

더 보기

[Psycopg2 빠른 실행 도우미](../dialects/postgresql.md#psycopg2-executemany-mode)

[#5401](https://www.sqlalchemy.org/trac/ticket/5401)

### SQLite 방언에서 “조인 재작성” 로직을 제거하고 임포트를 갱신함

2013년에 릴리스된 3.7.16 이전의 오래된 SQLite 버전을 지원하기 위한 오른쪽 중첩 조인 재작성 지원을 중단했습니다. 최신 Python 버전 중에 이 제한에 의존하는 것은 없을 것으로 예상됩니다.

이 동작은 0.9에서 처음 도입되었으며, [많은 JOIN 및 LEFT OUTER JOIN 표현식이 더 이상 (SELECT * FROM ..) AS ANON_1로 감싸지지 않음](migration_09.md#feature-joins-09)에 설명된 대로 오른쪽 중첩 조인을 허용하는 더 큰 변경의 일부였습니다. 그러나 이 SQLite 우회 방법은 복잡성 때문에 2013~2014년 기간에 많은 회귀를 일으켰습니다. 2016년에 이분 탐색으로 SQLite가 이 구성 요소에 대한 지원을 수정한 지점을 확인한 뒤, 조인 재작성 로직이 3.7.16 이전의 SQLite 버전에서만 수행되도록 방언을 수정했습니다. 그 뒤로 이 동작에 대한 추가 문제는 보고되지 않았습니다(내부적으로 일부 버그가 발견되기는 했습니다). 이제 지원되는 Python 버전인 Python 2.7 또는 3.5 이상의 Python 빌드 중 3.7.17 이전의 SQLite 버전을 포함하는 것은 거의 또는 전혀 없을 것으로 예상되며, 이 동작은 더 복잡한 ORM 조인 시나리오에서만 필요합니다. 이제 설치된 SQLite 버전이 3.7.16보다 오래되면 경고가 발생합니다.

관련된 변경으로, SQLite용 모듈 임포트는 Python 3에서 더 이상 “pysqlite2” 드라이버를 임포트하려고 시도하지 않습니다. 이 드라이버는 Python 3에 존재하지 않기 때문입니다. 오래된 pysqlite2 버전에 대한 매우 오래된 경고도 제거되었습니다.

[#4895](https://www.sqlalchemy.org/trac/ticket/4895)

### MariaDB 10.3에 대한 Sequence 지원 추가

MariaDB 데이터베이스는 10.3부터 시퀀스를 지원합니다. SQLAlchemy의 MySQL 방언은 이제 이 데이터베이스에 대한 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 객체 지원을 구현합니다. 즉 방언의 서버 버전 확인에서 데이터베이스가 MariaDB 10.3 이상임이 확인되면, PostgreSQL, Oracle 같은 백엔드에서와 같은 방식으로 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 또는 [`MetaData`](../core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 있는 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 대해 “CREATE SEQUENCE” DDL을 내보냅니다. 또한 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 이러한 방식으로 사용될 때 열 기본값 및 기본 키 생성 객체로 동작합니다.

이 변경은 현재 MariaDB 10.3에 배포되어 있으면서 테이블 정의 안에서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소를 명시적으로 사용하는 애플리케이션의 DDL과 INSERT 문 동작에 대한 가정 모두에 영향을 줍니다. 따라서 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 효력을 발휘하는 시나리오를 제한하는 데 사용되는 [`Sequence.optional`](../core/defaults.md#sqlalchemy.schema.Sequence.params.optional "sqlalchemy.schema.Sequence") 플래그를 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")가 지원한다는 점에 주목해야 합니다. 테이블의 정수 기본 키 열에 있는 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 “optional”을 사용하면:

```python
Table(
    "some_table",
    metadata,
    Column(
        "id", Integer, Sequence("some_seq", start=1, optional=True), primary_key=True
    ),
)
```

위의 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 대상 데이터베이스가 열의 정수 기본 키 값을 생성하는 다른 수단을 지원하지 않는 경우에만 DDL과 INSERT 문에 사용됩니다. 즉 위의 Oracle 데이터베이스는 시퀀스를 사용하지만 PostgreSQL과 MariaDB 10.3 데이터베이스는 사용하지 않습니다. 이는 SQLAlchemy 1.4로 업그레이드하는 기존 애플리케이션 중 기반 데이터베이스에 이 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")에 대한 DDL을 내보내지 않았을 수 있는 경우에 중요할 수 있습니다. 생성되지 않은 시퀀스를 사용하려고 하면 INSERT 문이 실패하기 때문입니다.

더 보기

[시퀀스 정의하기](../core/defaults.md#defaults-sequences)

[#4976](https://www.sqlalchemy.org/trac/ticket/4976)

### SQL Server에 IDENTITY와 구별되는 Sequence 지원 추가

[`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 구성 요소는 이제 Microsoft SQL Server에서 완전히 작동합니다. [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 적용하면 테이블의 DDL에 더 이상 IDENTITY 키워드가 포함되지 않으며, 대신 “CREATE SEQUENCE”에 의존하여 시퀀스가 존재하도록 하고 이 시퀀스를 테이블의 INSERT 문에 사용합니다.

버전 1.3 이전의 [`Sequence`](../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")는 SQL Server에서 IDENTITY 열의 매개변수를 제어하는 데 사용되었습니다. 이 사용법은 1.3 전체에 걸쳐 사용 중단 경고를 내보냈으며 이제 1.4에서 제거되었습니다. IDENTITY 열의 매개변수를 제어하려면 `mssql_identity_start` 및 `mssql_identity_increment` 매개변수를 사용해야 합니다. 아래에 링크된 MSSQL 방언 문서를 참고하세요.

더 보기

[자동 증가 동작 / IDENTITY 열](../dialects/mssql.md#mssql-identity)

[#4235](https://www.sqlalchemy.org/trac/ticket/4235)

[#4633](https://www.sqlalchemy.org/trac/ticket/4633)
