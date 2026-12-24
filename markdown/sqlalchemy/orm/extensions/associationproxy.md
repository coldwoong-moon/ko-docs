<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/associationproxy.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 연관 프록시

`associationproxy`는 관계를 가로질러 대상 어트리뷰트의 읽기/쓰기 뷰를 만드는 데 사용됩니다. 본질적으로 두 끝점 사이에 있는 “중간” 어트리뷰트의 사용을 숨기며, 관련 객체의 컬렉션이나 스칼라 관계에서 필드를 골라내거나 연관 객체 패턴을 사용할 때의 장황함을 줄이는 데 사용할 수 있습니다. 창의적으로 적용하면 연관 프록시를 사용하여, 투명하게 구성된 표준 관계형 패턴으로 데이터베이스에 저장되는 사실상 모든 형태의 정교한 컬렉션 뷰와 딕셔너리 뷰를 만들 수 있습니다.

## 스칼라 컬렉션 단순화하기

두 클래스 `User`와 `Keyword` 간의 다대다 매핑을 생각해 보세요. 각 `User`는 임의 개수의 `Keyword` 객체를 가질 수 있고 그 반대도 마찬가지입니다(다대다 패턴은 [다대다](../basic_relationships.md#relationships-many-to-many)에서 설명합니다). 아래 예제는 `User` 클래스에 `User.keywords`라는 추가 어트리뷰트가 있다는 점을 제외하면 같은 방식으로 이 패턴을 보여 줍니다:

```python
from __future__ import annotations

from typing import Final
from typing import List

from sqlalchemy import Column
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Table
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.ext.associationproxy import AssociationProxy

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))
    kw: Mapped[List[Keyword]] = relationship(secondary=lambda: user_keyword_table)

    def __init__(self, name: str):
        self.name = name

    # proxy the 'keyword' attribute from the 'kw' relationship
    keywords: AssociationProxy[List[str]] = association_proxy("kw", "keyword")

class Keyword(Base):
    __tablename__ = "keyword"
    id: Mapped[int] = mapped_column(primary_key=True)
    keyword: Mapped[str] = mapped_column(String(64))

    def __init__(self, keyword: str):
        self.keyword = keyword

user_keyword_table: Final[Table] = Table(
    "user_keyword",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("user.id"), primary_key=True),
    Column("keyword_id", Integer, ForeignKey("keyword.id"), primary_key=True),
)
```

위 예제에서는 [`association_proxy()`](#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy")를 `User` 클래스에 적용하여 `kw` 관계의 “뷰”를 만들며, 이 뷰는 각 `Keyword` 객체와 연관된 `.keyword`의 문자열 값을 노출합니다. 문자열이 컬렉션에 추가되면 새 `Keyword` 객체도 투명하게 생성합니다:

```python
>>> user = User("jek")
>>> user.keywords.append("cheese-inspector")
>>> user.keywords.append("snack-ninja")
>>> print(user.keywords)
['cheese-inspector', 'snack-ninja']
```

이 메커니즘을 이해하기 위해 먼저 `.keywords` 연관 프록시를 사용하지 않는 `User`와 `Keyword`의 동작을 살펴보겠습니다. 보통 `User`와 연관된 “keyword” 문자열 컬렉션을 읽고 조작하려면 각 컬렉션 요소에서 `.keyword` 어트리뷰트로 순회해야 하므로 번거로울 수 있습니다. 아래 예제는 연관 프록시를 사용하지 않고 적용한 동일한 일련의 연산을 보여 줍니다:

```python
>>> # identical operations without using the association proxy
>>> user = User("jek")
>>> user.kw.append(Keyword("cheese-inspector"))
>>> user.kw.append(Keyword("snack-ninja"))
>>> print([keyword.keyword for keyword in user.kw])
['cheese-inspector', 'snack-ninja']
```

[`association_proxy()`](#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy") 함수가 만드는 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체는 [Python 디스크립터](https://docs.python.org/howto/descriptor.html)의 인스턴스이며, 어떤 방식으로도 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")에 의해 “매핑된” 것으로 간주되지 않습니다. 따라서 Declarative 매핑을 사용하는지 명령형 매핑을 사용하는지와 관계없이 항상 매핑된 클래스의 클래스 정의 안에 인라인으로 표시합니다.

프록시는 연산에 응답하여 기반이 되는 매핑된 어트리뷰트나 컬렉션에 작용하는 방식으로 작동하며, 프록시를 통해 가한 변경은 매핑된 어트리뷰트에 즉시 나타나고 그 반대도 마찬가지입니다. 기반 어트리뷰트에는 여전히 완전히 접근할 수 있습니다.

처음 접근할 때 연관 프록시는 동작이 올바르게 대응하도록 대상 컬렉션에 대해 인트로스펙션 연산을 수행합니다. 로컬에서 프록시되는 어트리뷰트가 컬렉션인지(전형적인 경우) 스칼라 참조인지, 컬렉션이 집합, 리스트, 딕셔너리 중 어느 것처럼 동작하는지 같은 세부 사항을 고려하므로, 프록시는 기반 컬렉션이나 어트리뷰트와 똑같이 동작합니다.

### 새 값의 생성

리스트 `append()` 이벤트(또는 집합 `add()`, 딕셔너리 `__setitem__()`, 스칼라 할당 이벤트)를 연관 프록시가 가로채면, 연관 프록시는 주어진 값을 단일 인수로 전달하여 “중간” 객체의 생성자로 새 인스턴스를 만듭니다. 위 예제에서 다음과 같은 연산은:

```python
user.keywords.append("cheese-inspector")
```

연관 프록시에 의해 다음 연산으로 변환됩니다:

```python
user.kw.append(Keyword("cheese-inspector"))
```

이 예제가 작동하는 이유는 `Keyword`의 생성자가 단일 위치 인수 `keyword`를 받도록 설계했기 때문입니다. 인수가 하나인 생성자가 현실적이지 않은 경우에는 [`association_proxy.creator`](#sqlalchemy.ext.associationproxy.association_proxy.params.creator "sqlalchemy.ext.associationproxy.association_proxy") 인수를 사용하여 연관 프록시의 생성 동작을 사용자 정의할 수 있습니다. 이 인수는 단일 인수가 주어지면 새 객체 인스턴스를 만드는 콜러블(즉 Python 함수)을 참조합니다. 아래에서는 전형적인 방식대로 lambda를 사용하여 이를 보입니다:

```python
class User(Base):
    ...

    # use Keyword(keyword=kw) on append() events
    keywords: AssociationProxy[List[str]] = association_proxy(
        "kw", "keyword", creator=lambda kw: Keyword(keyword=kw)
    )
```

`creator` 함수는 리스트 기반 컬렉션, 집합 기반 컬렉션 또는 스칼라 어트리뷰트의 경우 단일 인수를 받습니다. 딕셔너리 기반 컬렉션의 경우 “key”와 “value”라는 두 인수를 받습니다. 이에 대한 예는 아래의 [딕셔너리 기반 컬렉션에 프록시하기](#proxying-dictionaries)에 있습니다.

## 연관 객체 단순화하기

“연관 객체” 패턴은 다대다 관계의 확장된 형태이며 [연관 객체](../basic_relationships.md#association-pattern)에서 설명합니다. 연관 프록시는 일반적인 사용 중에 “연관 객체”가 방해되지 않게 하는 데 유용합니다.

위의 `user_keyword` 테이블에 명시적으로 매핑하려는 추가 열이 있지만, 대부분의 경우 이 어트리뷰트에 직접 접근할 필요가 없다고 가정합시다. 아래에서는 앞서 보인 `user_keyword` 테이블에 매핑되는 `UserKeywordAssociation` 클래스를 도입하는 새 매핑을 보입니다. 이 클래스는 가끔 접근하고 싶지만 일반적인 경우에는 그렇지 않은 값인 `special_key` 열을 추가합니다. `User` 클래스에 `keywords`라는 연관 프록시를 만들며, 이 프록시는 `User`의 `user_keyword_associations` 컬렉션에서 각 `UserKeywordAssociation`에 있는 `.keyword` 어트리뷰트까지의 간격을 메웁니다:

```python
from __future__ import annotations

from typing import List
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.ext.associationproxy import AssociationProxy
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))

    user_keyword_associations: Mapped[List[UserKeywordAssociation]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )

    # association proxy of "user_keyword_associations" collection
    # to "keyword" attribute
    keywords: AssociationProxy[List[Keyword]] = association_proxy(
        "user_keyword_associations",
        "keyword",
        creator=lambda keyword_obj: UserKeywordAssociation(keyword=keyword_obj),
    )

    def __init__(self, name: str):
        self.name = name

class UserKeywordAssociation(Base):
    __tablename__ = "user_keyword"
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"), primary_key=True)
    keyword_id: Mapped[int] = mapped_column(ForeignKey("keyword.id"), primary_key=True)
    special_key: Mapped[Optional[str]] = mapped_column(String(50))

    user: Mapped[User] = relationship(back_populates="user_keyword_associations")

    keyword: Mapped[Keyword] = relationship()

class Keyword(Base):
    __tablename__ = "keyword"
    id: Mapped[int] = mapped_column(primary_key=True)
    keyword: Mapped[str] = mapped_column("keyword", String(64))

    def __init__(self, keyword: str):
        self.keyword = keyword

    def __repr__(self) -> str:
        return f"Keyword({self.keyword!r})"
```

위 구성을 사용하면 각 `User` 객체의 `.keywords` 컬렉션에 대해 작업할 수 있으며, 이 컬렉션은 기반 `UserKeywordAssociation` 요소에서 얻은 `Keyword` 객체의 컬렉션을 노출합니다:

```python
>>> user = User("log")
>>> for kw in (Keyword("new_from_blammo"), Keyword("its_big")):
...     user.keywords.append(kw)
>>> print(user.keywords)
[Keyword('new_from_blammo'), Keyword('its_big')]
```

이 예제는 연관 프록시가 구성된 객체의 컬렉션이 아니라 문자열의 컬렉션을 노출했던 앞의 [스칼라 컬렉션 단순화하기](#associationproxy-scalar-collections) 예제와 대조됩니다. 이 경우 각 `.keywords.append()` 연산은 다음과 동등합니다:

```python
>>> user.user_keyword_associations.append(
...     UserKeywordAssociation(keyword=Keyword("its_heavy"))
... )
```

`UserKeywordAssociation` 객체에는 연관 프록시의 `append()` 연산 범위 안에서 모두 채워지는 두 어트리뷰트가 있습니다. `Keyword` 객체를 참조하는 `.keyword`와 `User` 객체를 참조하는 `.user`입니다. 연관 프록시가 `.append()` 연산에 응답하여 새 `UserKeywordAssociation` 객체를 생성하고 주어진 `Keyword` 인스턴스를 `.keyword` 어트리뷰트에 할당하므로, `.keyword` 어트리뷰트가 먼저 채워집니다. 그런 다음 `UserKeywordAssociation` 객체가 `User.user_keyword_associations` 컬렉션에 추가되면서, `User.user_keyword_associations`의 `back_populates`로 구성된 `UserKeywordAssociation.user` 어트리뷰트가 추가 연산을 받는 부모 `User`를 참조하도록 주어진 `UserKeywordAssociation` 인스턴스에서 초기화됩니다. 위의 `special_key` 인수는 기본값 `None`으로 남습니다.

`special_key`에 값을 지정하려는 경우에는 `UserKeywordAssociation` 객체를 명시적으로 생성합니다. 아래에서는 세 어트리뷰트를 모두 할당하며, 생성 중에 `.user`를 할당하면 (관계를 통해) 새 `UserKeywordAssociation`이 `User.user_keyword_associations` 컬렉션에 추가되는 효과가 있습니다:

```python
>>> UserKeywordAssociation(
...     keyword=Keyword("its_wood"), user=user, special_key="my special key"
... )
```

연관 프록시는 이 모든 연산이 나타내는 `Keyword` 객체의 컬렉션을 반환합니다:

```python
>>> print(user.keywords)
[Keyword('new_from_blammo'), Keyword('its_big'), Keyword('its_heavy'), Keyword('its_wood')]
```

## 딕셔너리 기반 컬렉션에 프록시하기

연관 프록시는 딕셔너리 기반 컬렉션에도 프록시할 수 있습니다. SQLAlchemy 매핑은 보통 [`attribute_keyed_dict()`](../collection_api.md#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict") 컬렉션 타입과 [사용자 정의 딕셔너리 기반 컬렉션](../collection_api.md#id1)에서 설명하는 확장 기법을 사용하여 딕셔너리 컬렉션을 만듭니다.

연관 프록시는 딕셔너리 기반 컬렉션의 사용을 감지하면 동작을 조정합니다. 딕셔너리에 새 값이 추가되면 연관 프록시는 생성 함수에 인수를 하나가 아니라 키와 값 두 개를 전달하여 중간 객체를 인스턴스화합니다. 항상 그렇듯이 이 생성 함수의 기본값은 중간 클래스의 생성자이며 `creator` 인수를 사용하여 사용자 정의할 수 있습니다.

아래에서는 `User.user_keyword_associations` 컬렉션이 이제 딕셔너리를 사용하여 매핑되도록 `UserKeywordAssociation` 예제를 수정하며, 여기서 `UserKeywordAssociation.special_key` 인수가 딕셔너리의 키로 사용됩니다. 딕셔너리에 새 요소가 추가될 때 이 값들이 적절하게 할당되도록 `User.keywords` 프록시에 `creator` 인수도 적용합니다:

```python
from __future__ import annotations
from typing import Dict

from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.ext.associationproxy import AssociationProxy
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship
from sqlalchemy.orm.collections import attribute_keyed_dict

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))

    # user/user_keyword_associations relationship, mapping
    # user_keyword_associations with a dictionary against "special_key" as key.
    user_keyword_associations: Mapped[Dict[str, UserKeywordAssociation]] = relationship(
        back_populates="user",
        collection_class=attribute_keyed_dict("special_key"),
        cascade="all, delete-orphan",
    )
    # proxy to 'user_keyword_associations', instantiating
    # UserKeywordAssociation assigning the new key to 'special_key',
    # values to 'keyword'.
    keywords: AssociationProxy[Dict[str, Keyword]] = association_proxy(
        "user_keyword_associations",
        "keyword",
        creator=lambda k, v: UserKeywordAssociation(special_key=k, keyword=v),
    )

    def __init__(self, name: str):
        self.name = name

class UserKeywordAssociation(Base):
    __tablename__ = "user_keyword"
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"), primary_key=True)
    keyword_id: Mapped[int] = mapped_column(ForeignKey("keyword.id"), primary_key=True)
    special_key: Mapped[str]

    user: Mapped[User] = relationship(
        back_populates="user_keyword_associations",
    )
    keyword: Mapped[Keyword] = relationship()

class Keyword(Base):
    __tablename__ = "keyword"
    id: Mapped[int] = mapped_column(primary_key=True)
    keyword: Mapped[str] = mapped_column(String(64))

    def __init__(self, keyword: str):
        self.keyword = keyword

    def __repr__(self) -> str:
        return f"Keyword({self.keyword!r})"
```

`UserKeywordAssociation.special_key` 값을 `Keyword` 객체에 대응시키는 딕셔너리로 `.keywords` 컬렉션을 보입니다:

```python
>>> user = User("log")

>>> user.keywords["sk1"] = Keyword("kw1")
>>> user.keywords["sk2"] = Keyword("kw2")

>>> print(user.keywords)
{'sk1': Keyword('kw1'), 'sk2': Keyword('kw2')}
```

## 복합 연관 프록시

관계에서 스칼라 어트리뷰트로의 프록시, 연관 객체를 가로지르는 프록시, 딕셔너리의 프록시라는 앞의 예제를 바탕으로, 세 가지 기법을 모두 결합하여 `special_key`의 문자열 값을 문자열 `keyword`에 대응시키는 것만 다루는 `keywords` 딕셔너리를 `User`에 제공할 수 있습니다. `UserKeywordAssociation` 클래스와 `Keyword` 클래스는 모두 완전히 숨겨집니다. 이는 `UserKeywordAssociation`에 있는 연관 프록시를 참조하는 연관 프록시를 `User`에 만들어 달성합니다:

```python
from __future__ import annotations

from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.ext.associationproxy import AssociationProxy
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship
from sqlalchemy.orm.collections import attribute_keyed_dict

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))

    user_keyword_associations: Mapped[Dict[str, UserKeywordAssociation]] = relationship(
        back_populates="user",
        collection_class=attribute_keyed_dict("special_key"),
        cascade="all, delete-orphan",
    )
    # the same 'user_keyword_associations'->'keyword' proxy as in
    # the basic dictionary example.
    keywords: AssociationProxy[Dict[str, str]] = association_proxy(
        "user_keyword_associations",
        "keyword",
        creator=lambda k, v: UserKeywordAssociation(special_key=k, keyword=v),
    )

    def __init__(self, name: str):
        self.name = name

class UserKeywordAssociation(Base):
    __tablename__ = "user_keyword"
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"), primary_key=True)
    keyword_id: Mapped[int] = mapped_column(ForeignKey("keyword.id"), primary_key=True)
    special_key: Mapped[str] = mapped_column(String(64))
    user: Mapped[User] = relationship(
        back_populates="user_keyword_associations",
    )

    # the relationship to Keyword is now called
    # 'kw'
    kw: Mapped[Keyword] = relationship()

    # 'keyword' is changed to be a proxy to the
    # 'keyword' attribute of 'Keyword'
    keyword: AssociationProxy[Dict[str, str]] = association_proxy("kw", "keyword")

class Keyword(Base):
    __tablename__ = "keyword"
    id: Mapped[int] = mapped_column(primary_key=True)
    keyword: Mapped[str] = mapped_column(String(64))

    def __init__(self, keyword: str):
        self.keyword = keyword
```

`User.keywords`는 이제 문자열에서 문자열로의 딕셔너리이며, `UserKeywordAssociation` 객체와 `Keyword` 객체는 연관 프록시를 사용하여 투명하게 생성되고 제거됩니다. 아래 예제에서는 연관 프록시가 역시 적절하게 처리하는 할당 연산자를 사용하여 컬렉션에 딕셔너리 값을 한꺼번에 적용하는 것을 보입니다:

```python
>>> user = User("log")
>>> user.keywords = {"sk1": "kw1", "sk2": "kw2"}
>>> print(user.keywords)
{'sk1': 'kw1', 'sk2': 'kw2'}

>>> user.keywords["sk3"] = "kw3"
>>> del user.keywords["sk2"]
>>> print(user.keywords)
{'sk1': 'kw1', 'sk3': 'kw3'}

>>> # illustrate un-proxied usage
... print(user.user_keyword_associations["sk3"].kw)
<__main__.Keyword object at 0x12ceb90>
```

위 예제에서 주의할 점은 각 딕셔너리 설정 연산마다 `Keyword` 객체가 생성되므로, 문자열 이름에 대한 `Keyword` 객체의 고유성을 유지하지 못한다는 것입니다. 이는 이와 같은 태깅 시나리오의 전형적인 요구 사항입니다. 이 사용 사례에는 [UniqueObject](https://www.sqlalchemy.org/trac/wiki/UsageRecipes/UniqueObject) 레시피나 이에 준하는 생성 전략을 권장합니다. 이는 `Keyword` 클래스의 생성자에 “먼저 조회한 다음 생성” 전략을 적용하여, 주어진 이름이 이미 있으면 기존 `Keyword`가 반환되게 합니다.

## 연관 프록시로 쿼리하기

[`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")에는 다른 ORM 매핑 어트리뷰트와 비슷한 방식으로 클래스 수준에서 작동하는 간단한 SQL 구성 기능이 있으며, 주로 SQL `EXISTS` 키워드를 바탕으로 하는 기초적인 필터링 지원을 제공합니다.

참고

연관 프록시 확장의 주요 목적은 이미 로드된 매핑된 객체 인스턴스의 영속화 패턴과 객체 접근 패턴을 개선하는 것입니다. 클래스에 바인딩된 쿼리 기능은 제한적으로 유용하며, JOIN, 즉시 로딩 옵션 등으로 SQL 쿼리를 구성할 때 기반 어트리뷰트를 참조할 필요를 대체하지 않습니다.

이 섹션에서는 아래의 매핑 예와 같이, 열을 참조하는 연관 프록시와 관련 객체를 참조하는 연관 프록시를 모두 가진 클래스를 가정합니다:

```python
from __future__ import annotations
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.ext.associationproxy import association_proxy, AssociationProxy
from sqlalchemy.orm import DeclarativeBase, Mapped, relationship
from sqlalchemy.orm.collections import attribute_keyed_dict

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))

    user_keyword_associations: Mapped[UserKeywordAssociation] = relationship(
        cascade="all, delete-orphan",
    )

    # object-targeted association proxy
    keywords: AssociationProxy[List[Keyword]] = association_proxy(
        "user_keyword_associations",
        "keyword",
    )

    # column-targeted association proxy
    special_keys: AssociationProxy[List[str]] = association_proxy(
        "user_keyword_associations", "special_key"
    )

class UserKeywordAssociation(Base):
    __tablename__ = "user_keyword"
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"), primary_key=True)
    keyword_id: Mapped[int] = mapped_column(ForeignKey("keyword.id"), primary_key=True)
    special_key: Mapped[str] = mapped_column(String(64))
    keyword: Mapped[Keyword] = relationship()

class Keyword(Base):
    __tablename__ = "keyword"
    id: Mapped[int] = mapped_column(primary_key=True)
    keyword: Mapped[str] = mapped_column(String(64))
```

생성되는 SQL은 둘러싸는 쿼리를 추가로 수정할 필요 없이 WHERE 절에서 사용할 수 있도록 EXISTS SQL 연산자에 대한 상관 서브쿼리의 형태를 취합니다. 연관 프록시의 직접 대상이 **매핑된 열 표현식**이면 표준 열 연산자를 사용할 수 있으며, 이 연산자는 서브쿼리에 포함됩니다. 예를 들어 단순한 같음 연산자는 다음과 같습니다.

```pycon+sql
>>> print(session.scalars(select(User).where(User.special_keys == "jek")))
SELECT "user".id AS user_id, "user".name AS user_name
FROM "user"
WHERE EXISTS (SELECT 1
FROM user_keyword
WHERE "user".id = user_keyword.user_id AND user_keyword.special_key = :special_key_1)
```

LIKE 연산자는 다음과 같습니다.

```pycon+sql
>>> print(session.scalars(select(User).where(User.special_keys.like("%jek"))))
SELECT "user".id AS user_id, "user".name AS user_name
FROM "user"
WHERE EXISTS (SELECT 1
FROM user_keyword
WHERE "user".id = user_keyword.user_id AND user_keyword.special_key LIKE :special_key_1)
```

직접 대상이 **관련 객체나 컬렉션, 또는 관련 객체의 다른 연관 프록시나 어트리뷰트**인 연관 프록시에는 대신 [`PropComparator.has()`](../internals.md#sqlalchemy.orm.PropComparator.has "sqlalchemy.orm.PropComparator.has")와 [`PropComparator.any()`](../internals.md#sqlalchemy.orm.PropComparator.any "sqlalchemy.orm.PropComparator.any") 같은 관계 지향 연산자를 사용할 수 있습니다. `User.keywords` 어트리뷰트는 실제로 함께 연결된 두 연관 프록시이므로, 이 프록시를 사용하여 SQL 구문을 생성하면 두 수준의 EXISTS 서브쿼리를 얻습니다.

```pycon+sql
>>> print(session.scalars(select(User).where(User.keywords.any(Keyword.keyword == "jek"))))
SELECT "user".id AS user_id, "user".name AS user_name
FROM "user"
WHERE EXISTS (SELECT 1
FROM user_keyword
WHERE "user".id = user_keyword.user_id AND (EXISTS (SELECT 1
FROM keyword
WHERE keyword.id = user_keyword.keyword_id AND keyword.keyword = :keyword_1)))
```

이는 가장 효율적인 형태의 SQL이 아닙니다. 따라서 연관 프록시는 WHERE 조건을 빠르게 생성하는 데 편리할 수 있지만, 특히 연관 프록시를 연결할 때는 SQL 결과를 검사하고 명시적인 JOIN 조건으로 “풀어서” 사용하는 것이 가장 좋습니다.

## 스칼라 삭제 연쇄하기

다음과 같은 매핑이 있다고 합시다:

```python
from __future__ import annotations
from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.ext.associationproxy import association_proxy, AssociationProxy
from sqlalchemy.orm import DeclarativeBase, Mapped, relationship
from sqlalchemy.orm.collections import attribute_keyed_dict

class Base(DeclarativeBase):
    pass

class A(Base):
    __tablename__ = "test_a"
    id: Mapped[int] = mapped_column(primary_key=True)
    ab: Mapped[AB] = relationship(uselist=False)
    b: AssociationProxy[B] = association_proxy(
        "ab", "b", creator=lambda b: AB(b=b), cascade_scalar_deletes=True
    )

class B(Base):
    __tablename__ = "test_b"
    id: Mapped[int] = mapped_column(primary_key=True)

class AB(Base):
    __tablename__ = "test_ab"
    a_id: Mapped[int] = mapped_column(ForeignKey(A.id), primary_key=True)
    b_id: Mapped[int] = mapped_column(ForeignKey(B.id), primary_key=True)

    b: Mapped[B] = relationship()
```

`A.b`에 할당하면 `AB` 객체가 생성됩니다:

```python
a.b = B()
```

`A.b` 연관은 스칼라이며 [`AssociationProxy.cascade_scalar_deletes`](#sqlalchemy.ext.associationproxy.AssociationProxy.params.cascade_scalar_deletes "sqlalchemy.ext.associationproxy.AssociationProxy") 매개변수를 사용합니다. 이 매개변수가 활성화되어 있을 때 `A.b`를 `None`으로 설정하면 `A.ab`도 제거됩니다:

```python
a.b = None
assert a.ab is None
```

[`AssociationProxy.cascade_scalar_deletes`](#sqlalchemy.ext.associationproxy.AssociationProxy.params.cascade_scalar_deletes "sqlalchemy.ext.associationproxy.AssociationProxy")를 설정하지 않으면 위의 연관 객체 `a.ab`는 그대로 남습니다.

이는 컬렉션 기반 연관 프록시의 동작이 아니라는 점에 유의하세요. 그 경우에는 프록시된 컬렉션의 멤버가 제거되면 중간 연관 객체가 항상 제거됩니다. 행이 삭제되는지는 관계 캐스케이드 설정에 따라 다릅니다.

더 보기

[캐스케이드](../cascades.md#unitofwork-cascades)

## 스칼라 관계

아래 예제는 일대다 관계의 다 쪽에서 연관 프록시를 사용하여 스칼라 객체의 어트리뷰트에 접근하는 것을 보여 줍니다:

```python
from __future__ import annotations

from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy.ext.associationproxy import association_proxy
from sqlalchemy.ext.associationproxy import AssociationProxy
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Recipe(Base):
    __tablename__ = "recipe"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))

    steps: Mapped[List[Step]] = relationship(back_populates="recipe")
    step_descriptions: AssociationProxy[List[str]] = association_proxy(
        "steps", "description"
    )

class Step(Base):
    __tablename__ = "step"
    id: Mapped[int] = mapped_column(primary_key=True)
    description: Mapped[str]
    recipe_id: Mapped[int] = mapped_column(ForeignKey("recipe.id"))
    recipe: Mapped[Recipe] = relationship(back_populates="steps")

    recipe_name: AssociationProxy[str] = association_proxy("recipe", "name")

    def __init__(self, description: str) -> None:
        self.description = description

my_snack = Recipe(
    name="afternoon snack",
    step_descriptions=[
        "slice bread",
        "spread peanut butted",
        "eat sandwich",
    ],
)
```

`my_snack`의 단계 요약은 다음을 사용하여 출력할 수 있습니다:

```python
>>> for i, step in enumerate(my_snack.steps, 1):
...     print(f"Step {i} of {step.recipe_name!r}: {step.description}")
Step 1 of 'afternoon snack': slice bread
Step 2 of 'afternoon snack': spread peanut butted
Step 3 of 'afternoon snack': eat sandwich
```

## API 문서

| 객체 이름 | 설명 |
| --- | --- |
| [association_proxy](#sqlalchemy.ext.associationproxy.association_proxy)(target_collection, attr, *, [creator, getset_factory, proxy_factory, proxy_bulk_set, info, cascade_scalar_deletes, create_on_none_assignment, init, repr, default, default_factory, compare, kw_only, hash, dataclass_metadata]) | 대상 멤버의 어트리뷰트를 참조하는 대상 어트리뷰트의 뷰를 구현하는 Python 프로퍼티를 반환합니다. |
| [AssociationProxy](#sqlalchemy.ext.associationproxy.AssociationProxy) | 객체 어트리뷰트의 읽기/쓰기 뷰를 제시하는 디스크립터입니다. |
| [AssociationProxyExtensionType](#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType) |  |
| [AssociationProxyInstance](#sqlalchemy.ext.associationproxy.AssociationProxyInstance) | 클래스별 결과와 객체별 결과를 제공하는 클래스별 객체입니다. |
| [ColumnAssociationProxyInstance](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance) | 데이터베이스 열을 대상으로 하는 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")입니다. |
| [ObjectAssociationProxyInstance](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance) | 객체를 대상으로 하는 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")입니다. |

***function* sqlalchemy.ext.associationproxy.association_proxy(*target_collection: str*, *attr: str*, *, *creator: _CreatorProtocol | None = None*, *getset_factory: _GetSetFactoryProtocol | None = None*, *proxy_factory: _ProxyFactoryProtocol | None = None*, *proxy_bulk_set: _ProxyBulkSetProtocol | None = None*, *info: _InfoType | None = None*, *cascade_scalar_deletes: bool = False*, *create_on_none_assignment: bool = False*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: Any | None = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*) → [AssociationProxy](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")[Any]**
  대상 멤버의 어트리뷰트를 참조하는 대상 어트리뷰트의 뷰를 구현하는 Python 프로퍼티를 반환합니다.

  반환되는 값은 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")의 인스턴스입니다.

  관계를 더 단순한 값의 컬렉션이나 스칼라 값으로 나타내는 Python 프로퍼티를 구현합니다. 프록시된 프로퍼티는 대상의 컬렉션 타입(list, dict 또는 set)을 흉내 내며, 일대일 관계의 경우 단순한 스칼라 값을 흉내 냅니다.

  **매개변수:**
    - **target_collection** – 직접 대상인 어트리뷰트의 이름입니다. 이 어트리뷰트는 보통 [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")으로 매핑되어 대상 컬렉션에 연결되지만, 다대일 관계나 비스칼라 관계일 수도 있습니다.
    - **attr** – 대상 객체의 인스턴스에서 사용할 수 있는 연관된 인스턴스의 어트리뷰트입니다.
    - **creator** –

      선택 사항입니다.

      프록시된 컬렉션에 새 항목이 추가될 때의 사용자 정의 동작을 정의합니다.

      기본적으로 컬렉션에 새 항목을 추가하면 주어진 항목을 대상 생성자에 위치 인수로 전달하여 대상 객체의 인스턴스를 생성합니다. 이것으로 충분하지 않은 경우 [`association_proxy.creator`](#sqlalchemy.ext.associationproxy.association_proxy.params.creator "sqlalchemy.ext.associationproxy.association_proxy")는 전달된 항목이 주어지면 적절한 방식으로 객체를 생성하는 콜러블을 제공할 수 있습니다.

      리스트 지향 컬렉션과 집합 지향 컬렉션의 경우 단일 인수가 콜러블에 전달됩니다. 딕셔너리 지향 컬렉션의 경우 키와 값에 대응하는 두 인수가 전달됩니다.

      [`association_proxy.creator`](#sqlalchemy.ext.associationproxy.association_proxy.params.creator "sqlalchemy.ext.associationproxy.association_proxy") 콜러블은 스칼라(즉 다대일, 일대일) 관계에서도 호출됩니다. 대상 관계 어트리뷰트의 현재 값이 `None`이면 콜러블을 사용하여 새 객체를 생성합니다. 객체 값이 이미 있으면 주어진 어트리뷰트 값이 그 객체에 채워집니다.

      더 보기

      [새 값의 생성](#associationproxy-creator)
    - **cascade_scalar_deletes** –

      True이면 프록시된 값을 `None`으로 설정하거나 `del`로 삭제할 때 원본 객체도 제거해야 함을 나타냅니다. 스칼라 어트리뷰트에만 적용됩니다. 보통은 프록시된 대상을 제거해도 프록시 원본이 제거되지 않습니다. 이 객체에 유지해야 할 다른 상태가 있을 수 있기 때문입니다.

      더 보기

      [스칼라 삭제 연쇄하기](#cascade-scalar-deletes) - 완전한 사용 예
    - **create_on_none_assignment** –

      True이면 프록시된 값을 `None`으로 설정할 때 원본 객체가 없으면 creator를 사용하여 **생성**해야 함을 나타냅니다. 스칼라 어트리뷰트에만 적용됩니다. 이는 [`association_proxy.cascade_scalar_deletes`](#sqlalchemy.ext.associationproxy.association_proxy.params.cascade_scalar_deletes "sqlalchemy.ext.associationproxy.association_proxy")와 상호 배타적입니다.

      버전 2.0.18에 추가.
    - **init** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__init__()` 메서드에 포함되어야 하는지 지정합니다.

      버전 2.0.0b4에 추가.
    - **repr** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 이 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")가 설정하는 어트리뷰트가 데이터 클래스 과정이 생성하는 `__repr__()` 메서드의 일부여야 하는지 지정합니다.

      버전 2.0.0b4에 추가.
    - **default_factory** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터클래스 과정이 생성하는 `__init__()` 메서드의 일부로 실행될 기본값 생성 함수를 지정합니다.

      버전 2.0.0b4에 추가.
    - **compare** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__eq__()` 및 `__ne__()` 메서드를 생성할 때 이 필드를 비교 연산에 포함해야 하는지 나타냅니다.

      버전 2.0.0b4에 추가.
    - **kw_only** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터 클래스 과정이 생성하는 `__init__()` 메서드를 만들 때 이 필드를 키워드 전용으로 표시해야 하는지 나타냅니다.

      버전 2.0.0b4에 추가.
    - **hash** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__hash__()` 메서드를 생성할 때 이 필드를 포함할지 제어합니다.

      버전 2.0.36에 추가.
    - **dataclass_metadata** –

      [선언적 데이터클래스 매핑](../dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 생성된 데이터클래스 필드에 연결할 메타데이터를 제공합니다.

      버전 2.0.42에 추가.
    - **info** – 선택 사항이며, 있으면 [`AssociationProxy.info`](#sqlalchemy.ext.associationproxy.AssociationProxy.info "sqlalchemy.ext.associationproxy.AssociationProxy.info")에 할당됩니다.

  다음 추가 매개변수는 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체 안에 사용자 정의 동작을 주입하는 것과 관련되며 고급 사용만을 위한 것입니다.

  **매개변수:**
    - **getset_factory** –

      선택 사항입니다. 프록시된 어트리뷰트 접근은 이 프록시의 attr 인수를 바탕으로 값을 가져오고 설정하는 루틴이 자동으로 처리합니다.

      이 동작을 사용자 정의하려면 getter 함수와 setter 함수의 튜플을 만드는 getset_factory 콜러블을 제공할 수 있습니다. 이 팩토리는 기반 컬렉션의 추상 타입과 이 프록시 인스턴스라는 두 인수로 호출됩니다.
    - **proxy_factory** – 선택 사항입니다. 흉내 낼 컬렉션의 타입은 대상 컬렉션을 살펴보고 결정합니다. 덕 타이핑으로 컬렉션 타입을 결정할 수 없거나 다른 컬렉션 구현을 사용하려면, 그런 컬렉션을 만드는 팩토리 함수를 제공할 수 있습니다. 비스칼라 관계에만 적용됩니다.
    - **proxy_bulk_set** – 선택 사항이며, proxy_factory와 함께 사용합니다.

***class* sqlalchemy.ext.associationproxy.AssociationProxy**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrInfo`](../internals.md#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo"), `sqlalchemy.orm.base.ORMDescriptor`, `sqlalchemy.orm._DCAttributeOptions`, `sqlalchemy.ext.associationproxy._AssociationProxyProtocol`

  객체 어트리뷰트의 읽기/쓰기 뷰를 제시하는 디스크립터입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.associationproxy.AssociationProxy.__init__)() | 새 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")를 생성합니다. |
  | [cascade_scalar_deletes](#sqlalchemy.ext.associationproxy.AssociationProxy.cascade_scalar_deletes) |  |
  | [create_on_none_assignment](#sqlalchemy.ext.associationproxy.AssociationProxy.create_on_none_assignment) |  |
  | [creator](#sqlalchemy.ext.associationproxy.AssociationProxy.creator) |  |
  | [extension_type](#sqlalchemy.ext.associationproxy.AssociationProxy.extension_type) | 확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다 |
  | [for_class](#sqlalchemy.ext.associationproxy.AssociationProxy.for_class)() | 특정 매핑된 클래스에 국한된 내부 상태를 반환합니다. |
  | [getset_factory](#sqlalchemy.ext.associationproxy.AssociationProxy.getset_factory) |  |
  | [info](#sqlalchemy.ext.associationproxy.AssociationProxy.info) | 객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다. |
  | [is_aliased_class](#sqlalchemy.ext.associationproxy.AssociationProxy.is_aliased_class) | 이 객체가 [`AliasedClass`](../queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다. |
  | [is_attribute](#sqlalchemy.ext.associationproxy.AssociationProxy.is_attribute) | 이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다. |
  | [is_bundle](#sqlalchemy.ext.associationproxy.AssociationProxy.is_bundle) | 이 객체가 [`Bundle`](../queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다. |
  | [is_clause_element](#sqlalchemy.ext.associationproxy.AssociationProxy.is_clause_element) | 이 객체가 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다. |
  | [is_instance](#sqlalchemy.ext.associationproxy.AssociationProxy.is_instance) | 이 객체가 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다. |
  | [is_mapper](#sqlalchemy.ext.associationproxy.AssociationProxy.is_mapper) | 이 객체가 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다. |
  | [is_property](#sqlalchemy.ext.associationproxy.AssociationProxy.is_property) | 이 객체가 [`MapperProperty`](../internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 인스턴스이면 True입니다. |
  | [is_selectable](#sqlalchemy.ext.associationproxy.AssociationProxy.is_selectable) | 이 객체가 [`Selectable`](../../core/selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 인스턴스이면 True를 반환합니다. |
  | [key](#sqlalchemy.ext.associationproxy.AssociationProxy.key) |  |
  | [proxy_bulk_set](#sqlalchemy.ext.associationproxy.AssociationProxy.proxy_bulk_set) |  |
  | [proxy_factory](#sqlalchemy.ext.associationproxy.AssociationProxy.proxy_factory) |  |
  | [target_collection](#sqlalchemy.ext.associationproxy.AssociationProxy.target_collection) |  |
  | [value_attr](#sqlalchemy.ext.associationproxy.AssociationProxy.value_attr) |  |

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)__init__(*target_collection: str*, *attr: str*, *, *creator: _CreatorProtocol | None = None*, *getset_factory: _GetSetFactoryProtocol | None = None*, *proxy_factory: _ProxyFactoryProtocol | None = None*, *proxy_bulk_set: _ProxyBulkSetProtocol | None = None*, *info: _InfoType | None = None*, *cascade_scalar_deletes: bool = False*, *create_on_none_assignment: bool = False*, *attribute_options: _AttributeOptions | None = None*)**
    새 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")를 생성합니다.

    [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체는 전형적으로 [`association_proxy()`](#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy") 생성자 함수를 사용하여 생성합니다. 모든 매개변수에 관한 설명은 [`association_proxy()`](#sqlalchemy.ext.associationproxy.association_proxy "sqlalchemy.ext.associationproxy.association_proxy")의 설명을 참고하세요.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)cascade_scalar_deletes*: bool***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)create_on_none_assignment*: bool***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)creator*: _CreatorProtocol | None***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)extension_type*: [InspectionAttrExtensionType](../internals.md#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")* *= 'ASSOCIATION_PROXY'***
    확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다

    더 보기

    [`HybridExtensionType`](hybrid.md#sqlalchemy.ext.hybrid.HybridExtensionType "sqlalchemy.ext.hybrid.HybridExtensionType")

    [`AssociationProxyExtensionType`](#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType "sqlalchemy.ext.associationproxy.AssociationProxyExtensionType")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)for_class(*class_: Type[Any]*, *obj: object | None = None*) → [AssociationProxyInstance](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")[_T]**
    특정 매핑된 클래스에 국한된 내부 상태를 반환합니다.

    예를 들어 클래스 `User`가 있다고 합시다:

    ```python
    class User(Base):
        # ...

        keywords = association_proxy("kws", "keyword")
    ```

    [`Mapper.all_orm_descriptors`](../mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")에서 이 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")에 접근하고, `User`가 매핑한 이 프록시의 대상 클래스를 보려는 경우 다음과 같습니다:

    ```python
    inspect(User).all_orm_descriptors["keywords"].for_class(User).target_class
    ```

    이는 `User` 클래스에 특화된 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 인스턴스를 반환합니다. [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체는 부모 클래스를 알지 못하는 상태로 유지됩니다.

    **매개변수:**
      - **class_** – 상태를 반환할 클래스입니다.
      - **obj** – 선택 사항이며, 어트리뷰트가 다형적 대상을 참조하는 경우, 예를 들어 완전한 경로를 얻기 위해 실제 목적지 객체의 타입을 살펴보아야 하는 경우에 필요한 클래스의 인스턴스입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)getset_factory*: _GetSetFactoryProtocol | None***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)info**
    *상속 원본*: [`InspectionAttrInfo`](../internals.md#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo")의 `InspectionAttrInfo.info` 어트리뷰트

    객체와 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 이 [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")과 연관시킬 수 있게 합니다.

    딕셔너리는 처음 접근할 때 생성됩니다. 또는 [`column_property()`](../mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](../composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 함수의 생성자 인수로 지정할 수 있습니다.

    더 보기

    [`QueryableAttribute.info`](../internals.md#sqlalchemy.orm.QueryableAttribute.info "sqlalchemy.orm.QueryableAttribute.info")

    [`SchemaItem.info`](../../core/metadata.md#sqlalchemy.schema.SchemaItem.info "sqlalchemy.schema.SchemaItem.info")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_aliased_class *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_aliased_class` 어트리뷰트

    이 객체가 [`AliasedClass`](../queryguide/api.md#sqlalchemy.orm.util.AliasedClass "sqlalchemy.orm.util.AliasedClass")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_attribute *= True***
    이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다.

    이는 여러 타입 중 하나를 참조할 수 있습니다. 보통 [`MapperProperty`](../internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 대신하여 어트리뷰트 이벤트를 처리하는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")입니다. 그러나 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")나 [`hybrid_property`](hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 같은 확장 타입일 수도 있습니다. [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type")은 특정 하위 타입을 식별하는 상수를 참조합니다.

    더 보기

    [`Mapper.all_orm_descriptors`](../mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_bundle *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_bundle` 어트리뷰트

    이 객체가 [`Bundle`](../queryguide/api.md#sqlalchemy.orm.Bundle "sqlalchemy.orm.Bundle")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_clause_element *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_clause_element` 어트리뷰트

    이 객체가 [`ClauseElement`](../../core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_instance *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_instance` 어트리뷰트

    이 객체가 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_mapper *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_mapper` 어트리뷰트

    이 객체가 [`Mapper`](../mapping_api.md#sqlalchemy.orm.Mapper "sqlalchemy.orm.Mapper")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_property *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_property` 어트리뷰트

    이 객체가 [`MapperProperty`](../internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 인스턴스이면 True입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)is_selectable *= False***
    *상속 원본*: [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.base.InspectionAttr")의 `InspectionAttr.is_selectable` 어트리뷰트

    이 객체가 [`Selectable`](../../core/selectable.md#sqlalchemy.sql.expression.Selectable "sqlalchemy.sql.expression.Selectable")의 인스턴스이면 True를 반환합니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)key*: str***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)proxy_bulk_set*: _ProxyBulkSetProtocol | None***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)proxy_factory*: _ProxyFactoryProtocol | None***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)target_collection*: str***

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxy.`](#sqlalchemy.ext.associationproxy.AssociationProxy)value_attr*: str***

***class* sqlalchemy.ext.associationproxy.AssociationProxyInstance**
  *상속 원본*: `sqlalchemy.orm.base.SQLORMOperations`

  클래스별 결과와 객체별 결과를 제공하는 클래스별 객체입니다.

  이는 [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")가 특정 클래스나 클래스의 인스턴스와 관련하여 호출될 때, 즉 일반 Python 디스크립터로 사용될 때 사용됩니다.

  [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")를 일반 Python 디스크립터로 참조할 때 실제로 정보를 제공하는 객체는 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")입니다. 일반적인 상황에서 그 존재는 투명합니다:

  ```python
  >>> User.keywords.scalar
  False
  ```

  [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 객체에 직접 접근하는 특수한 경우, [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")에 대한 명시적 핸들을 얻으려면 [`AssociationProxy.for_class()`](#sqlalchemy.ext.associationproxy.AssociationProxy.for_class "sqlalchemy.ext.associationproxy.AssociationProxy.for_class") 메서드를 사용하세요:

  ```python
  proxy_state = inspect(User).all_orm_descriptors["keywords"].for_class(User)

  # view if proxy object is scalar or not
  >>> proxy_state.scalar
  False
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [__eq__](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.__eq__)() | `==` 연산자를 구현합니다. |
  | [__le__](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.__lt__)() | `<` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.__ne__)() | `!=` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.all_)() | 부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [any](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.any)() | EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다. |
  | [any_](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.any_)() | 부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.asc)() | 부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [attr](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr) | `(local_attr, remote_attr)` 튜플을 반환합니다. |
  | [between](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [collate](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [collection_class](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.collection_class) |  |
  | [concat](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [delete](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.delete)() |  |
  | [desc](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.desc)() | 부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [distinct](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.distinct)() | 부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [for_proxy](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.for_proxy)() |  |
  | [get](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.get)() |  |
  | [has](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.has)() | EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다. |
  | [icontains](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.in_)() | `in` 연산자를 구현합니다. |
  | [info](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.info) |  |
  | [is_](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [like](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.like)() | `like` 연산자를 구현합니다. |
  | [local_attr](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다. |
  | [match](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.nullslast)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.operate)() | 인수에 대해 연산합니다. |
  | [parent](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.parent) |  |
  | [regexp_match](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [remote_attr](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다. |
  | [reverse_operate](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [scalar](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.scalar) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다. |
  | [set](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.set)() |  |
  | [startswith](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.startswith)() | `startswith` 연산자를 구현합니다. |
  | [target_class](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.target_class) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다. |
  | [timetuple](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)__eq__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__eq__` 메서드

    `==` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a = b`를 만듭니다. 대상이 `None`이면 `a IS NULL`을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)__le__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)__lt__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)__ne__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__ne__` 메서드

    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)all_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)any(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)any_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)attr**
    `(local_attr, remote_attr)` 튜플을 반환합니다.

    이 어트리뷰트는 원래 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드로 두 관계를 한꺼번에 조인하는 것을 돕기 위한 것이었지만, 사용 중단된 호출 스타일을 사용합니다.

    연관 프록시와 함께 `select.join()`이나 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하려면, 현재는 [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr") 어트리뷰트와 [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr") 어트리뷰트를 별도로 사용합니다:

    ```python
    stmt = (
        select(Parent)
        .join(Parent.proxied.local_attr)
        .join(Parent.proxied.remote_attr)
    )
    ```

    향후 릴리스에서는 연관 프록시 어트리뷰트에 대한 더 간결한 조인 패턴을 제공하려고 할 수 있습니다.

    더 보기

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_and(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_lshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_not() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_or(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_rshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bitwise_xor(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)collection_class*: Type[Any] | None***

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)concat(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)contains(*other: Any*, *kw: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드

    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)delete(*obj: Any*) → None**

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)distinct() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***classmethod* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)for_proxy(*parent: [AssociationProxy](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")[_T]*, *owning_class: Type[Any]*, *parent_instance: Any*) → [AssociationProxyInstance](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")[_T]**

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)get(*obj: Any*) → _T | None | [AssociationProxyInstance](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")[_T]**

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)has(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)in_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)info**

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)is_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)is_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)is_not(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)is_not_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)isnot(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)isnot_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)local_attr**
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)not_in(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)notin_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](../../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](../../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](../../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](../../core/custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](../../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate") 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)parent*: _AssociationProxyProtocol[_T]***

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)remote_attr**
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.reverse_operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.reverse_operate "sqlalchemy.sql.expression.Operators.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.operate "sqlalchemy.ext.associationproxy.AssociationProxyInstance.operate")와 같습니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)scalar**
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다.

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)set(*obj: Any*, *values: _T*) → None**

  ***method* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)target_class*: Type[Any]***
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다.

    가로챈 추가/설정/할당 이벤트는 이 클래스의 새 인스턴스를 생성합니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

***class* sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance**
  *상속 원본*: [`sqlalchemy.ext.associationproxy.AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")

  객체를 대상으로 하는 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__le__](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.__lt__)() | `<` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.all_)() | 부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [any](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.any)() | EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다. |
  | [any_](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.any_)() | 부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.asc)() | 부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [attr](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.attr) | `(local_attr, remote_attr)` 튜플을 반환합니다. |
  | [between](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [collate](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [concat](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.contains)() | EXISTS를 사용하여 프록시된 ‘contains’ 표현식을 만듭니다. |
  | [desc](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.desc)() | 부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [distinct](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.distinct)() | 부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [has](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.has)() | EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다. |
  | [icontains](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.in_)() | `in` 연산자를 구현합니다. |
  | [is_](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [like](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.like)() | `like` 연산자를 구현합니다. |
  | [local_attr](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.local_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다. |
  | [match](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.nullslast)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.operate)() | 인수에 대해 연산합니다. |
  | [regexp_match](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [remote_attr](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.remote_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다. |
  | [reverse_operate](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [scalar](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.scalar) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다. |
  | [startswith](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.startswith)() | `startswith` 연산자를 구현합니다. |
  | [target_class](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.target_class) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다. |
  | [timetuple](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)__le__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)__lt__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)all_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)any(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.any()`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.any "sqlalchemy.ext.associationproxy.AssociationProxyInstance.any") 메서드

    EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)any_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr") 어트리뷰트

    `(local_attr, remote_attr)` 튜플을 반환합니다.

    이 어트리뷰트는 원래 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드로 두 관계를 한꺼번에 조인하는 것을 돕기 위한 것이었지만, 사용 중단된 호출 스타일을 사용합니다.

    연관 프록시와 함께 `select.join()`이나 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하려면, 현재는 [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr") 어트리뷰트와 [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr") 어트리뷰트를 별도로 사용합니다:

    ```python
    stmt = (
        select(Parent)
        .join(Parent.proxied.local_attr)
        .join(Parent.proxied.remote_attr)
    )
    ```

    향후 릴리스에서는 연관 프록시 어트리뷰트에 대한 더 간결한 조인 패턴을 제공하려고 할 수 있습니다.

    더 보기

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_and(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_lshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_not() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_or(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_rshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bitwise_xor(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)concat(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)contains(*other: Any*, *kw: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[bool]**
    EXISTS를 사용하여 프록시된 ‘contains’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()`, `Comparator.has()`, `Comparator.contains()` 연산자 중 하나 이상을 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)distinct() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)has(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.has()`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.has "sqlalchemy.ext.associationproxy.AssociationProxyInstance.has") 메서드

    EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)in_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)is_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)is_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)is_not(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)is_not_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)isnot(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)isnot_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)local_attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)not_in(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)notin_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](../../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](../../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](../../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](../../core/custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](../../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate") 메서드

    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)remote_attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.reverse_operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.reverse_operate "sqlalchemy.sql.expression.Operators.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.operate "sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.operate")와 같습니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)scalar**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.scalar`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.scalar "sqlalchemy.ext.associationproxy.AssociationProxyInstance.scalar") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)target_class*: Type[Any]***
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다.

    가로챈 추가/설정/할당 이벤트는 이 클래스의 새 인스턴스를 생성합니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ObjectAssociationProxyInstance)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

***class* sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance**
  *상속 원본*: [`sqlalchemy.ext.associationproxy.AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")

  데이터베이스 열을 대상으로 하는 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__le__](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.__le__)() | `<=` 연산자를 구현합니다. |
  | [__lt__](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.__lt__)() | `<` 연산자를 구현합니다. |
  | [__ne__](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.__ne__)() | `!=` 연산자를 구현합니다. |
  | [all_](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.all_)() | 부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다. |
  | [any](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.any)() | EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다. |
  | [any_](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.any_)() | 부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다. |
  | [asc](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.asc)() | 부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다. |
  | [attr](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.attr) | `(local_attr, remote_attr)` 튜플을 반환합니다. |
  | [between](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.between)() | 주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다. |
  | [bitwise_and](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_and)() | 보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다. |
  | [bitwise_lshift](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_lshift)() | 보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다. |
  | [bitwise_not](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_not)() | 보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다. |
  | [bitwise_or](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_or)() | 보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다. |
  | [bitwise_rshift](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_rshift)() | 보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다. |
  | [bitwise_xor](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bitwise_xor)() | 보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다. |
  | [bool_op](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.bool_op)() | 사용자 정의 불리언 연산자를 반환합니다. |
  | [collate](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.collate)() | 주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다. |
  | [concat](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.concat)() | ‘concat’ 연산자를 구현합니다. |
  | [contains](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.contains)() | ‘contains’ 연산자를 구현합니다. |
  | [desc](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.desc)() | 부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다. |
  | [distinct](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.distinct)() | 부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다. |
  | [endswith](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.endswith)() | ‘endswith’ 연산자를 구현합니다. |
  | [has](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.has)() | EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다. |
  | [icontains](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.icontains)() | `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [iendswith](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.iendswith)() | `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [ilike](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.ilike)() | `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다. |
  | [in_](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.in_)() | `in` 연산자를 구현합니다. |
  | [is_](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.is_)() | `IS` 연산자를 구현합니다. |
  | [is_distinct_from](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.is_distinct_from)() | `IS DISTINCT FROM` 연산자를 구현합니다. |
  | [is_not](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.is_not)() | `IS NOT` 연산자를 구현합니다. |
  | [is_not_distinct_from](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.is_not_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [isnot](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.isnot)() | `IS NOT` 연산자를 구현합니다. |
  | [isnot_distinct_from](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.isnot_distinct_from)() | `IS NOT DISTINCT FROM` 연산자를 구현합니다. |
  | [istartswith](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.istartswith)() | `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다. |
  | [like](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.like)() | `like` 연산자를 구현합니다. |
  | [local_attr](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.local_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다. |
  | [match](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.match)() | 데이터베이스별 ‘match’ 연산자를 구현합니다. |
  | [not_ilike](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.not_ilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [not_in](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.not_in)() | `NOT IN` 연산자를 구현합니다. |
  | [not_like](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.not_like)() | `NOT LIKE` 연산자를 구현합니다. |
  | [notilike](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.notilike)() | `NOT ILIKE` 연산자를 구현합니다. |
  | [notin_](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.notin_)() | `NOT IN` 연산자를 구현합니다. |
  | [notlike](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.notlike)() | `NOT LIKE` 연산자를 구현합니다. |
  | [nulls_first](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.nulls_first)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nulls_last](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.nulls_last)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [nullsfirst](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.nullsfirst)() | 부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다. |
  | [nullslast](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.nullslast)() | 부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다. |
  | [op](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.op)() | 제네릭 연산자 함수를 만듭니다. |
  | [operate](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.operate)() | 인수에 대해 연산합니다. |
  | [regexp_match](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.regexp_match)() | 데이터베이스별 ‘regexp match’ 연산자를 구현합니다. |
  | [regexp_replace](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.regexp_replace)() | 데이터베이스별 ‘regexp replace’ 연산자를 구현합니다. |
  | [remote_attr](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.remote_attr) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다. |
  | [reverse_operate](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [scalar](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.scalar) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다. |
  | [startswith](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.startswith)() | `startswith` 연산자를 구현합니다. |
  | [target_class](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.target_class) | 이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다. |
  | [timetuple](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.timetuple) | datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다. |

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)__le__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__le__` 메서드

    `<=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a <= b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)__lt__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__lt__` 메서드

    `<` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a < b`를 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)__ne__(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 `sqlalchemy.sql.expression.ColumnOperators.__ne__` 메서드

    `!=` 연산자를 구현합니다.

    열 컨텍스트에서 절 `a != b`를 만듭니다. 대상이 `None`이면 `a IS NOT NULL`을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)all_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드

    부모 객체에 대한 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_") 절을 만듭니다.

    예제는 [`all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.all_ "sqlalchemy.sql.expression.all_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.all_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.all_ "sqlalchemy.sql.expression.ColumnOperators.all_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.all()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.all "sqlalchemy.types.ARRAY.Comparator.all") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)any(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.any()`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.any "sqlalchemy.ext.associationproxy.AssociationProxyInstance.any") 메서드

    EXISTS를 사용하여 프록시된 ‘any’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)any_() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드

    부모 객체에 대한 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_") 절을 만듭니다.

    예제는 [`any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.any_ "sqlalchemy.sql.expression.any_")의 문서를 참고하세요.

    참고

    최신 [`ColumnOperators.any_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.any_ "sqlalchemy.sql.expression.ColumnOperators.any_") 메서드를 이 메서드의 **레거시** 버전인 [`Comparator.any()`](../../core/type_basics.md#sqlalchemy.types.ARRAY.Comparator.any "sqlalchemy.types.ARRAY.Comparator.any") 메서드와 혼동하지 않도록 주의하세요. 후자는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 전용이며 다른 호출 방식을 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)asc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.asc()` 메서드

    부모 객체에 대한 [`asc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.asc "sqlalchemy.sql.expression.asc") 절을 만듭니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr") 어트리뷰트

    `(local_attr, remote_attr)` 튜플을 반환합니다.

    이 어트리뷰트는 원래 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드로 두 관계를 한꺼번에 조인하는 것을 돕기 위한 것이었지만, 사용 중단된 호출 스타일을 사용합니다.

    연관 프록시와 함께 `select.join()`이나 [`Query.join()`](../queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join")을 사용하려면, 현재는 [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr") 어트리뷰트와 [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr") 어트리뷰트를 별도로 사용합니다:

    ```python
    stmt = (
        select(Parent)
        .join(Parent.proxied.local_attr)
        .join(Parent.proxied.remote_attr)
    )
    ```

    향후 릴리스에서는 연관 프록시 어트리뷰트에 대한 더 간결한 조인 패턴을 제공하려고 할 수 있습니다.

    더 보기

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)between(*cleft: Any*, *cright: Any*, *symmetric: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between") 메서드

    주어진 하한과 상한 범위로 부모 객체에 대한 [`between()`](../../core/sqlelement.md#sqlalchemy.sql.expression.between "sqlalchemy.sql.expression.between") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_and(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_and()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and") 메서드

    보통 `&` 연산자를 통해 비트 AND 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_lshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_lshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift") 메서드

    보통 `<<` 연산자를 통해 비트 LSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_not() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not") 메서드

    보통 `~` 연산자를 통해 비트 NOT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_or(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_or()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or") 메서드

    보통 `|` 연산자를 통해 비트 OR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_rshift(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_rshift()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift") 메서드

    보통 `>>` 연산자를 통해 비트 RSHIFT 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bitwise_xor(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.bitwise_xor()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor") 메서드

    보통 `^` 연산자, 또는 PostgreSQL의 경우 `#`를 통해 비트 XOR 연산을 만듭니다.

    버전 2.0.2에 추가.

    더 보기

    [비트 연산자](../../core/operators.md#operators-bitwise)

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)bool_op(*opstring: str*, *precedence: int = 0*, *python_impl: Callable[[...], Any] | None = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드

    사용자 정의 불리언 연산자를 반환합니다.

    이 메서드는 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 호출하면서 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 True로 전달하는 것의 줄임 표현입니다. [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")를 사용하는 주요 이점은 열 구성 요소를 사용할 때 반환되는 표현식의 “불리언” 성격이 [**PEP 484**](https://peps.python.org/pep-0484/) 목적으로도 존재한다는 것입니다.

    더 보기

    [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)collate(*collation: str*, *collation_schema: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate") 메서드

    주어진 콜레이션 문자열로 부모 객체에 대한 [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate") 절을 만듭니다.

    **매개변수:**
      - **collation** – 콜레이션의 이름입니다.
      - **collation_schema** –

        선택 사항이며, 콜레이션이 정의된 스키마의 이름입니다. 스키마로 한정된 콜레이션을 지원하는 데이터베이스 백엔드(현재 PostgreSQL)와 함께 사용합니다.

        버전 2.1에 추가.

    더 보기

    [`collate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.collate "sqlalchemy.sql.expression.collate")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)concat(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.concat()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat") 메서드

    ‘concat’ 연산자를 구현합니다.

    열 컨텍스트에서 절 `a || b`를 만들거나, MySQL에서는 `concat()` 연산자를 사용합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)contains(*other: Any*, *kw: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains") 메서드

    ‘contains’ 연산자를 구현합니다.

    문자열 값의 중간 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.contains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.contains.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.escape "sqlalchemy.sql.expression.ColumnOperators.contains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.contains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.contains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)desc() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.desc()` 메서드

    부모 객체에 대한 [`desc()`](../../core/sqlelement.md#sqlalchemy.sql.expression.desc "sqlalchemy.sql.expression.desc") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)distinct() → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.distinct "sqlalchemy.sql.expression.ColumnOperators.distinct") 메서드

    부모 객체에 대한 [`distinct()`](../../core/sqlelement.md#sqlalchemy.sql.expression.distinct "sqlalchemy.sql.expression.distinct") 절을 만듭니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)endswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith") 메서드

    ‘endswith’ 연산자를 구현합니다.

    문자열 값의 끝부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE '%' || <other>
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.endswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.endswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.endswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.endswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE '%' || :param ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.endswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.endswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)has(*criterion: _ColumnExpressionArgument[bool] | None = None*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[bool]**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.has()`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.has "sqlalchemy.ext.associationproxy.AssociationProxyInstance.has") 메서드

    EXISTS를 사용하여 프록시된 ‘has’ 표현식을 만듭니다.

    이 표현식은 기반이 되는 프록시된 어트리뷰트의 `Comparator.any()` 연산자와 `Comparator.has()` 연산자 중 하나 또는 둘 다를 사용하여 합성한 결과입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)icontains(*other: Any*, *kw: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.icontains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains "sqlalchemy.sql.expression.ColumnOperators.icontains") 메서드

    `icontains` 연산자, 예를 들어 [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 중간 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.icontains("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.icontains.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.escape "sqlalchemy.sql.expression.ColumnOperators.icontains") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.icontains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.icontains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.icontains") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.icontains("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.contains.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.contains")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.icontains("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)iendswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.iendswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith "sqlalchemy.sql.expression.ColumnOperators.iendswith") 메서드

    `iendswith` 연산자, 예를 들어 [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 끝부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE '%' || lower(<other>)
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.iendswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.iendswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.iendswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE '%' || lower(:param) ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.iendswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.iendswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.iendswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.endswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike") 메서드

    `ilike` 연산자, 예를 들어 대소문자를 구분하지 않는 LIKE를 구현합니다.

    열 컨텍스트에서 다음 형식의 표현식을 만듭니다.

    ```sql
    lower(a) LIKE lower(other)
    ```

    또는 ILIKE 연산자를 지원하는 백엔드에서는 다음과 같습니다.

    ```sql
    a ILIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.ilike("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.ilike("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)in_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드

    `in` 연산자를 구현합니다.

    열 컨텍스트에서 절 `column IN <other>`를 만듭니다.

    주어지는 매개변수 `other`는 다음 중 하나일 수 있습니다.

    - 리터럴 값의 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([1, 2, 3]))
      ```

      이 호출 형식에서 항목 리스트는 주어진 리스트와 길이가 같은 바인딩 매개변수 집합으로 변환됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```
    - 비교 대상이 여러 표현식을 담은 [`tuple_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_")이면 튜플의 리스트를 제공할 수 있습니다:

      ```python
      from sqlalchemy import tuple_

      stmt.where(tuple_(col1, col2).in_([(1, 10), (2, 20), (3, 30)]))
      ```
    - 빈 리스트. 예를 들면 다음과 같습니다:

      ```python
      stmt.where(column.in_([]))
      ```

      이 호출 형식에서 표현식은 “빈 집합” 표현식을 렌더링합니다. 이 표현식은 개별 백엔드에 맞추어져 있으며, 일반적으로 서브쿼리로서 빈 SELECT 문을 얻으려고 합니다. 예를 들어 SQLite에서 표현식은 다음과 같습니다.

      ```sql
      WHERE col IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```

      버전 1.4에서 변경: 빈 IN 표현식은 이제 모든 경우에 실행 시점에 생성되는 SELECT 서브쿼리를 사용합니다.
    - [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 경우 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 같은 바인딩 매개변수를 사용할 수 있습니다:

      ```python
      stmt.where(column.in_(bindparam("value", expanding=True)))
      ```

      이 호출 형식에서 표현식은 다음과 같은 모습의 특수한 비 SQL 자리 표시자 표현식을 렌더링합니다.

      ```sql
      WHERE COL IN ([EXPANDING_value])
      ```

      이 자리 표시자 표현식은 문 실행 시점에 가로채어져, 앞에서 보인 가변 개수의 바인딩 매개변수 형식으로 변환됩니다. 문을 다음과 같이 실행하면:

      ```python
      connection.execute(stmt, {"value": [1, 2, 3]})
      ```

      데이터베이스에는 각 값에 대해 바인딩 매개변수가 전달됩니다.

      ```sql
      WHERE COL IN (?, ?, ?)
      ```

      빈 리스트를 전달하면 사용 중인 데이터베이스에 맞는 특수한 “빈 리스트” 표현식이 렌더링됩니다. SQLite에서는 다음과 같습니다.

      ```sql
      WHERE COL IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
      ```
    - [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소. 보통 상관 스칼라 select입니다:

      ```python
      stmt.where(
          column.in_(select(othertable.c.y).where(table.c.x == othertable.c.x))
      )
      ```

      이 호출 형식에서 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")은 주어진 그대로 렌더링됩니다.

      ```sql
      WHERE COL IN (SELECT othertable.y
      FROM othertable WHERE othertable.x = table.x)
      ```

    **매개변수:**
      **other** – 리터럴의 리스트, [`select()`](../../core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소, 또는 True로 설정된 [`bindparam.expanding`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam.params.expanding "sqlalchemy.sql.expression.bindparam") 플래그를 포함하는 [`bindparam()`](../../core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam") 구성 요소입니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)is_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 메서드

    `IS` 연산자를 구현합니다.

    보통 `IS`는 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS`를 명시적으로 사용하는 것이 바람직할 수 있습니다.

    더 보기

    [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)is_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from") 메서드

    `IS DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS NOT b”를 렌더링할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)is_not(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)is_not_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.is_not_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_not_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)isnot(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot "sqlalchemy.sql.expression.ColumnOperators.isnot") 메서드

    `IS NOT` 연산자를 구현합니다.

    보통 `IS NOT`은 `NULL`로 해석되는 `None` 값과 비교할 때 자동으로 생성됩니다. 그러나 특정 플랫폼에서 불리언 값과 비교하는 경우에는 `IS NOT`을 명시적으로 사용하는 것이 바람직할 수 있습니다.

    버전 1.4에서 변경: `is_not()` 연산자는 이전 릴리스의 `isnot()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.is_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)isnot_distinct_from(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.isnot_distinct_from()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from") 메서드

    `IS NOT DISTINCT FROM` 연산자를 구현합니다.

    대부분의 플랫폼에서 “a IS NOT DISTINCT FROM b”를 렌더링하며, SQLite 같은 일부 플랫폼에서는 “a IS b”를 렌더링할 수 있습니다.

    버전 1.4에서 변경: `is_not_distinct_from()` 연산자는 이전 릴리스의 `isnot_distinct_from()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)istartswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.istartswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith "sqlalchemy.sql.expression.ColumnOperators.istartswith") 메서드

    `istartswith` 연산자, 예를 들어 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")의 대소문자를 구분하지 않는 버전을 구현합니다.

    문자열 값의 시작 부분과 대소문자를 구분하지 않고 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    lower(column) LIKE lower(<other>) || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.istartswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.istartswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.istartswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        lower(somecolumn) LIKE lower(:param) || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.istartswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.istartswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.istartswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.istartswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") 메서드

    `like` 연산자를 구현합니다.

    열 컨텍스트에서 다음 표현식을 만듭니다.

    ```sql
    a LIKE other
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.like("%foobar%"))
    ```

    **매개변수:**
      - **other** – 비교할 표현식입니다
      - **escape** –

        선택적 이스케이프 문자로, `ESCAPE` 키워드를 렌더링합니다. 예를 들면 다음과 같습니다:

        ```python
        somecolumn.like("foo/%bar", escape="/")
        ```

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)local_attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘로컬’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)match(*other: Any*, *kwargs: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match") 메서드

    데이터베이스별 ‘match’ 연산자를 구현합니다.

    [`ColumnOperators.match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match")는 백엔드가 제공하는 MATCH와 비슷한 함수나 연산자로 해석되려고 시도합니다. 예는 다음과 같습니다.

    - PostgreSQL - `x @@ plainto_tsquery(y)`를 렌더링합니다

      > 버전 2.0에서 변경: 이제 PostgreSQL에서는 `to_tsquery()` 대신 `plainto_tsquery()`를 사용합니다. 다른 형식과의 호환성은 [전문 검색](../../dialects/postgresql.md#postgresql-match)를 참고하세요.
    - MySQL - `MATCH (x) AGAINST (y IN BOOLEAN MODE)`를 렌더링합니다

      더 보기

      [`match`](../../dialects/mysql.md#sqlalchemy.dialects.mysql.match "sqlalchemy.dialects.mysql.match") - 추가 기능이 있는 MySQL 전용 구성 요소.
    - Oracle Database - `CONTAINS(x, y)`를 렌더링합니다
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “MATCH”로 내보냅니다. 이는 예를 들어 SQLite와 호환됩니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)not_ilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_ilike "sqlalchemy.sql.expression.ColumnOperators.not_ilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)not_in(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_in()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)not_like(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.not_like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_like "sqlalchemy.sql.expression.ColumnOperators.not_like") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)notilike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike") 메서드

    `NOT ILIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")에 부정을 사용하는 것, 즉 `~x.ilike(y)`와 동등합니다.

    버전 1.4에서 변경: `not_ilike()` 연산자는 이전 릴리스의 `notilike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.ilike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)notin_(*other: Any*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notin_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notin_ "sqlalchemy.sql.expression.ColumnOperators.notin_") 메서드

    `NOT IN` 연산자를 구현합니다.

    이는 [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")에 부정을 사용하는 것, 즉 `~x.in_(y)`와 동등합니다.

    `other`가 빈 시퀀스이면 컴파일러는 “empty not in” 표현식을 만듭니다. 이는 모든 경우에 참이 되도록 기본적으로 표현식 “1 = 1”을 사용합니다. [`create_engine.empty_in_strategy`](../../core/engines.md#sqlalchemy.create_engine.params.empty_in_strategy "sqlalchemy.create_engine")를 사용하여 이 동작을 변경할 수 있습니다.

    버전 1.4에서 변경: `not_in()` 연산자는 이전 릴리스의 `notin_()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.in_()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)notlike(*other: Any*, *escape: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.notlike()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike") 메서드

    `NOT LIKE` 연산자를 구현합니다.

    이는 [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")에 부정을 사용하는 것, 즉 `~x.like(y)`와 동등합니다.

    버전 1.4에서 변경: `not_like()` 연산자는 이전 릴리스의 `notlike()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

    더 보기

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)nulls_first() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_first()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)nulls_last() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nulls_last()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)nullsfirst() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullsfirst()` 메서드

    부모 객체에 대한 [`nulls_first()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_first "sqlalchemy.sql.expression.nulls_first") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_first()` 연산자는 이전 릴리스의 `nullsfirst()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)nullslast() → OrderingOperators**
    *상속 원본*: `OrderingOperators`의 `OrderingOperators.nullslast()` 메서드

    부모 객체에 대한 [`nulls_last()`](../../core/sqlelement.md#sqlalchemy.sql.expression.nulls_last "sqlalchemy.sql.expression.nulls_last") 절을 만듭니다.

    버전 1.4에서 변경: `nulls_last()` 연산자는 이전 릴리스의 `nullslast()`에서 이름이 바뀌었습니다. 이전 이름은 하위 호환성을 위해 계속 사용할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)op(*opstring: str, precedence: int = 0, is_comparison: bool = False, return_type: Optional[Union[Type[TypeEngine[Any]], TypeEngine[Any]]] = None, python_impl: Optional[Callable[..., Any]] = None, operator_class: OperatorClass = <OperatorClass.BASE: 2>, visit_name: Optional[str] = None*) → Callable[[Any], [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")]**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드

    제네릭 연산자 함수를 만듭니다.

    e.g.:

    ```python
    somecolumn.op("*")(5)
    ```

    다음을 만듭니다:

    ```python
    somecolumn * 5
    ```

    이 함수를 사용하여 비트 연산자를 명시적으로 나타낼 수도 있습니다. 예를 들면 다음과 같습니다:

    ```python
    somecolumn.op("&")(0xFF)
    ```

    이는 `somecolumn`의 값에 대한 비트 AND입니다.

    **매개변수:**
      - **opstring** – 이 요소와 생성된 함수에 전달된 표현식 사이에 중위 연산자로 출력될 문자열입니다.
      - **precedence** –

        SQL 표현식에서 데이터베이스가 연산자에 적용할 것으로 예상되는 우선순위입니다. 이 정수 값은 SQL 컴파일러가 특정 연산 둘레에 명시적 괄호를 언제 렌더링해야 하는지 알기 위한 힌트 역할을 합니다. 낮은 숫자를 지정하면 우선순위가 더 높은 다른 연산자에 적용될 때 표현식이 괄호로 묶입니다. 기본값 `0`은 쉼표(`,`) 연산자와 `AS` 연산자를 제외한 모든 연산자보다 낮습니다. 값 100은 모든 연산자보다 높거나 같고, -100은 모든 연산자보다 낮거나 같습니다.

        더 보기

        [op()를 사용하여 사용자 정의 연산자를 생성하고 있는데 괄호가 올바르게 나오지 않습니다](../../faq/sqlexpressions.md#faq-sql-expression-op-parenthesis) - SQLAlchemy SQL 컴파일러가 괄호를 렌더링하는 방식에 대한 자세한 설명
      - **is_comparison** –

        레거시입니다. True이면 연산자를 “비교” 연산자, 즉 `==`, `>` 등처럼 불리언 참/거짓 값으로 평가되는 연산자로 간주합니다. 이 플래그는 사용자 정의 조인 조건에서 연산자를 사용할 때 ORM 관계가 그 연산자가 비교 연산자임을 확인할 수 있도록 제공됩니다.

        `is_comparison` 매개변수의 사용은 [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op") 메서드를 사용하는 것으로 대체되었습니다. 더 간결한 이 연산자는 이 매개변수를 자동으로 설정할 뿐 아니라, 반환되는 객체가 “불리언” 데이터 타입, 즉 `BinaryExpression[bool]`을 표현하므로 올바른 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 지원도 제공합니다.
      - **return_type** – 이 연산자가 만드는 표현식의 반환 타입을 해당 타입으로 강제할 [`TypeEngine`](../../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스나 객체입니다. 기본적으로 [`Operators.op.is_comparison`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op")을 지정하는 연산자는 [`Boolean`](../../core/type_basics.md#sqlalchemy.types.Boolean "sqlalchemy.types.Boolean")으로 해석되며, 지정하지 않는 연산자는 왼쪽 피연산자와 같은 타입이 됩니다.
      - **python_impl** –

        이 연산자가 데이터베이스 서버에서 실행될 때 작동하는 것과 같은 방식으로 두 Python 값을 평가할 수 있는 선택적 Python 함수입니다. ORM 하이브리드 어트리뷰트를 위한 것과 같은 Python 안에서의 SQL 표현식 평가 함수, 그리고 여러 행의 업데이트나 삭제 후에 세션의 객체를 일치시키는 데 사용하는 ORM “평가기”에 유용합니다.

        e.g.:

        ```python
        >>> expr = column("x").op("+", python_impl=lambda a, b: a + b)("y")
        ```

        위 표현식의 연산자는 좌우의 비 SQL 객체에도 작동합니다:

        ```python
        >>> expr.operator(5, 10)
        15
        ```

        버전 2.0에 추가.
      - **operator_class** –

        생성되는 [`custom_op`](../../core/sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")에 적용될 선택적 [`OperatorClass`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")로, 이 연산자에 적합한 데이터 타입에 관한 힌트를 제공합니다. 기본값은 모든 데이터 타입에 적합한 [`OperatorClass.BASE`](../../core/sqlelement.md#sqlalchemy.sql.expression.OperatorClass.BASE "sqlalchemy.sql.expression.OperatorClass.BASE")입니다.

        버전 2.1에 추가.

    더 보기

    [`Operators.bool_op()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.bool_op "sqlalchemy.sql.expression.Operators.bool_op")

    [연산자 재정의하기와 새로 만들기](../../core/custom_types.md#types-operators)

    [조인 조건에서 사용자 정의 연산자 사용하기](../join_conditions.md#relationship-custom-operator)

    **매개변수:**
      **visit_name** –

      [`Dialect`](../../core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가, 구체적으로는 [`SQLCompiler`](../../core/internals.md#sqlalchemy.sql.compiler.SQLCompiler "sqlalchemy.sql.compiler.SQLCompiler") 구현을 사용하여 구현할 수 있는 일련의 메서드를 나타내는 문자열 이름입니다. 명명 체계는 `visit_<visit_name>_op_[binary|unary]`입니다. 예를 들어 visit 이름 `hstore`를 사용하면, 이 연산자를 사용하는 이항 표현식은 대상 방언의 컴파일러 클래스에서 `visit_hstore_op_binary()` 메서드를 찾으려고 시도하며, 이 메서드는 전체 이항 표현식에 대한 컴파일 문자열을 제공할 수 있습니다.

      버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.elements.ColumnElement")[Any]**
    인수에 대해 연산합니다.

    이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

    서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

    ```python
    class MyComparator(ColumnOperators):
        def operate(self, op, other, **kwargs):
            return op(func.lower(self), func.lower(other), **kwargs)
    ```

    **매개변수:**
      - **op** – 연산자 콜러블입니다.
      - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
      - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)regexp_match(*pattern: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match") 메서드

    데이터베이스별 ‘regexp match’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(table.c.some_column).where(
        table.c.some_column.regexp_match("^(b|c)")
    )
    ```

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")는 백엔드가 제공하는 REGEXP와 비슷한 함수나 연산자로 해석되려고 시도하지만, 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    예는 다음과 같습니다.

    - PostgreSQL - `x ~ y`를, 부정되면 `x !~ y`를 렌더링합니다.
    - Oracle Database - `REGEXP_LIKE(x, y)`를 렌더링합니다
    - SQLite - SQLite의 `REGEXP` 자리 표시자 연산자를 사용하며 Python 내장 `re.match()`를 호출합니다.
    - 다른 백엔드는 특별한 구현을 제공할 수 있습니다.
    - 특별한 구현이 없는 백엔드는 연산자를 “REGEXP” 또는 “NOT REGEXP”로 내보냅니다. 이는 예를 들어 SQLite 및 MySQL과 호환됩니다.

    정규 표현식 지원은 현재 Oracle Database, PostgreSQL, MySQL, MariaDB에 대해 구현되어 있습니다. SQLite에서는 부분적으로 지원됩니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다. PostgreSQL에서 대소문자 무시 플래그 ‘i’를 사용하면 대소문자를 무시하는 정규 표현식 일치 연산자 `~*`나 `!~*`가 사용됩니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)regexp_replace(*pattern: Any*, *replacement: Any*, *flags: str | None = None*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace") 메서드

    데이터베이스별 ‘regexp replace’ 연산자를 구현합니다.

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(
        table.c.some_column.regexp_replace("b(..)", "XY", flags="g")
    )
    ```

    [`ColumnOperators.regexp_replace()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace")는 백엔드가 제공하는 REGEXP_REPLACE와 비슷한 함수로 해석되려고 시도하며, 보통 함수 `REGEXP_REPLACE()`를 내보냅니다. 그러나 사용할 수 있는 구체적인 정규 표현식 구문과 플래그는 **백엔드에 독립적이지 않습니다**.

    정규 표현식 교체 지원은 현재 Oracle Database, PostgreSQL, MySQL 8 이상, MariaDB에 대해 구현되어 있습니다. 서드파티 방언의 지원은 다를 수 있습니다.

    **매개변수:**
      - **pattern** – 정규 표현식 패턴 문자열 또는 열 절입니다.
      - **pattern** – 교체 문자열 또는 열 절입니다.
      - **flags** – 적용할 정규 표현식 문자열 플래그로, 일반 Python 문자열로만 전달합니다. 이 플래그는 백엔드별로 다릅니다. PostgreSQL과 MariaDB 같은 일부 백엔드에서는 플래그를 패턴의 일부로 지정할 수도 있습니다.

    버전 1.4에 추가.

    버전 1.4.48,에서 변경: 2.0.18 구현 오류로 인해 “flags” 매개변수는 이전에 일반 Python 문자열뿐 아니라 열 표현식 같은 SQL 표현식 객체도 받았다는 점에 유의하세요. 이 구현은 캐싱과 올바르게 작동하지 않아 제거되었습니다. 이 플래그는 SQL 표현식 안에서 리터럴 인라인 값으로 렌더링되므로 “flags” 매개변수에는 문자열만 전달해야 합니다.

    더 보기

    [`ColumnOperators.regexp_match()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match")

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)remote_attr**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.remote_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.remote_attr") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 참조하는 ‘원격’ 클래스 어트리뷰트입니다.

    더 보기

    [`AssociationProxyInstance.attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.attr")

    [`AssociationProxyInstance.local_attr`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr "sqlalchemy.ext.associationproxy.AssociationProxyInstance.local_attr")

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [Operators](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.operators.Operators")**
    *상속 원본*: [`Operators`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators")의 [`Operators.reverse_operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.reverse_operate "sqlalchemy.sql.expression.Operators.reverse_operate") 메서드

    인수에 대해 역방향으로 연산합니다.

    사용법은 [`operate()`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.operate "sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.operate")와 같습니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)scalar**
    *상속 원본*: [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")의 [`AssociationProxyInstance.scalar`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance.scalar "sqlalchemy.ext.associationproxy.AssociationProxyInstance.scalar") 어트리뷰트

    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 로컬 쪽에서 스칼라 관계를 프록시하면 `True`를 반환합니다.

  ***method* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)startswith(*other: Any*, *escape: str | None = None*, *autoescape: bool = False*) → [ColumnOperators](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")**
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.startswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith") 메서드

    `startswith` 연산자를 구현합니다.

    문자열 값의 시작 부분과 일치하는지 검사하는 LIKE 표현식을 만듭니다.

    ```sql
    column LIKE <other> || '%'
    ```

    예를 들면 다음과 같습니다:

    ```python
    stmt = select(sometable).where(sometable.c.column.startswith("foobar"))
    ```

    연산자가 `LIKE`를 사용하므로 <other> 표현식 안에 있는 와일드카드 문자 `"%"`와 `"_"`도 와일드카드처럼 동작합니다. 리터럴 문자열 값의 경우 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 `True`로 설정하면 문자열 값 안에 나타나는 이 문자들을 이스케이프하여, 와일드카드 문자가 아니라 그 자체로 일치하게 할 수 있습니다. 또는 [`ColumnOperators.startswith.escape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.escape "sqlalchemy.sql.expression.ColumnOperators.startswith") 매개변수로 주어진 문자를 이스케이프 문자로 설정할 수 있으며, 이는 대상 표현식이 리터럴 문자열이 아닐 때 유용할 수 있습니다.

    **매개변수:**
      - **other** – 비교할 표현식입니다. 보통 일반 문자열 값이지만 임의의 SQL 표현식일 수도 있습니다. LIKE 와일드카드 문자 `%`와 `_`는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith") 플래그를 True로 설정하지 않는 한 기본적으로 이스케이프되지 않습니다.
      - **autoescape** –

        불리언입니다. True이면 LIKE 표현식 안에 이스케이프 문자를 설정한 다음, 비교 값 안에 있는 모든 `"%"`, `"_"`, 그리고 이스케이프 문자 자체에 적용합니다. 비교 값은 SQL 표현식이 아니라 리터럴 문자열이라고 가정합니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo%bar", autoescape=True)
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '/'
        ```

        `:param`의 값이 `"foo/%bar"`인 상태로 렌더링됩니다.
      - **escape** –

        지정하면 `ESCAPE` 키워드와 함께 렌더링되어 해당 문자를 이스케이프 문자로 설정하는 문자입니다. 그런 다음 이 문자를 `%`와 `_` 앞에 두어 이들이 와일드카드 문자가 아니라 그 자체로 동작하게 할 수 있습니다.

        다음과 같은 표현식은:

        ```python
        somecolumn.startswith("foo/%bar", escape="^")
        ```

        다음과 같이 렌더링됩니다.

        ```sql
        somecolumn LIKE :param || '%' ESCAPE '^'
        ```

        이 매개변수는 [`ColumnOperators.startswith.autoescape`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith.params.autoescape "sqlalchemy.sql.expression.ColumnOperators.startswith")와 함께 사용할 수도 있습니다:

        ```python
        somecolumn.startswith("foo%bar^bat", escape="^", autoescape=True)
        ```

        위에서 주어진 리터럴 매개변수는 데이터베이스에 전달되기 전에 `"foo^%bar^^bat"`로 변환됩니다.

    더 보기

    [`ColumnOperators.endswith()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith")

    [`ColumnOperators.contains()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains")

    [`ColumnOperators.like()`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like")

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)target_class*: Type[Any]***
    이 [`AssociationProxyInstance`](#sqlalchemy.ext.associationproxy.AssociationProxyInstance "sqlalchemy.ext.associationproxy.AssociationProxyInstance")가 처리하는 중간 클래스입니다.

    가로챈 추가/설정/할당 이벤트는 이 클래스의 새 인스턴스를 생성합니다.

  ***attribute* [`sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance.`](#sqlalchemy.ext.associationproxy.ColumnAssociationProxyInstance)timetuple*: Literal[None]* *= None***
    *상속 원본*: [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")의 [`ColumnOperators.timetuple`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.timetuple "sqlalchemy.sql.expression.ColumnOperators.timetuple") 어트리뷰트

    datetime 객체를 좌변(LHS)에서 비교할 수 있게 하는 임시방편입니다.

***class* sqlalchemy.ext.associationproxy.AssociationProxyExtensionType**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrExtensionType`](../internals.md#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")

  | Member Name | 설명 |
  | --- | --- |
  | [ASSOCIATION_PROXY](#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType.ASSOCIATION_PROXY) | [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 타입의 [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")을 나타내는 심볼입니다. |

  ***attribute* [`sqlalchemy.ext.associationproxy.AssociationProxyExtensionType.`](#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType)ASSOCIATION_PROXY *= 'ASSOCIATION_PROXY'***
    [`AssociationProxy`](#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy") 타입의 [`InspectionAttr`](../internals.md#sqlalchemy.orm.InspectionAttr "sqlalchemy.orm.InspectionAttr")을 나타내는 심볼입니다.

    [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type") 어트리뷰트에 할당됩니다.
