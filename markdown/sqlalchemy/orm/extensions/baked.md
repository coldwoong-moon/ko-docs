<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/baked.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 베이크드 쿼리(Baked Query)

`baked`는 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체의 다른 생성 패턴을 제공하며, 객체의 구성과 문자열 컴파일 단계를 캐시할 수 있게 합니다. 즉 두 번 이상 사용되는 특정 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 구성 시나리오에서, 최초 구성부터 SQL 문자열 생성까지 쿼리를 만드는 데 관여하는 모든 Python 함수 호출이 쿼리를 구성하고 실행할 때마다 발생하는 것이 아니라 **한 번만** 발생합니다.

이 시스템의 근거는 **SQL이 내보내지기 전에** 일어나는 모든 일에 대한 Python 인터프리터의 오버헤드를 크게 줄이는 것입니다. “베이크드” 시스템의 캐싱은 어떤 식으로도 SQL 호출을 줄이거나 데이터베이스의 **반환 결과**를 캐시하지 **않습니다**. SQL 호출과 결과 집합 자체를 캐시하는 방법을 보여 주는 기법은 [Dogpile 캐싱](../examples.md#examples-caching)에서 볼 수 있습니다.

버전 1.4부터 폐지됨: SQLAlchemy 1.4와 2.0은 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 시스템이 필요 없는 완전히 새로운 직접 쿼리 캐싱 시스템을 갖추고 있습니다. 이제 [SQL 컴파일 캐싱](../../core/connections.md#sql-caching)에서 설명하는 시스템을 사용하여, 사용자가 아무 조치를 취하지 않아도 모든 Core 및 ORM 쿼리에 대해 캐싱이 투명하게 활성화됩니다.

Deep Alchemy

[`sqlalchemy.ext.baked`](#module-sqlalchemy.ext.baked "sqlalchemy.ext.baked") 확장은 **초보자용이 아닙니다**. 올바르게 사용하려면 SQLAlchemy, 데이터베이스 드라이버, 백엔드 데이터베이스가 서로 어떻게 상호작용하는지 높은 수준에서 잘 이해하고 있어야 합니다. 이 확장은 보통은 필요하지 않은 매우 특정한 종류의 최적화를 제공합니다. 위에서 언급했듯이 이 확장은 **쿼리를 캐시하지 않으며**, SQL 자체의 문자열 구성만 캐시합니다.

## 개요

베이크드 시스템의 사용은 특정 일련의 쿼리 객체를 위한 저장소를 나타내는, 이른바 “베이커리”를 생성하는 것으로 시작합니다:

```python
from sqlalchemy.ext import baked

bakery = baked.bakery()
```

위의 “베이커리”는 기본적으로 요소 200개인 LRU 캐시에 캐시된 데이터를 저장합니다. ORM 쿼리는 일반적으로 호출된 ORM 쿼리에 대한 항목 하나와, SQL 문자열에 대한 데이터베이스 방언별 항목 하나씩을 포함한다는 점에 유의하세요.

베이커리를 사용하면 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체의 구성을 일련의 Python 콜러블(일반적으로 람다)로 지정하여 객체를 만들어 갈 수 있습니다. 간결하게 사용할 수 있도록 `+=` 연산자를 재정의하므로, 일반적인 쿼리 구성은 다음과 같습니다:

```python
from sqlalchemy import bindparam

def search_for_user(session, username, email=None):
    baked_query = bakery(lambda session: session.query(User))
    baked_query += lambda q: q.filter(User.name == bindparam("username"))

    baked_query += lambda q: q.order_by(User.id)

    if email:
        baked_query += lambda q: q.filter(User.email == bindparam("email"))

    result = baked_query(session).params(username=username, email=email).all()

    return result
```

다음은 위 코드에 관한 몇 가지 관찰입니다.

1. `baked_query` 객체는 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")의 인스턴스입니다. 이 객체는 본질적으로 실제 ORM [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체를 위한 “빌더”이지만, 그 자체가 *실제* [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체는 아닙니다.
2. 실제 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체는 함수의 맨 끝에서 `Result.all()`이 호출될 때까지 전혀 만들어지지 않습니다.
3. `baked_query` 객체에 추가되는 단계는 모두 Python 함수, 일반적으로 람다로 표현됩니다. [`bakery()`](#sqlalchemy.ext.baked.bakery "sqlalchemy.ext.baked.bakery") 함수에 전달되는 첫 번째 람다는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 인수로 받습니다. 나머지 람다는 각각 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")를 인수로 받습니다.
4. 위 코드에서 애플리케이션이 `search_for_user()`를 여러 번 호출하고 각 호출에서 완전히 새로운 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 객체를 만들더라도, *모든 람다는 한 번만 호출됩니다*. 이 쿼리가 베이커리에 캐시되어 있는 한 각 람다는 **절대로** 두 번 호출되지 않습니다.
5. 캐싱은 캐시 키를 구성하기 위해 **람다 객체 자체**에 대한 참조를 저장하는 방식으로 이루어집니다. 즉 Python 인터프리터가 이러한 함수에 Python 내부 아이덴티티를 할당한다는 사실이, 이후의 실행에서 쿼리를 식별하는 방법을 결정합니다. `email` 매개변수가 지정된 `search_for_user()` 호출에서는 콜러블 `lambda q: q.filter(User.email == bindparam('email'))`이 조회되는 캐시 키의 일부가 되고, `email`이 `None`이면 이 콜러블은 캐시 키의 일부가 되지 않습니다.
6. 람다는 모두 한 번만 호출되므로, 호출마다 바뀔 수 있는 변수를 람다 **안에서** 참조하지 않는 것이 매우 중요합니다. 대신 이러한 값이 SQL 문자열에 바인딩될 값이라고 가정하면, [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하여 명명된 매개변수를 구성하고 나중에 `Result.params()`를 사용하여 실제 값을 적용합니다.

## 성능

베이크드 쿼리는 아마 조금 이상하고, 조금 어색하고, 조금 장황해 보일 것입니다. 그러나 애플리케이션에서 여러 번 호출되는 쿼리에서 얻는 Python 성능상의 절감은 매우 극적입니다. [성능](../examples.md#examples-performance)에서 시연하는 예제 모음 `short_selects`는 다음의 일반 쿼리처럼 각각 하나의 행만 반환하는 쿼리의 비교를 보여 줍니다:

```python
session = Session(bind=engine)
for id_ in random.sample(ids, n):
    session.query(Customer).filter(Customer.id == id_).one()
```

이를 동등한 “베이크드” 쿼리와 비교합니다:

```python
bakery = baked.bakery()
s = Session(bind=engine)
for id_ in random.sample(ids, n):
    q = bakery(lambda s: s.query(Customer))
    q += lambda q: q.filter(Customer.id == bindparam("id"))
    q(s).params(id=id_).one()
```

각 블록을 10000번 호출하는 반복에서 Python 함수 호출 횟수의 차이는 다음과 같습니다.

```text
test_baked_query : test a baked query of the full entity.
                   (10000 iterations); total fn calls 1951294

test_orm_query :   test a straight ORM query of the full entity.
                   (10000 iterations); total fn calls 7900535
```

강력한 노트북에서 초 단위로는 다음과 같은 결과가 나옵니다.

```text
test_baked_query : test a baked query of the full entity.
                   (10000 iterations); total time 2.174126 sec

test_orm_query :   test a straight ORM query of the full entity.
                   (10000 iterations); total time 7.958516 sec
```

이 테스트는 매우 의도적으로 하나의 행만 반환하는 쿼리를 사용한다는 점에 유의하세요. 많은 행을 반환하는 쿼리에서는 행을 가져오는 데 소요되는 시간에 비례하여 베이크드 쿼리의 성능상 이점이 미치는 영향이 점점 줄어듭니다. **베이크드 쿼리 기능은 쿼리 자체를 구성하는 데에만 적용되며 결과를 가져오는 데에는 적용되지 않는다**는 점을 명심해야 합니다. 베이크드 기능을 사용한다고 해서 애플리케이션이 훨씬 빨라진다는 보장은 전혀 없습니다. 이는 이러한 특정 형태의 오버헤드에 영향을 받는 것으로 측정된 애플리케이션에만 유용할 가능성이 있는 기능입니다.

두 번 재고 한 번에 자르기

SQLAlchemy 애플리케이션을 프로파일링하는 방법에 관한 배경 설명은 [성능](../../faq/performance.md#faq-performance) 절을 참고하세요. 애플리케이션의 성능을 개선하려고 할 때는 성능 측정 기법을 사용하는 것이 필수적입니다.

## 근거

위의 “람다” 접근 방식은 더 전통적인 “매개변수화된” 접근 방식의 상위 집합입니다. [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")를 한 번만 만든 다음 재사용을 위해 딕셔너리에 저장하는 간단한 시스템을 만들고 싶다고 가정해 보겠습니다. 이는 지금도 쿼리를 구성한 다음 `my_cached_query = query.with_session(None)`을 호출하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 제거하면 가능합니다:

```python
my_simple_cache = {}

def lookup(session, id_argument):
    if "my_key" not in my_simple_cache:
        query = session.query(Model).filter(Model.id == bindparam("id"))
        my_simple_cache["my_key"] = query.with_session(None)
    else:
        query = my_simple_cache["my_key"].with_session(session)

    return query.params(id=id_argument).all()
```

위 접근 방식이 주는 성능상의 이점은 매우 적습니다. [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query")를 재사용하면 `session.query(Model)` 생성자 안의 Python 작업과 `filter(Model.id == bindparam('id'))` 호출을 절약하여, Core 표현식을 구성하고 이를 [`Query.filter()`](../queryguide/query.md#sqlalchemy.orm.Query.filter "sqlalchemy.orm.Query.filter")에 보내는 작업을 건너뛰게 됩니다. 그러나 이 접근 방식은 [`Query.all()`](../queryguide/query.md#sqlalchemy.orm.Query.all "sqlalchemy.orm.Query.all")이 호출될 때마다 여전히 전체 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체를 다시 생성하고, 또한 이 완전히 새로운 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")를 매번 문자열 컴파일 단계로 보냅니다. 위와 같은 단순한 경우에는 이것이 아마 오버헤드의 약 70%를 차지할 것입니다.

추가 오버헤드를 줄이려면 더 특화된 로직, 즉 select 객체의 구성과 SQL의 구성을 메모이제이션할 방법이 필요합니다. 위키의 [BakedQuery](https://bitbucket.org/zzzeek/sqlalchemy/wiki/UsageRecipes/BakedQuery) 절에 이 기능의 전신인 예제가 있지만, 그 시스템에서는 쿼리의 *구성*을 캐시하지 않습니다. 모든 오버헤드를 제거하려면 쿼리의 구성과 SQL 컴파일을 모두 캐시해야 합니다. 이런 방식으로 레시피를 응용하여, 쿼리의 SQL을 미리 컴파일하고 최소한의 오버헤드로 호출할 수 있는 새 객체를 생성하는 `.bake()` 메서드를 만들었다고 가정해 보겠습니다. 예제는 다음과 같이 됩니다:

```python
my_simple_cache = {}

def lookup(session, id_argument):
    if "my_key" not in my_simple_cache:
        query = session.query(Model).filter(Model.id == bindparam("id"))
        my_simple_cache["my_key"] = query.with_session(None).bake()
    else:
        query = my_simple_cache["my_key"].with_session(session)

    return query.params(id=id_argument).all()
```

위에서 성능 문제는 해결했지만, 여전히 이 문자열 캐시 키를 다루어야 합니다.

“베이커리” 접근 방식을 사용하면 위 내용을 “람다 쌓기” 접근 방식보다 덜 특이해 보이고, 단순한 “쿼리 재사용” 접근 방식을 간단히 개선한 것에 더 가까운 방식으로 재구성할 수 있습니다:

```python
bakery = baked.bakery()

def lookup(session, id_argument):
    def create_model_query(session):
        return session.query(Model).filter(Model.id == bindparam("id"))

    parameterized_query = bakery.bake(create_model_query)
    return parameterized_query(session).params(id=id_argument).all()
```

위에서는 단순한 “쿼리 캐시” 시스템과 매우 비슷한 방식으로 “베이크드” 시스템을 사용합니다. 그러나 코드가 두 줄 더 적고, “my_key”라는 캐시 키를 만들 필요가 없으며, 쿼리의 생성자부터 filter 호출, [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체의 생성, 문자열 컴파일 단계까지 Python 호출 작업을 100% 캐시하는 사용자 정의 “bake” 함수와 같은 기능도 포함합니다.

위 내용에서 “조회할 때 쿼리의 구조에 관해 조건부 결정을 내려야 한다면 어떻게 될까?”라고 자문해 보면, 바로 여기서 “베이크드”가 왜 이런 방식인지 분명해지기를 바랍니다. 매개변수화된 쿼리를 정확히 하나의 함수로부터 구성하는 대신(처음에는 baked가 이렇게 동작할 것이라고 생각했습니다), *임의 개수의* 함수로부터 구성할 수 있습니다. 조건에 따라 쿼리에 추가 절이 필요한 경우의 단순한 예제를 생각해 보겠습니다:

```python
my_simple_cache = {}

def lookup(session, id_argument, include_frobnizzle=False):
    if include_frobnizzle:
        cache_key = "my_key_with_frobnizzle"
    else:
        cache_key = "my_key_without_frobnizzle"

    if cache_key not in my_simple_cache:
        query = session.query(Model).filter(Model.id == bindparam("id"))
        if include_frobnizzle:
            query = query.filter(Model.frobnizzle == True)

        my_simple_cache[cache_key] = query.with_session(None).bake()
    else:
        query = my_simple_cache[cache_key].with_session(session)

    return query.params(id=id_argument).all()
```

이제 “단순한” 매개변수화 시스템은 “include_frobnizzle” 플래그가 전달되었는지 여부를 고려하는 캐시 키를 생성하는 일도 맡아야 합니다. 이 플래그가 있다는 것은 생성되는 SQL이 완전히 달라진다는 의미이기 때문입니다. 쿼리 구성의 복잡성이 커질수록 이러한 쿼리를 캐시하는 작업이 매우 빠르게 부담스러워진다는 것은 분명할 것입니다. 위 예제를 다음과 같이 “베이커리”를 직접 사용하도록 변환할 수 있습니다:

```python
bakery = baked.bakery()

def lookup(session, id_argument, include_frobnizzle=False):
    def create_model_query(session):
        return session.query(Model).filter(Model.id == bindparam("id"))

    parameterized_query = bakery.bake(create_model_query)

    if include_frobnizzle:

        def include_frobnizzle_in_query(query):
            return query.filter(Model.frobnizzle == True)

        parameterized_query = parameterized_query.with_criteria(
            include_frobnizzle_in_query
        )

    return parameterized_query(session).params(id=id_argument).all()
```

위에서도 쿼리 객체뿐 아니라 SQL을 생성하기 위해 수행해야 하는 모든 작업을 캐시합니다. 또한 우리가 가한 모든 구조적 수정을 정확히 고려하는 캐시 키를 생성하는지 더 이상 신경 쓸 필요가 없습니다. 이제 이는 실수할 가능성 없이 자동으로 처리됩니다.

이 코드 예제는 단순한 예제보다 몇 줄 더 짧고, 캐시 키를 다룰 필요가 없으며, 이른바 “베이크드” 기능 전체의 막대한 성능 이점을 누립니다. 하지만 여전히 조금 장황합니다! 그래서 [`BakedQuery.add_criteria()`](#sqlalchemy.ext.baked.BakedQuery.add_criteria "sqlalchemy.ext.baked.BakedQuery.add_criteria") 및 [`BakedQuery.with_criteria()`](#sqlalchemy.ext.baked.BakedQuery.with_criteria "sqlalchemy.ext.baked.BakedQuery.with_criteria")와 같은 메서드를 연산자로 줄이고, 오로지 장황함을 줄이는 수단으로서 단순한 람다의 사용을 권장합니다(물론 필수는 아닙니다!):

```python
bakery = baked.bakery()

def lookup(session, id_argument, include_frobnizzle=False):
    parameterized_query = bakery.bake(
        lambda s: s.query(Model).filter(Model.id == bindparam("id"))
    )

    if include_frobnizzle:
        parameterized_query += lambda q: q.filter(Model.frobnizzle == True)

    return parameterized_query(session).params(id=id_argument).all()
```

위의 접근 방식은 구현하기 더 간단하고 코드 흐름이 캐시하지 않는 쿼리 함수의 모습과 훨씬 더 비슷하므로, 코드를 이식하기가 더 쉽습니다.

위 설명은 본질적으로 현재의 “베이크드” 접근 방식에 도달하기까지 사용된 설계 과정을 요약한 것입니다. “일반적인” 접근 방식에서 시작하여, 캐시 키의 구성과 관리, 모든 중복 Python 실행의 제거, 조건부로 구성되는 쿼리라는 추가 문제를 해결해야 했으며, 이것이 최종 접근 방식으로 이어졌습니다.

## 특수 쿼리 기법

이 절에서는 특정 쿼리 상황을 위한 몇 가지 기법을 설명합니다.

### IN 표현식 사용하기

SQLAlchemy의 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드는 과거부터 메서드에 전달된 항목 리스트를 기반으로 가변적인 바인딩 매개변수 집합을 렌더링합니다. 해당 리스트의 길이는 호출마다 바뀔 수 있으므로 이는 베이크드 쿼리에서 동작하지 않습니다. 이 문제를 해결하기 위해 [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 매개변수는 베이크드 쿼리 안에 안전하게 캐시할 수 있는, 늦게 렌더링되는 IN 표현식을 지원합니다. 실제 요소 리스트는 문 컴파일 시점이 아니라 문 실행 시점에 렌더링됩니다:

```python
bakery = baked.bakery()

baked_query = bakery(lambda session: session.query(User))
baked_query += lambda q: q.filter(User.name.in_(bindparam("username", expanding=True)))

result = baked_query.with_session(session).params(username=["ed", "fred"]).all()
```

더 보기

[`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam")

[`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

### 서브쿼리 사용하기

[`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용할 때는 하나의 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 사용하여 다른 객체 안에 서브쿼리를 생성해야 하는 경우가 많습니다. [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 현재 베이크드 형태인 경우, [`BakedQuery.to_query()`](#sqlalchemy.ext.baked.BakedQuery.to_query "sqlalchemy.ext.baked.BakedQuery.to_query") 메서드라는 중간 메서드를 사용하여 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 가져올 수 있습니다. 이 메서드에는 베이크드 쿼리의 특정 단계를 생성하는 데 사용되는 람다 콜러블의 인수인 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 또는 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 전달됩니다:

```python
bakery = baked.bakery()

# a baked query that will end up being used as a subquery
my_subq = bakery(lambda s: s.query(User.id))
my_subq += lambda q: q.filter(User.id == Address.user_id)

# select a correlated subquery in the top columns list,
# we have the "session" argument, pass that
my_q = bakery(lambda s: s.query(Address.id, my_subq.to_query(s).as_scalar()))

# use a correlated subquery in some of the criteria, we have
# the "query" argument, pass that.
my_q += lambda q: q.filter(my_subq.to_query(q).exists())
```

### before_compile 이벤트 사용하기

SQLAlchemy 1.3.11부터는 특정 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")에 [`QueryEvents.before_compile()`](../events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 이벤트를 사용할 때, 이벤트 훅이 전달된 것과 다른 새 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환하면 베이크드 쿼리 시스템이 해당 쿼리를 캐시하지 않습니다. 이는 특정 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 사용될 때마다 [`QueryEvents.before_compile()`](../events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile") 훅을 호출하여, 매번 쿼리를 다르게 변경하는 훅을 수용하기 위한 것입니다. [`QueryEvents.before_compile()`](../events.md#sqlalchemy.orm.QueryEvents.before_compile "sqlalchemy.orm.QueryEvents.before_compile")이 [`sqlalchemy.orm.Query()`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 변경할 수 있으면서도 결과를 캐시할 수 있게 하려면, `bake_ok=True` 플래그를 전달하여 이벤트를 등록할 수 있습니다:

```python
@event.listens_for(Query, "before_compile", retval=True, bake_ok=True)
def my_event(query):
    for desc in query.column_descriptions:
        if desc["type"] is User:
            entity = desc["entity"]
            query = query.filter(entity.deleted == False)
    return query
```

위 전략은 특정 매개변수나 변경되는 외부 상태에 의존하지 않고, 주어진 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")를 매번 정확히 같은 방식으로 수정하는 이벤트에 적합합니다.

## 세션 전체에서 베이크드 쿼리 비활성화하기

[`Session.enable_baked_queries`](../session_api.md#sqlalchemy.orm.Session.params.enable_baked_queries "sqlalchemy.orm.Session") 플래그를 False로 설정할 수 있으며, 그러면 모든 베이크드 쿼리가 해당 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 사용될 때 캐시를 사용하지 않습니다:

```python
session = Session(engine, enable_baked_queries=False)
```

모든 세션 플래그와 마찬가지로 [`sessionmaker`](../session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")와 같은 팩토리 객체와 [`sessionmaker.configure()`](../session_api.md#sqlalchemy.orm.sessionmaker.configure "sqlalchemy.orm.sessionmaker.configure")와 같은 메서드에서도 이 플래그를 받습니다.

이 플래그의 직접적인 근거는, 사용자 정의 베이크드 쿼리의 캐시 키 충돌이나 그 밖의 베이크드 쿼리 문제로 인한 것일 수 있는 문제를 겪는 애플리케이션이 이 동작을 꺼서, 베이크드 쿼리를 문제의 원인으로 식별하거나 배제할 수 있게 하는 것입니다.

## 지연 로딩 통합

버전 1.4에서 변경: SQLAlchemy 1.4부터 “베이크드 쿼리” 시스템은 더 이상 관계 로딩 시스템의 일부가 아닙니다. 대신 [네이티브 캐싱](../../core/connections.md#sql-caching) 시스템이 사용됩니다.

## API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [BakedQuery](#sqlalchemy.ext.baked.BakedQuery) | [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체를 위한 빌더 객체입니다. |
| [bakery](#sqlalchemy.ext.baked.bakery) | 새 베이커리를 생성합니다. |
| [Bakery](#sqlalchemy.ext.baked.Bakery) | [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 반환하는 콜러블입니다. |

***function* sqlalchemy.ext.baked.bakery(*size=200*, *_size_alert=None*)**
  새 베이커리를 생성합니다.

  **반환:**
    [`Bakery`](#sqlalchemy.ext.baked.Bakery "sqlalchemy.ext.baked.Bakery")의 인스턴스입니다

***class* sqlalchemy.ext.baked.BakedQuery**
  [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체를 위한 빌더 객체입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [add_criteria](#sqlalchemy.ext.baked.BakedQuery.add_criteria)() | 이 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 기준 함수를 추가합니다. |
  | [bakery](#sqlalchemy.ext.baked.BakedQuery.bakery)() | 새 베이커리를 생성합니다. |
  | [for_session](#sqlalchemy.ext.baked.BakedQuery.for_session)() | 이 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 대한 `Result` 객체를 반환합니다. |
  | [spoil](#sqlalchemy.ext.baked.BakedQuery.spoil)() | 이 BakedQuery 객체에서 발생할 모든 쿼리 캐싱을 취소합니다. |
  | [to_query](#sqlalchemy.ext.baked.BakedQuery.to_query)() | 서브쿼리로 사용할 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다. |
  | [with_criteria](#sqlalchemy.ext.baked.BakedQuery.with_criteria)() | 이 객체에서 복제한 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 기준 함수를 추가합니다. |

  ***method* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)add_criteria(*fn*, args*)**
    이 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 기준 함수를 추가합니다.

    이는 `+=` 연산자를 사용하여 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 제자리에서 수정하는 것과 동등합니다.

  ***classmethod* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)bakery(*size=200*, *_size_alert=None*)**
    새 베이커리를 생성합니다.

    **반환:**
      [`Bakery`](#sqlalchemy.ext.baked.Bakery "sqlalchemy.ext.baked.Bakery")의 인스턴스입니다

  ***method* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)for_session(*session*)**
    이 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 대한 `Result` 객체를 반환합니다.

    이는 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 Python 콜러블로 호출하는 것과 동등합니다. 예: `result = my_baked_query(session)`.

  ***method* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)spoil(*full=False*)**
    이 BakedQuery 객체에서 발생할 모든 쿼리 캐싱을 취소합니다.

    BakedQuery는 계속 정상적으로 사용할 수 있지만, 추가되는 생성 함수는 캐시되지 않으며 호출할 때마다 매번 호출됩니다.

    이는 캐시할 수 없는 값에 의존하는 변형처럼, 베이크드 쿼리를 구성하는 특정 단계 때문에 쿼리를 캐시할 수 없게 되는 경우를 지원하기 위한 것입니다.

    **매개변수:**
      **full** – False이면 spoil 단계 이후에 이 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 객체에 추가된 함수만 캐시되지 않으며, 이 시점까지의 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 상태는 캐시에서 가져옵니다. True이면 전체 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체가 매번 처음부터 구성되며, 호출할 때마다 모든 생성 함수가 호출됩니다.

  ***method* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)to_query(*query_or_session*)**
    서브쿼리로 사용할 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 반환합니다.

    이 메서드는 이를 둘러싼 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")의 단계를 생성하는 데 사용되는 람다 콜러블 안에서 사용해야 합니다. 매개변수는 일반적으로 람다에 전달된 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체여야 합니다:

    ```python
    sub_bq = self.bakery(lambda s: s.query(User.name))
    sub_bq += lambda q: q.filter(User.id == Address.user_id).correlate(Address)

    main_bq = self.bakery(lambda s: s.query(Address))
    main_bq += lambda q: q.filter(sub_bq.to_query(q).exists())
    ```

    서브쿼리가 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대한 첫 번째 콜러블에서 사용되는 경우에는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")도 받습니다:

    ```python
    sub_bq = self.bakery(lambda s: s.query(User.name))
    sub_bq += lambda q: q.filter(User.id == Address.user_id).correlate(Address)

    main_bq = self.bakery(
        lambda s: s.query(Address.id, sub_bq.to_query(q).scalar_subquery())
    )
    ```

    **매개변수:**
      **query_or_session** – 이를 둘러싼 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery") 콜러블의 컨텍스트 안에 있다고 가정되는 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 또는 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체입니다.

  ***method* [`sqlalchemy.ext.baked.BakedQuery.`](#sqlalchemy.ext.baked.BakedQuery)with_criteria(*fn*, args*)**
    이 객체에서 복제한 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")에 기준 함수를 추가합니다.

    이는 `+` 연산자를 사용하여 수정 사항이 적용된 새 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 생성하는 것과 동등합니다.

***class* sqlalchemy.ext.baked.Bakery**
  [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 반환하는 콜러블입니다.

  이 객체는 클래스 메서드 [`BakedQuery.bakery()`](#sqlalchemy.ext.baked.BakedQuery.bakery "sqlalchemy.ext.baked.BakedQuery.bakery")에서 반환됩니다. “캐시”를 쉽게 검사할 수 있도록 객체로 존재합니다.

***class* sqlalchemy.ext.baked.Result**
  [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대해 [`BakedQuery`](#sqlalchemy.ext.baked.BakedQuery "sqlalchemy.ext.baked.BakedQuery")를 호출합니다.

  `Result` 객체는 대상 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 대해 실제 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.query.Query") 객체가 생성되거나 캐시에서 조회된 다음, 결과를 얻기 위해 호출되는 곳입니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)all()**
    모든 행을 반환합니다.

    [`Query.all()`](../queryguide/query.md#sqlalchemy.orm.Query.all "sqlalchemy.orm.Query.all")과 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)count()**
    ‘count’를 반환합니다.

    [`Query.count()`](../queryguide/query.md#sqlalchemy.orm.Query.count "sqlalchemy.orm.Query.count")와 동등합니다.

    원본 문의 구조와 관계없이 정확한 개수를 보장하기 위해 서브쿼리를 사용한다는 점에 유의하세요.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)first()**
    첫 번째 행을 반환합니다.

    [`Query.first()`](../queryguide/query.md#sqlalchemy.orm.Query.first "sqlalchemy.orm.Query.first")와 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)get(*ident*)**
    아이덴티티를 기준으로 객체를 조회합니다.

    [`Query.get()`](../queryguide/query.md#sqlalchemy.orm.Query.get "sqlalchemy.orm.Query.get")과 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)one()**
    정확히 하나의 결과를 반환하거나 예외를 발생시킵니다.

    [`Query.one()`](../queryguide/query.md#sqlalchemy.orm.Query.one "sqlalchemy.orm.Query.one")과 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)one_or_none()**
    한 개 또는 0개의 결과를 반환하거나, 행이 여러 개이면 예외를 발생시킵니다.

    [`Query.one_or_none()`](../queryguide/query.md#sqlalchemy.orm.Query.one_or_none "sqlalchemy.orm.Query.one_or_none")과 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)params(args*, *kw*)**
    문자열 SQL 문에 치환될 매개변수를 지정합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)scalar()**
    첫 번째 결과의 첫 번째 요소를 반환하거나, 행이 없으면 None을 반환합니다. 여러 행이 반환되면 MultipleResultsFound를 발생시킵니다.

    [`Query.scalar()`](../queryguide/query.md#sqlalchemy.orm.Query.scalar "sqlalchemy.orm.Query.scalar")와 동등합니다.

  ***method* [`sqlalchemy.ext.baked.Result.`](#sqlalchemy.ext.baked.Result)with_post_criteria(*fn*)**
    캐시 이후에 적용될 기준 함수를 추가합니다.

    캐시에서 조회된 뒤 [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 대해 실행될 함수를 추가합니다. 현재 여기에는 [`Query.params()`](../queryguide/query.md#sqlalchemy.orm.Query.params "sqlalchemy.orm.Query.params") 및 [`Query.execution_options()`](../queryguide/query.md#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options") 메서드**만** 포함됩니다.

    경고

    `Result.with_post_criteria()` 함수는 쿼리의 SQL 문 객체가 캐시에서 조회된 **이후에** [`Query`](../queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체에 적용됩니다. [`Query.params()`](../queryguide/query.md#sqlalchemy.orm.Query.params "sqlalchemy.orm.Query.params") 및 [`Query.execution_options()`](../queryguide/query.md#sqlalchemy.orm.Query.execution_options "sqlalchemy.orm.Query.execution_options") 메서드만 사용해야 합니다.
