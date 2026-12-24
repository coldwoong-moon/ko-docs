<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/mutable.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 변경 추적

스칼라 값의 제자리 변경을 추적하는 지원을 제공합니다. 이 변경은 소유하는 부모 객체의 ORM 변경 이벤트로 전파됩니다.

## 스칼라 열 값에 가변성 설정하기

“가변” 구조의 전형적인 예는 Python 딕셔너리입니다. [SQL 데이터 타입 객체](../../core/types.md#types-toplevel)에서 소개한 예제를 따라, 저장되기 전에 Python 딕셔너리를 JSON 문자열로 마샬링하는 사용자 정의 타입으로 시작합니다:

```python
from sqlalchemy.types import TypeDecorator, VARCHAR
import json

class JSONEncodedDict(TypeDecorator):
    "Represents an immutable structure as a json-encoded string."

    impl = VARCHAR

    def process_bind_param(self, value, dialect):
        if value is not None:
            value = json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            value = json.loads(value)
        return value
```

`json`은 예제 목적으로만 사용한 것입니다. [`sqlalchemy.ext.mutable`](#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장은 [`PickleType`](../../core/type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType"), [`ARRAY`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ARRAY "sqlalchemy.dialects.postgresql.ARRAY") 등을 포함하여 대상 Python 타입이 가변적일 수 있는 모든 타입과 함께 사용할 수 있습니다.

[`sqlalchemy.ext.mutable`](#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장을 사용하면 값 자체가 자신을 참조하는 모든 부모를 추적합니다. 아래에서는 [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable") 믹스인을 일반 Python 딕셔너리에 적용하는 [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 딕셔너리 객체의 간단한 버전을 보입니다:

```python
from sqlalchemy.ext.mutable import Mutable

class MutableDict(Mutable, dict):
    @classmethod
    def coerce(cls, key, value):
        "Convert plain dictionaries to MutableDict."

        if not isinstance(value, MutableDict):
            if isinstance(value, dict):
                return MutableDict(value)

            # this call will raise ValueError
            return Mutable.coerce(key, value)
        else:
            return value

    def __setitem__(self, key, value):
        "Detect dictionary set events and emit change events."

        dict.__setitem__(self, key, value)
        self.changed()

    def __delitem__(self, key):
        "Detect dictionary del events and emit change events."

        dict.__delitem__(self, key)
        self.changed()
```

위의 딕셔너리 클래스는 Python 내장 `dict`의 서브클래스를 만들어, 모든 변경 이벤트를 `__setitem__`으로 전달하는 dict 서브클래스를 만드는 방식을 취합니다. `UserDict.UserDict`나 `collections.MutableMapping`의 서브클래스를 만드는 것 같은 변형도 있습니다. 이 예제에서 중요한 부분은 데이터 구조에 제자리 변경이 일어날 때마다 [`Mutable.changed()`](#sqlalchemy.ext.mutable.Mutable.changed "sqlalchemy.ext.mutable.Mutable.changed") 메서드가 호출된다는 것입니다.

`json` 모듈이 반환하는 일반 딕셔너리처럼 `MutableDict`의 인스턴스가 아닌 모든 값을 적절한 타입으로 변환하는 데 사용할 [`Mutable.coerce()`](#sqlalchemy.ext.mutable.Mutable.coerce "sqlalchemy.ext.mutable.Mutable.coerce") 메서드도 재정의합니다. 이 메서드의 정의는 선택 사항입니다. 항상 `MutableDict`의 인스턴스를 반환하도록 `JSONEncodedDict`를 만들고, 추가로 모든 호출 코드가 `MutableDict`를 명시적으로 사용하도록 할 수도 있습니다. [`Mutable.coerce()`](#sqlalchemy.ext.mutable.Mutable.coerce "sqlalchemy.ext.mutable.Mutable.coerce")를 재정의하지 않으면, 부모 객체에 적용된 값 중 가변 타입의 인스턴스가 아닌 모든 값은 `ValueError`를 발생시킵니다.

새 `MutableDict` 타입은 열 메타데이터 안에서 타입과 연관시키는 데 사용할 수 있는 클래스 메서드 [`Mutable.as_mutable()`](#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")을 제공합니다. 이 메서드는 주어진 타입 객체나 클래스를 가져와, 이 타입의 향후 모든 매핑을 감지하고 매핑된 어트리뷰트에 이벤트 리스닝 계측을 적용하는 리스너를 연관시킵니다. 고전적 테이블 메타데이터에서는 다음과 같습니다:

```python
from sqlalchemy import Table, Column, Integer

my_data = Table(
    "my_data",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("data", MutableDict.as_mutable(JSONEncodedDict)),
)
```

위에서 [`Mutable.as_mutable()`](#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")은 `JSONEncodedDict`의 인스턴스를 반환하며(타입 객체가 이미 인스턴스가 아니었다면), 이 인스턴스는 이 타입에 매핑되는 모든 어트리뷰트를 가로챕니다. 아래에서는 `my_data` 테이블에 대한 간단한 매핑을 설정합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class MyDataClass(Base):
    __tablename__ = "my_data"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict[str, str]] = mapped_column(
        MutableDict.as_mutable(JSONEncodedDict)
    )
```

이제 `MyDataClass.data` 멤버는 값의 제자리 변경을 통지받습니다.

`MyDataClass.data` 멤버의 모든 제자리 변경은 부모 객체에서 어트리뷰트를 “더티”로 표시합니다:

```python
>>> from sqlalchemy.orm import Session

>>> sess = Session(some_engine)
>>> m1 = MyDataClass(data={"value1": "foo"})
>>> sess.add(m1)
>>> sess.commit()

>>> m1.data["value1"] = "bar"
>>> assert m1 in sess.dirty
True
```

[`Mutable.associate_with()`](#sqlalchemy.ext.mutable.Mutable.associate_with "sqlalchemy.ext.mutable.Mutable.associate_with")를 사용하면 `MutableDict`를 `JSONEncodedDict`의 향후 모든 인스턴스와 한 단계로 연관시킬 수 있습니다. 이는 개별적으로 선언할 필요 없이 모든 매핑에서 `MutableDict`의 모든 출현을 무조건 가로챈다는 점을 제외하면 [`Mutable.as_mutable()`](#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")과 비슷합니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

MutableDict.associate_with(JSONEncodedDict)

class Base(DeclarativeBase):
    pass

class MyDataClass(Base):
    __tablename__ = "my_data"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict[str, str]] = mapped_column(JSONEncodedDict)
```

### 피클링 지원하기

[`sqlalchemy.ext.mutable`](#module-sqlalchemy.ext.mutable "sqlalchemy.ext.mutable") 확장의 핵심은 값 객체에 `weakref.WeakKeyDictionary`를 두는 것에 의존합니다. 이 딕셔너리는 이 값과 연관된 어트리뷰트 이름을 부모 매핑 객체에 대응시켜 저장합니다. `WeakKeyDictionary` 객체는 약한 참조와 함수 콜백을 포함하므로 피클할 수 없습니다. 이 경우에는 좋은 일입니다. 이 딕셔너리를 피클할 수 있다면 부모의 컨텍스트 밖에서 단독으로 피클되는 값 객체의 피클 크기가 지나치게 커질 수 있기 때문입니다. 여기서 개발자의 책임은 피클 스트림에서 [`MutableBase._parents()`](#sqlalchemy.ext.mutable.MutableBase._parents "sqlalchemy.ext.mutable.MutableBase._parents") 컬렉션을 제외하는 `__getstate__` 메서드를 제공하는 것뿐입니다:

```python
class MyMutableType(Mutable):
    def __getstate__(self):
        d = self.__dict__.copy()
        d.pop("_parents", None)
        return d
```

딕셔너리 예제에서는 dict 자체의 내용을 반환해야 하며, __setstate__에서 이를 복원해야 합니다:

```python
class MutableDict(Mutable, dict):
    # ....

    def __getstate__(self):
        return dict(self)

    def __setstate__(self, state):
        self.update(state)
```

가변 값 객체가, 역시 피클의 일부인 하나 이상의 부모 객체에 연결된 상태로 피클되는 경우, 소유하는 부모 자체가 언피클될 때 [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable") 믹스인이 각 값 객체의 [`Mutable._parents`](#sqlalchemy.ext.mutable.Mutable._parents "sqlalchemy.ext.mutable.Mutable._parents") 컬렉션을 다시 설정합니다.

### 이벤트 받기

[`AttributeEvents.modified()`](../events.md#sqlalchemy.orm.AttributeEvents.modified "sqlalchemy.orm.AttributeEvents.modified") 이벤트 핸들러를 사용하면 가변 스칼라가 변경 이벤트를 내보낼 때 이벤트를 받을 수 있습니다. 이 이벤트 핸들러는 mutable 확장 안에서 [`flag_modified()`](../session_api.md#sqlalchemy.orm.attributes.flag_modified "sqlalchemy.orm.attributes.flag_modified") 함수가 호출될 때 호출됩니다:

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy import event

class Base(DeclarativeBase):
    pass

class MyDataClass(Base):
    __tablename__ = "my_data"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict[str, str]] = mapped_column(
        MutableDict.as_mutable(JSONEncodedDict)
    )

@event.listens_for(MyDataClass.data, "modified")
def modified_json(instance, initiator):
    print("json value modified:", instance.data)
```

## 복합 값에 가변성 설정하기

복합(composite)은 단일 스칼라 어트리뷰트에, 기반이 되는 매핑된 테이블의 하나 이상의 열로 “구성된” 정보를 나타내는 객체 값을 할당할 수 있게 하는 특별한 ORM 기능입니다. 일반적인 예는 기하학적 “점”이며 [복합 열 타입](../composites.md#mapper-composite)에서 소개합니다.

[`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")의 경우와 마찬가지로, 사용자 정의 복합 클래스는 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")를 믹스인으로 하여 서브클래스를 만들고, [`MutableComposite.changed()`](#sqlalchemy.ext.mutable.MutableComposite.changed "sqlalchemy.ext.mutable.MutableComposite.changed") 메서드를 통해 변경 이벤트를 감지하고 부모에 전달합니다. 복합 클래스의 경우 감지는 보통 특별한 Python 메서드 `__setattr__()`을 사용하여 이루어집니다. 아래 예제에서는 [복합 열 타입](../composites.md#mapper-composite)에서 소개한 `Point` 클래스를 확장하여, 기본 클래스에 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")를 포함하고 `__setattr__`을 통해 어트리뷰트 설정 이벤트를 [`MutableComposite.changed()`](#sqlalchemy.ext.mutable.MutableComposite.changed "sqlalchemy.ext.mutable.MutableComposite.changed") 메서드로 전달합니다:

```python
import dataclasses
from sqlalchemy.ext.mutable import MutableComposite

@dataclasses.dataclass
class Point(MutableComposite):
    x: int
    y: int

    def __setattr__(self, key, value):
        "Intercept set events"

        # set the attribute
        object.__setattr__(self, key, value)

        # alert all parents to the change
        self.changed()
```

[`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 클래스는 클래스 매핑 이벤트를 사용하여 `Point` 타입을 지정하는 [`composite()`](../composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite")의 모든 사용에 대해 리스너를 자동으로 설정합니다. 아래에서 `Point`가 `Vertex` 클래스에 매핑되면, `Point` 객체의 변경 이벤트를 `Vertex.start` 어트리뷰트와 `Vertex.end` 어트리뷰트 각각에 전달하는 리스너가 설정됩니다:

```python
from sqlalchemy.orm import DeclarativeBase, Mapped
from sqlalchemy.orm import composite, mapped_column

class Base(DeclarativeBase):
    pass

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    start: Mapped[Point] = composite(
        mapped_column("x1"), mapped_column("y1")
    )
    end: Mapped[Point] = composite(
        mapped_column("x2"), mapped_column("y2")
    )

    def __repr__(self):
        return f"Vertex(start={self.start}, end={self.end})"
```

`Vertex.start` 멤버나 `Vertex.end` 멤버의 모든 제자리 변경은 부모 객체에서 어트리뷰트를 “더티”로 표시합니다.

```python+sql
>>> from sqlalchemy.orm import Session
>>> sess = Session(engine)
>>> v1 = Vertex(start=Point(3, 4), end=Point(12, 15))
>>> sess.add(v1)
sql>>> sess.flush()
BEGIN (implicit)
INSERT INTO vertices (x1, y1, x2, y2) VALUES (?, ?, ?, ?)
[...] (3, 4, 12, 15)
>>> v1.end.x = 8
>>> assert v1 in sess.dirty
True
sql>>> sess.commit()
UPDATE vertices SET x2=? WHERE vertices.id = ?
[...] (8, 1)
COMMIT
```

### 가변 복합 값 강제 변환하기

[`MutableBase.coerce()`](#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드는 복합 타입에서도 지원됩니다. [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")의 경우 [`MutableBase.coerce()`](#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드는 로드 작업이 아니라 어트리뷰트 설정 작업에서만 호출됩니다. [`MutableBase.coerce()`](#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드를 재정의하는 것은 사용자 정의 복합 타입을 사용하는 모든 어트리뷰트에 [`validates()`](../mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 유효성 검사 루틴을 사용하는 것과 본질적으로 동등합니다:

```python
@dataclasses.dataclass
class Point(MutableComposite):
    # other Point methods
    # ...

    def coerce(cls, key, value):
        if isinstance(value, tuple):
            value = Point(*value)
        elif not isinstance(value, Point):
            raise ValueError("tuple or Point expected")
        return value
```

### 피클링 지원하기

[`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")의 경우와 마찬가지로 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 헬퍼 클래스는 [`MutableBase._parents()`](#sqlalchemy.ext.mutable.MutableBase._parents "sqlalchemy.ext.mutable.MutableBase._parents") 어트리뷰트를 통해 사용할 수 있는, 피클할 수 없는 `weakref.WeakKeyDictionary`를 사용합니다. `Point`나 그 소유 클래스 `Vertex`의 인스턴스를 피클해야 하면 적어도 `_parents` 딕셔너리를 포함하지 않는 `__getstate__`를 정의해야 합니다. 아래에서는 `Point` 클래스의 최소 형태를 묶는 `__getstate__`와 `__setstate__`를 모두 정의합니다:

```python
@dataclasses.dataclass
class Point(MutableComposite):
    # ...

    def __getstate__(self):
        return self.x, self.y

    def __setstate__(self, state):
        self.x, self.y = state
```

[`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")과 마찬가지로 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")는 부모의 객체 관계 상태의 피클링 과정을 보강하여 [`MutableBase._parents()`](#sqlalchemy.ext.mutable.MutableBase._parents "sqlalchemy.ext.mutable.MutableBase._parents") 컬렉션이 모든 `Point` 객체에 복원되게 합니다.

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [Mutable](#sqlalchemy.ext.mutable.Mutable) | 부모 객체로의 변경 이벤트의 투명한 전파를 정의하는 믹스인입니다. |
| [MutableBase](#sqlalchemy.ext.mutable.MutableBase) | [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")과 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")의 공통 기본 클래스입니다. |
| [MutableComposite](#sqlalchemy.ext.mutable.MutableComposite) | SQLAlchemy “복합” 객체의 변경 이벤트를 소유하는 하나 이상의 부모로 투명하게 전파하는 것을 정의하는 믹스인입니다. |
| [MutableDict](#sqlalchemy.ext.mutable.MutableDict) | [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 딕셔너리 타입입니다. |
| [MutableList](#sqlalchemy.ext.mutable.MutableList) | [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 리스트 타입입니다. |
| [MutableSet](#sqlalchemy.ext.mutable.MutableSet) | [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 집합 타입입니다. |

***class* sqlalchemy.ext.mutable.MutableBase**
  [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")과 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")의 공통 기본 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [_parents](#sqlalchemy.ext.mutable.MutableBase._parents) | 부모 객체의 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")->부모의 어트리뷰트 이름으로 된 딕셔너리입니다. |
  | [coerce](#sqlalchemy.ext.mutable.MutableBase.coerce)() | 값이 주어지면 대상 타입으로 강제 변환합니다. |

  ***attribute* [`sqlalchemy.ext.mutable.MutableBase.`](#sqlalchemy.ext.mutable.MutableBase)_parents**
    부모 객체의 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")->부모의 어트리뷰트 이름으로 된 딕셔너리입니다.

    이 어트리뷰트는 이른바 “메모이즈된” 프로퍼티입니다. 처음 접근할 때 새 `weakref.WeakKeyDictionary`로 자신을 초기화하고, 이후 접근에서는 같은 객체를 반환합니다.

    버전 1.4에서 변경: 이제 인스턴스 자체가 아니라 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")가 약한 딕셔너리의 키로 사용됩니다.

  ***classmethod* [`sqlalchemy.ext.mutable.MutableBase.`](#sqlalchemy.ext.mutable.MutableBase)coerce(*key: str*, *value: Any*) → Any | None**
    값이 주어지면 대상 타입으로 강제 변환합니다.

    사용자 정의 서브클래스가 재정의하여 들어오는 데이터를 특정 타입으로 강제 변환할 수 있습니다.

    기본적으로 `ValueError`를 발생시킵니다.

    이 메서드는 부모 클래스가 [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable") 타입인지 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입인지에 따라 다른 시나리오에서 호출됩니다. 전자의 경우 어트리뷰트 설정 작업과 ORM 로딩 작업 모두에서 호출됩니다. 후자의 경우 어트리뷰트 설정 작업에서만 호출되며, 로드 작업 중의 강제 변환은 [`composite()`](../composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소의 메커니즘이 처리합니다.

    **매개변수:**
      - **key** – 설정되는 ORM 매핑 어트리뷰트의 문자열 이름입니다.
      - **value** – 들어오는 값입니다.

    **반환:**
      메서드는 강제 변환된 값을 반환하거나, 강제 변환을 완료할 수 없으면 `ValueError`를 발생시켜야 합니다.

***class* sqlalchemy.ext.mutable.Mutable**
  *상속 원본*: [`sqlalchemy.ext.mutable.MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")

  부모 객체로의 변경 이벤트의 투명한 전파를 정의하는 믹스인입니다.

  사용 정보는 [스칼라 열 값에 가변성 설정하기](#mutable-scalars)의 예제를 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [_get_listen_keys](#sqlalchemy.ext.mutable.Mutable._get_listen_keys)() | 디스크립터 어트리뷰트가 주어지면 이 어트리뷰트의 상태 변경을 나타내는 어트리뷰트 키의 `set()`을 반환합니다. |
  | [_listen_on_attribute](#sqlalchemy.ext.mutable.Mutable._listen_on_attribute)() | 주어진 매핑된 디스크립터의 변경 리스너로 이 타입을 설정합니다. |
  | [_parents](#sqlalchemy.ext.mutable.Mutable._parents) | 부모 객체의 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")->부모의 어트리뷰트 이름으로 된 딕셔너리입니다. |
  | [as_mutable](#sqlalchemy.ext.mutable.Mutable.as_mutable)() | SQL 타입을 이 가변 Python 타입과 연관시킵니다. |
  | [associate_with](#sqlalchemy.ext.mutable.Mutable.associate_with)() | 이 래퍼를 주어진 타입의 향후 모든 매핑된 열과 연관시킵니다. |
  | [associate_with_attribute](#sqlalchemy.ext.mutable.Mutable.associate_with_attribute)() | 주어진 매핑된 디스크립터의 변경 리스너로 이 타입을 설정합니다. |
  | [changed](#sqlalchemy.ext.mutable.Mutable.changed)() | 서브클래스는 변경 이벤트가 일어날 때마다 이 메서드를 호출해야 합니다. |
  | [coerce](#sqlalchemy.ext.mutable.Mutable.coerce)() | 값이 주어지면 대상 타입으로 강제 변환합니다. |

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)_get_listen_keys(*attribute: [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.attributes.QueryableAttribute")[Any]*) → Set[str]**
    *상속 원본*: [`MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")의 `sqlalchemy.ext.mutable.MutableBase._get_listen_keys` 메서드

    디스크립터 어트리뷰트가 주어지면 이 어트리뷰트의 상태 변경을 나타내는 어트리뷰트 키의 `set()`을 반환합니다.

    이는 보통 단순히 `set([attribute.key])`이지만 추가 키를 제공하도록 재정의할 수 있습니다. 예를 들어 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite")는 복합 값을 구성하는 열과 연관된 어트리뷰트 키로 이 집합을 보강합니다.

    이 컬렉션은 새로 고쳐진 어트리뷰트 이름의 리스트를 전달하는 [`InstanceEvents.refresh()`](../events.md#sqlalchemy.orm.InstanceEvents.refresh "sqlalchemy.orm.InstanceEvents.refresh") 이벤트와 [`InstanceEvents.refresh_flush()`](../events.md#sqlalchemy.orm.InstanceEvents.refresh_flush "sqlalchemy.orm.InstanceEvents.refresh_flush") 이벤트를 가로챌 때 참조됩니다. 리스트를 이 집합과 비교하여 조치가 필요한지 결정합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)_listen_on_attribute(*attribute: [QueryableAttribute](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")[Any]*, *coerce: bool*, *parent_cls: _ExternalEntityType[Any]*) → None**
    *상속 원본*: [`MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")의 `sqlalchemy.ext.mutable.MutableBase._listen_on_attribute` 메서드

    주어진 매핑된 디스크립터의 변경 리스너로 이 타입을 설정합니다.

  ***attribute* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)_parents**
    *상속 원본*: [`MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")의 `sqlalchemy.ext.mutable.MutableBase._parents` 어트리뷰트

    부모 객체의 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")->부모의 어트리뷰트 이름으로 된 딕셔너리입니다.

    이 어트리뷰트는 이른바 “메모이즈된” 프로퍼티입니다. 처음 접근할 때 새 `weakref.WeakKeyDictionary`로 자신을 초기화하고, 이후 접근에서는 같은 객체를 반환합니다.

    버전 1.4에서 변경: 이제 인스턴스 자체가 아니라 [`InstanceState`](../internals.md#sqlalchemy.orm.InstanceState "sqlalchemy.orm.InstanceState")가 약한 딕셔너리의 키로 사용됩니다.

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)as_mutable(*sqltype: _TypeEngineArgument[_T]*) → [TypeEngine](../../core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[_T]**
    SQL 타입을 이 가변 Python 타입과 연관시킵니다.

    이는 주어진 타입에 대한 ORM 매핑을 감지하는 리스너를 설정하고 그 매핑에 변경 이벤트 추적기를 추가합니다.

    [`as_mutable()`](#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")을 인라인으로 사용할 수 있도록 타입은 무조건 인스턴스로 반환됩니다:

    ```python
    Table(
        "mytable",
        metadata,
        Column("id", Integer, primary_key=True),
        Column("data", MyMutableType.as_mutable(PickleType)),
    )
    ```

    클래스가 주어지더라도 반환되는 타입은 항상 인스턴스이며, 그 타입 인스턴스로 특별히 선언된 열만 추가 계측을 받는다는 점에 유의하세요.

    특정 가변 타입을 특정 타입의 모든 출현과 연관시키려면 특정 [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable") 서브클래스의 [`Mutable.associate_with()`](#sqlalchemy.ext.mutable.Mutable.associate_with "sqlalchemy.ext.mutable.Mutable.associate_with") 클래스 메서드를 사용하여 전역 연관을 설정하세요.

    경고

    이 메서드가 설정하는 리스너는 모든 매퍼에 대해 *전역적*이며 가비지 컬렉션되지 *않습니다*. [`as_mutable()`](#sqlalchemy.ext.mutable.Mutable.as_mutable "sqlalchemy.ext.mutable.Mutable.as_mutable")은 임시 타입이 아니라 애플리케이션에서 영구적인 타입에만 사용하세요. 그렇지 않으면 메모리 사용량이 제한 없이 증가합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)associate_with(*sqltype: type*) → None**
    이 래퍼를 주어진 타입의 향후 모든 매핑된 열과 연관시킵니다.

    이는 `associate_with_attribute`를 자동으로 호출하는 편의 메서드입니다.

    경고

    이 메서드가 설정하는 리스너는 모든 매퍼에 대해 *전역적*이며 가비지 컬렉션되지 *않습니다*. [`associate_with()`](#sqlalchemy.ext.mutable.Mutable.associate_with "sqlalchemy.ext.mutable.Mutable.associate_with")는 임시 타입이 아니라 애플리케이션에서 영구적인 타입에만 사용하세요. 그렇지 않으면 메모리 사용량이 제한 없이 증가합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)associate_with_attribute(*attribute: [InstrumentedAttribute](../internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.attributes.InstrumentedAttribute")[_O]*) → None**
    주어진 매핑된 디스크립터의 변경 리스너로 이 타입을 설정합니다.

  ***method* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)changed() → None**
    서브클래스는 변경 이벤트가 일어날 때마다 이 메서드를 호출해야 합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.Mutable.`](#sqlalchemy.ext.mutable.Mutable)coerce(*key: str*, *value: Any*) → Any | None**
    *상속 원본*: [`MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")의 [`MutableBase.coerce()`](#sqlalchemy.ext.mutable.MutableBase.coerce "sqlalchemy.ext.mutable.MutableBase.coerce") 메서드

    값이 주어지면 대상 타입으로 강제 변환합니다.

    사용자 정의 서브클래스가 재정의하여 들어오는 데이터를 특정 타입으로 강제 변환할 수 있습니다.

    기본적으로 `ValueError`를 발생시킵니다.

    이 메서드는 부모 클래스가 [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable") 타입인지 [`MutableComposite`](#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 타입인지에 따라 다른 시나리오에서 호출됩니다. 전자의 경우 어트리뷰트 설정 작업과 ORM 로딩 작업 모두에서 호출됩니다. 후자의 경우 어트리뷰트 설정 작업에서만 호출되며, 로드 작업 중의 강제 변환은 [`composite()`](../composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소의 메커니즘이 처리합니다.

    **매개변수:**
      - **key** – 설정되는 ORM 매핑 어트리뷰트의 문자열 이름입니다.
      - **value** – 들어오는 값입니다.

    **반환:**
      메서드는 강제 변환된 값을 반환하거나, 강제 변환을 완료할 수 없으면 `ValueError`를 발생시켜야 합니다.

***class* sqlalchemy.ext.mutable.MutableComposite**
  *상속 원본*: [`sqlalchemy.ext.mutable.MutableBase`](#sqlalchemy.ext.mutable.MutableBase "sqlalchemy.ext.mutable.MutableBase")

  SQLAlchemy “복합” 객체의 변경 이벤트를 소유하는 하나 이상의 부모로 투명하게 전파하는 것을 정의하는 믹스인입니다.

  사용 정보는 [복합 값에 가변성 설정하기](#mutable-composites)의 예제를 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [changed](#sqlalchemy.ext.mutable.MutableComposite.changed)() | 서브클래스는 변경 이벤트가 일어날 때마다 이 메서드를 호출해야 합니다. |

  ***method* [`sqlalchemy.ext.mutable.MutableComposite.`](#sqlalchemy.ext.mutable.MutableComposite)changed() → None**
    서브클래스는 변경 이벤트가 일어날 때마다 이 메서드를 호출해야 합니다.

***class* sqlalchemy.ext.mutable.MutableDict**
  *상속 원본*: [`sqlalchemy.ext.mutable.Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable"), `builtins.dict`, `typing.Generic`

  [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 딕셔너리 타입입니다.

  [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict") 객체는 값이 추가되거나 제거되는 경우를 포함하여 딕셔너리의 내용이 변경될 때 기반 매핑에 변경 이벤트를 내보내는 딕셔너리를 구현합니다.

  [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")는 딕셔너리 안의 *값 자체*에는 가변 추적을 적용하지 **않는다**는 점에 유의하세요. 따라서 JSON 구조 같은 *재귀적* 딕셔너리 구조의 깊은 변경을 추적하는 사용 사례에는 충분한 해결책이 아닙니다. 이 사용 사례를 지원하려면, 딕셔너리에 놓이는 값도 “가변적”이 되어 부모 구조까지 이벤트를 내보내도록 적절한 강제 변환을 제공하는 [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")의 서브클래스를 만드세요.

  더 보기

  [`MutableList`](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")

  [`MutableSet`](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")

  | Member Name | 설명 |
  | --- | --- |
  | [clear](#sqlalchemy.ext.mutable.MutableDict.clear)() | 딕셔너리에서 모든 항목을 제거합니다. |
  | [coerce](#sqlalchemy.ext.mutable.MutableDict.coerce)() | 일반 딕셔너리를 이 클래스의 인스턴스로 변환합니다. |
  | [pop](#sqlalchemy.ext.mutable.MutableDict.pop)() | 키를 찾을 수 없으면 주어진 경우 기본값을 반환하고, 그렇지 않으면 KeyError를 발생시킵니다. |
  | [popitem](#sqlalchemy.ext.mutable.MutableDict.popitem)() | (키, 값) 쌍을 제거하고 2-튜플로 반환합니다. |
  | [setdefault](#sqlalchemy.ext.mutable.MutableDict.setdefault)() | 키가 딕셔너리에 없으면 default 값으로 키를 삽입합니다. |
  | [update](#sqlalchemy.ext.mutable.MutableDict.update)() | E가 있고 .keys() 메서드가 있으면 다음을 수행합니다: for k in E.keys(): D[k] = E[k] E가 있고 .keys() 메서드가 없으면 다음을 수행합니다: for k, v in E: D[k] = v 어느 경우든 이어서 다음을 수행합니다: for k in F: D[k] = F[k] |

  ***method* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)clear() → None**
    딕셔너리에서 모든 항목을 제거합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)coerce(*key: str*, *value: Any*) → [MutableDict](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")[_KT, _VT] | None**
    일반 딕셔너리를 이 클래스의 인스턴스로 변환합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)pop(*k*[, *d*]) → v, remove specified key and return the corresponding value.**
    키를 찾을 수 없으면 주어진 경우 기본값을 반환하고, 그렇지 않으면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)popitem() → Tuple[_KT, _VT]**
    (키, 값) 쌍을 제거하고 2-튜플로 반환합니다.

    쌍은 LIFO(후입선출) 순서로 반환됩니다. 딕셔너리가 비어 있으면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)setdefault(arg*)**
    키가 딕셔너리에 없으면 default 값으로 키를 삽입합니다.

    키가 딕셔너리에 있으면 키의 값을 반환하고, 그렇지 않으면 default를 반환합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableDict.`](#sqlalchemy.ext.mutable.MutableDict)update([*E*, ]*F*) → None.  Update D from mapping/iterable E and F.**
    E가 있고 .keys() 메서드가 있으면 다음을 수행합니다: for k in E.keys(): D[k] = E[k] E가 있고 .keys() 메서드가 없으면 다음을 수행합니다: for k, v in E: D[k] = v 어느 경우든 이어서 다음을 수행합니다: for k in F: D[k] = F[k]

***class* sqlalchemy.ext.mutable.MutableList**
  *상속 원본*: [`sqlalchemy.ext.mutable.Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable"), `builtins.list`, `typing.Generic`

  [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 리스트 타입입니다.

  [`MutableList`](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList") 객체는 값이 추가되거나 제거되는 경우를 포함하여 리스트의 내용이 변경될 때 기반 매핑에 변경 이벤트를 내보내는 리스트를 구현합니다.

  [`MutableList`](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")는 리스트 안의 *값 자체*에는 가변 추적을 적용하지 **않는다**는 점에 유의하세요. 따라서 JSON 구조 같은 *재귀적* 가변 구조의 깊은 변경을 추적하는 사용 사례에는 충분한 해결책이 아닙니다. 이 사용 사례를 지원하려면, 딕셔너리에 놓이는 값도 “가변적”이 되어 부모 구조까지 이벤트를 내보내도록 적절한 강제 변환을 제공하는 [`MutableList`](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")의 서브클래스를 만드세요.

  더 보기

  [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")

  [`MutableSet`](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")

  | Member Name | 설명 |
  | --- | --- |
  | [append](#sqlalchemy.ext.mutable.MutableList.append)() | 객체를 리스트의 끝에 추가합니다. |
  | [clear](#sqlalchemy.ext.mutable.MutableList.clear)() | 리스트에서 모든 항목을 제거합니다. |
  | [coerce](#sqlalchemy.ext.mutable.MutableList.coerce)() | 일반 리스트를 이 클래스의 인스턴스로 변환합니다. |
  | [extend](#sqlalchemy.ext.mutable.MutableList.extend)() | 이터러블의 요소를 추가하여 리스트를 확장합니다. |
  | [insert](#sqlalchemy.ext.mutable.MutableList.insert)() | 인덱스 앞에 객체를 삽입합니다. |
  | [pop](#sqlalchemy.ext.mutable.MutableList.pop)() | 인덱스(기본값은 마지막)에 있는 항목을 제거하고 반환합니다. |
  | [remove](#sqlalchemy.ext.mutable.MutableList.remove)() | 값의 첫 번째 항목을 제거합니다. |
  | [reverse](#sqlalchemy.ext.mutable.MutableList.reverse)() | *제자리에서* 뒤집습니다. |
  | [sort](#sqlalchemy.ext.mutable.MutableList.sort)() | 리스트를 오름차순으로 정렬하고 None을 반환합니다. |

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)append(*x: _T*) → None**
    객체를 리스트의 끝에 추가합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)clear() → None**
    리스트에서 모든 항목을 제거합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)coerce(*key: str*, *value: [MutableList](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")[_T] | _T*) → [MutableList](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")[_T] | None**
    일반 리스트를 이 클래스의 인스턴스로 변환합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)extend(*x: Iterable[_T]*) → None**
    이터러블의 요소를 추가하여 리스트를 확장합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)insert(*i: SupportsIndex*, *x: _T*) → None**
    인덱스 앞에 객체를 삽입합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)pop(arg: SupportsIndex*) → _T**
    인덱스(기본값은 마지막)에 있는 항목을 제거하고 반환합니다.

    리스트가 비어 있거나 인덱스가 범위를 벗어나면 IndexError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)remove(*i: _T*) → None**
    값의 첫 번째 항목을 제거합니다.

    값이 없으면 ValueError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)reverse() → None**
    *제자리에서* 뒤집습니다.

  ***method* [`sqlalchemy.ext.mutable.MutableList.`](#sqlalchemy.ext.mutable.MutableList)sort(*kw: Any*) → None**
    리스트를 오름차순으로 정렬하고 None을 반환합니다.

    정렬은 제자리에서 이루어지며(즉 리스트 자체가 수정됨) 안정적입니다(즉 같은 두 요소의 순서가 유지됨).

    키 함수가 주어지면 각 리스트 항목에 한 번씩 적용하고, 함수 값에 따라 오름차순이나 내림차순으로 정렬합니다.

    내림차순으로 정렬하려면 reverse 플래그를 설정할 수 있습니다.

***class* sqlalchemy.ext.mutable.MutableSet**
  *상속 원본*: [`sqlalchemy.ext.mutable.Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable"), `builtins.set`, `typing.Generic`

  [`Mutable`](#sqlalchemy.ext.mutable.Mutable "sqlalchemy.ext.mutable.Mutable")을 구현하는 집합 타입입니다.

  [`MutableSet`](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet") 객체는 값이 추가되거나 제거되는 경우를 포함하여 집합의 내용이 변경될 때 기반 매핑에 변경 이벤트를 내보내는 집합을 구현합니다.

  [`MutableSet`](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")는 집합 안의 *값 자체*에는 가변 추적을 적용하지 **않는다**는 점에 유의하세요. 따라서 *재귀적* 가변 구조의 깊은 변경을 추적하는 사용 사례에는 충분한 해결책이 아닙니다. 이 사용 사례를 지원하려면, 딕셔너리에 놓이는 값도 “가변적”이 되어 부모 구조까지 이벤트를 내보내도록 적절한 강제 변환을 제공하는 [`MutableSet`](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")의 서브클래스를 만드세요.

  더 보기

  [`MutableDict`](#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")

  [`MutableList`](#sqlalchemy.ext.mutable.MutableList "sqlalchemy.ext.mutable.MutableList")

  | Member Name | 설명 |
  | --- | --- |
  | [add](#sqlalchemy.ext.mutable.MutableSet.add)() | 집합에 요소를 추가합니다. |
  | [clear](#sqlalchemy.ext.mutable.MutableSet.clear)() | 이 집합에서 모든 요소를 제거합니다. |
  | [coerce](#sqlalchemy.ext.mutable.MutableSet.coerce)() | 일반 집합을 이 클래스의 인스턴스로 변환합니다. |
  | [difference_update](#sqlalchemy.ext.mutable.MutableSet.difference_update)() | 다른 집합에 있는 요소를 제거하여 집합을 업데이트합니다. |
  | [discard](#sqlalchemy.ext.mutable.MutableSet.discard)() | 요소가 멤버이면 집합에서 제거합니다. |
  | [intersection_update](#sqlalchemy.ext.mutable.MutableSet.intersection_update)() | 자신과 다른 모든 집합에 있는 요소만 유지하여 집합을 업데이트합니다. |
  | [pop](#sqlalchemy.ext.mutable.MutableSet.pop)() | 임의의 집합 요소를 제거하고 반환합니다. |
  | [remove](#sqlalchemy.ext.mutable.MutableSet.remove)() | 집합에서 요소를 제거합니다. 요소는 멤버여야 합니다. |
  | [symmetric_difference_update](#sqlalchemy.ext.mutable.MutableSet.symmetric_difference_update)() | 두 집합 중 하나에만 있고 둘 다에는 없는 요소만 유지하여 집합을 업데이트합니다. |
  | [update](#sqlalchemy.ext.mutable.MutableSet.update)() | 다른 모든 집합의 요소를 추가하여 집합을 업데이트합니다. |

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)add(*elem: _T*) → None**
    집합에 요소를 추가합니다.

    요소가 이미 있으면 아무런 효과가 없습니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)clear() → None**
    이 집합에서 모든 요소를 제거합니다.

  ***classmethod* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)coerce(*index: str*, *value: Any*) → [MutableSet](#sqlalchemy.ext.mutable.MutableSet "sqlalchemy.ext.mutable.MutableSet")[_T] | None**
    일반 집합을 이 클래스의 인스턴스로 변환합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)difference_update(arg: Iterable[Any]*) → None**
    다른 집합에 있는 요소를 제거하여 집합을 업데이트합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)discard(*elem: _T*) → None**
    요소가 멤버이면 집합에서 제거합니다.

    set.remove()와 달리 discard() 메서드는 요소가 집합에 없을 때 예외를 발생시키지 않습니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)intersection_update(arg: Iterable[Any]*) → None**
    자신과 다른 모든 집합에 있는 요소만 유지하여 집합을 업데이트합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)pop(arg: Any*) → _T**
    임의의 집합 요소를 제거하고 반환합니다.

    집합이 비어 있으면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)remove(*elem: _T*) → None**
    집합에서 요소를 제거합니다. 요소는 멤버여야 합니다.

    요소가 멤버가 아니면 KeyError를 발생시킵니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)symmetric_difference_update(arg: Iterable[_T]*) → None**
    두 집합 중 하나에만 있고 둘 다에는 없는 요소만 유지하여 집합을 업데이트합니다.

  ***method* [`sqlalchemy.ext.mutable.MutableSet.`](#sqlalchemy.ext.mutable.MutableSet)update(arg: Iterable[_T]*) → None**
    다른 모든 집합의 요소를 추가하여 집합을 업데이트합니다.
