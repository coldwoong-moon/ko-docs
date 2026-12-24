<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/collection_api.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 컬렉션 사용자 정의와 API 세부 사항

[`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 함수는 두 클래스 간의 연결을 정의합니다. 연결이 일대다 관계나 다대다 관계를 정의하면, 객체가 로드되고 조작될 때 Python 컬렉션으로 표현됩니다. 이 섹션에서는 컬렉션 구성과 기법에 관한 추가 정보를 제공합니다.

## 컬렉션 접근 사용자 정의하기

일대다 관계나 다대다 관계를 매핑하면 부모 인스턴스의 어트리뷰트를 통해 접근할 수 있는 값의 컬렉션이 만들어집니다. 이를 위한 두 가지 일반적인 컬렉션 타입은 `list`와 `set`이며, [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")를 사용하는 [Declarative](declarative_styles.md#orm-declarative-styles-toplevel) 매핑에서는 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 컨테이너 안에 컬렉션 타입을 사용하여 설정합니다. 아래 `Parent.children` 컬렉션에서는 `list`를 사용합니다:

```python
from sqlalchemy import ForeignKey

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Parent(Base):
    __tablename__ = "parent"

    parent_id: Mapped[int] = mapped_column(primary_key=True)

    # use a list
    children: Mapped[list["Child"]] = relationship()

class Child(Base):
    __tablename__ = "child"

    child_id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent.id"))
```

또는 `set`의 경우를 같은 `Parent.children` 컬렉션으로 보이면 다음과 같습니다:

```python
from sqlalchemy import ForeignKey

from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Parent(Base):
    __tablename__ = "parent"

    parent_id: Mapped[int] = mapped_column(primary_key=True)

    # use a set
    children: Mapped[set["Child"]] = relationship()

class Child(Base):
    __tablename__ = "child"

    child_id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("parent.id"))
```

[명령형 매핑](mapping_styles.md#orm-imperative-mapping)이나 타입이 지정되지 않은 Python 코드를 사용할 때처럼 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션 없이 매핑을 사용할 때와 몇 가지 특수한 경우에는, [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship") 매개변수를 사용하여 [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")의 컬렉션 클래스를 항상 직접 지정할 수 있습니다:

```python
# non-annotated mapping

class Parent(Base):
    __tablename__ = "parent"

    parent_id = mapped_column(Integer, primary_key=True)

    children = relationship("Child", collection_class=set)

class Child(Base):
    __tablename__ = "child"

    child_id = mapped_column(Integer, primary_key=True)
    parent_id = mapped_column(ForeignKey("parent.id"))
```

[`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship")나 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")가 없으면 기본 컬렉션 타입은 `list`입니다.

내장 타입인 `list`와 `set` 외에 두 종류의 딕셔너리도 지원하며, 이는 아래의 [딕셔너리 컬렉션](#orm-dictionary-collection)에서 설명합니다. 몇 가지 추가 구성 단계를 거치면 임의의 가변 시퀀스 타입도 대상 컬렉션으로 설정할 수 있습니다. 이는 [사용자 정의 컬렉션 구현](#orm-custom-collection) 섹션에서 설명합니다.

### 딕셔너리 컬렉션

딕셔너리를 컬렉션으로 사용할 때는 약간의 추가 세부 사항이 필요합니다. 객체는 항상 데이터베이스에서 리스트로 로드되므로, 딕셔너리를 올바르게 채우려면 키 생성 전략을 사용할 수 있어야 하기 때문입니다. [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict") 함수는 간단한 딕셔너리 컬렉션을 만드는 단연 가장 일반적인 방법입니다. 이 함수는 매핑된 클래스의 특정 어트리뷰트를 키로 적용하는 딕셔너리 클래스를 만듭니다. 아래에서는 `Note.keyword` 어트리뷰트를 키로 하는 `Note` 항목의 딕셔너리를 담은 `Item` 클래스를 매핑합니다. [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")를 사용할 때 [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 어노테이션은 다음 예제와 같이 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")나 단순한 일반 `dict`로 타입을 지정할 수 있습니다. 그러나 이 경우 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")에 적절한 매개변수를 줄 수 있도록 [`relationship.collection_class`](relationship_api.md#sqlalchemy.orm.relationship.params.collection_class "sqlalchemy.orm.relationship") 매개변수가 필요합니다:

```python
from typing import Dict
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy.orm import attribute_keyed_dict
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)

    notes: Mapped[Dict[str, "Note"]] = relationship(
        collection_class=attribute_keyed_dict("keyword"),
        cascade="all, delete-orphan",
    )

class Note(Base):
    __tablename__ = "note"

    id: Mapped[int] = mapped_column(primary_key=True)
    item_id: Mapped[int] = mapped_column(ForeignKey("item.id"))
    keyword: Mapped[str]
    text: Mapped[Optional[str]]

    def __init__(self, keyword: str, text: str):
        self.keyword = keyword
        self.text = text
```

그러면 `Item.notes`는 딕셔너리가 됩니다:

```python
>>> item = Item()
>>> item.notes["a"] = Note("a", "atext")
>>> item.notes
{'a': <__main__.Note object at 0x2eaaf0>}
```

[`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")는 각 `Note`의 `.keyword` 어트리뷰트가 딕셔너리의 키와 일치하도록 보장합니다. 예를 들어 `Item.notes`에 할당할 때 제공하는 딕셔너리 키는 실제 `Note` 객체의 키와 일치해야 합니다:

```python
item = Item()
item.notes = {
    "a": Note("a", "atext"),
    "b": Note("b", "btext"),
}
```

[`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")가 키로 사용하는 어트리뷰트는 전혀 매핑되어 있을 필요가 없습니다! 일반 Python `@property`를 사용하면 객체에 관한 사실상 모든 세부 사항이나 그 조합을 키로 사용할 수 있습니다. 아래에서는 키를 `Note.keyword`와 `Note.text` 필드의 처음 열 글자로 이루어진 튜플로 설정합니다:

```python
class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)

    notes: Mapped[Dict[str, "Note"]] = relationship(
        collection_class=attribute_keyed_dict("note_key"),
        back_populates="item",
        cascade="all, delete-orphan",
    )

class Note(Base):
    __tablename__ = "note"

    id: Mapped[int] = mapped_column(primary_key=True)
    item_id: Mapped[int] = mapped_column(ForeignKey("item.id"))
    keyword: Mapped[str]
    text: Mapped[str]

    item: Mapped["Item"] = relationship(back_populates="notes")

    @property
    def note_key(self):
        return (self.keyword, self.text[0:10])

    def __init__(self, keyword: str, text: str):
        self.keyword = keyword
        self.text = text
```

위에서는 양방향 [`relationship.back_populates`](relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship") 구성을 가진 `Note.item` 관계를 추가했습니다. 이 역방향 관계에 할당하면 `Note`가 `Item.notes` 딕셔너리에 추가되고 키가 자동으로 생성됩니다:

```python
>>> item = Item()
>>> n1 = Note("a", "atext")
>>> n1.item = item
>>> item.notes
{('a', 'atext'): <__main__.Note object at 0x2eaaf0>}
```

다른 내장 딕셔너리 타입으로는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 직접 받는다는 점을 제외하면 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")와 거의 같은 [`column_keyed_dict()`](#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict")와:

```python
from sqlalchemy.orm import column_keyed_dict

class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)

    notes: Mapped[Dict[str, "Note"]] = relationship(
        collection_class=column_keyed_dict(Note.__table__.c.keyword),
        cascade="all, delete-orphan",
    )
```

임의의 콜러블 함수를 전달받는 `mapped_collection()`이 있습니다. 보통은 앞서 언급한 대로 `@property`와 함께 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")를 사용하는 것이 더 쉽다는 점에 유의하세요:

```python
from sqlalchemy.orm import mapped_collection

class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)

    notes: Mapped[Dict[str, "Note"]] = relationship(
        collection_class=mapped_collection(lambda note: note.text[0:10]),
        cascade="all, delete-orphan",
    )
```

딕셔너리 매핑은 간소화된 딕셔너리 뷰를 만들기 위해 “연관 프록시” 확장과 결합하는 경우가 많습니다. 예제는 [딕셔너리 기반 컬렉션에 프록시하기](extensions/associationproxy.md#proxying-dictionaries)와 [복합 연관 프록시](extensions/associationproxy.md#composite-association-proxy)를 참고하세요.

#### 딕셔너리 컬렉션의 키 변경과 역방향 채우기 다루기

[`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")를 사용할 때 딕셔너리의 “키”는 대상 객체의 어트리뷰트에서 가져옵니다. **이 키의 변경은 추적되지 않습니다**. 즉 처음 사용할 때 키가 할당되어 있어야 하며, 키가 변경되어도 컬렉션은 변경되지 않습니다. 이것이 문제가 될 수 있는 전형적인 예는 어트리뷰트로 매핑된 컬렉션을 채우기 위해 backref에 의존하는 경우입니다. 다음과 같은 코드가 있다고 합시다:

```python
class A(Base):
    __tablename__ = "a"

    id: Mapped[int] = mapped_column(primary_key=True)

    bs: Mapped[Dict[str, "B"]] = relationship(
        collection_class=attribute_keyed_dict("data"),
        back_populates="a",
    )

class B(Base):
    __tablename__ = "b"

    id: Mapped[int] = mapped_column(primary_key=True)
    a_id: Mapped[int] = mapped_column(ForeignKey("a.id"))
    data: Mapped[str]

    a: Mapped["A"] = relationship(back_populates="bs")
```

위에서 특정 `A()`를 참조하는 `B()`를 생성하면 back populates가 `B()`를 `A.bs` 컬렉션에 추가합니다. 그러나 `B.data`의 값이 아직 설정되지 않았으면 키는 `None`이 됩니다:

```python
>>> a1 = A()
>>> b1 = B(a=a1)
>>> a1.bs
{None: <test3.B object at 0x7f7b1023ef70>}
```

나중에 `b1.data`를 설정해도 컬렉션이 업데이트되지 않습니다:

```python
>>> b1.data = "the key"
>>> a1.bs
{None: <test3.B object at 0x7f7b1023ef70>}
```

이는 생성자에서 `B()`를 설정하려고 할 때도 볼 수 있습니다. 인수의 순서에 따라 결과가 달라집니다:

```python
>>> B(a=a1, data="the key")
<test3.B object at 0x7f7b10114280>
>>> a1.bs
{None: <test3.B object at 0x7f7b10114280>}
```

다음과 비교하세요:

```python
>>> B(data="the key", a=a1)
<test3.B object at 0x7f7b10114340>
>>> a1.bs
{'the key': <test3.B object at 0x7f7b10114340>}
```

이런 방식으로 backref를 사용하는 경우 `__init__` 메서드를 사용하여 어트리뷰트가 올바른 순서로 채워지도록 하세요.

다음과 같은 이벤트 핸들러를 사용하여 컬렉션의 변경을 추적할 수도 있습니다:

```python
from sqlalchemy import event
from sqlalchemy.orm import attributes

@event.listens_for(B.data, "set")
def set_item(obj, value, previous, initiator):
    if obj.a is not None:
        previous = None if previous == attributes.NO_VALUE else previous
        obj.a.bs[value] = obj
        obj.a.bs.pop(previous)
```

## 사용자 정의 컬렉션 구현

컬렉션에 직접 만든 타입을 사용할 수도 있습니다. 간단한 경우에는 `list`나 `set`을 상속하여 사용자 정의 동작을 추가하기만 하면 됩니다. 다른 경우에는 컬렉션이 작동하는 방식에 관한 더 자세한 내용을 SQLAlchemy에 알려 주기 위해 특별한 데코레이터가 필요합니다.

사용자 정의 컬렉션 구현이 필요한가요?

대부분의 경우 전혀 필요하지 않습니다! “사용자 정의” 컬렉션의 가장 일반적인 사용 사례는, 문자열이 클래스 인스턴스가 되는 것처럼 들어오는 값의 유효성을 검사하거나 새 형식으로 마샬링하는 컬렉션, 또는 한 걸음 더 나아가 데이터를 내부적으로 어떤 방식으로 표현하고 외부에는 다른 형식으로 그 데이터의 “뷰”를 제시하는 컬렉션입니다.

첫 번째 사용 사례의 경우, 유효성 검사와 간단한 마샬링을 위해 모든 경우에 들어오는 값을 가로채는 단연 가장 간단한 방법은 [`validates()`](mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터입니다. 예제는 [간단한 검증기](mapped_attributes.md#simple-validators)를 참고하세요.

두 번째 사용 사례의 경우 [연관 프록시](extensions/associationproxy.md#associationproxy-toplevel) 확장은, 대상 객체에 있는 어떤 어트리뷰트의 관점에서 컬렉션의 읽기/쓰기 “뷰”를 제공하는, 잘 테스트되고 널리 사용되는 시스템입니다. 대상 어트리뷰트는 사실상 무엇이든 반환하는 `@property`일 수 있으므로, 함수 몇 개만으로 컬렉션의 다양한 “대안적” 뷰를 만들 수 있습니다. 이 방식은 기반이 되는 매핑된 컬렉션에 영향을 주지 않으며, 메서드별로 컬렉션 동작을 세심하게 맞출 필요가 없습니다.

사용자 정의 컬렉션은 접근 연산이나 변경 연산 시 컬렉션 외부에서 달리 모델링할 수 없는 특별한 동작이 컬렉션에 필요할 때 유용합니다. 물론 위의 두 방식과 결합할 수 있습니다.

SQLAlchemy의 컬렉션은 투명하게 *계측*됩니다. 계측이란 컬렉션의 일반적인 연산이 추적되어 플러시 시점에 변경 사항이 데이터베이스에 기록됨을 뜻합니다. 또한 컬렉션 연산은 어떤 이차 작업이 일어나야 함을 나타내는 *이벤트*를 발생시킬 수 있습니다. 이차 작업의 예로는 자식 항목을 부모의 [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.session.Session")에 저장하는 것(즉 `save-update` 캐스케이드)과 양방향 관계(즉 [`backref()`](relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref"))의 상태를 동기화하는 것이 있습니다.

컬렉션 패키지는 리스트, 집합, 딕셔너리의 기본 인터페이스를 이해하며 이런 내장 타입과 그 서브클래스에 계측을 자동으로 적용합니다. 기본 컬렉션 인터페이스를 구현하는, object에서 파생된 타입은 덕 타이핑을 통해 감지되고 계측됩니다.

```python+sql
class ListLike:
    def __init__(self):
        self.data = []

    def append(self, item):
        self.data.append(item)

    def remove(self, item):
        self.data.remove(item)

    def extend(self, items):
        self.data.extend(items)

    def __iter__(self):
        return iter(self.data)

    def foo(self):
        return "foo"
```

`append`, `remove`, `extend`는 알려진 `list`의 멤버이므로 자동으로 계측됩니다. `__iter__`는 변경 메서드가 아니므로 계측되지 않으며, `foo`도 계측되지 않습니다.

물론 덕 타이핑(즉 추측)은 아주 견고하지는 않으므로, `__emulates__` 클래스 어트리뷰트를 제공하여 구현하는 인터페이스를 명시할 수 있습니다:

```python
class SetLike:
    __emulates__ = set

    def __init__(self):
        self.data = set()

    def append(self, item):
        self.data.add(item)

    def remove(self, item):
        self.data.remove(item)

    def __iter__(self):
        return iter(self.data)
```

이 클래스는 `append` 메서드가 있으므로 Python `list`와 비슷해 보이지만(즉 “리스트와 유사”), `__emulates__` 어트리뷰트가 이를 `set`으로 취급하도록 강제합니다. `remove`는 집합 인터페이스의 일부로 알려져 있으므로 계측됩니다.

그러나 이 클래스는 아직 제대로 작동하지 않습니다. SQLAlchemy에서 사용하도록 맞추려면 약간의 연결 코드가 필요합니다. ORM은 컬렉션의 멤버를 추가하고, 제거하고, 반복하는 데 어떤 메서드를 사용해야 하는지 알아야 합니다. `list`나 `set` 같은 타입을 사용할 때는 적절한 메서드가 잘 알려져 있으며 존재하면 자동으로 사용됩니다. 그러나 대략적으로만 `set`을 닮은 위 클래스는 기대되는 `add` 메서드를 제공하지 않으므로, `add` 메서드를 대신할 메서드를 ORM에 알려야 합니다. 이 경우 `@collection.appender` 데코레이터를 사용하며, 이는 다음 섹션에서 보입니다.

### 데코레이터로 사용자 정의 컬렉션에 표시하기

데코레이터를 사용하여 ORM이 컬렉션을 관리하는 데 필요한 개별 메서드를 표시할 수 있습니다. 클래스가 컨테이너 타입의 일반 인터페이스를 완전히 충족하지 않거나, 작업을 수행하는 데 다른 메서드를 사용하고 싶을 때 사용하세요.

```python
from sqlalchemy.orm.collections import collection

class SetLike:
    __emulates__ = set

    def __init__(self):
        self.data = set()

    @collection.appender
    def append(self, item):
        self.data.add(item)

    def remove(self, item):
        self.data.remove(item)

    def __iter__(self):
        return iter(self.data)
```

예제를 완성하는 데 필요한 것은 이것이 전부입니다. SQLAlchemy는 `append` 메서드를 통해 인스턴스를 추가합니다. `remove`와 `__iter__`는 집합의 기본 메서드이며 제거와 반복에 사용됩니다. 기본 메서드도 변경할 수 있습니다.

```python+sql
from sqlalchemy.orm.collections import collection

class MyList(list):
    @collection.remover
    def zark(self, item):
        # do something special...
        ...

    @collection.iterator
    def hey_use_this_instead_for_iteration(self): ...
```

“리스트와 유사”하거나 “집합과 유사”해야 한다는 요구 사항은 전혀 없습니다. 추가, 제거, 반복 인터페이스가 SQLAlchemy에서 사용하도록 표시되어 있기만 하면 컬렉션 클래스는 어떤 형태든 될 수 있습니다. 추가 메서드와 제거 메서드는 매핑된 엔티티를 단일 인수로 하여 호출되며, 이터레이터 메서드는 인수 없이 호출되고 이터레이터를 반환해야 합니다.

### 사용자 정의 딕셔너리 기반 컬렉션

[`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 클래스는 사용자 정의 타입의 기본 클래스로 사용하거나, 다른 클래스에 `dict` 컬렉션 지원을 빠르게 추가하는 믹스인으로 사용할 수 있습니다. 키 생성 함수를 사용하여 `__setitem__`과 `__delitem__`에 위임합니다.

```python+sql
from sqlalchemy.orm.collections import KeyFuncDict

class MyNodeMap(KeyFuncDict):
    """Holds 'Node' objects, keyed by the 'name' attribute."""

    def __init__(self, *args, **kw):
        super().__init__(keyfunc=lambda node: node.name)
        dict.__init__(self, *args, **kw)
```

[`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")의 서브클래스를 만들 때, 사용자가 정의한 버전의 `__setitem__()`이나 `__delitem__()`이 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")의 같은 메서드를 호출**하는 경우** [`collection.internally_instrumented()`](#sqlalchemy.orm.collections.collection.internally_instrumented "sqlalchemy.orm.collections.collection.internally_instrumented")로 장식해야 합니다. [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")의 메서드는 이미 계측되어 있기 때문입니다. 이미 계측된 호출 안에서 이들을 호출하면 이벤트가 반복적으로 또는 부적절하게 발생하여 드물게 내부 상태가 손상될 수 있습니다:

```python
from sqlalchemy.orm.collections import KeyFuncDict, collection

class MyKeyFuncDict(KeyFuncDict):
    """Use @internally_instrumented when your methods
    call down to already-instrumented methods.

    """

    @collection.internally_instrumented
    def __setitem__(self, key, value, _sa_initiator=None):
        # do something with key, value
        super(MyKeyFuncDict, self).__setitem__(key, value, _sa_initiator)

    @collection.internally_instrumented
    def __delitem__(self, key, _sa_initiator=None):
        # do something with key
        super(MyKeyFuncDict, self).__delitem__(key, _sa_initiator)
```

ORM은 리스트와 집합처럼 `dict` 인터페이스를 이해하며, `dict`의 서브클래스를 만들거나 덕 타이핑된 클래스에서 딕셔너리와 유사한 컬렉션 동작을 제공하기로 하면 모든 “딕셔너리와 유사한” 메서드를 자동으로 계측합니다. 그러나 추가 메서드와 제거 메서드는 장식해야 합니다. 기본 딕셔너리 인터페이스에는 SQLAlchemy가 기본으로 사용할 수 있는 호환되는 메서드가 없기 때문입니다. 달리 장식하지 않으면 반복은 `values()`를 통해 이루어집니다.

### 계측과 사용자 정의 타입

많은 사용자 정의 타입과 기존 라이브러리 클래스는 별다른 작업 없이 그대로 엔티티 컬렉션 타입으로 사용할 수 있습니다. 그러나 계측 과정은 메서드 주위에 데코레이터를 자동으로 추가하여 타입을 수정한다는 점에 유의하는 것이 중요합니다.

이 장식은 가볍고 관계 밖에서는 아무 일도 하지 않지만, 다른 곳에서 트리거되면 불필요한 오버헤드를 더합니다. 라이브러리 클래스를 컬렉션으로 사용할 때는 “사소한 서브클래스” 요령을 사용하여 장식을 관계에서의 사용으로만 제한하는 것이 좋은 관행일 수 있습니다. 예를 들면 다음과 같습니다.

```python+sql
class MyAwesomeList(some.great.library.AwesomeList):
    pass

# ... relationship(..., collection_class=MyAwesomeList)
```

ORM은 내장 타입에 이 방식을 사용하여, `list`, `set` 또는 `dict`를 직접 사용하면 조용히 사소한 서브클래스로 대체합니다.

## 컬렉션 API

| 객체 이름 | 설명 |
| --- | --- |
| [attribute_keyed_dict](#sqlalchemy.orm.attribute_keyed_dict)(attr_name, *, [ignore_unpopulated_attribute]) | 어트리뷰트 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [attribute_mapped_collection](#sqlalchemy.orm.attribute_mapped_collection) | 어트리뷰트 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [column_keyed_dict](#sqlalchemy.orm.column_keyed_dict)(mapping_spec, *, [ignore_unpopulated_attribute]) | 열 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [column_mapped_collection](#sqlalchemy.orm.column_mapped_collection) | 열 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [keyfunc_mapping](#sqlalchemy.orm.keyfunc_mapping)(keyfunc, *, [ignore_unpopulated_attribute]) | 임의의 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [KeyFuncDict](#sqlalchemy.orm.KeyFuncDict) | ORM으로 매핑된 딕셔너리 클래스의 기본 클래스입니다. |
| [mapped_collection](#sqlalchemy.orm.mapped_collection) | 임의의 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다. |
| [MappedCollection](#sqlalchemy.orm.MappedCollection) | ORM으로 매핑된 딕셔너리 클래스의 기본 클래스입니다. |

***function* sqlalchemy.orm.attribute_keyed_dict(*attr_name: str*, *, *ignore_unpopulated_attribute: bool = False*) → Type[[KeyFuncDict](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.mapped_collection.KeyFuncDict")[Any, Any]]**
  어트리뷰트 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`attribute_mapped_collection`](#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection")의 이름을 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")로 변경했습니다.

  딕셔너리에 추가될 ORM 매핑 인스턴스의 특정 이름 있는 어트리뷰트 값을 바탕으로 새 딕셔너리 키를 만드는 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  대상 어트리뷰트의 값은 객체가 딕셔너리 컬렉션에 추가되는 시점에 할당되어 있어야 합니다. 또한 키 어트리뷰트의 변경은 **추적되지 않습니다**. 즉 딕셔너리의 키는 대상 객체 자체의 키 값과 자동으로 동기화되지 않습니다. 자세한 내용은 [딕셔너리 컬렉션의 키 변경과 역방향 채우기 다루기](#key-collections-mutations)를 참고하세요.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **attr_name** – 매핑된 클래스에 있는 ORM 매핑 어트리뷰트의 문자열 이름입니다. 특정 인스턴스에서 이 어트리뷰트의 값이 그 인스턴스에 대한 새 딕셔너리 항목의 키로 사용됩니다.
    - **ignore_unpopulated_attribute** –

      True이고 객체의 대상 어트리뷰트가 전혀 채워지지 않았으면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 어트리뷰트가 어떤 값으로도 채워진 적이 없다고 판단되면 기본적으로 오류가 발생합니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`attribute_keyed_dict.ignore_unpopulated_attribute`](#sqlalchemy.orm.attribute_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.attribute_keyed_dict") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

***function* sqlalchemy.orm.column_keyed_dict(*mapping_spec: Type[_KT] | Callable[[_KT], _VT]*, *, *ignore_unpopulated_attribute: bool = False*) → Type[[KeyFuncDict](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.mapped_collection.KeyFuncDict")[_KT, _KT]]**
  열 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`column_mapped_collection`](#sqlalchemy.orm.column_mapped_collection "sqlalchemy.orm.column_mapped_collection")의 이름을 `column_keyed_dict`로 변경했습니다.

  딕셔너리에 추가될 ORM 매핑 인스턴스의 특정 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 매핑 어트리뷰트 값을 바탕으로 새 딕셔너리 키를 만드는 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  대상 어트리뷰트의 값은 객체가 딕셔너리 컬렉션에 추가되는 시점에 할당되어 있어야 합니다. 또한 키 어트리뷰트의 변경은 **추적되지 않습니다**. 즉 딕셔너리의 키는 대상 객체 자체의 키 값과 자동으로 동기화되지 않습니다. 자세한 내용은 [딕셔너리 컬렉션의 키 변경과 역방향 채우기 다루기](#key-collections-mutations)를 참고하세요.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **mapping_spec** – 대상 매퍼가 매핑된 클래스의 특정 어트리뷰트에 매핑했을 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체입니다. 특정 인스턴스에서 이 어트리뷰트의 값이 그 인스턴스에 대한 새 딕셔너리 항목의 키로 사용됩니다.
    - **ignore_unpopulated_attribute** –

      True이고 주어진 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 나타내는 객체의 매핑된 대상 어트리뷰트가 전혀 채워지지 않았으면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 어트리뷰트가 어떤 값으로도 채워진 적이 없다고 판단되면 기본적으로 오류가 발생합니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`column_keyed_dict.ignore_unpopulated_attribute`](#sqlalchemy.orm.column_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.column_keyed_dict") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

***function* sqlalchemy.orm.keyfunc_mapping(*keyfunc: Callable[[Any], Any]*, *, *ignore_unpopulated_attribute: bool = False*) → Type[[KeyFuncDict](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.mapped_collection.KeyFuncDict")[_KT, Any]]**
  임의의 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`mapped_collection`](#sqlalchemy.orm.mapped_collection "sqlalchemy.orm.mapped_collection")의 이름을 [`keyfunc_mapping()`](#sqlalchemy.orm.keyfunc_mapping "sqlalchemy.orm.keyfunc_mapping")으로 변경했습니다.

  엔티티를 받아 키 값을 반환하는 콜러블인 keyfunc에서 생성된 키 생성 함수를 가진 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  주어진 keyfunc는 대상 객체가 컬렉션에 추가되는 시점에 한 번만 호출됩니다. 함수가 반환하는 유효 값의 변경은 추적되지 않습니다.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **keyfunc** – ORM 매핑 인스턴스가 전달되며, 딕셔너리에서 사용할 새 키를 생성해야 하는 콜러블입니다. 반환된 값이 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")이면 오류가 발생합니다.
    - **ignore_unpopulated_attribute** –

      True이고 콜러블이 특정 인스턴스에 대해 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")를 반환하면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 콜러블이 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")를 반환하면 기본적으로 오류가 발생합니다. ORM 어트리뷰트 컨텍스트에서 이 값은 어떤 값으로도 채워진 적이 없는 어트리뷰트를 나타냅니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`mapped_collection.ignore_unpopulated_attribute`](#sqlalchemy.orm.mapped_collection.params.ignore_unpopulated_attribute "sqlalchemy.orm.mapped_collection") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

**sqlalchemy.orm.attribute_mapped_collection *= <function attribute_keyed_dict>***
  어트리뷰트 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`attribute_mapped_collection`](#sqlalchemy.orm.attribute_mapped_collection "sqlalchemy.orm.attribute_mapped_collection")의 이름을 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")로 변경했습니다.

  딕셔너리에 추가될 ORM 매핑 인스턴스의 특정 이름 있는 어트리뷰트 값을 바탕으로 새 딕셔너리 키를 만드는 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  대상 어트리뷰트의 값은 객체가 딕셔너리 컬렉션에 추가되는 시점에 할당되어 있어야 합니다. 또한 키 어트리뷰트의 변경은 **추적되지 않습니다**. 즉 딕셔너리의 키는 대상 객체 자체의 키 값과 자동으로 동기화되지 않습니다. 자세한 내용은 [딕셔너리 컬렉션의 키 변경과 역방향 채우기 다루기](#key-collections-mutations)를 참고하세요.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **attr_name** – 매핑된 클래스에 있는 ORM 매핑 어트리뷰트의 문자열 이름입니다. 특정 인스턴스에서 이 어트리뷰트의 값이 그 인스턴스에 대한 새 딕셔너리 항목의 키로 사용됩니다.
    - **ignore_unpopulated_attribute** –

      True이고 객체의 대상 어트리뷰트가 전혀 채워지지 않았으면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 어트리뷰트가 어떤 값으로도 채워진 적이 없다고 판단되면 기본적으로 오류가 발생합니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`attribute_keyed_dict.ignore_unpopulated_attribute`](#sqlalchemy.orm.attribute_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.attribute_keyed_dict") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

**sqlalchemy.orm.column_mapped_collection *= <function column_keyed_dict>***
  열 기반 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`column_mapped_collection`](#sqlalchemy.orm.column_mapped_collection "sqlalchemy.orm.column_mapped_collection")의 이름을 `column_keyed_dict`로 변경했습니다.

  딕셔너리에 추가될 ORM 매핑 인스턴스의 특정 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 매핑 어트리뷰트 값을 바탕으로 새 딕셔너리 키를 만드는 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  대상 어트리뷰트의 값은 객체가 딕셔너리 컬렉션에 추가되는 시점에 할당되어 있어야 합니다. 또한 키 어트리뷰트의 변경은 **추적되지 않습니다**. 즉 딕셔너리의 키는 대상 객체 자체의 키 값과 자동으로 동기화되지 않습니다. 자세한 내용은 [딕셔너리 컬렉션의 키 변경과 역방향 채우기 다루기](#key-collections-mutations)를 참고하세요.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **mapping_spec** – 대상 매퍼가 매핑된 클래스의 특정 어트리뷰트에 매핑했을 것으로 예상되는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체입니다. 특정 인스턴스에서 이 어트리뷰트의 값이 그 인스턴스에 대한 새 딕셔너리 항목의 키로 사용됩니다.
    - **ignore_unpopulated_attribute** –

      True이고 주어진 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 나타내는 객체의 매핑된 대상 어트리뷰트가 전혀 채워지지 않았으면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 어트리뷰트가 어떤 값으로도 채워진 적이 없다고 판단되면 기본적으로 오류가 발생합니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`column_keyed_dict.ignore_unpopulated_attribute`](#sqlalchemy.orm.column_keyed_dict.params.ignore_unpopulated_attribute "sqlalchemy.orm.column_keyed_dict") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

**sqlalchemy.orm.mapped_collection *= <function keyfunc_mapping>***
  임의의 키를 사용하는 딕셔너리 기반 컬렉션 타입입니다.

  버전 2.0에서 변경: [`mapped_collection`](#sqlalchemy.orm.mapped_collection "sqlalchemy.orm.mapped_collection")의 이름을 [`keyfunc_mapping()`](#sqlalchemy.orm.keyfunc_mapping "sqlalchemy.orm.keyfunc_mapping")으로 변경했습니다.

  엔티티를 받아 키 값을 반환하는 콜러블인 keyfunc에서 생성된 키 생성 함수를 가진 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict") 팩토리를 반환합니다.

  참고

  주어진 keyfunc는 대상 객체가 컬렉션에 추가되는 시점에 한 번만 호출됩니다. 함수가 반환하는 유효 값의 변경은 추적되지 않습니다.

  더 보기

  [딕셔너리 컬렉션](#orm-dictionary-collection) - 사용에 관한 배경 설명

  **매개변수:**
    - **keyfunc** – ORM 매핑 인스턴스가 전달되며, 딕셔너리에서 사용할 새 키를 생성해야 하는 콜러블입니다. 반환된 값이 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")이면 오류가 발생합니다.
    - **ignore_unpopulated_attribute** –

      True이고 콜러블이 특정 인스턴스에 대해 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")를 반환하면 작업을 조용히 건너뜁니다. 기본적으로는 오류가 발생합니다.

      버전 2.0에 추가: 딕셔너리 키에 사용되는 콜러블이 [`LoaderCallableStatus.NO_VALUE`](internals.md#sqlalchemy.orm.LoaderCallableStatus.NO_VALUE "sqlalchemy.orm.LoaderCallableStatus.NO_VALUE")를 반환하면 기본적으로 오류가 발생합니다. ORM 어트리뷰트 컨텍스트에서 이 값은 어떤 값으로도 채워진 적이 없는 어트리뷰트를 나타냅니다. 대신 이 조건을 무시하고 추가 작업을 조용히 건너뛰어야 함을 나타내는 [`mapped_collection.ignore_unpopulated_attribute`](#sqlalchemy.orm.mapped_collection.params.ignore_unpopulated_attribute "sqlalchemy.orm.mapped_collection") 매개변수를 설정할 수 있습니다. 이는 임의의 키 값 `None`으로 딕셔너리에 값을 잘못 채우던 1.x 시리즈의 동작과 대조됩니다.

***class* sqlalchemy.orm.KeyFuncDict**
  *상속 원본*: `builtins.dict`, `typing.Generic`

  ORM으로 매핑된 딕셔너리 클래스의 기본 클래스입니다.

  SQLAlchemy ORM 컬렉션 클래스에 필요한 추가 메서드로 `dict` 타입을 확장합니다. [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")는 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict") 클래스 팩토리나 [`column_keyed_dict()`](#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict") 클래스 팩토리를 사용하는 것이 가장 직접적인 사용 방법입니다. [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")는 사용자 정의 딕셔너리 클래스의 기본 클래스로도 사용할 수 있습니다.

  버전 2.0에서 변경: `MappedCollection`의 이름을 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")로 변경했습니다.

  더 보기

  [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")

  [`column_keyed_dict()`](#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict")

  [딕셔너리 컬렉션](#orm-dictionary-collection)

  [사용자 정의 컬렉션 구현](#orm-custom-collection)

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.orm.KeyFuncDict.__init__)() | keyfunc가 제공하는 키를 사용하는 새 컬렉션을 생성합니다. |
  | [clear](#sqlalchemy.orm.KeyFuncDict.clear)() | 딕셔너리에서 모든 항목을 제거합니다. |
  | [pop](#sqlalchemy.orm.KeyFuncDict.pop)() | 키를 찾을 수 없으면 주어진 경우 기본값을 반환하고, 그렇지 않으면 KeyError를 발생시킵니다. |
  | [popitem](#sqlalchemy.orm.KeyFuncDict.popitem)() | (키, 값) 쌍을 제거하고 2-튜플로 반환합니다. |
  | [remove](#sqlalchemy.orm.KeyFuncDict.remove)() | 키를 얻기 위해 keyfunc를 참조하여 값으로 항목을 제거합니다. |
  | [set](#sqlalchemy.orm.KeyFuncDict.set)() | 키를 얻기 위해 keyfunc를 참조하여 값으로 항목을 추가합니다. |
  | [setdefault](#sqlalchemy.orm.KeyFuncDict.setdefault)() | 키가 딕셔너리에 없으면 default 값으로 키를 삽입합니다. |
  | [update](#sqlalchemy.orm.KeyFuncDict.update)() | E가 있고 .keys() 메서드가 있으면 다음을 수행합니다: for k in E.keys(): D[k] = E[k] E가 있고 .keys() 메서드가 없으면 다음을 수행합니다: for k, v in E: D[k] = v 어느 경우든 이어서 다음을 수행합니다: for k in F: D[k] = F[k] |

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)__init__(*keyfunc: Callable[[Any], Any]*, dict_args: Any*, *ignore_unpopulated_attribute: bool = False*) → None**
    keyfunc가 제공하는 키를 사용하는 새 컬렉션을 생성합니다.

    keyfunc는 객체를 받아 딕셔너리 키로 사용할 객체를 반환하는 임의의 콜러블일 수 있습니다.

    keyfunc는 ORM이 값만으로 멤버를 추가해야 하거나(데이터베이스에서 인스턴스를 로드할 때 등) 멤버를 제거해야 할 때마다 호출됩니다. 딕셔너리 키에 관한 일반적인 주의 사항이 적용됩니다. `keyfunc(object)`는 컬렉션의 수명 동안 같은 출력을 반환해야 합니다. 가변 프로퍼티를 바탕으로 키를 만들면 접근할 수 없는 인스턴스가 컬렉션에서 “유실”될 수 있습니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)clear()**
    딕셔너리에서 모든 항목을 제거합니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)pop(*k*[, *d*]) → v, remove specified key and return the corresponding value.**
    키를 찾을 수 없으면 주어진 경우 기본값을 반환하고, 그렇지 않으면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)popitem()**
    (키, 값) 쌍을 제거하고 2-튜플로 반환합니다.

    쌍은 LIFO(후입선출) 순서로 반환됩니다. 딕셔너리가 비어 있으면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)remove(*value: _KT*, *_sa_initiator: [AttributeEventToken](internals.md#sqlalchemy.orm.AttributeEventToken "sqlalchemy.orm.AttributeEventToken") | Literal[None, False] = None*) → None**
    키를 얻기 위해 keyfunc를 참조하여 값으로 항목을 제거합니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)set(*value: _KT*, *_sa_initiator: [AttributeEventToken](internals.md#sqlalchemy.orm.AttributeEventToken "sqlalchemy.orm.AttributeEventToken") | Literal[None, False] = None*) → None**
    키를 얻기 위해 keyfunc를 참조하여 값으로 항목을 추가합니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)setdefault(*key*, *default=None*)**
    키가 딕셔너리에 없으면 default 값으로 키를 삽입합니다.

    키가 딕셔너리에 있으면 키의 값을 반환하고, 그렇지 않으면 default를 반환합니다.

  ***method* [`sqlalchemy.orm.KeyFuncDict.`](#sqlalchemy.orm.KeyFuncDict)update([*E*, ]*F*) → None.  Update D from mapping/iterable E and F.**
    E가 있고 .keys() 메서드가 있으면 다음을 수행합니다: for k in E.keys(): D[k] = E[k] E가 있고 .keys() 메서드가 없으면 다음을 수행합니다: for k, v in E: D[k] = v 어느 경우든 이어서 다음을 수행합니다: for k in F: D[k] = F[k]

**sqlalchemy.orm.MappedCollection *= <class 'sqlalchemy.orm.mapped_collection.KeyFuncDict'>***
  ORM으로 매핑된 딕셔너리 클래스의 기본 클래스입니다.

  SQLAlchemy ORM 컬렉션 클래스에 필요한 추가 메서드로 `dict` 타입을 확장합니다. [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")는 [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict") 클래스 팩토리나 [`column_keyed_dict()`](#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict") 클래스 팩토리를 사용하는 것이 가장 직접적인 사용 방법입니다. [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")는 사용자 정의 딕셔너리 클래스의 기본 클래스로도 사용할 수 있습니다.

  버전 2.0에서 변경: `MappedCollection`의 이름을 [`KeyFuncDict`](#sqlalchemy.orm.KeyFuncDict "sqlalchemy.orm.KeyFuncDict")로 변경했습니다.

  더 보기

  [`attribute_keyed_dict()`](#sqlalchemy.orm.attribute_keyed_dict "sqlalchemy.orm.attribute_keyed_dict")

  [`column_keyed_dict()`](#sqlalchemy.orm.column_keyed_dict "sqlalchemy.orm.column_keyed_dict")

  [딕셔너리 컬렉션](#orm-dictionary-collection)

  [사용자 정의 컬렉션 구현](#orm-custom-collection)

## 컬렉션 내부

| 객체 이름 | 설명 |
| --- | --- |
| [bulk_replace](#sqlalchemy.orm.collections.bulk_replace)(values, existing_adapter, new_adapter[, initiator]) | 이전의 같은 멤버십을 바탕으로 이벤트를 발생시키면서 새 컬렉션을 로드합니다. |
| [collection](#sqlalchemy.orm.collections.collection) | 엔티티 컬렉션 클래스를 위한 데코레이터입니다. |
| [collection_adapter](#sqlalchemy.orm.collections.collection_adapter) | 피연산자에서 주어진 어트리뷰트를 가져오는 콜러블 객체를 반환합니다. f = attrgetter(‘name’) 이후 호출 f(r)은 r.name을 반환합니다. g = attrgetter(‘name’, ‘date’) 이후 호출 g(r)은 (r.name, r.date)를 반환합니다. h = attrgetter(‘name.first’, ‘name.last’) 이후 호출 h(r)은 (r.name.first, r.name.last)를 반환합니다. |
| [CollectionAdapter](#sqlalchemy.orm.collections.CollectionAdapter) | ORM과 임의의 Python 컬렉션을 연결합니다. |
| [InstrumentedDict](#sqlalchemy.orm.collections.InstrumentedDict) | 내장 dict의 계측된 버전입니다. |
| [InstrumentedList](#sqlalchemy.orm.collections.InstrumentedList) | 내장 list의 계측된 버전입니다. |
| [InstrumentedSet](#sqlalchemy.orm.collections.InstrumentedSet) | 내장 set의 계측된 버전입니다. |

***function* sqlalchemy.orm.collections.bulk_replace(*values*, *existing_adapter*, *new_adapter*, *initiator=None*)**
  이전의 같은 멤버십을 바탕으로 이벤트를 발생시키면서 새 컬렉션을 로드합니다.

  `values`에 있는 인스턴스를 `new_adapter`에 추가합니다. `existing_adapter`에 없는 모든 인스턴스에 대해 이벤트가 발생합니다. `existing_adapter`에 있지만 `values`에 없는 모든 인스턴스에 대해서는 제거 이벤트가 발생합니다.

  **매개변수:**
    - **values** – 컬렉션 멤버 인스턴스의 이터러블입니다
    - **existing_adapter** – 교체될 인스턴스의 [`CollectionAdapter`](#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")입니다
    - **new_adapter** – `values`로 로드할 빈 [`CollectionAdapter`](#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")입니다

***class* sqlalchemy.orm.collections.collection**
  엔티티 컬렉션 클래스를 위한 데코레이터입니다.

  데코레이터는 표시와 가로채기 레시피라는 두 그룹으로 나뉩니다.

  표시 데코레이터(appender, remover, iterator, internally_instrumented)는 메서드의 목적을 나타내며 인수를 받지 않습니다. 괄호 없이 작성합니다:

  ```python
  @collection.appender
  def append(self, append): ...
  ```

  레시피 데코레이터는 인수를 받지 않는 것을 포함하여 모두 괄호가 필요합니다:

  ```python
  @collection.adds("entity")
  def insert(self, position, entity): ...

  @collection.removes_return()
  def popitem(self): ...
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [adds](#sqlalchemy.orm.collections.collection.adds)() | 메서드를 컬렉션에 엔티티를 추가하는 것으로 표시합니다. |
  | [appender](#sqlalchemy.orm.collections.collection.appender)() | 메서드를 컬렉션 추가 메서드로 표시합니다. |
  | [internally_instrumented](#sqlalchemy.orm.collections.collection.internally_instrumented)() | 메서드를 계측된 것으로 표시합니다. |
  | [iterator](#sqlalchemy.orm.collections.collection.iterator)() | 메서드를 컬렉션 제거 메서드로 표시합니다. |
  | [remover](#sqlalchemy.orm.collections.collection.remover)() | 메서드를 컬렉션 제거 메서드로 표시합니다. |
  | [removes](#sqlalchemy.orm.collections.collection.removes)() | 메서드를 컬렉션에서 엔티티를 제거하는 것으로 표시합니다. |
  | [removes_return](#sqlalchemy.orm.collections.collection.removes_return)() | 메서드를 컬렉션에서 엔티티를 제거하는 것으로 표시합니다. |
  | [replaces](#sqlalchemy.orm.collections.collection.replaces)() | 메서드를 컬렉션에서 엔티티를 교체하는 것으로 표시합니다. |

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* adds(*arg: int*) → Callable[[_FN], _FN]**
    메서드를 컬렉션에 엔티티를 추가하는 것으로 표시합니다.

    메서드에 “컬렉션에 추가” 처리를 더합니다. 데코레이터 인수는 메서드의 어떤 인수가 SQLAlchemy와 관련된 값을 담는지 나타냅니다. 인수는 위치(즉 정수)나 이름으로 지정할 수 있습니다:

    ```python
    @collection.adds(1)
    def push(self, item): ...

    @collection.adds("entity")
    def do_stuff(self, thing, entity=None): ...
    ```

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* appender(*fn*)**
    메서드를 컬렉션 추가 메서드로 표시합니다.

    추가 메서드는 추가할 값이라는 위치 인수 하나로 호출됩니다. 이미 장식되어 있지 않으면 메서드는 자동으로 ‘adds(1)’로 장식됩니다:

    ```python
    @collection.appender
    def add(self, append): ...

    # or, equivalently
    @collection.appender
    @collection.adds(1)
    def add(self, append): ...

    # for mapping type, an 'append' may kick out a previous value
    # that occupies that slot.  consider d['a'] = 'foo'- any previous
    # value in d['a'] is discarded.
    @collection.appender
    @collection.replaces(1)
    def add(self, entity):
        key = some_key_func(entity)
        previous = None
        if key in self:
            previous = self[key]
        self[key] = entity
        return previous
    ```

    추가할 값이 컬렉션에 허용되지 않으면 예외를 발생시킬 수 있습니다. 데이터베이스 쿼리로 매핑되는 각 객체에 대해 추가 메서드가 호출된다는 점을 기억해야 합니다. 데이터베이스에 컬렉션의 의미 체계를 위반하는 행이 있으면 컬렉션을 통한 접근이 작동하지 않으므로, 문제를 해결하기 위해 창의적인 방법을 찾아야 합니다.

    추가 메서드가 내부적으로 계측되는 경우 키워드 인수 ‘_sa_initiator’도 받아야 하며, 이것이 컬렉션 이벤트로 전파되도록 해야 합니다.

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* internally_instrumented(*fn*)**
    메서드를 계측된 것으로 표시합니다.

    이 표시는 메서드에 어떤 장식도 적용되지 않게 합니다. 기본 SQLAlchemy 인터페이스 메서드 중 하나에서 `collection_adapter()`에 대한 호출을 직접 조율하는 경우나, 자동 ABC 메서드 장식이 구현을 감싸지 않게 하려는 경우에 사용하세요:

    ```python
    # normally an 'extend' method on a list-like class would be
    # automatically intercepted and re-implemented in terms of
    # SQLAlchemy events and append().  your implementation will
    # never be called, unless:
    @collection.internally_instrumented
    def extend(self, items): ...
    ```

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* iterator(*fn*)**
    메서드를 컬렉션 제거 메서드로 표시합니다.

    이터레이터 메서드는 인수 없이 호출됩니다. 모든 컬렉션 멤버에 대한 이터레이터를 반환할 것으로 기대됩니다:

    ```python
    @collection.iterator
    def __iter__(self): ...
    ```

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* remover(*fn*)**
    메서드를 컬렉션 제거 메서드로 표시합니다.

    제거 메서드는 제거할 값이라는 위치 인수 하나로 호출됩니다. 이미 장식되어 있지 않으면 메서드는 자동으로 [`removes_return()`](#sqlalchemy.orm.collections.collection.removes_return "sqlalchemy.orm.collections.collection.removes_return")으로 장식됩니다:

    ```python
    @collection.remover
    def zap(self, entity): ...

    # or, equivalently
    @collection.remover
    @collection.removes_return()
    def zap(self): ...
    ```

    제거할 값이 컬렉션에 없으면 예외를 발생시키거나 None을 반환하여 오류를 무시할 수 있습니다.

    제거 메서드가 내부적으로 계측되는 경우 키워드 인수 ‘_sa_initiator’도 받아야 하며, 이것이 컬렉션 이벤트로 전파되도록 해야 합니다.

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* removes(*arg*)**
    메서드를 컬렉션에서 엔티티를 제거하는 것으로 표시합니다.

    메서드에 “컬렉션에서 제거” 처리를 더합니다. 데코레이터 인수는 메서드의 어떤 인수가 제거할 SQLAlchemy 관련 값을 담는지 나타냅니다. 인수는 위치(즉 정수)나 이름으로 지정할 수 있습니다:

    ```python
    @collection.removes(1)
    def zap(self, item): ...
    ```

    제거할 값을 호출 시점에 알 수 없는 메서드에는 collection.removes_return을 사용하세요.

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* removes_return()**
    메서드를 컬렉션에서 엔티티를 제거하는 것으로 표시합니다.

    메서드에 “컬렉션에서 제거” 처리를 더합니다. 메서드의 반환 값이 있으면 이를 제거할 값으로 간주합니다. 메서드 인수는 검사하지 않습니다:

    ```python
    @collection.removes_return()
    def pop(self): ...
    ```

    제거할 값을 호출 시점에 알 수 있는 메서드에는 collection.remove를 사용하세요.

  ***method* [`sqlalchemy.orm.collections.collection.`](#sqlalchemy.orm.collections.collection)*static* replaces(*arg*)**
    메서드를 컬렉션에서 엔티티를 교체하는 것으로 표시합니다.

    메서드에 “컬렉션에 추가” 처리와 “컬렉션에서 제거” 처리를 더합니다. 데코레이터 인수는 메서드의 어떤 인수가 추가할 SQLAlchemy 관련 값을 담는지 나타내며, 반환 값이 있으면 제거할 값으로 간주합니다.

    인수는 위치(즉 정수)나 이름으로 지정할 수 있습니다:

    ```python
    @collection.replaces(2)
    def __setitem__(self, index, item): ...
    ```

**sqlalchemy.orm.collections.collection_adapter *= operator.attrgetter('_sa_adapter')***
  피연산자에서 주어진 어트리뷰트를 가져오는 콜러블 객체를 반환합니다. f = attrgetter(‘name’) 이후 호출 f(r)은 r.name을 반환합니다. g = attrgetter(‘name’, ‘date’) 이후 호출 g(r)은 (r.name, r.date)를 반환합니다. h = attrgetter(‘name.first’, ‘name.last’) 이후 호출 h(r)은 (r.name.first, r.name.last)를 반환합니다.

***class* sqlalchemy.orm.collections.CollectionAdapter**
  ORM과 임의의 Python 컬렉션을 연결합니다.

  기본 수준의 컬렉션 연산(추가, 제거, 반복)을 기반 Python 컬렉션에 프록시하고, 컬렉션에 들어오거나 나가는 엔티티에 대한 추가/제거 이벤트를 내보냅니다.

  ORM은 엔티티 컬렉션과의 상호 작용에 [`CollectionAdapter`](#sqlalchemy.orm.collections.CollectionAdapter "sqlalchemy.orm.collections.CollectionAdapter")만 사용합니다.

***class* sqlalchemy.orm.collections.InstrumentedDict**
  *상속 원본*: `builtins.dict`, `typing.Generic`

  내장 dict의 계측된 버전입니다.

***class* sqlalchemy.orm.collections.InstrumentedList**
  *상속 원본*: `builtins.list`, `typing.Generic`

  내장 list의 계측된 버전입니다.

***class* sqlalchemy.orm.collections.InstrumentedSet**
  *상속 원본*: `builtins.set`, `typing.Generic`

  내장 set의 계측된 버전입니다.
