<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/hybrid.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 하이브리드 어트리뷰트

ORM 매핑된 클래스에 “하이브리드” 동작을 하는 어트리뷰트를 정의합니다.

“하이브리드”란 어트리뷰트가 클래스 수준과 인스턴스 수준에서 서로 다르게 정의된 동작을 가진다는 의미입니다.

[`hybrid`](#module-sqlalchemy.ext.hybrid "sqlalchemy.ext.hybrid") 확장은 특별한 형태의 메서드 데코레이터를 제공하며 SQLAlchemy의 나머지 부분에 대한 의존성이 매우 적습니다. 기본 동작 원리는 디스크립터 기반의 모든 표현식 시스템에서 동작할 수 있습니다.

정수 `start` 및 `end` 값을 나타내는 `Interval` 매핑을 생각해 보겠습니다. 클래스 수준에서는 SQL 표현식을 생성하고 인스턴스 수준에서는 Python 표현식을 평가하는 더 높은 수준의 함수를 매핑된 클래스에 정의할 수 있습니다. 아래에서 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method") 또는 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")로 데코레이트된 각 함수는 컨텍스트에 따라 `self`를 클래스의 인스턴스로 받거나 클래스를 직접 받을 수 있습니다:

```python
from __future__ import annotations

from sqlalchemy.ext.hybrid import hybrid_method
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class Interval(Base):
    __tablename__ = "interval"

    id: Mapped[int] = mapped_column(primary_key=True)
    start: Mapped[int]
    end: Mapped[int]

    def __init__(self, start: int, end: int):
        self.start = start
        self.end = end

    @hybrid_property
    def length(self) -> int:
        return self.end - self.start

    @hybrid_method
    def contains(self, point: int) -> bool:
        return (self.start <= point) & (point <= self.end)

    @hybrid_method
    def intersects(self, other: Interval) -> bool:
        return self.contains(other.start) | self.contains(other.end)
```

위에서 `length` 프로퍼티는 `end`와 `start` 어트리뷰트의 차이를 반환합니다. `Interval`의 인스턴스에서 이 뺄셈은 일반적인 Python 디스크립터 메커니즘을 사용하여 Python에서 일어납니다:

```python
>>> i1 = Interval(5, 10)
>>> i1.length
5
```

`Interval` 클래스 자체를 다룰 때 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 디스크립터는 `Interval` 클래스를 인수로 하여 함수 본문을 평가하며, 이를 SQLAlchemy 표현식 메커니즘으로 평가하면 새 SQL 표현식이 반환됩니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(Interval.length))
SELECT interval."end" - interval.start AS length
FROM interval
>>> print(select(Interval).filter(Interval.length > 10))
SELECT interval.id, interval.start, interval."end"
FROM interval
WHERE interval."end" - interval.start > :param_1
```

[`Select.filter_by()`](../../core/selectable.md#sqlalchemy.sql.expression.Select.filter_by "sqlalchemy.sql.expression.Select.filter_by")와 같은 필터링 메서드도 하이브리드 어트리뷰트와 함께 지원됩니다.

```pycon+sql
>>> print(select(Interval).filter_by(length=5))
SELECT interval.id, interval.start, interval."end"
FROM interval
WHERE interval."end" - interval.start = :param_1
```

`Interval` 클래스 예제에서는 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")로 데코레이트된 두 메서드 `contains()`와 `intersects()`도 보여 줍니다. 이 데코레이터는 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")가 어트리뷰트에 적용하는 것과 같은 개념을 메서드에 적용합니다. 이 메서드들은 불리언 값을 반환하며, Python `|` 및 `&` 비트 연산자를 활용하여 인스턴스 수준과 SQL 표현식 수준에서 동등한 불리언 동작을 만들어 냅니다.

```pycon+sql
>>> i1.contains(6)
True
>>> i1.contains(15)
False
>>> i1.intersects(Interval(7, 18))
True
>>> i1.intersects(Interval(25, 29))
False

>>> print(select(Interval).filter(Interval.contains(15)))
SELECT interval.id, interval.start, interval."end"
FROM interval
WHERE interval.start <= :start_1 AND interval."end" > :end_1
>>> ia = aliased(Interval)
>>> print(select(Interval, ia).filter(Interval.intersects(ia)))
SELECT interval.id, interval.start,
interval."end", interval_1.id AS interval_1_id,
interval_1.start AS interval_1_start, interval_1."end" AS interval_1_end
FROM interval, interval AS interval_1
WHERE interval.start <= interval_1.start
    AND interval."end" > interval_1.start
    OR interval.start <= interval_1."end"
    AND interval."end" > interval_1."end"
```

## 어트리뷰트 동작과 구별되는 표현식 동작 정의하기

앞 절에서 `Interval.contains` 및 `Interval.intersects` 메서드 안에 `&` 및 `|` 비트 연산자를 사용할 수 있었던 것은, 함수가 두 불리언 값에 대해 동작하여 새 값을 반환했다는 점에서 운이 좋았습니다. 많은 경우 Python 내부 함수와 SQLAlchemy SQL 표현식의 구성은 차이가 충분히 커서 두 개의 별도 Python 표현식을 정의해야 합니다. [`hybrid`](#module-sqlalchemy.ext.hybrid "sqlalchemy.ext.hybrid") 데코레이터는 이를 위해 **수정자** [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")을 정의합니다. 예를 들어 절댓값 함수를 사용해야 하는 구간의 반지름을 정의해 보겠습니다:

```python
from sqlalchemy import ColumnElement
from sqlalchemy import Float
from sqlalchemy import func
from sqlalchemy import type_coerce

class Interval(Base):
    # ...

    @hybrid_property
    def radius(self) -> float:
        return abs(self.length) / 2

    @radius.inplace.expression
    @classmethod
    def _radius_expression(cls) -> ColumnElement[float]:
        return type_coerce(func.abs(cls.length) / 2, Float)
```

위 예제에서 처음에 `Interval.radius`라는 이름에 할당된 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")는 이어지는 `Interval._radius_expression` 메서드로 보강됩니다. 이때 두 수정자 [`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")와 [`hybrid_property.expression`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")을 연결하는 데코레이터 `@radius.inplace.expression`을 사용합니다. [`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")를 사용하면 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression") 수정자가 새 객체를 생성하지 않고 `Interval.radius`에 있는 기존 하이브리드 객체를 제자리에서 변경해야 함을 나타냅니다. 이 수정자와 그 근거에 관한 참고 사항은 다음 절인 [inplace를 사용하여 pep-484를 준수하는 하이브리드 프로퍼티 생성하기](#hybrid-pep484-naming)에서 다룹니다. `@classmethod`의 사용은 선택 사항이며, 오로지 이 경우의 `cls`가 `Interval`의 인스턴스가 아니라 `Interval` 클래스로 예상된다는 힌트를 타입 지정 도구에 주기 위한 것입니다.

참고

[`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")와 올바른 타입 지정 지원을 위한 `@classmethod`의 사용은 SQLAlchemy 2.0.4부터 가능하며, 이전 버전에서는 동작하지 않습니다.

이제 `Interval.radius`에 표현식 요소가 포함되므로, 클래스 수준에서 `Interval.radius`에 접근하면 SQL 함수 `ABS()`가 반환됩니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(Interval).filter(Interval.radius > 5))
SELECT interval.id, interval.start, interval."end"
FROM interval
WHERE abs(interval."end" - interval.start) / :abs_1 > :param_1
```

## `inplace`를 사용하여 pep-484를 준수하는 하이브리드 프로퍼티 생성하기

앞 절에서는 별도의 메서드 수준 함수 두 개를 데코레이트하여, 모두 `Interval.radius`로 참조되는 하나의 객체 어트리뷰트를 생성하는 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 데코레이터를 보여 주었습니다. 실제로 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")에는 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression"), [`hybrid_property.setter()`](#sqlalchemy.ext.hybrid.hybrid_property.setter "sqlalchemy.ext.hybrid.hybrid_property.setter"), [`hybrid_property.update_expression()`](#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression")을 비롯한 여러 수정자를 사용할 수 있습니다.

SQLAlchemy의 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 데코레이터는 이러한 메서드를 추가하는 작업이 Python에 내장된 `@property` 데코레이터와 똑같은 방식으로 이루어질 수 있도록 의도되었습니다. 관용적인 사용법은 아래 예제에서 `Interval.radius` 디스크립터에 [`hybrid_property.setter()`](#sqlalchemy.ext.hybrid.hybrid_property.setter "sqlalchemy.ext.hybrid.hybrid_property.setter")와 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")을 사용하는 것처럼, 매번 **같은 어트리뷰트 이름**을 사용하여 어트리뷰트를 반복해서 재정의하는 것입니다:

```python
# correct use, however is not accepted by pep-484 tooling

class Interval(Base):
    # ...

    @hybrid_property
    def radius(self):
        return abs(self.length) / 2

    @radius.setter
    def radius(self, value):
        self.length = value * 2

    @radius.expression
    def radius(cls):
        return type_coerce(func.abs(cls.length) / 2, Float)
```

위에는 `Interval.radius` 메서드가 세 개 있지만, 각각 처음에는 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 데코레이터로, 그다음에는 `@radius` 이름 자체로 데코레이트되므로, 최종적으로 `Interval.radius`는 서로 다른 세 함수를 담은 하나의 어트리뷰트가 됩니다. 이러한 사용 방식은 [Python 문서에 나온 @property 사용법](https://docs.python.org/3/library/functions.html#property)에서 가져온 것입니다. `@property`와 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")는 모두 **매번 디스크립터의 복사본이 만들어지는** 방식으로 동작한다는 점에 유의해야 합니다. 즉 `@radius.expression`, `@radius.setter` 등을 호출할 때마다 완전히 새로운 객체가 만들어집니다. 덕분에 서브클래스에서 문제 없이 어트리뷰트를 재정의할 수 있습니다(사용 방법은 이 절 뒷부분의 [서브클래스에서 하이브리드 프로퍼티 재사용하기](#hybrid-reuse-subclass)를 참고하세요).

그러나 위 접근 방식은 mypy 및 pyright와 같은 타입 지정 도구와 호환되지 않습니다. Python 자체의 `@property` 데코레이터에 이러한 제한이 없는 것은 오로지 [이러한 도구가 @property의 동작을 하드코딩하기](https://github.com/python/typing/discussions/1102) 때문이며, 이는 [**PEP 484**](https://peps.python.org/pep-0484/)를 준수하는 SQLAlchemy에서는 이 구문을 사용할 수 없다는 의미입니다.

타입 지정을 준수하면서도 합리적인 구문을 만들기 위해, [`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace") 데코레이터를 사용하면 같은 데코레이터를 서로 다른 메서드 이름으로 재사용하면서도 하나의 이름 아래 하나의 데코레이터를 생성할 수 있습니다:

```python
# correct use which is also accepted by pep-484 tooling

class Interval(Base):
    # ...

    @hybrid_property
    def radius(self) -> float:
        return abs(self.length) / 2

    @radius.inplace.setter
    def _radius_setter(self, value: float) -> None:
        # for example only
        self.length = value * 2

    @radius.inplace.expression
    @classmethod
    def _radius_expression(cls) -> ColumnElement[float]:
        return type_coerce(func.abs(cls.length) / 2, Float)
```

[`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")를 사용하면 새 복사본을 만들지 않아야 한다고 데코레이터의 사용을 추가로 한정하며, 그 결과 `Interval.radius` 이름을 유지하면서 추가 메서드 `Interval._radius_setter`와 `Interval._radius_expression`에는 다른 이름을 붙일 수 있습니다.

버전 2.0.4에 추가: 반복되는 메서드 이름을 사용하지 않으면서 복합적인 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 객체를 덜 장황하게 구성할 수 있도록 [`hybrid_property.inplace`](#sqlalchemy.ext.hybrid.hybrid_property.inplace "sqlalchemy.ext.hybrid.hybrid_property.inplace")를 추가했습니다. 또한 타입 지정 도구가 메서드 시그니처에서 `cls`를 인스턴스가 아닌 클래스로 식별할 수 있도록 [`hybrid_property.expression`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression"), [`hybrid_property.update_expression`](#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression"), [`hybrid_property.comparator`](#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator") 안에서 `@classmethod`를 사용할 수 있게 했습니다.

## 세터 정의하기

[`hybrid_property.setter()`](#sqlalchemy.ext.hybrid.hybrid_property.setter "sqlalchemy.ext.hybrid.hybrid_property.setter") 수정자를 사용하면 객체의 값을 수정할 수 있는 사용자 정의 세터 메서드를 구성할 수 있습니다:

```python
class Interval(Base):
    # ...

    @hybrid_property
    def length(self) -> int:
        return self.end - self.start

    @length.inplace.setter
    def _length_setter(self, value: int) -> None:
        self.end = self.start + value
```

이제 설정할 때 `length(self, value)` 메서드가 호출됩니다:

```python
>>> i1 = Interval(5, 10)
>>> i1.length
5
>>> i1.length = 12
>>> i1.end
17
```

## ORM 대량 INSERT 및 UPDATE 지원하기

하이브리드는 [ORM을 사용하는 INSERT, UPDATE, DELETE 문](../queryguide/dml.md#orm-expression-update-delete)에서 설명하는 ORM 대량 INSERT/UPDATE 연산에서의 사용을 지원합니다. DML 연산 안에 하이브리드 값을 제공하는 데 사용할 수 있는 두 가지 훅이 있습니다.

1. [`hybrid_property.update_expression()`](#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 훅은 하이브리드 어트리뷰트가 `UpdateBase.values()` 메서드에서 직접 참조될 때, UPDATE 또는 INSERT 문의 SET 절에 렌더링할 하나 이상의 표현식을 제공할 수 있는 메서드를 나타냅니다. 즉 [사용자 정의 WHERE 기준을 사용하는 ORM UPDATE와 DELETE](../queryguide/dml.md#orm-queryguide-update-delete-where) 및 [행별 SQL 표현식을 사용하는 ORM 대량 삽입](../queryguide/dml.md#orm-queryguide-insert-values)에 나온 사용법입니다
2. [`hybrid_property.bulk_dml()`](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml") 훅은 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")로 전송되는 개별 매개변수 딕셔너리를 가로챌 수 있는 메서드를 나타냅니다. 즉 [ORM 대량 INSERT 문](../queryguide/dml.md#orm-queryguide-bulk-insert) 및 [기본 키를 사용하는 ORM 대량 UPDATE](../queryguide/dml.md#orm-queryguide-bulk-update)에 나온 사용법입니다.

### update.values() 및 insert.values()와 함께 update_expression 사용하기

[`hybrid_property.update_expression()`](#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 데코레이터는 하이브리드가 [`update()`](../../core/dml.md#sqlalchemy.sql.expression.update "sqlalchemy.sql.expression.update") 또는 [`insert()`](../../core/dml.md#sqlalchemy.sql.expression.insert "sqlalchemy.sql.expression.insert") 문의 [`ValuesBase.values()`](../../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 절에서 사용될 때 호출되는 메서드를 나타냅니다. 이 메서드는 튜플 쌍의 리스트 `[(x1, y1), (x2, y2), ...]`를 반환하며, 이는 UPDATE 문의 SET 절에 `SET x1=y1, x2=y2, ...`로 확장됩니다.

[`from_dml_column()`](../../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column") 구성 요소는 같은 INSERT 또는 UPDATE 문에 함께 있을 수 있는 다른 열을 참조하는 SQL 표현식을 생성할 수 있고, 그러한 표현식이 없으면 원래 열을 참조하는 것으로 대체하므로 유용한 경우가 많습니다.

아래 예제에서 `total_price` 하이브리드는 주어진 “총 가격” 값을 [`ValuesBase.values()`](../../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 호출에 함께 있는 `tax_rate` 값으로 나누어 `price` 열을 도출합니다:

```python
from sqlalchemy import from_dml_column

class Product(Base):
    __tablename__ = "product"

    id: Mapped[int] = mapped_column(primary_key=True)
    price: Mapped[float]
    tax_rate: Mapped[float]

    @hybrid_property
    def total_price(self) -> float:
        return self.price * (1 + self.tax_rate)

    @total_price.inplace.update_expression
    @classmethod
    def _total_price_update_expression(
        cls, value: Any
    ) -> List[Tuple[Any, Any]]:
        return [(cls.price, value / (1 + from_dml_column(cls.tax_rate)))]
```

UPDATE 문에서 사용하면 [`from_dml_column()`](../../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column")은 데이터베이스 열의 기존 값이 아니라 [`ValuesBase.values()`](../../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values") 메서드에 전달된 값을 사용하는 `tax_rate` 열에 대한 참조를 생성합니다. 이를 통해 하이브리드는 같은 문에서 업데이트되는 다른 값에 접근할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import update
>>> print(
...     update(Product).values(
...         {Product.tax_rate: 0.08, Product.total_price: 125.00}
...     )
... )
UPDATE product SET tax_rate=:tax_rate, price=(:total_price / (:tax_rate + :param_1))
```

[`from_dml_column()`](../../core/sqlelement.md#sqlalchemy.sql.expression.from_dml_column "sqlalchemy.sql.expression.from_dml_column")이 참조하는 열(이 경우 `product.tax_rate`)이 [`ValuesBase.values()`](../../core/dml.md#sqlalchemy.sql.expression.ValuesBase.values "sqlalchemy.sql.expression.ValuesBase.values")에서 생략되면, 렌더링된 표현식은 원래 열을 사용하는 것으로 대체됩니다.

```pycon+sql
>>> from sqlalchemy import update
>>> print(update(Product).values({Product.total_price: 125.00}))
UPDATE product SET price=(:total_price / (tax_rate + :param_1))
```

### bulk_dml을 사용하여 대량 매개변수 딕셔너리 가로채기

버전 2.1에 추가.

매개변수 딕셔너리 리스트를 [`Session.execute()`](../session_api.md#sqlalchemy.orm.Session.execute "sqlalchemy.orm.Session.execute")와 같은 메서드에 전달하는 대량 연산의 경우, [`hybrid_property.bulk_dml()`](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml") 데코레이터는 각 딕셔너리를 받아 새 값으로 채울 수 있는 훅을 제공합니다.

[`hybrid_property.bulk_dml()`](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml") 훅의 구현은 매개변수 딕셔너리에서 다른 열 값을 조회할 수 있습니다:

```python
from typing import MutableMapping

class Product(Base):
    __tablename__ = "product"

    id: Mapped[int] = mapped_column(primary_key=True)
    price: Mapped[float]
    tax_rate: Mapped[float]

    @hybrid_property
    def total_price(self) -> float:
        return self.price * (1 + self.tax_rate)

    @total_price.inplace.bulk_dml
    @classmethod
    def _total_price_bulk_dml(
        cls, mapping: MutableMapping[str, Any], value: float
    ) -> None:
        mapping["price"] = value / (1 + mapping["tax_rate"])
```

이를 통해 파생된 값으로 대량 INSERT/UPDATE를 수행할 수 있습니다:

```python
# Bulk INSERT
session.execute(
    insert(Product),
    [
        {"tax_rate": 0.08, "total_price": 125.00},
        {"tax_rate": 0.05, "total_price": 110.00},
    ],
)
```

[`hybrid_property.bulk_dml()`](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml")로 데코레이트된 메서드는 매개변수 딕셔너리로만 호출되며, 주어진 딕셔너리에서 SQL 표현식을 사용할 수 없고 INSERT 또는 UPDATE 문의 매개변수에 전달될 리터럴 Python 값만 사용할 수 있다는 점에 유의하세요.

더 보기

[ORM을 사용하는 INSERT, UPDATE, DELETE 문](../queryguide/dml.md#orm-expression-update-delete) - ORM 지원 UPDATE 문에 관한 배경 설명 포함

## 관계 다루기

열 기반 데이터가 아니라 관련 객체를 다루는 하이브리드를 생성할 때도 본질적인 차이는 없습니다. 다만 별도의 표현식이 필요한 경우가 더 많은 경향이 있습니다. 여기서 보여 줄 두 가지 변형은 “조인 의존” 하이브리드와 “상관 서브쿼리” 하이브리드입니다.

### 조인 의존 관계 하이브리드

`User`를 `SavingsAccount`와 연관시키는 다음 선언적 매핑을 생각해 보겠습니다:

```python
from __future__ import annotations

from decimal import Decimal
from typing import cast
from typing import List
from typing import Optional

from sqlalchemy import ForeignKey
from sqlalchemy import Numeric
from sqlalchemy import String
from sqlalchemy import SQLColumnExpression
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class SavingsAccount(Base):
    __tablename__ = "account"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    balance: Mapped[Decimal] = mapped_column(Numeric(15, 5))

    owner: Mapped[User] = relationship(back_populates="accounts")

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))

    accounts: Mapped[List[SavingsAccount]] = relationship(
        back_populates="owner", lazy="selectin"
    )

    @hybrid_property
    def balance(self) -> Optional[Decimal]:
        if self.accounts:
            return self.accounts[0].balance
        else:
            return None

    @balance.inplace.setter
    def _balance_setter(self, value: Optional[Decimal]) -> None:
        assert value is not None

        if not self.accounts:
            account = SavingsAccount(owner=self)
        else:
            account = self.accounts[0]
        account.balance = value

    @balance.inplace.expression
    @classmethod
    def _balance_expression(cls) -> SQLColumnExpression[Optional[Decimal]]:
        return cast(
            "SQLColumnExpression[Optional[Decimal]]",
            SavingsAccount.balance,
        )
```

위의 하이브리드 프로퍼티 `balance`는 이 사용자의 계좌 목록에서 첫 번째 `SavingsAccount` 항목을 다룹니다. Python 내부의 게터/세터 메서드는 `accounts`를 `self`에서 사용할 수 있는 Python 리스트로 취급할 수 있습니다.

팁

위 예제의 `User.balance` 게터는 `self.accounts` 컬렉션에 접근하며, 이는 보통 `User.balance` [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 구성된 [`selectinload()`](../queryguide/relationships.md#sqlalchemy.orm.selectinload "sqlalchemy.orm.selectinload") 로더 전략을 통해 로드됩니다. [`relationship()`](../relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")에 별도로 명시하지 않았을 때의 기본 로더 전략은 요청 시 SQL을 내보내는 [`lazyload()`](../queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")입니다. asyncio를 사용할 때는 [`lazyload()`](../queryguide/relationships.md#sqlalchemy.orm.lazyload "sqlalchemy.orm.lazyload")와 같은 요청 시 로더가 지원되지 않으므로, asyncio를 사용할 때 이 하이브리드 접근자가 `self.accounts` 컬렉션에 접근할 수 있도록 주의해야 합니다.

표현식 수준에서는 `SavingsAccount`에 대한 적절한 조인이 존재하는 적절한 컨텍스트에서 `User` 클래스가 사용될 것으로 예상됩니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(
...     select(User, User.balance)
...     .join(User.accounts)
...     .filter(User.balance > 5000)
... )
SELECT "user".id AS user_id, "user".name AS user_name,
account.balance AS account_balance
FROM "user" JOIN account ON "user".id = account.user_id
WHERE account.balance > :balance_1
```

다만 인스턴스 수준 접근자는 `self.accounts`가 존재하는지조차 신경 써야 하는 반면, SQL 표현식 수준에서는 이 문제가 다르게 나타나며 기본적으로 외부 조인을 사용하게 된다는 점에 유의하세요.

```pycon+sql
>>> from sqlalchemy import select
>>> from sqlalchemy import or_
>>> print(
...     select(User, User.balance)
...     .outerjoin(User.accounts)
...     .filter(or_(User.balance < 5000, User.balance == None))
... )
SELECT "user".id AS user_id, "user".name AS user_name,
account.balance AS account_balance
FROM "user" LEFT OUTER JOIN account ON "user".id = account.user_id
WHERE account.balance <  :balance_1 OR account.balance IS NULL
```

### 상관 서브쿼리 관계 하이브리드

물론 둘러싼 쿼리의 조인 사용에 의존하는 대신, 하나의 열 표현식으로 이식성 있게 담을 수 있는 상관 서브쿼리를 사용할 수 있습니다. 상관 서브쿼리는 이식성이 더 좋지만 SQL 수준에서 성능이 더 나쁜 경우가 많습니다. [column_property 사용하기](../mapped_sql_expr.md#mapper-column-property-sql-expressions)에서 보여 준 것과 같은 기법을 사용하여, *모든* 계좌의 잔액을 집계하도록 `SavingsAccount` 예제를 조정하고 열 표현식에 상관 서브쿼리를 사용할 수 있습니다:

```python
from __future__ import annotations

from decimal import Decimal
from typing import List

from sqlalchemy import ForeignKey
from sqlalchemy import func
from sqlalchemy import Numeric
from sqlalchemy import select
from sqlalchemy import SQLColumnExpression
from sqlalchemy import String
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import relationship

class Base(DeclarativeBase):
    pass

class SavingsAccount(Base):
    __tablename__ = "account"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    balance: Mapped[Decimal] = mapped_column(Numeric(15, 5))

    owner: Mapped[User] = relationship(back_populates="accounts")

class User(Base):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))

    accounts: Mapped[List[SavingsAccount]] = relationship(
        back_populates="owner", lazy="selectin"
    )

    @hybrid_property
    def balance(self) -> Decimal:
        return sum(
            (acc.balance for acc in self.accounts), start=Decimal("0")
        )

    @balance.inplace.expression
    @classmethod
    def _balance_expression(cls) -> SQLColumnExpression[Decimal]:
        return (
            select(func.sum(SavingsAccount.balance))
            .where(SavingsAccount.user_id == cls.id)
            .label("total_balance")
        )
```

위 레시피는 상관 SELECT를 렌더링하는 `balance` 열을 제공합니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(User).filter(User.balance > 400))
SELECT "user".id, "user".name
FROM "user"
WHERE (
    SELECT sum(account.balance) AS sum_1 FROM account
    WHERE account.user_id = "user".id
) > :param_1
```

## 사용자 정의 비교자 만들기

하이브리드 프로퍼티에는 사용자 정의 비교자를 구성할 수 있는 도우미도 포함됩니다. 비교자 객체를 사용하면 각 SQLAlchemy 표현식 연산자의 동작을 개별적으로 사용자 지정할 수 있습니다. 이는 SQL 쪽에서 매우 독특한 동작을 하는 사용자 정의 타입을 만들 때 유용합니다.

참고

이 절에서 소개하는 [`hybrid_property.comparator()`](#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator") 데코레이터는 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression") 데코레이터의 사용을 **대체**합니다. 둘을 함께 사용할 수 없습니다.

아래 예제 클래스는 `word_insensitive`라는 어트리뷰트에 대해 대소문자를 구분하지 않는 비교를 허용합니다:

```python
from __future__ import annotations

from typing import Any

from sqlalchemy import ColumnElement
from sqlalchemy import func
from sqlalchemy.ext.hybrid import Comparator
from sqlalchemy.ext.hybrid import hybrid_property
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

class Base(DeclarativeBase):
    pass

class CaseInsensitiveComparator(Comparator[str]):
    def __eq__(self, other: Any) -> ColumnElement[bool]:  # type: ignore[override]  # noqa: E501
        return func.lower(self.__clause_element__()) == func.lower(other)

class SearchWord(Base):
    __tablename__ = "searchword"

    id: Mapped[int] = mapped_column(primary_key=True)
    word: Mapped[str]

    @hybrid_property
    def word_insensitive(self) -> str:
        return self.word.lower()

    @word_insensitive.inplace.comparator
    @classmethod
    def _word_insensitive_comparator(cls) -> CaseInsensitiveComparator:
        return CaseInsensitiveComparator(cls.word)
```

위에서 `word_insensitive`에 대한 SQL 표현식은 양쪽에 `LOWER()` SQL 함수를 적용합니다.

```pycon+sql
>>> from sqlalchemy import select
>>> print(select(SearchWord).filter_by(word_insensitive="Trucks"))
SELECT searchword.id, searchword.word
FROM searchword
WHERE lower(searchword.word) = lower(:lower_1)
```

위의 `CaseInsensitiveComparator`는 [`ColumnOperators`](../../core/sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators") 인터페이스의 일부를 구현합니다. 소문자 변환과 같은 “강제 변환” 연산은 [`Operators.operate()`](../../core/sqlelement.md#sqlalchemy.sql.expression.Operators.operate "sqlalchemy.sql.expression.Operators.operate")를 사용하여 모든 비교 연산(즉 `eq`, `lt`, `gt` 등)에 적용할 수 있습니다:

```python
class CaseInsensitiveComparator(Comparator):
    def operate(self, op, other, **kwargs):
        return op(
            func.lower(self.__clause_element__()),
            func.lower(other),
            **kwargs,
        )
```

## 서브클래스에서 하이브리드 프로퍼티 재사용하기

슈퍼클래스의 하이브리드를 참조하여, [`hybrid_property.getter()`](#sqlalchemy.ext.hybrid.hybrid_property.getter "sqlalchemy.ext.hybrid.hybrid_property.getter"), [`hybrid_property.setter()`](#sqlalchemy.ext.hybrid.hybrid_property.setter "sqlalchemy.ext.hybrid.hybrid_property.setter")와 같은 수정 메서드로 서브클래스에서 해당 메서드를 재정의할 수 있습니다. 이는 표준 Python `@property` 객체가 동작하는 방식과 비슷합니다:

```python
class FirstNameOnly(Base):
    # ...

    first_name: Mapped[str]

    @hybrid_property
    def name(self) -> str:
        return self.first_name

    @name.inplace.setter
    def _name_setter(self, value: str) -> None:
        self.first_name = value

class FirstNameLastName(FirstNameOnly):
    # ...

    last_name: Mapped[str]

    # 'inplace' is not used here; calling getter creates a copy
    # of FirstNameOnly.name that is local to FirstNameLastName
    @FirstNameOnly.name.getter
    def name(self) -> str:
        return self.first_name + " " + self.last_name

    @name.inplace.setter
    def _name_setter(self, value: str) -> None:
        self.first_name, self.last_name = value.split(" ", 1)
```

위에서 `FirstNameLastName` 클래스는 `FirstNameOnly.name`의 하이브리드를 참조하여, 그 게터와 세터를 서브클래스에 맞게 고쳐 사용합니다.

슈퍼클래스에 대한 첫 번째 참조로 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression")과 [`hybrid_property.comparator()`](#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator")만 재정의하면, 이 이름은 클래스 수준에서 반환되는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 객체에 있는 같은 이름의 접근자와 충돌합니다. 부모 클래스 디스크립터를 직접 참조하면서 이러한 메서드를 재정의하려면, 계측된 어트리뷰트를 하이브리드 객체로 되돌려 역참조하는 특별한 한정자 [`hybrid_property.overrides`](#sqlalchemy.ext.hybrid.hybrid_property.overrides "sqlalchemy.ext.hybrid.hybrid_property.overrides")를 추가하세요:

```python
class FirstNameLastName(FirstNameOnly):
    # ...

    last_name: Mapped[str]

    @FirstNameOnly.name.overrides.expression
    @classmethod
    def name(cls):
        return func.concat(cls.first_name, " ", cls.last_name)
```

## 하이브리드 값 객체

앞의 [사용자 정의 비교자 만들기](#hybrid-custom-comparators)에서 보여 준 예제에서 `SearchWord` 인스턴스의 `word_insensitive` 어트리뷰트를 일반 Python 문자열과 비교하면, 일반 Python 문자열은 소문자로 강제 변환되지 않습니다. 우리가 만든 `CaseInsensitiveComparator`는 `@word_insensitive.comparator`가 반환하며 SQL 쪽에만 적용되기 때문입니다.

사용자 정의 비교자의 더 포괄적인 형태는 **하이브리드 값 객체**를 구성하는 것입니다. 이 기법은 대상 값이나 표현식을 값 객체에 적용하고, 접근자는 모든 경우에 이 값 객체를 반환합니다. 값 객체를 사용하면 SQL 표현식 쪽과 Python 값 쪽 모두에서 값에 대한 모든 연산과 비교되는 값이 처리되는 방식을 제어할 수 있습니다. 이전의 `CaseInsensitiveComparator` 클래스를 새 `CaseInsensitiveWord` 클래스로 교체합니다:

```python
from sqlalchemy import func
from sqlalchemy.ext.hybrid import Comparator

class CaseInsensitiveWord(Comparator):
    "Hybrid value representing a lower case representation of a word."

    def __init__(self, word):
        if isinstance(word, str):
            self.word = word.lower()
        else:
            self.word = func.lower(word)

    def operate(self, op, other, **kwargs):
        if not isinstance(other, CaseInsensitiveWord):
            other = CaseInsensitiveWord(other)
        return op(self.word, other.word, **kwargs)

    def __clause_element__(self):
        return self.word

    def __str__(self):
        return self.word

    key = "word"
    "Label to apply to Query tuple results"
```

위에서 `CaseInsensitiveWord` 객체는 SQL 함수일 수도 있고 Python 네이티브 문자열일 수도 있는 `self.word`를 나타냅니다. 하이브리드 값 객체는 SQL 표현식 구성 요소에서 사용될 때 SQL을 지원하는 값으로 강제 변환될 수 있게 하는 `__clause_element__()`와, `__eq__()`와 같은 Python 비교 메서드를 구현해야 합니다. 위 예제에서는 [`Comparator`](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator")를 서브클래스화하고 `operate()` 메서드를 재정의하여 이를 달성합니다.

데이터클래스로 값 객체 만들기

하이브리드 값 객체는 Python 데이터클래스로도 구현할 수 있습니다. 생성 시 값을 수정해야 한다면 `__post_init__()` 데이터클래스 메서드를 사용하세요. “하이브리드” 방식으로 동작하는 인스턴스 변수는 일반 Python 값의 인스턴스이거나, 해당 타입에 대해 제네릭화된 [`SQLColumnExpression`](../../core/sqlelement.md#sqlalchemy.sql.expression.SQLColumnExpression "sqlalchemy.sql.expression.SQLColumnExpression")의 인스턴스일 수 있습니다. 또한 [`Comparator`](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator") 클래스가 비교 기능을 제공하므로 데이터클래스의 비교 기능은 반드시 비활성화하세요:

```python
from sqlalchemy import func
from sqlalchemy.ext.hybrid import Comparator
from dataclasses import dataclass

@dataclass(eq=False)
class CaseInsensitiveWord(Comparator):
    word: str | SQLColumnExpression[str]

    def __post_init__(self):
        if isinstance(self.word, str):
            self.word = self.word.lower()
        else:
            self.word = func.lower(self.word)

    def operate(self, op, other, **kwargs):
        if not isinstance(other, CaseInsensitiveWord):
            other = CaseInsensitiveWord(other)
        return op(self.word, other.word, **kwargs)

    def __clause_element__(self):
        return self.word
```

`__clause_element__()`를 제공하면, 이제 `SearchWord` 클래스는 하나의 하이브리드 메서드에서 조건 없이 `CaseInsensitiveWord` 객체를 제공할 수 있으며, 값 기반 컨텍스트와 SQL 컨텍스트 모두에서 적절하게 동작하는 객체를 반환합니다:

```python
class SearchWord(Base):
    __tablename__ = "searchword"
    id: Mapped[int] = mapped_column(primary_key=True)
    word: Mapped[str]

    @hybrid_property
    def word_insensitive(self) -> CaseInsensitiveWord:
        return CaseInsensitiveWord(self.word)
```

클래스 수준의 `CaseInsensitiveWord`는 SQL 구성 요소에서 동작합니다.

```pycon+sql
>>> print(select(SearchWord).filter(SearchWord.word_insensitive == "Trucks"))
SELECT searchword.id AS searchword_id, searchword.word AS searchword_word
FROM searchword
WHERE lower(searchword.word) = :lower_1
```

또한 [`Comparator`](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator")를 서브클래스화하고 `operate()` 구현을 제공함으로써, `word_insensitive` 어트리뷰트는 SQL 표현식과 Python 표현식을 포함하여 어디서나 대소문자를 구분하지 않는 비교 동작을 갖습니다(여기서 Python 값은 Python 쪽에서 소문자로 변환됩니다).

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> sw1 = aliased(SearchWord)
>>> sw2 = aliased(SearchWord)
>>> print(
...     select(sw1.word_insensitive, sw2.word_insensitive).filter(
...         sw1.word_insensitive > sw2.word_insensitive
...     )
... )
SELECT lower(searchword_1.word) AS lower_1,
lower(searchword_2.word) AS lower_2
FROM searchword AS searchword_1, searchword AS searchword_2
WHERE lower(searchword_1.word) > lower(searchword_2.word)
```

Python 전용 표현식:

```python
>>> ws1 = SearchWord(word="SomeWord")
>>> ws1.word_insensitive == "sOmEwOrD"
True
>>> ws1.word_insensitive == "XOmEwOrX"
False
>>> print(ws1.word_insensitive)
someword
```

하이브리드 값 패턴은 타임스탬프, 시간 차이, 측정 단위, 통화, 암호화된 비밀번호처럼 여러 표현을 가질 수 있는 모든 종류의 값에 매우 유용합니다.

더 보기

[Hybrids and Value Agnostic Types](https://techspot.zzzeek.org/2011/10/21/hybrids-and-value-agnostic-types/) - techspot.zzzeek.org 블로그

[Value Agnostic Types, Part II](https://techspot.zzzeek.org/2011/10/29/value-agnostic-types-part-ii/) - techspot.zzzeek.org 블로그

### 복합 하이브리드 값 객체

[하이브리드 값 객체](#hybrid-value-objects)의 기능은 “복합” 형태를 지원하도록 확장할 수도 있습니다. 이 패턴에서 SQLAlchemy 하이브리드는 [복합 열 타입](../composites.md#mapper-composite) 기능을 통해 ORM에서 네이티브로 사용할 수 있는 기능의 대부분(전부는 아님)에 가까워지기 시작합니다. 하이브리드를 사용하여 해당 절의 `Point` 및 `Vertex` 예제를 흉내 낼 수 있으며, 여기서 `Point`는 하이브리드 값 객체가 되도록 수정됩니다:

```python
from dataclasses import dataclass

from sqlalchemy import tuple_
from sqlalchemy.ext.hybrid import Comparator
from sqlalchemy import SQLColumnExpression

@dataclass(eq=False)
class Point(Comparator):
    x: int | SQLColumnExpression[int]
    y: int | SQLColumnExpression[int]

    def operate(self, op, other, **kwargs):
        return op(self.x, other.x) & op(self.y, other.y)

    def __clause_element__(self):
        return tuple_(self.x, self.y)
```

위에서 `operate()` 메서드는 가장 “하이브리드”다운 동작이 일어나는 곳입니다. 비트 연산자 `&`와 함께 `op()`(사용 중인 Python 연산자 함수)를 활용하여, SQL 컨텍스트에서는 SQL AND 연산자를, Python 불리언 컨텍스트에서는 불리언 “and”를 제공합니다.

이어서, 이를 소유하는 `Vertex` 클래스는 이제 하이브리드를 사용하여 `start`와 `end`를 나타냅니다:

```python
from sqlalchemy.orm import DeclarativeBase, Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.ext.hybrid import hybrid_property

class Base(DeclarativeBase):
    pass

class Vertex(Base):
    __tablename__ = "vertices"

    id: Mapped[int] = mapped_column(primary_key=True)

    x1: Mapped[int]
    y1: Mapped[int]
    x2: Mapped[int]
    y2: Mapped[int]

    @hybrid_property
    def start(self) -> Point:
        return Point(self.x1, self.y1)

    @start.inplace.setter
    def _set_start(self, value: Point) -> None:
        self.x1 = value.x
        self.y1 = value.y

    @hybrid_property
    def end(self) -> Point:
        return Point(self.x2, self.y2)

    @end.inplace.setter
    def _set_end(self, value: Point) -> None:
        self.x2 = value.x
        self.y2 = value.y

    def __repr__(self) -> str:
        return f"Vertex(start={self.start}, end={self.end})"
```

위 매핑을 사용하면 `Vertex.start`와 `Vertex.end`를 사용하여 Python 또는 SQL 수준에서 표현식을 사용할 수 있습니다:

```python
>>> v1 = Vertex(start=Point(3, 4), end=Point(15, 10))
>>> v1.end == Point(15, 10)
True
>>> stmt = (
...     select(Vertex)
...     .where(Vertex.start == Point(3, 4))
...     .where(Vertex.end < Point(7, 8))
... )
>>> print(stmt)
SELECT vertices.id, vertices.x1, vertices.y1, vertices.x2, vertices.y2
FROM vertices
WHERE vertices.x1 = :x1_1 AND vertices.y1 = :y1_1 AND vertices.x2 < :x2_1 AND vertices.y2 < :y2_1
```

#### 복합 값 객체의 DML 지원

`Point`와 같은 복합 값 객체는 ORM의 DML 기능에서도 사용할 수 있습니다. [`hybrid_property.update_expression()`](#sqlalchemy.ext.hybrid.hybrid_property.update_expression "sqlalchemy.ext.hybrid.hybrid_property.update_expression") 데코레이터를 사용하면 하이브리드가 UPDATE 및 INSERT 문에서 복합 값을 여러 열 할당으로 확장할 수 있습니다:

```python
class Location(Base):
    __tablename__ = "location"

    id: Mapped[int] = mapped_column(primary_key=True)
    x: Mapped[int]
    y: Mapped[int]

    @hybrid_property
    def coordinates(self) -> Point:
        return Point(self.x, self.y)

    @coordinates.inplace.update_expression
    @classmethod
    def _coordinates_update_expression(
        cls, value: Any
    ) -> List[Tuple[Any, Any]]:
        assert isinstance(value, Point)
        return [(cls.x, value.x), (cls.y, value.y)]
```

이를 통해 UPDATE 문이 복합 값과 함께 동작할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import update
>>> print(
...     update(Location)
...     .where(Location.id == 5)
...     .values({Location.coordinates: Point(25, 17)})
... )
UPDATE location SET x=:x, y=:y WHERE location.id = :id_1
```

매개변수 딕셔너리를 사용하는 대량 연산의 경우, [`hybrid_property.bulk_dml()`](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml "sqlalchemy.ext.hybrid.hybrid_property.bulk_dml") 데코레이터는 복합 값을 개별 열 값으로 변환하는 훅을 제공합니다:

```python
from typing import MutableMapping

class Location(Base):
    # ... (same as above)

    @coordinates.inplace.bulk_dml
    @classmethod
    def _coordinates_bulk_dml(
        cls, mapping: MutableMapping[str, Any], value: Point
    ) -> None:
        mapping["x"] = value.x
        mapping["y"] = value.y
```

이를 통해 복합 값으로 대량 연산을 수행할 수 있습니다:

```python
# Bulk INSERT
session.execute(
    insert(Location),
    [
        {"id": 1, "coordinates": Point(10, 20)},
        {"id": 2, "coordinates": Point(30, 40)},
    ],
)

# Bulk UPDATE
session.execute(
    update(Location),
    [
        {"id": 1, "coordinates": Point(15, 25)},
        {"id": 2, "coordinates": Point(35, 45)},
    ],
)
```

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [Comparator](#sqlalchemy.ext.hybrid.Comparator) | 하이브리드와 함께 사용할 사용자 정의 [`PropComparator`](../internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.interfaces.PropComparator") 클래스를 쉽게 구성할 수 있게 하는 도우미 클래스입니다. |
| [hybrid_method](#sqlalchemy.ext.hybrid.hybrid_method) | 인스턴스 수준과 클래스 수준 동작을 모두 갖는 Python 객체 메서드를 정의할 수 있게 하는 데코레이터입니다. |
| [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property) | 인스턴스 수준과 클래스 수준 동작을 모두 갖는 Python 디스크립터를 정의할 수 있게 하는 데코레이터입니다. |
| [HybridExtensionType](#sqlalchemy.ext.hybrid.HybridExtensionType) |  |

***class* sqlalchemy.ext.hybrid.hybrid_method**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrInfo`](../internals.md#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo"), `typing.Generic`

  인스턴스 수준과 클래스 수준 동작을 모두 갖는 Python 객체 메서드를 정의할 수 있게 하는 데코레이터입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.hybrid.hybrid_method.__init__)() | 새 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")를 생성합니다. |
  | [expression](#sqlalchemy.ext.hybrid.hybrid_method.expression)() | SQL 표현식을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [extension_type](#sqlalchemy.ext.hybrid.hybrid_method.extension_type) | 확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다 |
  | [inplace](#sqlalchemy.ext.hybrid.hybrid_method.inplace) | 이 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")의 제자리 변경자를 반환합니다. |
  | [is_attribute](#sqlalchemy.ext.hybrid.hybrid_method.is_attribute) | 이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다. |

  ***method* [`sqlalchemy.ext.hybrid.hybrid_method.`](#sqlalchemy.ext.hybrid.hybrid_method)__init__(*func: Callable[[Concatenate[Any, _P]], _R]*, *expr: Callable[[Concatenate[Any, _P]], SQLCoreOperations[_R]] | None = None*)**
    새 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")를 생성합니다.

    일반적으로 데코레이터를 통해 사용합니다:

    ```python
    from sqlalchemy.ext.hybrid import hybrid_method

    class SomeClass:
        @hybrid_method
        def value(self, x, y):
            return self._value + x + y

        @value.expression
        @classmethod
        def value(cls, x, y):
            return func.some_function(cls._value, x, y)
    ```

  ***method* [`sqlalchemy.ext.hybrid.hybrid_method.`](#sqlalchemy.ext.hybrid.hybrid_method)expression(*expr: Callable[[Concatenate[Any, _P]], SQLCoreOperations[_R]]*) → [hybrid_method](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")[_P, _R]**
    SQL 표현식을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다.

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_method.`](#sqlalchemy.ext.hybrid.hybrid_method)extension_type*: [InspectionAttrExtensionType](../internals.md#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")* *= 'HYBRID_METHOD'***
    확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다

    더 보기

    [`HybridExtensionType`](#sqlalchemy.ext.hybrid.HybridExtensionType "sqlalchemy.ext.hybrid.HybridExtensionType")

    [`AssociationProxyExtensionType`](associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType "sqlalchemy.ext.associationproxy.AssociationProxyExtensionType")

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_method.`](#sqlalchemy.ext.hybrid.hybrid_method)inplace**
    이 [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method")의 제자리 변경자를 반환합니다.

    [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method") 클래스는 [`hybrid_method.expression()`](#sqlalchemy.ext.hybrid.hybrid_method.expression "sqlalchemy.ext.hybrid.hybrid_method.expression") 데코레이터가 호출될 때 이미 “제자리” 변경을 수행하므로, 이 어트리뷰트는 Self를 반환합니다.

    버전 2.0.4에 추가.

    더 보기

    [inplace를 사용하여 pep-484를 준수하는 하이브리드 프로퍼티 생성하기](#hybrid-pep484-naming)

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_method.`](#sqlalchemy.ext.hybrid.hybrid_method)is_attribute *= True***
    이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다.

    이는 여러 타입 중 하나를 참조할 수 있습니다. 보통 [`MapperProperty`](../internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 대신하여 어트리뷰트 이벤트를 처리하는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")입니다. 그러나 [`AssociationProxy`](associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")나 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 같은 확장 타입일 수도 있습니다. [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type")은 특정 하위 타입을 식별하는 상수를 참조합니다.

    더 보기

    [`Mapper.all_orm_descriptors`](../mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

***class* sqlalchemy.ext.hybrid.hybrid_property**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrInfo`](../internals.md#sqlalchemy.orm.InspectionAttrInfo "sqlalchemy.orm.base.InspectionAttrInfo"), `sqlalchemy.orm.base.ORMDescriptor`

  인스턴스 수준과 클래스 수준 동작을 모두 갖는 Python 디스크립터를 정의할 수 있게 하는 데코레이터입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.hybrid.hybrid_property.__init__)() | 새 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")를 생성합니다. |
  | [bulk_dml](#sqlalchemy.ext.hybrid.hybrid_property.bulk_dml)() | 대량 DML을 위한 세터를 정의합니다. |
  | [comparator](#sqlalchemy.ext.hybrid.hybrid_property.comparator)() | 사용자 정의 비교자를 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [deleter](#sqlalchemy.ext.hybrid.hybrid_property.deleter)() | 삭제 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [expression](#sqlalchemy.ext.hybrid.hybrid_property.expression)() | SQL 표현식을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [extension_type](#sqlalchemy.ext.hybrid.hybrid_property.extension_type) | 확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다 |
  | [getter](#sqlalchemy.ext.hybrid.hybrid_property.getter)() | 게터 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [inplace](#sqlalchemy.ext.hybrid.hybrid_property.inplace) | 이 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")의 제자리 변경자를 반환합니다. |
  | [is_attribute](#sqlalchemy.ext.hybrid.hybrid_property.is_attribute) | 이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다. |
  | [overrides](#sqlalchemy.ext.hybrid.hybrid_property.overrides) | 기존 어트리뷰트를 재정의하는 메서드의 접두사입니다. |
  | [setter](#sqlalchemy.ext.hybrid.hybrid_property.setter)() | 세터 메서드를 정의하는 수정 데코레이터를 제공합니다. |
  | [update_expression](#sqlalchemy.ext.hybrid.hybrid_property.update_expression)() | UPDATE 튜플을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다. |

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)__init__(*fget: _HybridGetterType[_T]*, *fset: _HybridSetterType[_T] | None = None*, *fdel: _HybridDeleterType[_T] | None = None*, *expr: _HybridExprCallableType[_T] | None = None*, *custom_comparator: [Comparator](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator")[_T] | None = None*, *update_expr: _HybridUpdaterType[_T] | None = None*, *bulk_dml_setter: _HybridBulkDMLType[_T] | None = None*)**
    새 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")를 생성합니다.

    일반적으로 데코레이터를 통해 사용합니다:

    ```python
    from sqlalchemy.ext.hybrid import hybrid_property

    class SomeClass:
        @hybrid_property
        def value(self):
            return self._value

        @value.setter
        def value(self, value):
            self._value = value
    ```

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)bulk_dml(*meth: _HybridBulkDMLType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    대량 DML을 위한 세터를 정의합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)comparator(*comparator: _HybridComparatorCallableType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    사용자 정의 비교자를 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다.

    데코레이트된 메서드의 반환값은 [`Comparator`](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator")의 인스턴스여야 합니다.

    참고

    [`hybrid_property.comparator()`](#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator") 데코레이터는 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression") 데코레이터의 사용을 **대체**합니다. 둘을 함께 사용할 수 없습니다.

    하이브리드가 클래스 수준에서 호출되면, 여기서 주어진 [`Comparator`](#sqlalchemy.ext.hybrid.Comparator "sqlalchemy.ext.hybrid.Comparator") 객체는 ORM이 다른 매핑된 어트리뷰트를 나타내는 데 사용하는 것과 같은 종류의 객체인 특수한 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 안에 래핑됩니다. 이렇게 하는 이유는 전달된 원래 비교자 객체를 수정하지 않고도, 반환되는 구조 안에 docstring이나 하이브리드 자체에 대한 참조와 같은 다른 클래스 수준 어트리뷰트를 유지하기 위해서입니다.

    참고

    소유 클래스에서 하이브리드 프로퍼티를 참조하면(예: `SomeClass.some_hybrid`), 표현식 또는 비교자 객체를 이 하이브리드 객체로서 나타내는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")의 인스턴스가 반환됩니다. 그러나 그 객체 자체에 `expression` 및 `comparator`라는 접근자가 있으므로, 서브클래스에서 이러한 데코레이터를 재정의하려고 할 때는 먼저 [`hybrid_property.overrides`](#sqlalchemy.ext.hybrid.hybrid_property.overrides "sqlalchemy.ext.hybrid.hybrid_property.overrides") 수정자를 사용하여 한정해야 할 수 있습니다. 자세한 내용은 해당 수정자를 참고하세요.

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)deleter(*fdel: _HybridDeleterType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    삭제 메서드를 정의하는 수정 데코레이터를 제공합니다.

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)expression(*expr: _HybridExprCallableType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    SQL 표현식을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다.

    하이브리드가 클래스 수준에서 호출되면, 여기서 주어진 SQL 표현식은 ORM이 다른 매핑된 어트리뷰트를 나타내는 데 사용하는 것과 같은 종류의 객체인 특수한 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute") 안에 래핑됩니다. 이렇게 하는 이유는 전달된 원래 SQL 표현식을 수정하지 않고도, 반환되는 구조 안에 docstring이나 하이브리드 자체에 대한 참조와 같은 다른 클래스 수준 어트리뷰트를 유지하기 위해서입니다.

    참고

    소유 클래스에서 하이브리드 프로퍼티를 참조하면(예: `SomeClass.some_hybrid`), 표현식 또는 비교자 객체와 이 하이브리드 객체를 나타내는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")의 인스턴스가 반환됩니다. 그러나 그 객체 자체에 `expression` 및 `comparator`라는 접근자가 있으므로, 서브클래스에서 이러한 데코레이터를 재정의하려고 할 때는 먼저 [`hybrid_property.overrides`](#sqlalchemy.ext.hybrid.hybrid_property.overrides "sqlalchemy.ext.hybrid.hybrid_property.overrides") 수정자를 사용하여 한정해야 할 수 있습니다. 자세한 내용은 해당 수정자를 참고하세요.

    더 보기

    [어트리뷰트 동작과 구별되는 표현식 동작 정의하기](#hybrid-distinct-expression)

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)extension_type*: [InspectionAttrExtensionType](../internals.md#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")* *= 'HYBRID_PROPERTY'***
    확장 타입이 있으면 그 타입입니다. 기본값은 `NotExtension.NOT_EXTENSION`입니다

    더 보기

    [`HybridExtensionType`](#sqlalchemy.ext.hybrid.HybridExtensionType "sqlalchemy.ext.hybrid.HybridExtensionType")

    [`AssociationProxyExtensionType`](associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxyExtensionType "sqlalchemy.ext.associationproxy.AssociationProxyExtensionType")

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)getter(*fget: _HybridGetterType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    게터 메서드를 정의하는 수정 데코레이터를 제공합니다.

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)inplace**
    이 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")의 제자리 변경자를 반환합니다.

    이는 하이브리드를 제자리에서 변경할 수 있게 하여, 특정 이름의 첫 번째 하이브리드 메서드를 재사용해 메서드를 더 추가하면서도 그 메서드들에 같은 이름을 붙일 필요가 없게 합니다. 예를 들면 다음과 같습니다:

    ```python
    class Interval(Base):
        # ...

        @hybrid_property
        def radius(self) -> float:
            return abs(self.length) / 2

        @radius.inplace.setter
        def _radius_setter(self, value: float) -> None:
            self.length = value * 2

        @radius.inplace.expression
        def _radius_expression(cls) -> ColumnElement[float]:
            return type_coerce(func.abs(cls.length) / 2, Float)
    ```

    버전 2.0.4에 추가.

    더 보기

    [inplace를 사용하여 pep-484를 준수하는 하이브리드 프로퍼티 생성하기](#hybrid-pep484-naming)

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)is_attribute *= True***
    이 객체가 Python [디스크립터](../../glossary.md#term-descriptor)이면 True입니다.

    이는 여러 타입 중 하나를 참조할 수 있습니다. 보통 [`MapperProperty`](../internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")를 대신하여 어트리뷰트 이벤트를 처리하는 [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")입니다. 그러나 [`AssociationProxy`](associationproxy.md#sqlalchemy.ext.associationproxy.AssociationProxy "sqlalchemy.ext.associationproxy.AssociationProxy")나 [`hybrid_property`](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property") 같은 확장 타입일 수도 있습니다. [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type")은 특정 하위 타입을 식별하는 상수를 참조합니다.

    더 보기

    [`Mapper.all_orm_descriptors`](../mapping_api.md#sqlalchemy.orm.Mapper.all_orm_descriptors "sqlalchemy.orm.Mapper.all_orm_descriptors")

  ***attribute* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)overrides**
    기존 어트리뷰트를 재정의하는 메서드의 접두사입니다.

    [`hybrid_property.overrides`](#sqlalchemy.ext.hybrid.hybrid_property.overrides "sqlalchemy.ext.hybrid.hybrid_property.overrides") 접근자는 단순히 이 하이브리드 객체를 반환합니다. 부모 클래스의 클래스 수준에서 호출하면 이 수준에서 보통 반환되는 “계측된 어트리뷰트”를 역참조하여, [`QueryableAttribute`](../internals.md#sqlalchemy.orm.QueryableAttribute "sqlalchemy.orm.QueryableAttribute")에 보통 존재하는 같은 이름의 어트리뷰트와 충돌하지 않고 [`hybrid_property.expression()`](#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression") 및 [`hybrid_property.comparator()`](#sqlalchemy.ext.hybrid.hybrid_property.comparator "sqlalchemy.ext.hybrid.hybrid_property.comparator")와 같은 수정 데코레이터를 사용할 수 있게 합니다:

    ```python
    class SuperClass:
        # ...

        @hybrid_property
        def foobar(self):
            return self._foobar

    class SubClass(SuperClass):
        # ...

        @SuperClass.foobar.overrides.expression
        def foobar(cls):
            return func.subfoobar(self._foobar)
    ```

    더 보기

    [서브클래스에서 하이브리드 프로퍼티 재사용하기](#hybrid-reuse-subclass)

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)setter(*fset: _HybridSetterType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    세터 메서드를 정의하는 수정 데코레이터를 제공합니다.

  ***method* [`sqlalchemy.ext.hybrid.hybrid_property.`](#sqlalchemy.ext.hybrid.hybrid_property)update_expression(*meth: _HybridUpdaterType[_T]*) → [hybrid_property](#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")[_T]**
    UPDATE 튜플을 생성하는 메서드를 정의하는 수정 데코레이터를 제공합니다.

    이 메서드는 UPDATE 문의 SET 절에 렌더링될 값인 하나의 값을 받습니다. 그런 다음 메서드는 이 값을 최종 SET 절에 맞는 개별 열 표현식으로 처리하여 2-튜플의 시퀀스로 반환해야 합니다. 각 튜플은 키로 열 표현식을, 그리고 렌더링할 값을 포함합니다.

    예를 들면 다음과 같습니다:

    ```python
    class Person(Base):
        # ...

        first_name = Column(String)
        last_name = Column(String)

        @hybrid_property
        def fullname(self):
            return first_name + " " + last_name

        @fullname.update_expression
        def fullname(cls, value):
            fname, lname = value.split(" ", 1)
            return [(cls.first_name, fname), (cls.last_name, lname)]
    ```

***class* sqlalchemy.ext.hybrid.Comparator**
  *상속 원본*: [`sqlalchemy.orm.PropComparator`](../internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")

  하이브리드와 함께 사용할 사용자 정의 [`PropComparator`](../internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.interfaces.PropComparator") 클래스를 쉽게 구성할 수 있게 하는 도우미 클래스입니다.

***class* sqlalchemy.ext.hybrid.HybridExtensionType**
  *상속 원본*: [`sqlalchemy.orm.base.InspectionAttrExtensionType`](../internals.md#sqlalchemy.orm.InspectionAttrExtensionType "sqlalchemy.orm.base.InspectionAttrExtensionType")

  | Member Name | 설명 |
  | --- | --- |
  | [HYBRID_METHOD](#sqlalchemy.ext.hybrid.HybridExtensionType.HYBRID_METHOD) | [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method") 타입의 `InspectionAttr`을 나타내는 심볼입니다. |
  | [HYBRID_PROPERTY](#sqlalchemy.ext.hybrid.HybridExtensionType.HYBRID_PROPERTY) |  |

  ***attribute* [`sqlalchemy.ext.hybrid.HybridExtensionType.`](#sqlalchemy.ext.hybrid.HybridExtensionType)HYBRID_METHOD *= 'HYBRID_METHOD'***
    [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method") 타입의 `InspectionAttr`을 나타내는 심볼입니다.

    [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type") 어트리뷰트에 할당됩니다.

    더 보기

    `Mapper.all_orm_attributes`

  ***attribute* [`sqlalchemy.ext.hybrid.HybridExtensionType.`](#sqlalchemy.ext.hybrid.HybridExtensionType)HYBRID_PROPERTY *= 'HYBRID_PROPERTY'***
    **`InspectionAttr`이 다음 타입임을 나타내는 심벌입니다.**
      [`hybrid_method`](#sqlalchemy.ext.hybrid.hybrid_method "sqlalchemy.ext.hybrid.hybrid_method") 타입입니다.

    [`InspectionAttr.extension_type`](../internals.md#sqlalchemy.orm.InspectionAttr.extension_type "sqlalchemy.orm.InspectionAttr.extension_type") 어트리뷰트에 할당됩니다.

    더 보기

    `Mapper.all_orm_attributes`
