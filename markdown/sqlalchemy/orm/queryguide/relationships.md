<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/queryguide/relationships.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

ORM 쿼리 안내

이 페이지는 [ORM 쿼리 안내](https://docs.sqlalchemy.org/en/21/orm/queryguide.html)의 일부입니다.

이전: [열 로딩 옵션](columns.md) | 다음: [쿼리를 위한 ORM API 기능](api.md)

# 관계 로딩 기법

이 문서에 관하여

이 섹션에서는 관련 객체를 로드하는 방법을 심층적으로 살펴봅니다. 독자는 [관계 구성](../relationships.md#relationship-config-toplevel)과 기본 사용법에 익숙해야 합니다.

여기의 대부분의 예제는 [select를 위한 설정](https://docs.sqlalchemy.org/en/21/orm/queryguide/_plain_setup.html)에서 보여 주는 것과 비슷한 “User/Address” 매핑 설정을 가정합니다.

SQLAlchemy의 큰 부분은 쿼리할 때 관련 객체가 로드되는 방식을 폭넓게 제어할 수 있게 하는 것입니다. “관련 객체”란 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 사용하여 매퍼에 구성한 컬렉션이나 스칼라 연관을 가리킵니다. 이 동작은 매퍼 생성 시점에 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수의 [`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 매개변수를 사용하여 구성할 수도 있고, [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소와 함께 **ORM 로더 옵션**을 사용하여 구성할 수도 있습니다.

관계의 로딩은 **지연** 로딩, **즉시** 로딩, 로딩 **없음**이라는 세 범주로 나뉩니다. 지연 로딩은 처음에 관련 객체가 로드되지 않은 채 쿼리에서 반환되는 객체를 가리킵니다. 특정 객체에서 주어진 컬렉션이나 참조에 처음 접근하면, 요청된 컬렉션이 로드되도록 추가 SELECT 문이 내보내집니다.

즉시 로딩은 관련 컬렉션이나 스칼라 참조가 처음부터 이미 로드된 채 쿼리에서 반환되는 객체를 가리킵니다. ORM은 보통 내보낼 SELECT 문을 JOIN으로 보강하여 관련 행을 동시에 로드하거나, 기본 SELECT 문 뒤에 추가 SELECT 문을 내보내어 컬렉션이나 스칼라 참조를 한꺼번에 로드하는 방식으로 이를 수행합니다.

로딩 “없음”은 주어진 관계의 로딩을 비활성화하는 것을 가리킵니다. 어트리뷰트가 비어 있고 절대 로드되지 않거나, 원하지 않는 지연 로드를 막기 위해 접근할 때 오류를 일으킵니다.

## 관계 로딩 스타일 요약

관계 로딩의 주요 형식은 다음과 같습니다.

- **지연 로딩** - `lazy='select'`나 [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션으로 사용할 수 있습니다. 어트리뷰트에 접근하는 시점에 SELECT 문을 내보내어, 한 번에 하나의 객체에서 관련 참조를 지연하여 로드하는 형식의 로딩입니다. 지연 로딩은 달리 [`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 옵션을 나타내지 않은 모든 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 **기본 로딩 스타일**입니다. 지연 로딩은 [지연 로딩](#lazy-loading)에서 자세히 설명합니다.
- **select IN 로딩** - `lazy='selectin'`이나 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 옵션으로 사용할 수 있습니다. 이 형식의 로딩은 부모 객체의 기본 키 식별자를 IN 절로 조합하는 두 번째(또는 그 이상의) SELECT 문을 내보내어, 관련 컬렉션 / 스칼라 참조의 모든 구성원을 기본 키로 한꺼번에 로드합니다. select IN 로딩은 [select IN 로딩](#selectin-eager-loading)에서 자세히 설명합니다.
- **조인된 로딩** - `lazy='joined'`나 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션으로 사용할 수 있습니다. 이 형식의 로딩은 관련 행이 같은 결과 집합에 로드되도록 주어진 SELECT 문에 JOIN을 적용합니다. 조인된 즉시 로딩은 [조인된 즉시 로딩](#joined-eager-loading)에서 자세히 설명합니다.
- **raise 로딩** - `lazy='raise'`, `lazy='raise_on_sql'`, [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션으로 사용할 수 있습니다. 이 형식의 로딩은 보통 지연 로드가 일어날 때와 같은 시점에 작동하지만, 애플리케이션이 원하지 않는 지연 로드를 하는 것을 막기 위해 ORM 예외를 일으킵니다. raise 로딩의 소개는 [raiseload로 원하지 않는 지연 로드 방지하기](#prevent-lazy-with-raiseload)에 있습니다.
- **서브쿼리 로딩** - `lazy='subquery'`나 [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션으로 사용할 수 있습니다. 이 형식의 로딩은 원래 쿼리를 서브쿼리 안에 넣어 다시 나타내는 두 번째 SELECT 문을 내보낸 다음, 그 서브쿼리를 로드할 관련 테이블에 JOIN하여 관련 컬렉션 / 스칼라 참조의 모든 구성원을 한꺼번에 로드합니다. 서브쿼리 즉시 로딩은 [서브쿼리 즉시 로딩](#subquery-eager-loading)에서 자세히 설명합니다.
- **쓰기 전용 로딩** - `lazy='write_only'`로, 또는 [`Relationship`](../internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship") 객체의 왼쪽에 [`WriteOnlyMapped`](../large_collections.md#sqlalchemy.orm.WriteOnlyMapped "sqlalchemy.orm.WriteOnlyMapped") 애너테이션을 지정하여 사용할 수 있습니다. 이 컬렉션 전용 로더 스타일은 데이터베이스에서 레코드를 절대 암묵적으로 로드하지 않고 대신 [`WriteOnlyCollection.add()`](../large_collections.md#sqlalchemy.orm.WriteOnlyCollection.add "sqlalchemy.orm.WriteOnlyCollection.add"), [`WriteOnlyCollection.add_all()`](../large_collections.md#sqlalchemy.orm.WriteOnlyCollection.add_all "sqlalchemy.orm.WriteOnlyCollection.add_all"), [`WriteOnlyCollection.remove()`](../large_collections.md#sqlalchemy.orm.WriteOnlyCollection.remove "sqlalchemy.orm.WriteOnlyCollection.remove") 메서드만 허용하는 대안적인 어트리뷰트 계측을 만듭니다. 컬렉션의 쿼리는 [`WriteOnlyCollection.select()`](../large_collections.md#sqlalchemy.orm.WriteOnlyCollection.select "sqlalchemy.orm.WriteOnlyCollection.select") 메서드를 사용하여 생성한 SELECT 문을 호출하여 수행합니다. 쓰기 전용 로딩은 [쓰기 전용 관계](../large_collections.md#write-only-relationship)에서 설명합니다.
- **동적 로딩** - `lazy='dynamic'`으로, 또는 [`Relationship`](../internals.md#sqlalchemy.orm.Relationship "sqlalchemy.orm.Relationship") 객체의 왼쪽에 [`DynamicMapped`](../large_collections.md#sqlalchemy.orm.DynamicMapped "sqlalchemy.orm.DynamicMapped") 애너테이션을 지정하여 사용할 수 있습니다. 이는 컬렉션에 접근할 때 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체를 만들어 컬렉션의 내용에 대해 사용자 정의 SQL을 내보낼 수 있게 하는 레거시 컬렉션 전용 로더 스타일입니다. 그러나 동적 로더는 여러 상황에서 기반 컬렉션을 암묵적으로 순회하므로 정말로 큰 컬렉션을 관리하는 데는 덜 유용합니다. 동적 로더는 어떤 상황에서도 기반 컬렉션이 암묵적으로 로드되지 않게 하는 [“쓰기 전용”](../large_collections.md#write-only-relationship) 컬렉션으로 대체되었습니다. 동적 로더는 [동적 관계 로더](../large_collections.md#dynamic-relationship)에서 설명합니다.

## 매핑 시점에 로더 전략 구성하기

특정 관계의 로더 전략은 매핑 시점에 구성하여, 이를 수정하는 쿼리 수준 옵션이 없을 때 매핑된 타입의 객체가 로드되는 모든 경우에 적용되게 할 수 있습니다. 이는 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 [`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 매개변수를 사용하여 구성합니다. 이 매개변수의 흔한 값으로는 `select`, `selectin`, `joined`가 있습니다.

아래 예는 [일대다](../basic_relationships.md#relationship-patterns-o2m)의 관계 예제에서, `Parent` 객체에 대한 SELECT 문이 내보내질 때 [select IN 로딩](#selectin-eager-loading)을 사용하도록 `Parent.children` 관계를 구성하는 것을 보여 줍니다:

```python
from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Parent(Base):
    __tablename__ = "parent"

    id: Mapped[int] = mapped_column(primary_key=True)
    children: Mapped[List["Child"]] = relationship(lazy="selectin")

class Child(Base):
    __tablename__ = "child"

    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent.id"))
```

위에서 `Parent` 객체의 컬렉션이 로드될 때마다, 두 번째 쿼리를 내보내는 `"selectin"` 로더 전략을 사용하여 각 `Parent`의 `children` 컬렉션도 채워집니다.

[`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship") 인수의 기본값은 `"select"`이며, 이는 [지연 로딩](#lazy-loading)을 나타냅니다.

## 로더 옵션을 사용한 관계 로딩

로딩 전략을 구성하는 다른, 그리고 아마도 더 흔한 방법은 [`Select.options()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.options "sqlalchemy.sql.expression.Select.options") 메서드를 사용하여 특정 어트리뷰트에 대해 쿼리별로 설정하는 것입니다. 로더 옵션을 사용하면 관계 로딩을 매우 자세하게 제어할 수 있습니다. 가장 흔한 것은 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")입니다. 이 옵션은 대상으로 삼을 특정 클래스/어트리뷰트를 참조하는, 클래스에 바인딩된 어트리뷰트를 받습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

# set children to load lazily
stmt = select(Parent).options(lazyload(Parent.children))

from sqlalchemy.orm import joinedload

# set children to load eagerly with a join
stmt = select(Parent).options(joinedload(Parent.children))
```

**메서드 연결**을 사용하여 로더 옵션을 “연결”함으로써, 더 깊은 수준에서 로딩이 어떻게 일어나야 하는지 지정할 수도 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import joinedload

stmt = select(Parent).options(
    joinedload(Parent.children).subqueryload(Child.subelements)
)
```

연결된 로더 옵션은 “지연” 로드되는 컬렉션에 적용할 수 있습니다. 즉 접근할 때 컬렉션이나 연관이 지연 로드되면 지정한 옵션이 효과를 냅니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

stmt = select(Parent).options(lazyload(Parent.children).subqueryload(Child.subelements))
```

위에서 쿼리는 `children` 컬렉션이 로드되지 않은 `Parent` 객체를 반환합니다. 특정 `Parent` 객체의 `children` 컬렉션에 처음 접근하면 관련 객체를 지연 로드하지만, 추가로 `children`의 각 구성원에 있는 `subelements` 컬렉션에 즉시 로딩을 적용합니다.

### 로더 옵션에 기준 추가하기

로더 옵션을 나타내는 데 사용하는 관계 어트리뷰트에는, 로더 전략에 따라 만들어지는 조인의 ON 절이나 관련된 WHERE 기준에 추가 필터링 기준을 더하는 기능이 포함되어 있습니다. 이는 로드된 결과가 주어진 필터 기준으로 제한되도록 옵션을 전달하는 [`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_") 메서드를 사용하여 수행할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

stmt = select(A).options(lazyload(A.bs.and_(B.id > 5)))
```

제한 기준을 사용할 때 특정 컬렉션이 이미 로드되어 있으면 새로 고쳐지지 않습니다. 새 기준이 적용되게 하려면 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 실행 옵션을 적용하세요:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

stmt = (
    select(A)
    .options(lazyload(A.bs.and_(B.id > 5)))
    .execution_options(populate_existing=True)
)
```

로더 전략이나 로딩 과정에서 나오는 위치와 관계없이 쿼리 전체에서 엔티티가 나오는 모든 곳에 필터링 기준을 추가하려면 [`with_loader_criteria()`](api.md#sqlalchemy.orm.with_loader_criteria "sqlalchemy.orm.with_loader_criteria") 함수를 참고하세요.

버전 1.4에 추가.

### Load.options()로 하위 옵션 지정하기

메서드 연결을 사용하면 경로에 있는 각 연결의 로더 스타일이 명시적으로 나타납니다. 특정 어트리뷰트의 기존 로더 스타일을 바꾸지 않고 경로를 따라 이동하려면 [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload") 메서드/함수를 사용할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import defaultload

stmt = select(A).options(defaultload(A.atob).joinedload(B.btoc))
```

비슷한 방식으로 [`Load.options()`](#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options") 메서드를 사용하여 여러 하위 옵션을 한꺼번에 지정할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import defaultload
from sqlalchemy.orm import joinedload

stmt = select(A).options(
    defaultload(A.atob).options(joinedload(B.btoc), joinedload(B.btod))
)
```

더 보기

[관련 객체와 컬렉션에 load_only() 사용하기](columns.md#orm-queryguide-load-only-related) - 관계 로더 옵션과 열 중심 로더 옵션을 결합하는 예를 보여 줍니다.

참고

객체의 지연 로드된 컬렉션에 적용된 로더 옵션은 특정 객체 인스턴스에 **“고정”**됩니다. 즉 그 특정 객체가 메모리에 존재하는 동안, 그 객체가 로드하는 컬렉션에 계속 유지됩니다. 예를 들어 앞의 예가 있을 때:

```python
stmt = select(Parent).options(lazyload(Parent.children).subqueryload(Child.subelements))
```

위의 쿼리로 로드된 특정 `Parent` 객체의 `children` 컬렉션이 만료되면([`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 트랜잭션이 커밋되거나 롤백될 때, 또는 [`Session.expire_all()`](../session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all")을 사용할 때 등), 다음에 다시 로드하기 위해 `Parent.children` 컬렉션에 접근할 때 `Child.subelements` 컬렉션은 다시 서브쿼리 즉시 로딩을 사용하여 로드됩니다. 이는 다른 옵션 집합을 지정하는 이후의 쿼리에서 위의 `Parent` 객체에 접근하더라도 마찬가지입니다. 객체를 제거하고 다시 로드하지 않고 기존 객체의 옵션을 바꾸려면, [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 실행 옵션과 함께 명시적으로 설정해야 합니다:

```python
# change the options on Parent objects that were already loaded
stmt = (
    select(Parent)
    .execution_options(populate_existing=True)
    .options(lazyload(Parent.children).lazyload(Child.subelements))
    .all()
)
```

위에서 로드된 객체가 가비지 컬렉션 때문이거나 [`Session.expunge_all()`](../session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all")을 사용하여 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 완전히 지워지면, “고정된” 옵션도 사라지며 다시 로드할 경우 새로 만들어진 객체는 새 옵션을 사용합니다.

향후 SQLAlchemy 릴리스에서는 이미 로드된 객체의 로더 옵션을 조작하는 더 많은 대안이 추가될 수 있습니다.

## 지연 로딩

기본적으로 객체 사이의 모든 관계는 **지연 로딩**입니다. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")과 연관된 스칼라 어트리뷰트나 컬렉션 어트리뷰트에는 어트리뷰트에 처음 접근할 때 작동하는 트리거가 있습니다. 이 트리거는 보통 관련 객체를 로드하기 위해 접근 시점에 SQL 호출을 실행합니다.

```pycon+sql
>>> spongebob.addresses
SELECT
    addresses.id AS addresses_id,
    addresses.email_address AS addresses_email_address,
    addresses.user_id AS addresses_user_id
FROM addresses
WHERE ? = addresses.user_id
[5]
[<Address(u'spongebob@google.com')>, <Address(u'j25@yahoo.com')>]
```

SQL이 내보내지지 않는 한 가지 경우는, 관련 객체를 기본 키만으로 식별할 수 있고 그 객체가 현재 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 이미 있는 단순한 다대일 관계입니다. 이런 이유로 지연 로딩은 관련 컬렉션에 대해서는 비용이 클 수 있지만, 비교적 작은 대상 객체 집합에 대한 단순한 다대일 관계가 있는 많은 객체를 로드하는 경우에는 부모 객체 수만큼의 SELECT 문을 내보내지 않고 이러한 객체를 로컬에서 참조할 수도 있습니다.

“어트리뷰트에 접근할 때 로드”하는 이 기본 동작은 “지연” 로딩이나 “select” 로딩이라고 합니다. “select”라는 이름은 어트리뷰트에 처음 접근할 때 보통 “SELECT” 문이 내보내지기 때문에 붙었습니다.

보통 다른 방식으로 구성된 주어진 어트리뷰트에 [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 로더 옵션을 사용하여 지연 로딩을 활성화할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

# force lazy loading for an attribute that is set to
# load some other way normally
stmt = select(User).options(lazyload(User.addresses))
```

### raiseload로 원하지 않는 지연 로드 방지하기

[`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 전략은 객체 관계 매핑에서 가장 흔히 언급되는 문제 중 하나인 [N 더하기 1 문제](../../glossary.md#term-N-plus-one-problem)라는 효과를 냅니다. 이는 로드된 N개의 객체에 대해 지연 로드되는 어트리뷰트에 접근하면 N+1개의 SELECT 문이 내보내진다는 것입니다. SQLAlchemy에서 N+1 문제에 대한 일반적인 완화책은 매우 유능한 즉시 로드 시스템을 사용하는 것입니다. 그러나 즉시 로딩을 하려면 로드할 어트리뷰트를 미리 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 함께 지정해야 합니다. 즉시 로드되지 않은 다른 어트리뷰트에 코드가 접근할 수 있는데 지연 로딩을 원하지 않는 문제는 [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 전략을 사용하여 해결할 수 있습니다. 이 로더 전략은 지연 로딩의 동작을 정보를 담은 오류를 일으키는 것으로 대체합니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import raiseload

stmt = select(User).options(raiseload(User.addresses))
```

위에서 쿼리로 로드된 `User` 객체에는 `.addresses` 컬렉션이 로드되어 있지 않습니다. 이후 어떤 코드가 이 어트리뷰트에 접근하려고 하면 ORM 예외가 발생합니다.

[`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")는 이른바 “와일드카드” 지정자와 함께 사용하여 모든 관계가 이 전략을 사용해야 함을 나타낼 수 있습니다. 예를 들어 하나의 어트리뷰트만 즉시 로딩으로 설정하고 나머지는 모두 raise로 설정하려면 다음과 같이 합니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from sqlalchemy.orm import raiseload

stmt = select(Order).options(joinedload(Order.items), raiseload("*"))
```

위의 와일드카드는 `items` 외에 `Order`에 있는 관계뿐 아니라 `Item` 객체에 있는 모든 관계를 포함한 **모든** 관계에 적용됩니다. `Order` 객체에만 [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 설정하려면 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load")를 사용하여 전체 경로를 지정하세요:

```python
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from sqlalchemy.orm import Load

stmt = select(Order).options(joinedload(Order.items), Load(Order).raiseload("*"))
```

반대로 `Item` 객체에만 raise를 설정하려면 다음과 같이 합니다:

```python
stmt = select(Order).options(joinedload(Order.items).raiseload("*"))
```

[`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션은 관계 어트리뷰트에만 적용됩니다. 열 중심 어트리뷰트의 경우, [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션이 같은 방식으로 동작하는 [`defer.raiseload`](columns.md#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") 옵션을 지원합니다.

팁

“raiseload” 전략은 [작업 단위](../../glossary.md#term-unit-of-work) 플러시 과정 안에서는 **적용되지 않습니다**. 즉 [`Session.flush()`](../session_api.md#sqlalchemy.orm.Session.flush "sqlalchemy.orm.Session.flush") 과정이 작업을 마치기 위해 컬렉션을 로드해야 하면, [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 지시를 우회하여 로드합니다.

더 보기

[와일드카드 로딩 전략](#wildcard-loader-strategies)

[raiseload로 지연된 열 로드 방지하기](columns.md#orm-queryguide-deferred-raiseload)

## 조인된 즉시 로딩

조인된 즉시 로딩은 SQLAlchemy ORM에 포함된 가장 오래된 즉시 로딩 스타일입니다. 내보내는 SELECT 문에 JOIN(기본적으로 LEFT OUTER 조인)을 연결하고, 부모의 결과 집합과 같은 결과 집합에서 대상 스칼라/컬렉션을 채우는 방식으로 동작합니다.

매핑 수준에서는 다음과 같습니다:

```python
class Address(Base):
    # ...

    user: Mapped[User] = relationship(lazy="joined")
```

조인된 즉시 로딩은, 특히 다대일 참조가 아니라 컬렉션에 사용할 때, 매핑의 기본 로딩 옵션보다 쿼리의 옵션으로 적용하는 것이 일반적입니다. 이는 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 로더 옵션을 사용하여 수행합니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import joinedload
>>> stmt = select(User).options(joinedload(User.addresses)).filter_by(name="spongebob")
>>> spongebob = session.scalars(stmt).unique().all()
SELECT
    addresses_1.id AS addresses_1_id,
    addresses_1.email_address AS addresses_1_email_address,
    addresses_1.user_id AS addresses_1_user_id,
    users.id AS users_id, users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
LEFT OUTER JOIN addresses AS addresses_1
    ON users.id = addresses_1.user_id
WHERE users.name = ?
['spongebob']
```

팁

일대다 컬렉션이나 다대다 컬렉션에 관해 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 포함할 때는, 반환된 결과에 [`Result.unique()`](../../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique") 메서드를 적용해야 합니다. 그러면 조인 때문에 여러 배로 늘어난 들어오는 행이 기본 키를 기준으로 고유하게 됩니다. 이 메서드가 없으면 ORM은 오류를 일으킵니다.

이는 문이 보통 행의 수를 기준으로 반환할 것보다 적은 ORM 객체를 반환하도록 결과 집합의 동작을 바꾸므로, 최신 SQLAlchemy에서는 자동으로 일어나지 않습니다. 따라서 SQLAlchemy는 반환된 객체가 기본 키를 기준으로 고유하게 처리된다는 데 모호함이 없도록 [`Result.unique()`](../../core/connections.md#sqlalchemy.engine.Result.unique "sqlalchemy.engine.Result.unique")의 사용을 명시적으로 유지합니다.

관련 행을 참조하지 않는 주 객체를 허용하기 위해, 기본적으로 내보내는 JOIN은 LEFT OUTER JOIN입니다. 참조하는 외래 키가 NOT NULL인, 관련 객체에 대한 다대일 참조처럼 요소가 있는 것이 보장되는 어트리뷰트의 경우, 내부 조인을 사용하여 쿼리를 더 효율적으로 만들 수 있습니다. 매핑 수준에서는 [`relationship.innerjoin`](../relationship_api.md#sqlalchemy.orm.relationship.params.innerjoin "sqlalchemy.orm.relationship") 플래그로 이를 사용할 수 있습니다:

```python
class Address(Base):
    # ...

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    user: Mapped[User] = relationship(lazy="joined", innerjoin=True)
```

쿼리 옵션 수준에서는 [`joinedload.innerjoin`](#sqlalchemy.orm.joinedload.params.innerjoin "sqlalchemy.orm.joinedload") 플래그를 사용합니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import joinedload

stmt = select(Address).options(joinedload(Address.user, innerjoin=True))
```

OUTER JOIN을 포함하는 연쇄에 적용하면 JOIN은 스스로 오른쪽에 중첩됩니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import joinedload
>>> stmt = select(User).options(
...     joinedload(User.addresses).joinedload(Address.widgets, innerjoin=True)
... )
>>> results = session.scalars(stmt).unique().all()
SELECT
    widgets_1.id AS widgets_1_id,
    widgets_1.name AS widgets_1_name,
    addresses_1.id AS addresses_1_id,
    addresses_1.email_address AS addresses_1_email_address,
    addresses_1.user_id AS addresses_1_user_id,
    users.id AS users_id, users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
LEFT OUTER JOIN (
    addresses AS addresses_1 JOIN widgets AS widgets_1 ON
    addresses_1.widget_id = widgets_1.id
) ON users.id = addresses_1.user_id
```

팁

SELECT를 내보낼 때 데이터베이스 행 잠금 기법을 사용한다면, 즉 [`Select.with_for_update()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.with_for_update "sqlalchemy.sql.expression.Select.with_for_update") 메서드를 사용하여 SELECT..FOR UPDATE를 내보낸다면, 사용 중인 백엔드의 동작에 따라 조인된 테이블도 잠길 수 있습니다. 이런 이유로 조인된 즉시 로딩을 SELECT..FOR UPDATE와 동시에 사용하는 것은 권장하지 않습니다.

### 조인된 즉시 로딩의 원리

조인된 즉시 로딩은 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")의 사용과 닮은 점이 많아 보이므로, 언제 어떻게 사용해야 하는지에 관해 혼란을 일으키는 경우가 많습니다. [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")은 쿼리의 결과를 바꾸는 데 사용하는 반면, [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")는 쿼리의 결과를 바꾸지 **않고** 대신 렌더링된 조인의 효과를 숨겨 관련 객체만 존재하게 하려고 많은 노력을 기울인다는 차이를 이해하는 것이 매우 중요합니다.

로더 전략의 철학은 어떤 로딩 방식의 집합이든 특정 쿼리에 적용할 수 있고 *결과는 바뀌지 않으며*, 관련 객체와 컬렉션을 완전히 로드하는 데 필요한 SQL 문의 수만 바뀐다는 것입니다. 특정 쿼리는 처음에 모두 지연 로드를 사용할 수 있습니다. 이를 실제로 사용해 본 후 특정 어트리뷰트나 컬렉션에 항상 접근한다는 것이 드러나고, 이에 대한 로더 전략을 바꾸는 것이 더 효율적일 수 있습니다. 쿼리를 다르게 수정하지 않고도 전략을 바꿀 수 있으며, 결과는 동일하게 유지되지만 더 적은 SQL 문이 내보내집니다. 이론적으로(그리고 거의 실제로도), 로더 전략의 변경을 바탕으로 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")에 할 수 있는 어떤 일도 다른 주 객체나 관련 객체 집합을 로드하게 만들지 않습니다.

특히 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")가 반환되는 엔티티 행에 어떤 식으로도 영향을 주지 않는 이 결과를 얻는 방법은, 쿼리에 추가하는 조인에 익명 별칭을 만들어 쿼리의 다른 부분에서 참조할 수 없게 하는 것입니다. 예를 들어 아래 쿼리는 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 사용하여 `users`에서 `addresses`로의 LEFT OUTER JOIN을 만들지만, `Address.email_address`에 대해 추가한 `ORDER BY`는 유효하지 않습니다. 쿼리에 `Address` 엔티티의 이름이 나오지 않기 때문입니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import joinedload
>>> stmt = (
...     select(User)
...     .options(joinedload(User.addresses))
...     .filter(User.name == "spongebob")
...     .order_by(Address.email_address)
... )
>>> result = session.scalars(stmt).unique().all()
SELECT
    addresses_1.id AS addresses_1_id,
    addresses_1.email_address AS addresses_1_email_address,
    addresses_1.user_id AS addresses_1_user_id,
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
LEFT OUTER JOIN addresses AS addresses_1
    ON users.id = addresses_1.user_id
WHERE users.name = ?
ORDER BY addresses.email_address   <-- this part is wrong !
['spongebob']
```

위에서 `addresses`가 FROM 목록에 없으므로 `ORDER BY addresses.email_address`는 유효하지 않습니다. `User` 레코드를 로드하고 이메일 주소로 정렬하는 올바른 방법은 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")을 사용하는 것입니다.

```pycon+sql
>>> from sqlalchemy import select
>>> stmt = (
...     select(User)
...     .join(User.addresses)
...     .filter(User.name == "spongebob")
...     .order_by(Address.email_address)
... )
>>> result = session.scalars(stmt).unique().all()
SELECT
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
JOIN addresses ON users.id = addresses.user_id
WHERE users.name = ?
ORDER BY addresses.email_address
['spongebob']
```

물론 위의 문은 결과에 `addresses`의 열이 전혀 포함되지 않는다는 점에서 이전 문과 같지 않습니다. [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 다시 추가하면 두 개의 조인이 생깁니다. 하나는 정렬의 기준이 되는 조인이고, 다른 하나는 `User.addresses` 컬렉션의 내용을 로드하는 데 익명으로 사용됩니다.

```pycon+sql
>>> stmt = (
...     select(User)
...     .join(User.addresses)
...     .options(joinedload(User.addresses))
...     .filter(User.name == "spongebob")
...     .order_by(Address.email_address)
... )
>>> result = session.scalars(stmt).unique().all()
SELECT
    addresses_1.id AS addresses_1_id,
    addresses_1.email_address AS addresses_1_email_address,
    addresses_1.user_id AS addresses_1_user_id,
    users.id AS users_id, users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users JOIN addresses
    ON users.id = addresses.user_id
LEFT OUTER JOIN addresses AS addresses_1
    ON users.id = addresses_1.user_id
WHERE users.name = ?
ORDER BY addresses.email_address
['spongebob']
```

위에서 볼 수 있듯이 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")은 이후의 쿼리 기준에서 사용하고 싶은 JOIN 절을 제공하기 위해 사용하는 반면, [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")는 결과의 각 `User`에 대한 `User.addresses` 컬렉션의 로딩에만 관여합니다. 이 경우 두 조인은 아마도 중복되어 보일 것이며, 실제로 그렇습니다. 컬렉션 로딩과 정렬에 JOIN을 하나만 사용하려면, 아래의 [명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](#contains-eager)에서 설명하는 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션을 사용합니다. 그러나 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")가 왜 그렇게 동작하는지 보려면, 특정 `Address`를 기준으로 **필터링**하는 경우를 생각해 보세요.

```pycon+sql
>>> stmt = (
...     select(User)
...     .join(User.addresses)
...     .options(joinedload(User.addresses))
...     .filter(User.name == "spongebob")
...     .filter(Address.email_address == "someaddress@foo.com")
... )
>>> result = session.scalars(stmt).unique().all()
SELECT
    addresses_1.id AS addresses_1_id,
    addresses_1.email_address AS addresses_1_email_address,
    addresses_1.user_id AS addresses_1_user_id,
    users.id AS users_id, users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users JOIN addresses
    ON users.id = addresses.user_id
LEFT OUTER JOIN addresses AS addresses_1
    ON users.id = addresses_1.user_id
WHERE users.name = ? AND addresses.email_address = ?
['spongebob', 'someaddress@foo.com']
```

위에서 두 JOIN의 역할이 매우 다르다는 것을 볼 수 있습니다. 하나는 정확히 하나의 행, 즉 `Address.email_address=='someaddress@foo.com'`인 `User`와 `Address`의 조인 행과 일치합니다. 다른 LEFT OUTER JOIN은 `User`와 관련된 *모든* `Address` 행과 일치하며, 반환되는 `User` 객체의 `User.addresses` 컬렉션을 채우는 데만 사용됩니다.

[`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")의 사용을 다른 로딩 스타일로 바꾸면, 원하는 실제 `User` 행을 가져오는 데 사용하는 SQL과 완전히 독립적으로 컬렉션이 로드되는 방식을 바꿀 수 있습니다. 아래에서는 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")로 바꿉니다.

```pycon+sql
>>> stmt = (
...     select(User)
...     .join(User.addresses)
...     .options(selectinload(User.addresses))
...     .filter(User.name == "spongebob")
...     .filter(Address.email_address == "someaddress@foo.com")
... )
>>> result = session.scalars(stmt).all()
SELECT
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
JOIN addresses ON users.id = addresses.user_id
WHERE
    users.name = ?
    AND addresses.email_address = ?
['spongebob', 'someaddress@foo.com']
# ... selectinload() emits a SELECT in order
# to load all address records ...
```

조인된 즉시 로딩을 사용할 때, DISTINCT, LIMIT, OFFSET이나 이에 상응하는 것을 사용하는 경우처럼 쿼리에 조인 외부에서 반환되는 행에 영향을 주는 수정자가 있으면, 완성된 문을 먼저 서브쿼리로 감싸고 조인된 즉시 로딩에 고유하게 사용하는 조인을 서브쿼리에 적용합니다. SQLAlchemy의 조인된 즉시 로딩은 쿼리의 형식이 무엇이든 쿼리의 최종 결과에는 영향을 주지 않고 컬렉션과 관련 객체가 로드되는 방식에만 영향을 주도록 절대적으로 보장하기 위해, 한층 더 노력하고 거기서 또 훨씬 더 노력합니다.

더 보기

[명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](#contains-eager) - [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 사용하기

## select IN 로딩

대부분의 경우 selectin 로딩은 객체의 컬렉션을 즉시 로드하는 가장 간단하고 효율적인 방법입니다. selectin 즉시 로딩을 사용할 수 없는 유일한 시나리오는 모델이 복합 기본 키를 사용하고 백엔드 데이터베이스가 IN과 함께 튜플을 지원하지 않는 경우이며, 현재 여기에는 SQL Server가 포함됩니다.

“select IN” 즉시 로딩은 [`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship")에 `"selectin"` 인수를 사용하거나 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 옵션을 사용하여 제공됩니다. 이 로딩 스타일은 관련 연관을 로드하기 위해, IN 절 안에서 부모 객체의 기본 키 값을, 또는 다대일 관계의 경우 자식 객체의 기본 키 값을 참조하는 SELECT를 내보냅니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import selectinload
>>> stmt = (
...     select(User)
...     .options(selectinload(User.addresses))
...     .filter(or_(User.name == "spongebob", User.name == "ed"))
... )
>>> result = session.scalars(stmt).all()
SELECT
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
WHERE users.name = ? OR users.name = ?
('spongebob', 'ed')
SELECT
    addresses.id AS addresses_id,
    addresses.email_address AS addresses_email_address,
    addresses.user_id AS addresses_user_id
FROM addresses
WHERE addresses.user_id IN (?, ?)
(5, 7)
```

위에서 두 번째 SELECT는 `addresses.user_id IN (5, 7)`을 참조하며, 여기서 “5”와 “7”은 앞서 로드한 두 `User` 객체의 기본 키 값입니다. 객체의 묶음이 완전히 로드된 후 그 기본 키 값이 두 번째 SELECT의 `IN` 절에 들어갑니다. `User`와 `Address` 사이의 관계에는 단순한 기본 조인 조건이 있고 `User`의 기본 키 값을 `Address.user_id`에서 파생할 수 있으므로, 문에는 조인이나 서브쿼리가 전혀 없습니다.

단순한 다대일 로드의 경우 부모 객체의 외래 키 값을 사용하므로 역시 JOIN이 필요하지 않습니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import selectinload
>>> stmt = select(Address).options(selectinload(Address.user))
>>> result = session.scalars(stmt).all()
SELECT
    addresses.id AS addresses_id,
    addresses.email_address AS addresses_email_address,
    addresses.user_id AS addresses_user_id
    FROM addresses
SELECT
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
WHERE users.id IN (?, ?)
(1, 2)
```

팁

“단순”하다는 것은 [`relationship.primaryjoin`](../relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건이 추가 기준 없이 “일” 쪽의 기본 키와 “다” 쪽의 직접적인 외래 키 사이의 같음 비교를 표현한다는 뜻입니다.

select IN 로딩은 다대다 관계도 지원하며, 이 경우 현재 한쪽의 행을 다른 쪽의 행과 일치시키기 위해 세 테이블 모두에 걸쳐 JOIN합니다.

이 종류의 로딩에 관해 알아야 할 점은 다음과 같습니다.

- 기본 키는 SQL 문의 큰 IN 표현식으로 렌더링되므로, 이 전략은 한 번에 최대 500개의 부모 기본 키 값에 대해 SELECT를 내보냅니다. Oracle Database 같은 일부 데이터베이스에는 IN 표현식의 크기에 대한 엄격한 한도가 있으며, 전반적으로 SQL 문자열의 크기가 임의로 커져서는 안 됩니다.
- “selectin” 로딩은 IN에 의존하므로, 복합 기본 키가 있는 매핑에서는 `WHERE (table.column_a, table.column_b) IN ((?, ?), (?, ?), (?, ?))` 같은 “튜플” 형식의 IN을 사용해야 합니다. 이 구문은 현재 SQL Server에서 지원되지 않으며 SQLite에는 버전 3.15 이상이 필요합니다. SQLAlchemy에는 어떤 플랫폼이 이 구문을 지원하는지 미리 확인하는 특별한 로직이 없습니다. 지원하지 않는 플랫폼에서 실행하면 데이터베이스가 즉시 오류를 반환합니다. SQLAlchemy가 SQL을 그대로 실행하여 실패하게 하는 것의 장점은, 특정 데이터베이스가 이 구문을 지원하기 시작하면 SQLAlchemy를 전혀 변경하지 않고도 동작한다는 것입니다(SQLite의 경우가 그랬습니다).

## 서브쿼리 즉시 로딩

Legacy Feature

[`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 즉시 로더는 현재 대부분 레거시이며, [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 전략으로 대체되었습니다. 이 전략은 설계가 훨씬 단순하고, [Yield Per](api.md#orm-queryguide-yield-per) 같은 기능과 함께 사용하기에 더 유연하며, 대부분의 경우 더 효율적인 SQL 문을 내보냅니다. [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")는 원래 SELECT 문을 다시 해석하는 것에 의존하므로, 매우 복잡한 원본 쿼리가 주어지면 효율적으로 동작하지 못할 수 있습니다.

[`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")는 “튜플 IN” 구문을 계속 지원하지 않는 Microsoft SQL Server 백엔드에서, 복합 기본 키를 사용하는 객체의 즉시 로드되는 컬렉션이라는 특정한 경우에 계속 유용할 수 있습니다.

서브쿼리 로딩은 동작이 selectin 즉시 로딩과 비슷하지만, 내보내는 SELECT 문이 원래 문에서 파생되며 selectin 즉시 로딩보다 쿼리 구조가 더 복잡합니다.

서브쿼리 즉시 로딩은 [`relationship.lazy`](../relationship_api.md#sqlalchemy.orm.relationship.params.lazy "sqlalchemy.orm.relationship")에 `"subquery"` 인수를 사용하거나 [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 로더 옵션을 사용하여 제공됩니다.

서브쿼리 즉시 로딩의 동작은 로드할 각 관계에 대해, 모든 결과 객체에 걸쳐 한꺼번에 두 번째 SELECT 문을 내보내는 것입니다. 이 SELECT 문은 서브쿼리로 감싼 원래 SELECT 문을 참조하므로, 반환되는 주 객체와 같은 기본 키 목록을 가져온 다음 이를 모든 컬렉션 구성원의 합계에 연결하여 한꺼번에 로드합니다.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy.orm import subqueryload
>>> stmt = select(User).options(subqueryload(User.addresses)).filter_by(name="spongebob")
>>> results = session.scalars(stmt).all()
SELECT
    users.id AS users_id,
    users.name AS users_name,
    users.fullname AS users_fullname,
    users.nickname AS users_nickname
FROM users
WHERE users.name = ?
('spongebob',)
SELECT
    addresses.id AS addresses_id,
    addresses.email_address AS addresses_email_address,
    addresses.user_id AS addresses_user_id,
    anon_1.users_id AS anon_1_users_id
FROM (
    SELECT users.id AS users_id
    FROM users
    WHERE users.name = ?) AS anon_1
JOIN addresses ON anon_1.users_id = addresses.user_id
ORDER BY anon_1.users_id, addresses.id
('spongebob',)
```

이 종류의 로딩에 관해 알아야 할 점은 다음과 같습니다.

- “서브쿼리” 로더 전략이 내보내는 SELECT 문은 “selectin”의 경우와 달리 서브쿼리가 필요하며, 원래 쿼리에 있는 모든 성능 한계를 물려받습니다. 서브쿼리 자체도 사용 중인 데이터베이스의 세부 사항에 따라 성능 손실을 일으킬 수 있습니다.
- “서브쿼리” 로딩이 올바르게 동작하려면 몇 가지 특수한 정렬 요구 사항이 있습니다. [`Select.limit()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.limit "sqlalchemy.sql.expression.Select.limit")이나 [`Select.offset()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.offset "sqlalchemy.sql.expression.Select.offset") 같은 제한 수정자와 함께 [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")를 사용하는 쿼리는, [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")가 내보내는 추가 쿼리에 부모 쿼리가 사용한 것과 같은 정렬이 포함되도록 **항상** 기본 키 같은 고유 열에 대한 [`Select.order_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.order_by "sqlalchemy.sql.expression.Select.order_by")를 포함해야 합니다. 이것이 없으면 내부 쿼리가 잘못된 행을 반환할 가능성이 있습니다:

  ```python
  # incorrect, no ORDER BY
  stmt = select(User).options(subqueryload(User.addresses).limit(1))

  # incorrect if User.name is not unique
  stmt = select(User).options(subqueryload(User.addresses)).order_by(User.name).limit(1)

  # correct
  stmt = (
      select(User)
      .options(subqueryload(User.addresses))
      .order_by(User.name, User.id)
      .limit(1)
  )
  ```

  더 보기

  [ORDER BY를 LIMIT과 함께(특히 subqueryload()와 함께) 사용할 것을 권장하는 이유는 무엇인가요?](../../faq/ormconfiguration.md#faq-subqueryload-limit-sort) - 자세한 예제
- “서브쿼리” 로딩은 여러 수준으로 깊은 즉시 로드에 사용할 때도 추가적인 성능 / 복잡성 문제를 일으킵니다. 서브쿼리가 반복해서 중첩되기 때문입니다.
- “서브쿼리” 로딩은 컬렉션 관계와 스칼라 관계 모두에서 [Yield Per](api.md#orm-queryguide-yield-per)가 제공하는 “일괄” 로딩과 호환되지 않습니다.

위의 이유로 “서브쿼리”보다 “selectin” 전략을 우선해야 합니다.

더 보기

[select IN 로딩](#selectin-eager-loading)

## 어떤 종류의 로딩을 사용해야 하나요?

어떤 타입의 로딩을 사용할지는 보통 SQL 실행 횟수, 내보내는 SQL의 복잡성, 가져오는 데이터의 양 사이의 절충을 최적화하는 문제로 귀결됩니다.

**일대다 / 다대다 컬렉션** - [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")가 일반적으로 사용하기에 가장 좋은 로딩 전략입니다. 원래 문에 영향을 주지 않으면서 가능한 한 적은 테이블을 사용하는 추가 SELECT를 내보내며, 어떤 종류의 원래 쿼리에도 가장 유연합니다. 유일한 큰 한계는 “튜플 IN”을 지원하지 않는 백엔드에서 복합 기본 키가 있는 테이블을 사용하는 경우이며, 현재 여기에는 SQL Server와 매우 오래된 SQLite 버전이 포함됩니다. 포함된 다른 모든 백엔드는 이를 지원합니다.

**다대일** - [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 전략이 가장 범용적인 전략입니다. 특수한 경우로 잠재적인 관련 값의 수가 매우 적다면 [`immediateload()`](#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 전략도 유용할 수 있습니다. 이 전략은 관련 객체가 이미 있으면 SQL을 내보내지 않고 로컬 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 객체를 가져오기 때문입니다.

## 다형성 즉시 로딩

즉시 로드별로 다형성 옵션을 지정하는 것이 지원됩니다. [`with_polymorphic()`](inheritance.md#sqlalchemy.orm.with_polymorphic "sqlalchemy.orm.with_polymorphic") 함수와 함께 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 메서드를 사용하는 예는 [다형성 하위 타입의 즉시 로딩](inheritance.md#eagerloading-polymorphic-subtypes) 섹션을 참고하세요.

## 와일드카드 로딩 전략

[`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload"), [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload"), [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload"), [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 각각 사용하여 특정 쿼리에 대한 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 로딩의 기본 스타일을 설정할 수 있습니다. 이는 문에 달리 지정하지 않은 모든 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 매핑된 어트리뷰트에 영향을 줍니다. 이 기능은 이러한 옵션의 인수로 문자열 `'*'`를 전달하여 사용할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload

stmt = select(MyClass).options(lazyload("*"))
```

위에서 `lazyload('*')` 옵션은 `lazy='write_only'`나 `lazy='dynamic'`을 사용하는 것을 제외하고, 그 쿼리에 사용 중인 모든 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 구성 요소의 `lazy` 설정을 대신합니다.

예를 들어 일부 관계가 `lazy='joined'`나 `lazy='selectin'`을 지정하더라도, `lazyload('*')`를 사용하면 그러한 모든 관계가 일방적으로 `'select'` 로딩을 사용하게 됩니다. 즉 각 어트리뷰트에 접근할 때 SELECT 문을 내보냅니다.

이 옵션은 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 등 쿼리에 나타낸 로더 옵션을 대신하지 않습니다. 아래 쿼리는 여전히 `widget` 관계에 조인된 로딩을 사용합니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import lazyload
from sqlalchemy.orm import joinedload

stmt = select(MyClass).options(lazyload("*"), joinedload(MyClass.widget))
```

위의 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 지시는 [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션의 앞에 나오든 뒤에 나오든 관계없이 적용되지만, 각각 `"*"`를 포함하는 여러 옵션을 전달하면 마지막 옵션이 효과를 냅니다.

### 엔티티별 와일드카드 로딩 전략

와일드카드 로더 전략의 한 변형은 엔티티별로 전략을 설정하는 기능입니다. 예를 들어 `User`와 `Address`를 쿼리할 때, 먼저 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 적용한 다음 `*`를 연결된 옵션으로 지정하여, `User`의 로더 전략에는 영향을 주지 않으면서 `Address`의 모든 관계가 지연 로딩을 사용하도록 지시할 수 있습니다:

```python
from sqlalchemy import select
from sqlalchemy.orm import Load

stmt = select(User, Address).options(Load(Address).lazyload("*"))
```

위에서 `Address`의 모든 관계는 지연 로드로 설정됩니다.

## 명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기

[`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")의 동작은 익명 별칭을 대상으로 사용하여 조인을 자동으로 만들고, 그 결과를 로드된 객체의 컬렉션과 스칼라 참조로 보내는 것입니다. 쿼리에 특정 컬렉션이나 스칼라 참조를 나타내는 필요한 조인이 이미 포함되어 있어 joinedload 기능이 추가하는 조인이 중복되지만, 그래도 컬렉션/참조가 채워지기를 원하는 경우가 많습니다.

이를 위해 SQLAlchemy는 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션을 제공합니다. 이 옵션은 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션과 같은 방식으로 사용하지만, [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 객체가 보통 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 같은 메서드를 사용하여 적절한 조인을 명시적으로 포함한다고 가정합니다. 아래에서는 `User`와 `Address` 사이의 조인을 지정하고, 추가로 이를 `User.addresses`의 즉시 로딩을 위한 기반으로 설정합니다:

```python
from sqlalchemy.orm import contains_eager

stmt = select(User).join(User.addresses).options(contains_eager(User.addresses))
```

문의 “즉시” 부분에 “별칭이 지정되어” 있으면, 특정 [`aliased()`](api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 전달할 수 있게 하는 [`PropComparator.of_type()`](../internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type")을 사용하여 경로를 지정해야 합니다.

```python+sql
# use an alias of the Address entity
adalias = aliased(Address)

# construct a statement which expects the "addresses" results

stmt = (
    select(User)
    .outerjoin(User.addresses.of_type(adalias))
    .options(contains_eager(User.addresses.of_type(adalias)))
)

# get results normally
r = session.scalars(stmt).unique().all()
SELECT
    users.user_id AS users_user_id,
    users.user_name AS users_user_name,
    adalias.address_id AS adalias_address_id,
    adalias.user_id AS adalias_user_id,
    adalias.email_address AS adalias_email_address,
    (...other columns...)
FROM users
LEFT OUTER JOIN email_addresses AS email_addresses_1
ON users.user_id = email_addresses_1.user_id
```

[`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")의 인수로 주어지는 경로는 시작 엔티티에서부터의 전체 경로여야 합니다. 예를 들어 `Users->orders->Order->items->Item`을 로드한다면 옵션을 다음과 같이 사용합니다:

```python
stmt = select(User).options(contains_eager(User.orders).contains_eager(Order.items))
```

### contains_eager()로 사용자 정의 필터링된 컬렉션 결과 로드하기

[`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용할 때 컬렉션을 채우는 데 사용할 SQL을 구성하는 것은 *우리* 자신입니다. 따라서 컬렉션이나 스칼라 어트리뷰트에 대해 요소의 일부를 로드하도록 SQL을 작성하여, 컬렉션이 저장하려는 값을 **수정**하는 방법을 자연스럽게 선택할 수 있습니다.

팁

이제 SQLAlchemy에는 [`PropComparator.and_()`](../internals.md#sqlalchemy.orm.PropComparator.and_ "sqlalchemy.orm.PropComparator.and_")를 사용하여 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")와 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 같은 로더 옵션에 WHERE 기준을 직접 추가할 수 있게 하는 **훨씬 더 간단한 방법이 있습니다**. 예는 [로더 옵션에 기준 추가하기](#loader-option-criteria) 섹션을 참고하세요.

단순한 WHERE 절보다 더 복잡한 SQL 기준이나 수정자를 사용하여 관련 컬렉션을 쿼리해야 한다면 여기서 설명하는 기법이 여전히 적용됩니다.

예를 들어 조인된 데이터를 필터링하고 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하여 보냄으로써, `User` 객체를 로드하고 특정 주소만 `.addresses` 컬렉션에 즉시 로드할 수 있습니다. 이미 로드된 컬렉션이 덮어써지도록 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing)도 사용합니다:

```python
stmt = (
    select(User)
    .join(User.addresses)
    .filter(Address.email_address.like("%@aol.com"))
    .options(contains_eager(User.addresses))
    .execution_options(populate_existing=True)
)
```

위의 쿼리는 `email` 필드에 부분 문자열 `'aol.com'`이 있는 `Address` 객체를 적어도 하나 포함하는 `User` 객체만 로드합니다. `User.addresses` 컬렉션에는 이러한 `Address` 항목**만** 포함되며, 실제로 컬렉션과 연관된 다른 `Address` 항목은 포함되지 *않습니다*.

팁

모든 경우에 SQLAlchemy ORM은 그렇게 하도록 지시받지 않는 한 **이미 로드된 어트리뷰트와 컬렉션을 덮어쓰지 않습니다**. [아이덴티티 맵](../../glossary.md#term-identity-map)을 사용하므로, ORM 쿼리가 실제로 이미 메모리에 있고 로드된 객체를 반환하는 경우가 많습니다. 따라서 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하여 다른 방식으로 컬렉션을 채울 때는, 이미 로드된 컬렉션이 새 데이터로 새로 고쳐지도록 위에서 보여 준 것처럼 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing)을 사용하는 것이 보통 좋습니다. `populate_existing` 옵션은 대기 중인 변경을 포함하여 이미 있던 **모든** 어트리뷰트를 재설정하므로, 사용하기 전에 모든 데이터가 플러시되었는지 확인하세요. 기본 동작인 [autoflush](../session_basics.md#session-flushing)로 [`Session`](../session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하면 충분합니다.

참고

[`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하여 로드한 사용자 정의 컬렉션은 “고정”되지 않습니다. 즉 다음에 이 컬렉션이 로드될 때는 일반적인 기본 내용으로 로드됩니다. 객체가 만료되면 컬렉션은 다시 로드될 수 있습니다. 이는 기본 세션 설정을 가정할 때 [`Session.commit()`](../session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 메서드나 [`Session.rollback()`](../session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드를 사용하거나, [`Session.expire_all()`](../session_api.md#sqlalchemy.orm.Session.expire_all "sqlalchemy.orm.Session.expire_all") 메서드나 [`Session.expire()`](../session_api.md#sqlalchemy.orm.Session.expire "sqlalchemy.orm.Session.expire") 메서드를 사용할 때마다 발생합니다.

더 보기

[로더 옵션에 기준 추가하기](#loader-option-criteria) - 모든 관계 로더 옵션 안에 직접 WHERE 기준을 허용하는 최신 API

## 관계 로더 API

| 객체 이름 | 설명 |
| --- | --- |
| [contains_eager](#sqlalchemy.orm.contains_eager)(*keys, **kw) | 주어진 어트리뷰트를 쿼리에 수동으로 나타낸 열에서 즉시 로드해야 함을 나타냅니다. |
| [defaultload](#sqlalchemy.orm.defaultload)(*keys) | 어트리뷰트를 미리 정의된 로더 스타일로 로드해야 함을 나타냅니다. |
| [immediateload](#sqlalchemy.orm.immediateload)(*keys, [recursion_depth]) | 주어진 어트리뷰트를 어트리뷰트별 SELECT 문을 사용하는 즉각적인 로드로 로드해야 함을 나타냅니다. |
| [joinedload](#sqlalchemy.orm.joinedload)(*keys, **kw) | 주어진 어트리뷰트를 조인된 즉시 로딩으로 로드해야 함을 나타냅니다. |
| [lazyload](#sqlalchemy.orm.lazyload)(*keys) | 주어진 어트리뷰트를 “지연” 로딩으로 로드해야 함을 나타냅니다. |
| [Load](#sqlalchemy.orm.Load) | 여러 매핑된 어트리뷰트가 로드되는 방식에 영향을 주기 위해, ORM을 사용하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 레거시 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 상태를 수정하는 로더 옵션을 나타냅니다. |
| [noload](#sqlalchemy.orm.noload)(*keys) | 주어진 관계 어트리뷰트가 로드되지 않은 채로 남아야 함을 나타냅니다. |
| [raiseload](#sqlalchemy.orm.raiseload)(*keys, **kw) | 주어진 어트리뷰트에 접근하면 오류를 일으켜야 함을 나타냅니다. |
| [selectinload](#sqlalchemy.orm.selectinload)(*keys, [recursion_depth, chunksize]) | 주어진 어트리뷰트를 SELECT IN 즉시 로딩으로 로드해야 함을 나타냅니다. |
| [subqueryload](#sqlalchemy.orm.subqueryload)(*keys) | 주어진 어트리뷰트를 서브쿼리 즉시 로딩으로 로드해야 함을 나타냅니다. |

***function* sqlalchemy.orm.contains_eager(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *kw: Any*) → _AbstractLoad**
  주어진 어트리뷰트를 쿼리에 수동으로 나타낸 열에서 즉시 로드해야 함을 나타냅니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  이 옵션은 원하는 행을 로드하는 명시적 조인과 함께 사용합니다. 즉:

  ```python
  sess.query(Order).join(Order.user).options(contains_eager(Order.user))
  ```

  위의 쿼리는 `Order` 엔티티에서 관련 `User` 엔티티로 조인하며, 반환된 `Order` 객체에는 `Order.user` 어트리뷰트가 미리 채워져 있습니다.

  즉시 로드되는 컬렉션의 항목을 사용자 정의하는 데도 사용할 수 있습니다. 부모 객체의 기본 컬렉션이 이미 로드되었을 수 있다고 가정하면 쿼리에는 보통 [기존 객체 채우기(populate_existing)](api.md#orm-queryguide-populate-existing) 실행 옵션을 사용하는 것이 좋습니다:

  ```python
  sess.query(User).join(User.addresses).filter(
      Address.email_address.like("%@aol.com")
  ).options(contains_eager(User.addresses)).populate_existing()
  ```

  전체 사용법은 [명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](#contains-eager) 섹션을 참고하세요.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](#contains-eager)

***function* sqlalchemy.orm.defaultload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → _AbstractLoad**
  어트리뷰트를 미리 정의된 로더 스타일로 로드해야 함을 나타냅니다.

  이 로딩 옵션의 동작은 어트리뷰트의 현재 로딩 스타일을 바꾸지 않는 것입니다. 즉 이전에 구성된 스타일을 사용하거나, 이전에 선택된 스타일이 없으면 기본 로딩을 사용합니다.

  이 메서드는 연쇄를 따라 있는 연결의 로더 스타일을 바꾸지 않고, 어트리뷰트의 연쇄에서 더 깊은 곳에 있는 다른 로더 옵션에 연결하는 데 사용합니다. 예를 들어 요소의 요소에 대해 조인된 즉시 로딩을 설정하려면 다음과 같이 합니다:

  ```python
  session.query(MyClass).options(
      defaultload(MyClass.someattribute).joinedload(
          MyOtherClass.someotherattribute
      )
  )
  ```

  [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")는 관련 클래스에 [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")와 [`undefer()`](columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 같은 열 수준 옵션을 설정하는 데도 유용합니다:

  ```python
  session.scalars(
      select(MyClass).options(
          defaultload(MyClass.someattribute)
          .defer("some_column")
          .undefer("some_other_column")
      )
  )
  ```

  더 보기

  [Load.options()로 하위 옵션 지정하기](#orm-queryguide-relationship-sub-options)

  [`Load.options()`](#sqlalchemy.orm.Load.options "sqlalchemy.orm.Load.options")

***function* sqlalchemy.orm.immediateload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *recursion_depth: int | None = None*) → _AbstractLoad**
  주어진 어트리뷰트를 어트리뷰트별 SELECT 문을 사용하는 즉각적인 로드로 로드해야 함을 나타냅니다.

  이 로드는 “lazyloader” 전략을 사용하여 수행되며 추가 즉시 로더를 작동시키지 않습니다.

  [`immediateload()`](#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 옵션은 일반적으로 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 옵션으로 대체되었습니다. 이 옵션은 로드된 모든 객체에 대해 하나의 SELECT를 내보내어 같은 작업을 더 효율적으로 수행합니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  **매개변수:**
    **recursion_depth** –

    선택적 정수입니다. 자기 참조 관계와 함께 양의 정수로 설정하면, 항목이 발견되지 않을 때까지 “selectin” 로딩이 그 수준만큼 깊이 자동으로 계속됨을 나타냅니다.

    참고

    [`immediateload.recursion_depth`](#sqlalchemy.orm.immediateload.params.recursion_depth "sqlalchemy.orm.immediateload") 옵션은 현재 자기 참조 관계만 지원합니다. 둘 이상의 관계가 관련된 재귀 구조를 자동으로 순회하는 옵션은 아직 없습니다.

    경고

    이 매개변수는 새롭고 실험적이며 “알파” 상태로 취급해야 합니다.

    버전 2.0에 추가: [`immediateload.recursion_depth`](#sqlalchemy.orm.immediateload.params.recursion_depth "sqlalchemy.orm.immediateload")를 추가했습니다.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [select IN 로딩](#selectin-eager-loading)

***function* sqlalchemy.orm.joinedload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *kw: Any*) → _AbstractLoad**
  주어진 어트리뷰트를 조인된 즉시 로딩으로 로드해야 함을 나타냅니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  예:

  ```python
  # joined-load the "orders" collection on "User"
  select(User).options(joinedload(User.orders))

  # joined-load Order.items and then Item.keywords
  select(Order).options(joinedload(Order.items).joinedload(Item.keywords))

  # lazily load Order.items, but when Items are loaded,
  # joined-load the keywords collection
  select(Order).options(lazyload(Order.items).joinedload(Item.keywords))
  ```

  **매개변수:**
    **innerjoin** – `True`이면 조인된 즉시 로드가 기본값인 왼쪽 외부 조인 대신 내부 조인을 사용해야 함을 나타냅니다:: select(Order).options(joinedload(Order.user, innerjoin=True))

  일부는 OUTER이고 다른 일부는 INNER일 수 있는 여러 즉시 조인을 연결하기 위해, 오른쪽에 중첩된 조인을 사용하여 이들을 잇습니다:

  ```python
  select(A).options(
      joinedload(A.bs, innerjoin=False).joinedload(B.cs, innerjoin=True)
  )
  ```

  A.bs를 “외부” 조인으로, B.cs를 “내부” 조인으로 연결하는 위의 쿼리는 조인을 “a LEFT OUTER JOIN (b JOIN c)”로 렌더링합니다. 오래된 버전의 SQLite(< 3.7.16)를 사용할 때는 이 구문이 달리 직접 지원되지 않으므로, 이 형식의 JOIN은 전체 서브쿼리를 사용하도록 변환됩니다.

  `innerjoin` 플래그는 `"unnested"`라는 용어로도 나타낼 수 있습니다. 이는 조인이 왼쪽의 LEFT OUTER JOIN에 연결되어 LEFT OUTER JOIN으로 렌더링되는 경우를 *제외하고*, INNER JOIN을 사용해야 함을 나타냅니다. 예를 들어 `A.bs`가 outerjoin이라고 합시다:

  ```python
  select(A).options(joinedload(A.bs).joinedload(B.cs, innerjoin="unnested"))
  ```

  위의 조인은 “a LEFT OUTER JOIN (b JOIN c)”가 아니라 “a LEFT OUTER JOIN b LEFT OUTER JOIN c”로 렌더링됩니다.

  참고

  “unnested” 플래그는 [`relationship.secondary`](../relationship_api.md#sqlalchemy.orm.relationship.params.secondary "sqlalchemy.orm.relationship")로 구성한 테이블 같은 다대다 연관 테이블에서 대상 테이블로 렌더링되는 JOIN에는 영향을 주지 **않습니다**. 결과의 정확성을 위해 이러한 조인은 항상 INNER이며, 따라서 OUTER 조인에 연결되면 오른쪽에 중첩됩니다.

  참고

  [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")가 만드는 조인에는 **익명으로 별칭이 지정됩니다**. 조인이 진행되는 기준을 수정할 수 없으며, ORM을 사용하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 레거시 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")가 정렬을 포함하여 어떤 식으로도 이러한 조인을 참조할 수 없습니다. 자세한 내용은 [조인된 즉시 로딩의 원리](#zen-of-eager-loading)을 참고하세요.

  명시적으로 사용할 수 있는 특정 SQL JOIN을 만들려면 [`Select.join()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join")과 [`Query.join()`](query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하세요. 명시적 JOIN을 컬렉션의 즉시 로딩과 결합하려면 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하세요. [명시적 조인/문을 즉시 로드되는 컬렉션으로 보내기](#contains-eager)를 참고하세요.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [조인된 즉시 로딩](#joined-eager-loading)

***function* sqlalchemy.orm.lazyload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → _AbstractLoad**
  주어진 어트리뷰트를 “지연” 로딩으로 로드해야 함을 나타냅니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [지연 로딩](#lazy-loading)

***class* sqlalchemy.orm.Load**
  *상속 원본*: `sqlalchemy.orm.strategy_options._AbstractLoad`

  여러 매핑된 어트리뷰트가 로드되는 방식에 영향을 주기 위해, ORM을 사용하는 [`Select`](../../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")나 레거시 [`Query`](query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query")의 상태를 수정하는 로더 옵션을 나타냅니다.

  [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체는 대부분의 경우 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload"), [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 등과 같은 쿼리 옵션을 사용할 때 배후에서 암묵적으로 사용됩니다. 일부 매우 특정한 경우를 제외하면 보통 직접 인스턴스화하지 않습니다.

  더 보기

  [엔티티별 와일드카드 로딩 전략](#orm-queryguide-relationship-per-entity-wildcard) - [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load")를 직접 사용하는 것이 유용할 수 있는 예를 보여 줍니다.

  | Member Name | 설명 |
  | --- | --- |
  | [contains_eager](#sqlalchemy.orm.Load.contains_eager)() | [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [defaultload](#sqlalchemy.orm.Load.defaultload)() | [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [defer](#sqlalchemy.orm.Load.defer)() | [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [get_children](#sqlalchemy.orm.Load.get_children)() | 이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다. |
  | [immediateload](#sqlalchemy.orm.Load.immediateload)() | [`immediateload()`](#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [inherit_cache](#sqlalchemy.orm.Load.inherit_cache) | 이 [`HasCacheKey`](../../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다. |
  | [joinedload](#sqlalchemy.orm.Load.joinedload)() | [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [lazyload](#sqlalchemy.orm.Load.lazyload)() | [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [load_only](#sqlalchemy.orm.Load.load_only)() | [`load_only()`](columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [noload](#sqlalchemy.orm.Load.noload)() | [`noload()`](#sqlalchemy.orm.noload "sqlalchemy.orm.noload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [options](#sqlalchemy.orm.Load.options)() | 이 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체에 일련의 옵션을 하위 옵션으로 적용합니다. |
  | [process_compile_state](#sqlalchemy.orm.Load.process_compile_state)() | 주어진 `ORMCompileState`에 수정을 적용합니다. |
  | [process_compile_state_replaced_entities](#sqlalchemy.orm.Load.process_compile_state_replaced_entities)() | with_only_columns()나 with_entities()로 대체된 엔티티가 주어졌을 때, 주어진 `ORMCompileState`에 수정을 적용합니다. |
  | [propagate_to_loaders](#sqlalchemy.orm.Load.propagate_to_loaders) | True이면 관계 지연 로더와 어트리뷰트 로드 / 새로 고침 작업에서 일어나는 “보조” SELECT 문에도 이 옵션을 함께 전달해야 함을 나타냅니다. |
  | [raiseload](#sqlalchemy.orm.Load.raiseload)() | [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [selectin_polymorphic](#sqlalchemy.orm.Load.selectin_polymorphic)() | [`selectin_polymorphic()`](inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [selectinload](#sqlalchemy.orm.Load.selectinload)() | [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [statement_only](#sqlalchemy.orm.Load.statement_only) | True이면 이 옵션이 그것이 있는 문에만 적용되며, selectin 로더나 서브쿼리 로더 같은 로더 전략이 그 문을 대신하여 내보내는 문에는 전달되지 않음을 나타냅니다. |
  | [subqueryload](#sqlalchemy.orm.Load.subqueryload)() | [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [undefer](#sqlalchemy.orm.Load.undefer)() | [`undefer()`](columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [undefer_group](#sqlalchemy.orm.Load.undefer_group)() | [`undefer_group()`](columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |
  | [with_expression](#sqlalchemy.orm.Load.with_expression)() | [`with_expression()`](columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다. |

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)contains_eager(*attr: _AttrType*, *alias: _FromClauseArgument | None = None*, *_is_chain: bool = False*, *_propagate_to_loaders: bool = False*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.contains_eager` *메서드에서 상속됨*

    [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`contains_eager()`](#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)defaultload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.defaultload` *메서드에서 상속됨*

    [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)defer(*key: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *raiseload: bool = False*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.defer` *메서드에서 상속됨*

    [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)get_children(*, *omit_attrs: Tuple[str, ...] = ()*, *kw: Any*) → Iterable[HasTraverseInternals]**
    `HasTraverseInternals`*의* `HasTraverseInternals.get_children()` *메서드에서 상속됨*

    이 `HasTraverseInternals`의 바로 아래 자식 `HasTraverseInternals` 요소를 반환합니다.

    이는 방문 순회에 사용됩니다.

    **kw에는 반환되는 컬렉션을 바꾸는 플래그가 포함될 수 있습니다. 예를 들어 더 큰 순회를 줄이기 위해 항목의 일부를 반환하거나, 다른 문맥의 자식 항목을 반환하게(절 수준 대신 스키마 수준 컬렉션 등) 할 수 있습니다.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)immediateload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *recursion_depth: int | None = None*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.immediateload` *메서드에서 상속됨*

    [`immediateload()`](#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`immediateload()`](#sqlalchemy.orm.immediateload "sqlalchemy.orm.immediateload")를 참고하세요.

  ***attribute* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)inherit_cache*: bool | None* *= None***
    [`HasCacheKey`](../../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.cache_key.HasCacheKey")*의* `HasCacheKey.inherit_cache` *어트리뷰트에서 상속됨*

    이 [`HasCacheKey`](../../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey "sqlalchemy.sql.traversals.HasCacheKey") 인스턴스가 바로 위 슈퍼클래스가 사용하는 캐시 키 생성 방식을 사용해야 하는지 나타냅니다.

    어트리뷰트의 기본값은 `None`이며, 이는 구성 요소가 캐싱에 참여하는 것이 적절한지 아직 고려하지 않았음을 나타냅니다. 경고도 내보낸다는 점을 제외하면 값을 `False`로 설정하는 것과 기능적으로 동등합니다.

    객체에 대응하는 SQL이 슈퍼클래스가 아니라 이 클래스에 국한된 어트리뷰트에 따라 바뀌지 않는다면, 특정 클래스에서 이 플래그를 `True`로 설정할 수 있습니다.

    더 보기

    [사용자 정의 구성 요소의 캐싱 지원 활성화하기](../../core/compiler.md#compilerext-caching) - 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소에 [`HasCacheKey.inherit_cache`](../../core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 설정하는 일반적인 지침

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)joinedload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *innerjoin: bool | None = None*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.joinedload` *메서드에서 상속됨*

    [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`joinedload()`](#sqlalchemy.orm.joinedload "sqlalchemy.orm.joinedload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)lazyload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.lazyload` *메서드에서 상속됨*

    [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`lazyload()`](#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)load_only(attrs: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *raiseload: bool = False*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.load_only` *메서드에서 상속됨*

    [`load_only()`](columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`load_only()`](columns.md#sqlalchemy.orm.load_only "sqlalchemy.orm.load_only")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)noload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.noload` *메서드에서 상속됨*

    [`noload()`](#sqlalchemy.orm.noload "sqlalchemy.orm.noload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`noload()`](#sqlalchemy.orm.noload "sqlalchemy.orm.noload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)options(opts: _AbstractLoad*) → Self**
    이 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체에 일련의 옵션을 하위 옵션으로 적용합니다.

    예를 들면 다음과 같습니다:

    ```python
    query = session.query(Author)
    query = query.options(
        joinedload(Author.book).options(
            load_only(Book.summary, Book.excerpt),
            joinedload(Book.citations).options(joinedload(Citation.author)),
        )
    )
    ```

    **매개변수:**
      ***opts** – 이 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체가 지정하는 경로에 적용해야 하는 일련의 로더 옵션 객체(궁극적으로 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체)입니다.

    더 보기

    [`defaultload()`](#sqlalchemy.orm.defaultload "sqlalchemy.orm.defaultload")

    [Load.options()로 하위 옵션 지정하기](#orm-queryguide-relationship-sub-options)

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)process_compile_state(*compile_state: _ORMCompileState*) → None**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.process_compile_state` *메서드에서 상속됨*

    주어진 `ORMCompileState`에 수정을 적용합니다.

    이 메서드는 특정 `CompileStateOption` 구현의 일부이며, ORM 쿼리가 컴파일될 때 내부적으로만 호출됩니다.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)process_compile_state_replaced_entities(*compile_state: _ORMCompileState*, *mapper_entities: [Sequence](../../core/defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[_MapperEntity]*) → None**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.process_compile_state_replaced_entities` *메서드에서 상속됨*

    with_only_columns()나 with_entities()로 대체된 엔티티가 주어졌을 때, 주어진 `ORMCompileState`에 수정을 적용합니다.

    이 메서드는 특정 `CompileStateOption` 구현의 일부이며, ORM 쿼리가 컴파일될 때 내부적으로만 호출됩니다.

    버전 1.4.19에 추가.

  ***attribute* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)propagate_to_loaders*: bool***
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.propagate_to_loaders` *어트리뷰트에서 상속됨*

    True이면 관계 지연 로더와 어트리뷰트 로드 / 새로 고침 작업에서 일어나는 “보조” SELECT 문에도 이 옵션을 함께 전달해야 함을 나타냅니다.

    `ORMOption.statement_only`가 True이면 항상 False입니다.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)raiseload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *sql_only: bool = False*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.raiseload` *메서드에서 상속됨*

    [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)selectin_polymorphic(*classes: Iterable[Type[Any]]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.selectin_polymorphic` *메서드에서 상속됨*

    [`selectin_polymorphic()`](inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`selectin_polymorphic()`](inheritance.md#sqlalchemy.orm.selectin_polymorphic "sqlalchemy.orm.selectin_polymorphic")을 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)selectinload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *recursion_depth: int | None = None*, *chunksize: int | None = None*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.selectinload` *메서드에서 상속됨*

    [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`selectinload()`](#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload")를 참고하세요.

  ***attribute* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)statement_only *= False***
    `ORMOption`*의* `ORMOption.statement_only` *어트리뷰트에서 상속됨*

    True이면 이 옵션이 그것이 있는 문에만 적용되며, selectin 로더나 서브쿼리 로더 같은 로더 전략이 그 문을 대신하여 내보내는 문에는 전달되지 않음을 나타냅니다.

    이는 로드된 객체와 함께 전달되는 옵션을 가리키는 `ORMOption.propagate_to_loaders`와는 별개입니다. 그 어트리뷰트가 False로 설정된 옵션도 이러한 로더 전략에는 여전히 전달됩니다.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)subqueryload(*attr: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.subqueryload` *메서드에서 상속됨*

    [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`subqueryload()`](#sqlalchemy.orm.subqueryload "sqlalchemy.orm.subqueryload")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)undefer(*key: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.undefer` *메서드에서 상속됨*

    [`undefer()`](columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`undefer()`](columns.md#sqlalchemy.orm.undefer "sqlalchemy.orm.undefer")를 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)undefer_group(*name: str*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.undefer_group` *메서드에서 상속됨*

    [`undefer_group()`](columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`undefer_group()`](columns.md#sqlalchemy.orm.undefer_group "sqlalchemy.orm.undefer_group")을 참고하세요.

  ***method* [`sqlalchemy.orm.Load.`](#sqlalchemy.orm.Load)with_expression(*key: _AttrType*, *expression: _ColumnExpressionArgument[Any]*) → Self**
    `sqlalchemy.orm.strategy_options._AbstractLoad`*의* `sqlalchemy.orm.strategy_options._AbstractLoad.with_expression` *메서드에서 상속됨*

    [`with_expression()`](columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression") 옵션이 적용된 새 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 객체를 만듭니다.

    사용 예제는 [`with_expression()`](columns.md#sqlalchemy.orm.with_expression "sqlalchemy.orm.with_expression")을 참고하세요.

***function* sqlalchemy.orm.noload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → _AbstractLoad**
  주어진 관계 어트리뷰트가 로드되지 않은 채로 남아야 함을 나타냅니다.

  버전 2.1부터 폐지됨: [`noload()`](#sqlalchemy.orm.noload "sqlalchemy.orm.noload") 옵션은 사용 중단되었으며 향후 릴리스에서 제거됩니다. 이 옵션은 관련 항목에 대해 `None`을 반환하여 잘못된 결과를 만듭니다.

  관계 어트리뷰트는 접근할 때 로딩 효과를 내지 않고 `None`을 반환합니다.

  [`noload()`](#sqlalchemy.orm.noload "sqlalchemy.orm.noload")는 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트에만 적용됩니다.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

***function* sqlalchemy.orm.raiseload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *kw: Any*) → _AbstractLoad**
  주어진 어트리뷰트에 접근하면 오류를 일으켜야 함을 나타냅니다.

  [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")로 구성한 관계 어트리뷰트는 접근할 때 [`InvalidRequestError`](../../core/exceptions.md#sqlalchemy.exc.InvalidRequestError "sqlalchemy.exc.InvalidRequestError")를 일으킵니다. 이것이 유용한 전형적인 경우는 특정 문맥에서 접근하는 모든 관계 어트리뷰트가 즉시 로딩으로 이미 로드되어 있음을 애플리케이션이 보장하려고 할 때입니다. 지연 로드가 일어나지 않는지 확인하기 위해 SQL 로그를 읽어야 하는 대신, 이 전략은 지연 로드가 즉시 예외를 일으키게 합니다.

  [`raiseload()`](#sqlalchemy.orm.raiseload "sqlalchemy.orm.raiseload")는 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 어트리뷰트에만 적용됩니다. 열 기반 어트리뷰트에 SQL 시 예외를 일으키는 동작을 적용하려면, [`defer()`](columns.md#sqlalchemy.orm.defer "sqlalchemy.orm.defer") 로더 옵션의 [`defer.raiseload`](columns.md#sqlalchemy.orm.defer.params.raiseload "sqlalchemy.orm.defer") 매개변수를 사용하세요.

  **매개변수:**
    **sql_only** – True이면 지연 로드가 SQL을 내보내려고 하는 경우에만 예외를 일으키고, 아이덴티티 맵만 확인하거나 키가 없어 관련 값이 그냥 None이어야 한다고 판단하는 경우에는 일으키지 않습니다. False이면 이 전략은 모든 종류의 관계 로딩에 대해 예외를 일으킵니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [raiseload로 원하지 않는 지연 로드 방지하기](#prevent-lazy-with-raiseload)

  [raiseload로 지연된 열 로드 방지하기](columns.md#orm-queryguide-deferred-raiseload)

***function* sqlalchemy.orm.selectinload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*, *recursion_depth: int | None = None*, *chunksize: int | None = None*) → _AbstractLoad**
  주어진 어트리뷰트를 SELECT IN 즉시 로딩으로 로드해야 함을 나타냅니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  예:

  ```python
  # selectin-load the "orders" collection on "User"
  select(User).options(selectinload(User.orders))

  # selectin-load Order.items and then Item.keywords
  select(Order).options(
      selectinload(Order.items).selectinload(Item.keywords)
  )

  # lazily load Order.items, but when Items are loaded,
  # selectin-load the keywords collection
  select(Order).options(lazyload(Order.items).selectinload(Item.keywords))
  ```

  **매개변수:**
    - **recursion_depth** –

      선택적 정수입니다. 자기 참조 관계와 함께 양의 정수로 설정하면, 항목이 발견되지 않을 때까지 “selectin” 로딩이 그 수준만큼 깊이 자동으로 계속됨을 나타냅니다.

      참고

      [`selectinload.recursion_depth`](#sqlalchemy.orm.selectinload.params.recursion_depth "sqlalchemy.orm.selectinload") 옵션은 현재 자기 참조 관계만 지원합니다. 둘 이상의 관계가 관련된 재귀 구조를 자동으로 순회하는 옵션은 아직 없습니다.

      또한 [`selectinload.recursion_depth`](#sqlalchemy.orm.selectinload.params.recursion_depth "sqlalchemy.orm.selectinload") 매개변수는 새롭고 실험적이며, 2.0 계열에서는 “알파” 상태로 취급해야 합니다.

      버전 2.0에 추가: [`selectinload.recursion_depth`](#sqlalchemy.orm.selectinload.params.recursion_depth "sqlalchemy.orm.selectinload")를 추가했습니다.
    - **chunksize** –

      선택적 정수입니다. 0이 아닌 양의 정수로 설정하면, IN 문의 키가 전달된 매개변수를 기준으로 묶음으로 나뉩니다.

      버전 2.1.0b3에 추가.

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [select IN 로딩](#selectin-eager-loading)

***function* sqlalchemy.orm.subqueryload(keys: Literal['*'] | [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → _AbstractLoad**
  주어진 어트리뷰트를 서브쿼리 즉시 로딩으로 로드해야 함을 나타냅니다.

  이 함수는 [`Load`](#sqlalchemy.orm.Load "sqlalchemy.orm.Load") 인터페이스의 일부이며, 메서드 연결 방식과 독립형 방식을 모두 지원합니다.

  예:

  ```python
  # subquery-load the "orders" collection on "User"
  select(User).options(subqueryload(User.orders))

  # subquery-load Order.items and then Item.keywords
  select(Order).options(
      subqueryload(Order.items).subqueryload(Item.keywords)
  )

  # lazily load Order.items, but when Items are loaded,
  # subquery-load the keywords collection
  select(Order).options(lazyload(Order.items).subqueryload(Item.keywords))
  ```

  더 보기

  [관계 로딩 기법](#loading-toplevel)

  [서브쿼리 즉시 로딩](#subquery-eager-loading)

ORM 쿼리 안내

다음 쿼리 안내 섹션: [쿼리를 위한 ORM API 기능](api.md)
