<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/composites.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 복합 열 타입

열의 집합을 하나의 사용자 정의 데이터 타입과 연관시킬 수 있으며, 최신 사용법에서 이는 보통 Python [dataclass](https://docs.python.org/3/library/dataclasses.html)입니다. ORM은 제공한 클래스를 사용하여 열의 그룹을 나타내는 하나의 어트리뷰트를 제공합니다.

간단한 예는 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 열의 쌍을 `.x` 어트리뷰트와 `.y` 어트리뷰트가 있는 `Point` 객체로 나타냅니다. 데이터클래스를 사용하여 이러한 어트리뷰트를 해당 `int` Python 타입으로 정의합니다:

```python
import dataclasses

@dataclasses.dataclass
class Point:
    x: int
    y: int
```

데이터클래스가 아닌 형식도 사용할 수 있지만 추가 메서드를 구현해야 합니다. 데이터클래스가 아닌 클래스를 사용하는 예는 [레거시 비데이터클래스 사용하기](#composite-legacy-no-dataclass) 섹션을 참고하세요.

버전 2.0에 추가: [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소는 복합 클래스에서 매핑된 열 데이터 타입을 도출하는 기능을 포함하여 Python 데이터클래스를 완전히 지원합니다.

두 점을 `x1/y1`과 `x2/y2`로 나타내는 `vertices` 테이블에 대한 매핑을 만듭니다. `Point` 클래스는 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소를 사용하여 매핑된 열과 연관됩니다.

아래 예는 완전한 [애너테이션이 지정된 선언적 테이블](declarative_tables.md#orm-declarative-mapped-column) 구성과 함께 사용하는 가장 최신 형식의 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")를 보여 줍니다. 각 열을 나타내는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소는 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")에 직접 전달되며, 생성할 열의 측면을 0개 이상(이 경우에는 이름) 나타냅니다. [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소는 데이터클래스에서 직접 열 타입(이 경우 [`Integer`](../core/type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer")에 대응하는 `int`)을 도출합니다:

```python
from sqlalchemy.orm import DeclarativeBase, Mapped
from sqlalchemy.orm import composite, mapped_column

class Base(DeclarativeBase):
    pass

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    start: Mapped[Point] = composite(mapped_column("x1"), mapped_column("y1"))
    end: Mapped[Point] = composite(mapped_column("x2"), mapped_column("y2"))

    def __repr__(self):
        return f"Vertex(start={self.start}, end={self.end})"
```

팁

위의 예에서 복합을 나타내는 열(`x1`, `y1` 등)도 클래스에서 접근할 수 있지만 타입 검사기는 이를 올바르게 이해하지 못합니다. 단일 열에 접근하는 것이 중요하다면 [열을 직접 매핑하고 composite에 어트리뷰트 이름 전달하기](#composite-with-typing)에서 보여 주는 것처럼 명시적으로 선언할 수 있습니다.

위의 매핑은 다음과 같은 CREATE TABLE 문에 대응합니다.

```pycon+sql
>>> from sqlalchemy.schema import CreateTable
>>> print(CreateTable(Vertex.__table__))
CREATE TABLE vertices (
  id INTEGER NOT NULL,
  x1 INTEGER NOT NULL,
  y1 INTEGER NOT NULL,
  x2 INTEGER NOT NULL,
  y2 INTEGER NOT NULL,
  PRIMARY KEY (id)
)
```

## 템플릿으로 복합 열 이름 지정하기

복합 클래스가 데이터클래스이면, [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")는 명시적인 이름이 달리 주어지지 않은 모든 데이터클래스 필드에 대해, 위의 `Vertex` 예에서 보여 준 것처럼 필드 이름 그대로를 열 이름으로 사용하여 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")을 자동으로 생성합니다. 자동으로 생성되는 이러한 열에 접두사를 붙이는 것과 같은 이름 지정 규칙을 적용하려면, [`composite.column_template`](#sqlalchemy.orm.composite.params.column_template "sqlalchemy.orm.composite") 매개변수에 `%s` 자리 표시자를 정확히 하나 포함하는 문자열을 전달할 수 있습니다. 이 템플릿은 각 필드 이름에 적용되어 대응하는 열 이름을 생성합니다:

```python
@dataclasses.dataclass
class Address:
    street: str
    city: str
    zip: str

class Person(Base):
    __tablename__ = "person"

    id: Mapped[int] = mapped_column(primary_key=True)

    home_address: Mapped[Address] = composite(Address, column_template="home_%s")
    work_address: Mapped[Address] = composite(Address, column_template="work_%s")
```

위의 매핑은 각 열을 명시적으로 적는 것과 동등합니다:

```python
home_address: Mapped[Address] = composite(
    Address,
    mapped_column("home_street"),
    mapped_column("home_city"),
    mapped_column("home_zip"),
)
work_address: Mapped[Address] = composite(
    Address,
    mapped_column("work_street"),
    mapped_column("work_city"),
    mapped_column("work_zip"),
)
```

명시적으로 전달한 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column")이나 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")은 여전히 자신이 차지하는 필드 위치에서 템플릿보다 우선하므로, 템플릿을 일회성 재정의와 결합할 수 있습니다:

```python
shipping_address: Mapped[Address] = composite(
    Address,
    mapped_column("shipping_country"),  # explicit override
    column_template="shipping_%s",  # applies to the rest
)
```

[`composite.column_template`](#sqlalchemy.orm.composite.params.column_template "sqlalchemy.orm.composite")은 복합 클래스가 데이터클래스일 때만 유효합니다. 그렇지 않은 경우와 템플릿 형식이 잘못된 경우에는 [`ArgumentError`](../core/exceptions.md#sqlalchemy.exc.ArgumentError "sqlalchemy.exc.ArgumentError")가 발생합니다.

버전 2.1에 추가.

## 매핑된 복합 열 타입 다루기

맨 위 섹션에서 보여 준 매핑을 사용하면, `.start` 어트리뷰트와 `.end` 어트리뷰트가 `Point` 클래스가 참조하는 열을 투명하게 가리키는 `Vertex` 클래스를 다룰 수 있고, `.start` 어트리뷰트와 `.end` 어트리뷰트가 `Point` 클래스의 인스턴스를 가리키는 `Vertex` 클래스의 인스턴스도 다룰 수 있습니다. `x1`, `y1`, `x2`, `y2` 열은 투명하게 처리됩니다.

- **Point 객체 영속화하기**

  `Vertex` 객체를 만들고 `Point` 객체를 구성원으로 할당하면 예상대로 영속화됩니다.

  ```pycon+sql
  >>> v = Vertex(start=Point(3, 4), end=Point(5, 6))
  >>> session.add(v)
  >>> session.commit()
  BEGIN (implicit)
  INSERT INTO vertices (x1, y1, x2, y2) VALUES (?, ?, ?, ?)
  [generated in ...] (3, 4, 5, 6)
  COMMIT
  ```
- **Point 객체를 열로 선택하기**

  [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")를 사용하면, ORM [`Session`](session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")(레거시 [`Query`](queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체 포함)으로 `Point` 객체를 선택할 때 `Vertex.start` 어트리뷰트와 `Vertex.end` 어트리뷰트가 가능한 한 하나의 SQL 표현식처럼 동작합니다.

  ```pycon+sql
  >>> stmt = select(Vertex.start, Vertex.end)
  >>> session.execute(stmt).all()
  SELECT vertices.x1, vertices.y1, vertices.x2, vertices.y2
  FROM vertices
  [...] ()
  [(Point(x=3, y=4), Point(x=5, y=6))]
  ```
- **SQL 표현식에서 Point 객체 비교하기**

  `Vertex.start` 어트리뷰트와 `Vertex.end` 어트리뷰트는 비교를 위해 임시 `Point` 객체를 사용하여 WHERE 기준 등에 사용할 수 있습니다.

  ```pycon+sql
  >>> stmt = select(Vertex).where(Vertex.start == Point(3, 4)).where(Vertex.end < Point(7, 8))
  >>> session.scalars(stmt).all()
  SELECT vertices.id, vertices.x1, vertices.y1, vertices.x2, vertices.y2
  FROM vertices
  WHERE vertices.x1 = ? AND vertices.y1 = ? AND vertices.x2 < ? AND vertices.y2 < ?
  [...] (3, 4, 7, 8)
  [Vertex(Point(x=3, y=4), Point(x=5, y=6))]
  ```

  버전 2.0에 추가: 이제 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소는 기존의 `==`, `!=` 지원에 더해 `<`, `>=` 등과 같은 “순서” 비교를 지원합니다.

  팁

  위에서 “미만” 연산자(`<`)를 사용한 “순서” 비교와 `==`를 사용한 “동등” 비교는 SQL 표현식을 생성하는 데 사용할 때 `Comparator` 클래스가 구현하며, `__lt__()`나 `__eq__()` 메서드 같은 복합 클래스 자체의 비교 메서드는 사용하지 않습니다. 따라서 위의 SQL 연산이 동작하기 위해 `Point` 데이터클래스가 데이터클래스의 `order=True` 매개변수를 구현할 필요도 없습니다. [복합의 비교 연산 다시 정의하기](#composite-operations) 섹션에 비교 연산을 사용자 정의하는 방법에 관한 배경 설명이 있습니다.
- **Vertex 인스턴스에서 Point 객체 업데이트하기**

  기본적으로 변경이 감지되려면 `Point` 객체를 **새 객체로 바꾸어야 합니다**.

  ```pycon+sql
  >>> v1 = session.scalars(select(Vertex)).one()
  SELECT vertices.id, vertices.x1, vertices.y1, vertices.x2, vertices.y2
  FROM vertices
  [...] ()
  >>> v1.end = Point(x=10, y=14)
  >>> session.commit()
  UPDATE vertices SET x2=?, y2=? WHERE vertices.id = ?
  [...] (10, 14, 1)
  COMMIT
  ```

  복합 객체의 제자리 변경을 허용하려면 [변경 추적](extensions/mutable.md#mutable-toplevel) 확장을 사용해야 합니다. 예제는 [복합 값에 가변성 설정하기](extensions/mutable.md#mutable-composites) 섹션을 참고하세요.

## 복합에 None 반환하기

복합 어트리뷰트는 기본적으로 열의 값과 관계없이 접근하면 항상 객체를 반환합니다. 아래 예에서는 매개변수 없이 새 `Vertex`를 만듭니다. 모든 열 어트리뷰트 `x1`, `y1`, `x2`, `y2`는 처음에 `None`입니다. 접근하면 값이 `None`인 `Point` 객체가 반환됩니다:

```python
>>> v1 = Vertex()
>>> v1.start
Point(x=None, y=None)
>>> v1.end
Point(x=None, y=None)
```

이 동작은 영속 객체와 개별 어트리뷰트 쿼리에서도 일관됩니다:

```python
>>> start = session.scalars(
...     select(Point.start).where(Point.x1 == None, Point.y1 == None)
... ).first()
>>> start
Point(x=None, y=None)
```

선택적 `Point` 필드를 지원하려면, 람다로 동작을 사용자 정의할 수 있게 하는 [`composite.return_none_on`](#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") 매개변수를 사용할 수 있습니다. 복합 필드를 선택적으로 선언하면 이 매개변수가 자동으로 설정됩니다:

```python
class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)
    start: Mapped[Point | None] = composite(mapped_column("x1"), mapped_column("y1"))
    end: Mapped[Point | None] = composite(mapped_column("x2"), mapped_column("y2"))
```

위에서 [`composite.return_none_on`](#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") 매개변수는 다음과 동등하게 설정됩니다:

```python
composite(
    mapped_column("x1"),
    mapped_column("y1"),
    return_none_on=lambda *args: all(arg is None for arg in args),
)
```

위의 설정을 사용하면 열 자체가 모두 `None`인 경우 `None` 값이 반환됩니다:

```python
>>> v1 = Vertex()
>>> v1.start
None

>>> start = session.scalars(
...     select(Point.start).where(Point.x1 == None, Point.y1 == None)
... ).first()
>>> start
None
```

버전 2.1에서 변경: - added the [`composite.return_none_on`](#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite") parameter with
ORM Annotated Declarative support.

더 보기

[New rules for None-return for ORM Composites](https://docs.sqlalchemy.org/en/21/changelog/migration_21.html#change-12570)

## 복합의 다른 매핑 형식

[`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소에는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소, [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), 또는 기존 매핑된 열의 문자열 이름을 사용하여 관련 열을 전달할 수 있습니다. 다음 예들은 위의 기본 섹션과 동등한 매핑을 보여 줍니다.

### 열을 직접 매핑한 다음 composite에 전달하기

여기서는 기존 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 인스턴스를 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소에 전달합니다. 아래의 애너테이션 없는 예에서는 `Point` 클래스도 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")의 첫 번째 인수로 전달합니다:

```python
from sqlalchemy import Integer
from sqlalchemy.orm import mapped_column, composite

class Vertex(Base):
    __tablename__ = "vertices"

    id = mapped_column(Integer, primary_key=True)
    x1 = mapped_column(Integer)
    y1 = mapped_column(Integer)
    x2 = mapped_column(Integer)
    y2 = mapped_column(Integer)

    start = composite(Point, x1, y1)
    end = composite(Point, x2, y2)
```

### 열을 직접 매핑하고 composite에 어트리뷰트 이름 전달하기

위와 같은 예를 애너테이션을 더 많이 사용하는 형식으로 작성할 수 있으며, 이때 전체 열 구성 요소 대신 어트리뷰트 이름을 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")에 전달할 수 있습니다:

```python
from sqlalchemy.orm import mapped_column, composite, Mapped

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)
    x1: Mapped[int]
    y1: Mapped[int]
    x2: Mapped[int]
    y2: Mapped[int]

    start: Mapped[Point] = composite("x1", "y1")
    end: Mapped[Point] = composite("x2", "y2")
```

### 명령형 매핑과 명령형 테이블

[명령형 테이블](declarative_tables.md#orm-imperative-table-configuration)이나 완전한 [명령형](mapping_styles.md#orm-imperative-mapping) 매핑을 사용할 때는 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 직접 접근할 수 있습니다. 아래의 명령형 예와 같이 이들도 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")에 전달할 수 있습니다:

```python
mapper_registry.map_imperatively(
    Vertex,
    vertices_table,
    properties={
        "start": composite(Point, vertices_table.c.x1, vertices_table.c.y1),
        "end": composite(Point, vertices_table.c.x2, vertices_table.c.y2),
    },
)
```

## 레거시 비데이터클래스 사용하기

데이터클래스를 사용하지 않는 경우, 사용자 정의 데이터 타입 클래스에는 열 형식에 대응하는 위치 인수를 받는 생성자가 있어야 하고, 열 기반 어트리뷰트의 순서대로 객체의 상태를 리스트나 튜플로 반환하는 `__composite_values__()` 메서드도 제공해야 합니다. 두 인스턴스의 동등성을 검사하는 적절한 `__eq__()` 메서드와 `__ne__()` 메서드도 제공해야 합니다.

데이터클래스를 사용하지 않고 기본 섹션의 `Point` 클래스와 동등한 클래스를 보여 주면 다음과 같습니다:

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __composite_values__(self):
        return self.x, self.y

    def __repr__(self):
        return f"Point(x={self.x!r}, y={self.y!r})"

    def __eq__(self, other):
        return isinstance(other, Point) and other.x == self.x and other.y == self.y

    def __ne__(self, other):
        return not self.__eq__(other)
```

그런 다음 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")를 사용하며, 이때 `Point` 클래스와 연관시킬 열도 [복합의 다른 매핑 형식](#orm-composite-other-forms)의 형식 중 하나를 사용하여 명시적 타입으로 선언해야 합니다.

## 복합의 제자리 변경 추적하기

기존 복합 값의 제자리 변경은 자동으로 추적되지 않습니다. 대신 복합 클래스가 부모 객체에 이벤트를 명시적으로 제공해야 합니다. 이 작업은 [`MutableComposite`](extensions/mutable.md#sqlalchemy.ext.mutable.MutableComposite "sqlalchemy.ext.mutable.MutableComposite") 믹스인을 사용하여 대부분 자동화됩니다. 이 믹스인은 이벤트를 사용하여 각 사용자 정의 복합 객체를 모든 부모 연관과 연결합니다. [복합 값에 가변성 설정하기](extensions/mutable.md#mutable-composites)의 예제를 참고하세요.

## 복합의 비교 연산 다시 정의하기

“같음” 비교 연산은 기본적으로 대응하는 모든 열을 서로 같다고 비교한 것을 AND로 묶어 만듭니다. 이는 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")의 `comparator_factory` 인수를 사용하여 바꿀 수 있으며, 여기에 기존 연산이나 새 연산을 정의하는 사용자 정의 [`Comparator`](internals.md#sqlalchemy.orm.CompositeProperty.Comparator "sqlalchemy.orm.CompositeProperty.Comparator") 클래스를 지정합니다. 아래에서는 “보다 큼” 연산자를 보여 주며, 기본 “보다 큼”과 같은 표현식을 구현합니다:

```python
import dataclasses

from sqlalchemy.orm import composite
from sqlalchemy.orm import CompositeProperty
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.sql import and_

@dataclasses.dataclass
class Point:
    x: int
    y: int

class PointComparator(CompositeProperty.Comparator):
    def __gt__(self, other):
        """redefine the 'greater than' operation"""

        return and_(
            *[
                a > b
                for a, b in zip(
                    self.__clause_element__().clauses,
                    dataclasses.astuple(other),
                )
            ]
        )

class Base(DeclarativeBase):
    pass

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    start: Mapped[Point] = composite(
        mapped_column("x1"), mapped_column("y1"), comparator_factory=PointComparator
    )
    end: Mapped[Point] = composite(
        mapped_column("x2"), mapped_column("y2"), comparator_factory=PointComparator
    )
```

`Point`는 데이터클래스이므로 `dataclasses.astuple()`을 사용하여 `Point` 인스턴스의 튜플 형식을 얻을 수 있습니다.

그러면 사용자 정의 비교기가 적절한 SQL 표현식을 반환합니다.

```pycon+sql
>>> print(Vertex.start > Point(5, 6))
vertices.x1 > :x1_1 AND vertices.y1 > :y1_1
```

## 복합 중첩하기

복합 클래스 안에서 동작을 원하는 대로 다시 정의한 다음, 보통처럼 복합 클래스를 개별 열의 전체 길이에 매핑하여, 복합 객체가 간단한 중첩 방식으로 동작하도록 정의할 수 있습니다. 이렇게 하려면 “중첩” 형식과 “평탄한” 형식 사이를 오가는 추가 메서드를 정의해야 합니다.

아래에서는 `Vertex` 클래스를 재구성하여 그 자체가 `Point` 객체를 참조하는 복합 객체가 되게 합니다. `Vertex`와 `Point`는 데이터클래스일 수 있지만, 네 개의 열 값이 주어졌을 때 새 `Vertex` 객체를 만드는 데 사용할 수 있는 사용자 정의 생성 메서드를 `Vertex`에 추가합니다. 이 메서드의 이름은 임의로 `_generate()`로 하고 클래스 메서드로 정의하여, `Vertex._generate()` 메서드에 값을 전달해 새 `Vertex` 객체를 만들 수 있게 합니다.

`__composite_values__()` 메서드도 구현합니다. 이는 (앞서 [레거시 비데이터클래스 사용하기](#composite-legacy-no-dataclass)에서 소개한) [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소가 인식하는 고정된 이름이며, 객체를 열 값의 평탄한 튜플로 받는 표준 방법을 나타냅니다. 이 경우 일반적인 데이터클래스 지향 방법을 대체합니다.

사용자 정의 `_generate()` 생성자와 `__composite_values__()` 직렬화 메서드를 사용하여, 이제 열의 평탄한 튜플과 `Point` 인스턴스를 담은 `Vertex` 객체 사이를 오갈 수 있습니다. `Vertex._generate` 메서드는 새 `Vertex` 인스턴스의 원천으로 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 구성 요소의 첫 번째 인수로 전달되며, `__composite_values__()` 메서드는 [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")가 암묵적으로 사용합니다.

예제의 목적상 `Vertex` 복합은 `HasVertex`라는 클래스에 매핑되며, 네 개의 소스 열을 포함하는 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")은 최종적으로 이 클래스에 있습니다:

```python
from __future__ import annotations

import dataclasses
from typing import Any
from typing import Tuple

from sqlalchemy.orm import composite
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

@dataclasses.dataclass
class Point:
    x: int
    y: int

@dataclasses.dataclass
class Vertex:
    start: Point
    end: Point

    @classmethod
    def _generate(cls, x1: int, y1: int, x2: int, y2: int) -> Vertex:
        """generate a Vertex from a row"""
        return Vertex(Point(x1, y1), Point(x2, y2))

    def __composite_values__(self) -> Tuple[Any, ...]:
        """generate a row from a Vertex"""
        return dataclasses.astuple(self.start) + dataclasses.astuple(self.end)

class Base(DeclarativeBase):
    pass

class HasVertex(Base):
    __tablename__ = "has_vertex"
    id: Mapped[int] = mapped_column(primary_key=True)
    x1: Mapped[int]
    y1: Mapped[int]
    x2: Mapped[int]
    y2: Mapped[int]

    vertex: Mapped[Vertex] = composite(Vertex._generate, "x1", "y1", "x2", "y2")
```

그러면 위의 매핑을 `HasVertex`, `Vertex`, `Point`를 기준으로 사용할 수 있습니다:

```python
hv = HasVertex(vertex=Vertex(Point(1, 2), Point(3, 4)))

session.add(hv)
session.commit()

stmt = select(HasVertex).where(HasVertex.vertex == Vertex(Point(1, 2), Point(3, 4)))

hv = session.scalars(stmt).first()
print(hv.vertex.start)
print(hv.vertex.end)
```

## 복합 API

| 객체 이름 | 설명 |
| --- | --- |
| [composite](#sqlalchemy.orm.composite)([_class_or_attr], *attrs, [group, deferred, raiseload, return_none_on, comparator_factory, active_history, column_template, init, repr, default, default_factory, compare, kw_only, hash, info, doc, dataclass_metadata], **__kw) | Mapper와 함께 사용할 복합 열 기반 프로퍼티를 반환합니다. |

***function* sqlalchemy.orm.composite(*_class_or_attr: None | Type[_CC] | Callable[..., _CC] | _CompositeAttrType[Any] = None*, */*, attrs: _CompositeAttrType[Any]*, *group: str | None = None*, *deferred: bool = False*, *raiseload: bool = False*, *return_none_on: _NoArg | None | Callable[..., bool] = _NoArg.NO_ARG*, *comparator_factory: Type[Composite.Comparator[_T]] | None = None*, *active_history: bool = False*, *column_template: str | None = None*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: Any | None = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *info: _InfoType | None = None*, *doc: str | None = None*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*, *__kw: Any*) → [Composite](internals.md#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")[Any]**
  Mapper와 함께 사용할 복합 열 기반 프로퍼티를 반환합니다.

  전체 사용 예는 매핑 문서 섹션 [복합 열 타입](#mapper-composite)를 참고하세요.

  [`composite()`](#sqlalchemy.orm.composite "sqlalchemy.orm.composite")가 반환하는 [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")는 [`Composite`](internals.md#sqlalchemy.orm.Composite "sqlalchemy.orm.Composite")입니다.

  **매개변수:**
    - **class_** – “복합 타입” 클래스, 또는 열 값이 순서대로 주어졌을 때 복합 객체의 새 인스턴스를 만드는 임의의 클래스 메서드나 콜러블입니다.
    - ***attrs** –

      매핑할 요소의 목록이며 다음을 포함할 수 있습니다.

      - [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체
      - [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column") 구성 요소
      - 매핑된 클래스에 있는 다른 어트리뷰트의 문자열 이름. 다른 SQL 매핑 또는 객체 매핑 어트리뷰트일 수 있습니다. 예를 들어 다대일 관계를 참조하는 복합을 만들 수 있습니다.
    - **active_history=False** – `True`이면 스칼라 어트리뷰트가 대체될 때, 아직 로드되지 않았다면 “이전” 값을 로드해야 함을 나타냅니다. [`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property")의 같은 플래그를 참고하세요.
    - **return_none_on=None** –

      복합 객체를 생성하려고 할 때 평가되는 콜러블이며, 불리언 값 `True`를 반환하면 생성을 건너뛰고 결과 값이 None이 되게 합니다. 보통 복합 안의 모든 열 자체가 None일 때 True로 평가되는 람다를 할당할 수 있습니다. 예:

      ```python
      composite(
          MyComposite, return_none_on=lambda *cols: all(x is None for x in cols)
      )
      ```

      [`Mapped`](internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped") 애너테이션 안의 선택적 값과 함께 ORM 애너테이션이 지정된 선언적 방식을 사용하면 [`composite.return_none_on`](#sqlalchemy.orm.composite.params.return_none_on "sqlalchemy.orm.composite")에 위의 람다가 자동으로 사용됩니다.

      버전 2.1에 추가.
    - **group** – 지연된 것으로 표시된 경우 이 프로퍼티의 그룹 이름입니다.
    - **deferred** – True이면 열 프로퍼티가 “지연”됩니다. 즉 즉시 로드되지 않고 인스턴스에서 어트리뷰트에 처음 접근할 때 로드됩니다. [`deferred()`](queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred")도 참고하세요.
    - **comparator_factory** – `Comparator`를 확장하는 클래스이며, 비교 연산을 위한 사용자 정의 SQL 절 생성을 제공합니다.
    - **column_template** –

      `"person_%s"`처럼 `%s` 자리 표시자를 정확히 하나 포함하는 문자열 템플릿이며, 명시적인 이름이 달리 없는 데이터클래스 [`composite.class_`](#sqlalchemy.orm.composite.params.class_ "sqlalchemy.orm.composite")의 필드에 대한 열 이름을 생성하는 데 사용합니다. 데이터클래스 기반 복합 클래스에서만 지원됩니다.

      더 보기

      [템플릿으로 복합 열 이름 지정하기](#composite-column-template)

      버전 2.1에 추가.
    - **doc** – 클래스에 바인딩된 디스크립터의 doc으로 적용할 선택적 문자열입니다.
    - **info** – 이 객체의 [`MapperProperty.info`](internals.md#sqlalchemy.orm.MapperProperty.info "sqlalchemy.orm.MapperProperty.info") 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
    - **init** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__init__()` 메서드에 포함되어야 하는지 지정합니다.
    - **repr** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 어트리뷰트가 데이터클래스 과정이 생성하는 `__repr__()` 메서드에 포함되어야 하는지 지정합니다.
    - **default_factory** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 데이터클래스 과정이 생성하는 `__init__()` 메서드의 일부로 실행될 기본값 생성 함수를 지정합니다.
    - **compare** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__eq__()` 및 `__ne__()` 메서드를 생성할 때 이 필드를 비교 연산에 포함해야 하는지 나타냅니다.

      버전 2.0.0b4에 추가.
    - **kw_only** – [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, `__init__()`를 생성할 때 이 필드를 키워드 전용으로 표시해야 하는지 나타냅니다.
    - **hash** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 매핑된 클래스의 `__hash__()` 메서드를 생성할 때 이 필드를 포함할지 제어합니다.

      버전 2.0.36에 추가.
    - **dataclass_metadata** –

      [선언적 데이터클래스 매핑](dataclasses.md#orm-declarative-native-dataclasses)에만 해당하며, 생성된 데이터클래스 필드에 연결할 메타데이터를 제공합니다.

      버전 2.0.42에 추가.
