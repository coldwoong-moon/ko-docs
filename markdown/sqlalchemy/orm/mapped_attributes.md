<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/mapped_attributes.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 어트리뷰트 동작 변경하기

이 섹션에서는 [`mapped_column()`](mapping_api.md#sqlalchemy.orm.mapped_column "sqlalchemy.orm.mapped_column"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등으로 매핑된 것을 포함하여 ORM 매핑된 어트리뷰트의 동작을 수정하는 데 사용하는 기능과 기법을 설명합니다.

## 간단한 검증기

어트리뷰트에 “검증” 루틴을 빠르게 추가하는 방법은 [`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터를 사용하는 것입니다. 어트리뷰트 검증기는 예외를 일으켜 어트리뷰트의 값을 변경하는 과정을 중단하거나, 주어진 값을 다른 것으로 바꿀 수 있습니다. 모든 어트리뷰트 확장과 마찬가지로 검증기는 일반 사용자 코드에서만 호출되며, ORM이 객체를 채울 때는 실행되지 않습니다:

```python
from sqlalchemy.orm import validates

class EmailAddress(Base):
    __tablename__ = "address"

    id = mapped_column(Integer, primary_key=True)
    email = mapped_column(String)

    @validates("email")
    def validate_email(self, key, address):
        if "@" not in address:
            raise ValueError("failed simple email validation")
        return address
```

검증기는 컬렉션에 항목이 추가될 때 컬렉션 추가 이벤트도 받습니다:

```python
from sqlalchemy.orm import validates

class User(Base):
    # ...

    addresses = relationship("Address")

    @validates("addresses")
    def validate_address(self, key, address):
        if "@" not in address.email:
            raise ValueError("failed simplified email validation")
        return address
```

버려지는 값에는 검증이 필요하지 않다고 보는 것이 일반적이므로, 검증 함수는 기본적으로 컬렉션 제거 이벤트에 대해서는 실행되지 않습니다. 그러나 데코레이터에 `include_removes=True`를 지정하면 [`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates")가 이러한 이벤트를 받을 수 있습니다. 이 플래그를 설정하면 검증 함수는 추가 불리언 인수를 받아야 하며, 이 인수가 `True`이면 작업이 제거임을 나타냅니다:

```python
from sqlalchemy.orm import validates

class User(Base):
    # ...

    addresses = relationship("Address")

    @validates("addresses", include_removes=True)
    def validate_address(self, key, address, is_remove):
        if is_remove:
            raise ValueError("not allowed to remove items from the collection")
        else:
            if "@" not in address.email:
                raise ValueError("failed simplified email validation")
            return address
```

상호 의존하는 검증기가 backref로 연결된 경우도 `include_backrefs=False` 옵션으로 조정할 수 있습니다. 이 옵션을 `False`로 설정하면 backref의 결과로 이벤트가 일어난 경우 검증 함수가 실행되지 않습니다:

```python
from sqlalchemy.orm import validates

class User(Base):
    # ...

    addresses = relationship("Address", backref="user")

    @validates("addresses", include_backrefs=False)
    def validate_address(self, key, address):
        if "@" not in address:
            raise ValueError("failed simplified email validation")
        return address
```

위에서 `some_address.user = some_user`처럼 `Address.user`에 할당하면, `some_user.addresses`에 추가가 일어나더라도 `validate_address()` 함수는 실행되지 *않습니다*. 이벤트가 backref 때문에 일어났기 때문입니다.

[`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터는 어트리뷰트 이벤트 위에 만들어진 편의 함수라는 점에 유의하세요. 어트리뷰트 변경 동작의 구성을 더 세밀하게 제어해야 하는 애플리케이션은 [`AttributeEvents`](events.md#sqlalchemy.orm.AttributeEvents "sqlalchemy.orm.AttributeEvents")에서 설명하는 이 시스템을 활용할 수 있습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [validates](#sqlalchemy.orm.validates)(*names, [include_removes, include_backrefs]) | 메서드를 하나 이상의 이름이 지정된 프로퍼티에 대한 ‘검증기’로 데코레이트합니다. |

***function* sqlalchemy.orm.validates(names: str*, *include_removes: bool = False*, *include_backrefs: bool = True*) → Callable[[_Fn], _Fn]**
  메서드를 하나 이상의 이름이 지정된 프로퍼티에 대한 ‘검증기’로 데코레이트합니다.

  메서드를 검증기로 지정합니다. 검증기는 어트리뷰트의 이름과 할당할 값, 또는 컬렉션의 경우 컬렉션에 추가할 값을 받는 메서드입니다. 그러면 함수는 검증 예외를 일으켜 과정이 계속되지 않게 중단하거나(Python 내장 `ValueError` 예외와 `AssertionError` 예외가 합리적인 선택입니다), 진행하기 전에 값을 수정하거나 대체할 수 있습니다. 그렇지 않으면 함수는 주어진 값을 반환해야 합니다.

  서브클래스가 같은 메서드 이름을 사용하여 같은 어트리뷰트의 검증기를 재정의하면 서브클래스 검증기만 호출됩니다. 서브클래스 검증기는 `super()`를 호출하여 부모 클래스 검증기도 호출할 수 있습니다.

  이제 부모와 같은 메서드 이름을 사용하여 검증기를 재정의하는 서브클래스는, 부모 검증기가 무조건 호출되는 대신 부모 검증기를 완전히 대체합니다. 서브클래스 검증기는 `super()`를 호출하여 부모의 동작을 선택할 수 있습니다. 이 변경의 배경 설명은 [서브클래스에서 검증기 재정의하기](#validators-subclass-override)를 참고하세요.

  버전 2.1에서 변경: 서브클래스에서 검증기를 재정의하는 지원을 추가했습니다.

  컬렉션의 검증기는 검증 루틴 안에서 그 컬렉션의 로드를 실행할 수 **없다는** 점에 유의하세요. 이런 사용은 재귀 오버플로를 피하기 위해 단언 오류를 일으킵니다. 이는 지원되지 않는 재진입 조건입니다.

  **매개변수:**
    - ***names** – 검증할 어트리뷰트 이름의 목록입니다.
    - **include_removes** – True이면 “제거” 이벤트도 보냅니다. 검증 함수는 불리언인 추가 인수 “is_remove”를 받아야 합니다.
    - **include_backrefs** –

      기본값은 `True`입니다. `False`이면 원인이 backref를 통해 관련된 어트리뷰트 이벤트인 경우 검증 함수가 실행되지 않습니다. 어트리뷰트 작업마다 검증기가 하나만 실행되어야 하는 양방향 [`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 사용에 이용할 수 있습니다.

      버전 2.0.16에서 변경: 이 매개변수는 릴리스 2.0.0부터 2.0.15까지 의도치 않게 기본값이 `False`였습니다. 2.0.16에서 올바른 기본값인 `True`로 복원되었습니다.

  더 보기

  [간단한 검증기](#simple-validators) - [`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates")의 사용 예제

  [서브클래스에서 검증기 재정의하기](#validators-subclass-override) - 서브클래스에서 검증기 재정의하기

### 서브클래스에서 검증기 재정의하기

버전 2.1에 추가.

서브클래스는 부모의 검증기와 같은 이름을 사용하는 메서드에 [`validates()`](#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터를 적용하여, 부모 클래스에 정의된 검증기를 재정의할 수 있습니다. 이 경우 서브클래스의 인스턴스에 대해서는 서브클래스 검증기만 호출되며, 부모의 검증기는 자동으로 호출되지 **않습니다**.

이를 통해 서브클래스는 부모의 검증 동작을 완전히 대체할 수 있습니다. 서브클래스가 자체 동작을 부모의 동작과 결합하고 싶다면, 재정의하는 메서드 안에서 `super()`를 호출하여 부모 검증기도 호출할 수 있습니다:

```python
from sqlalchemy.orm import validates

class User(Base):
    __tablename__ = "user"

    id = mapped_column(Integer, primary_key=True)
    email = mapped_column(String)

    @validates("email")
    def validate_email(self, key, address):
        if "@" not in address:
            raise ValueError("failed simple email validation")
        return address

class VerifiedUser(User):
    @validates("email")
    def validate_email(self, key, address):
        # call the parent validator first
        address = super().validate_email(key, address)
        if not address.endswith("@example.com"):
            raise ValueError("only example.com addresses allowed")
        return address
```

위에서 `VerifiedUser.email`에 할당하면 `VerifiedUser.validate_email`만 호출됩니다. `User.validate_email`도 실행되게 하는 것은 `super()` 호출입니다. 그 `super()` 호출이 없으면 부모의 검증기는 완전히 건너뜁니다.

## Core 수준에서 사용자 정의 데이터 타입 사용하기

Python에서 나타내는 방식과 데이터베이스에서 나타내는 방식 사이에서 데이터를 변환하는 데 적합하게 열의 값에 영향을 주는 ORM이 아닌 수단은, 매핑된 [`Table`](../core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터에 적용하는 사용자 정의 데이터 타입을 사용하는 것입니다. 이는 데이터가 데이터베이스로 갈 때와 반환될 때 모두 어떤 방식의 인코딩 / 디코딩이 일어나는 경우에 더 흔합니다. 이에 관해서는 Core 문서의 [기존 타입 보강하기](../core/custom_types.md#types-typedecorator)를 읽어 보세요.

## 디스크립터와 하이브리드 사용하기

어트리뷰트의 동작을 더 포괄적으로 수정하는 방법은 [디스크립터](../glossary.md#term-descriptors)를 사용하는 것입니다. Python에서는 흔히 `property()` 함수로 디스크립터를 사용합니다. 디스크립터에 대한 표준 SQLAlchemy 기법은 일반 디스크립터를 만들고, 이름이 다른 매핑된 어트리뷰트에서 읽고 쓰게 하는 것입니다. 아래에서는 Python 2.6 스타일 프로퍼티를 사용하여 이를 보여 줍니다:

```python
class EmailAddress(Base):
    __tablename__ = "email_address"

    id = mapped_column(Integer, primary_key=True)

    # name the attribute with an underscore,
    # different from the column name
    _email = mapped_column("email", String)

    # then create an ".email" attribute
    # to get/set "._email"
    @property
    def email(self):
        return self._email

    @email.setter
    def email(self, email):
        self._email = email
```

위의 방식도 동작하지만 더 추가할 수 있는 것이 있습니다. `EmailAddress` 객체는 `email` 디스크립터를 통해 값을 `_email` 매핑된 어트리뷰트로 전달하지만, 클래스 수준의 `EmailAddress.email` 어트리뷰트에는 [`Select`](../core/selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select")와 함께 사용할 수 있는 일반적인 표현식 의미 체계가 없습니다. 이를 제공하려면 대신 다음과 같이 [`hybrid`](extensions/hybrid.md#module-sqlalchemy.ext.hybrid "sqlalchemy.ext.hybrid") 확장을 사용합니다:

```python
from sqlalchemy.ext.hybrid import hybrid_property

class EmailAddress(Base):
    __tablename__ = "email_address"

    id = mapped_column(Integer, primary_key=True)

    _email = mapped_column("email", String)

    @hybrid_property
    def email(self):
        return self._email

    @email.setter
    def email(self, email):
        self._email = email
```

`.email` 어트리뷰트는 `EmailAddress`의 인스턴스가 있을 때 getter/setter 동작을 제공할 뿐 아니라, 클래스 수준에서, 즉 `EmailAddress` 클래스에서 직접 사용할 때 SQL 표현식도 제공합니다.

```python+sql
from sqlalchemy.orm import Session
from sqlalchemy import select

session = Session()

address = session.scalars(
    select(EmailAddress).where(EmailAddress.email == "address@example.com")
).one()
SELECT address.email AS address_email, address.id AS address_id
FROM address
WHERE address.email = ?
('address@example.com',)
address.email = "otheraddress@example.com"
session.commit()
UPDATE address SET email=? WHERE address.id = ?
('otheraddress@example.com', 1)
COMMIT
```

[`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")를 사용하면 [`hybrid_property.expression()`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property.expression "sqlalchemy.ext.hybrid.hybrid_property.expression") 수정자로 인스턴스 수준에서 접근할 때와 클래스/표현식 수준에서 접근할 때의 동작을 별도로 정의하는 것을 포함하여 어트리뷰트의 동작을 바꿀 수도 있습니다. 예를 들어 호스트 이름을 자동으로 추가하고 싶다면 두 벌의 문자열 조작 로직을 정의할 수 있습니다:

```python
class EmailAddress(Base):
    __tablename__ = "email_address"

    id = mapped_column(Integer, primary_key=True)

    _email = mapped_column("email", String)

    @hybrid_property
    def email(self):
        """Return the value of _email up until the last twelve
        characters."""

        return self._email[:-12]

    @email.setter
    def email(self, email):
        """Set the value of _email, tacking on the twelve character
        value @example.com."""

        self._email = email + "@example.com"

    @email.expression
    def email(cls):
        """Produce a SQL expression that represents the value
        of the _email column, minus the last twelve characters."""

        return func.substr(cls._email, 1, func.length(cls._email) - 12)
```

위에서 `EmailAddress` 인스턴스의 `email` 프로퍼티에 접근하면, 값에서 호스트 이름 `@example.com`을 제거하거나 추가하여 `_email` 어트리뷰트의 값을 반환합니다. `email` 어트리뷰트를 기준으로 쿼리하면 같은 효과를 내는 SQL 함수가 렌더링됩니다.

```python+sql
address = session.scalars(
    select(EmailAddress).where(EmailAddress.email == "address")
).one()
SELECT address.email AS address_email, address.id AS address_id
FROM address
WHERE substr(address.email, ?, length(address.email) - ?) = ?
(1, 12, 'address')
```

하이브리드에 관한 자세한 내용은 [하이브리드 어트리뷰트](extensions/hybrid.md#hybrids-toplevel)을 읽어 보세요.

## 동의어

동의어는 클래스의 어떤 어트리뷰트든 매핑된 다른 어트리뷰트를 “그대로 비추게” 하는 매퍼 수준 구성 요소입니다.

가장 기본적인 의미에서 동의어는 특정 어트리뷰트를 추가 이름으로 사용할 수 있게 하는 쉬운 방법입니다:

```python
from sqlalchemy.orm import synonym

class MyClass(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)
    job_status = mapped_column(String(50))

    status = synonym("job_status")
```

위의 `MyClass` 클래스에는 하나의 어트리뷰트처럼 동작하는 두 어트리뷰트 `.job_status`와 `.status`가 있습니다. 표현식 수준에서도 그렇고,

```pycon+sql
>>> print(MyClass.job_status == "some_status")
my_table.job_status = :job_status_1
>>> print(MyClass.status == "some_status")
my_table.job_status = :job_status_1
```

인스턴스 수준에서도 그렇습니다:

```python
>>> m1 = MyClass(status="x")
>>> m1.status, m1.job_status
('x', 'x')

>>> m1.job_status = "y"
>>> m1.status, m1.job_status
('y', 'y')
```

[`synonym()`](#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")은 매핑된 열과 관계는 물론 동의어 자체를 포함하여, [`MapperProperty`](internals.md#sqlalchemy.orm.MapperProperty "sqlalchemy.orm.MapperProperty")의 서브클래스인 모든 종류의 매핑된 어트리뷰트에 사용할 수 있습니다.

단순히 비추는 것 외에, [`synonym()`](#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")이 사용자 정의 [디스크립터](../glossary.md#term-descriptor)를 참조하게 할 수도 있습니다. `status` 동의어에 `@property`를 제공할 수 있습니다:

```python
class MyClass(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)
    status = mapped_column(String(50))

    @property
    def job_status(self):
        return "Status: " + self.status

    job_status = synonym("status", descriptor=job_status)
```

선언적 방식을 사용할 때는 [`synonym_for()`](mapping_api.md#sqlalchemy.orm.synonym_for "sqlalchemy.orm.synonym_for") 데코레이터로 위의 패턴을 더 간결하게 표현할 수 있습니다:

```python
from sqlalchemy.ext.declarative import synonym_for

class MyClass(Base):
    __tablename__ = "my_table"

    id = mapped_column(Integer, primary_key=True)
    status = mapped_column(String(50))

    @synonym_for("status")
    @property
    def job_status(self):
        return "Status: " + self.status
```

[`synonym()`](#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")은 단순히 비추는 데 유용하지만, 디스크립터로 어트리뷰트 동작을 보강하는 사용 사례는 최신 사용법에서 Python 디스크립터에 더 맞춘 [하이브리드 어트리뷰트](#mapper-hybrids) 기능으로 처리하는 것이 더 좋습니다. 기술적으로 [`synonym()`](#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym")은 사용자 정의 SQL 기능의 주입도 지원하므로 [`hybrid_property`](extensions/hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")가 할 수 있는 모든 일을 할 수 있지만, 더 복잡한 상황에서는 하이브리드가 더 사용하기 쉽습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [synonym](#sqlalchemy.orm.synonym)(name, *, [map_column, descriptor, comparator_factory, init, repr, default, default_factory, compare, kw_only, hash, info, doc, dataclass_metadata]) | 어트리뷰트가 다른 어트리뷰트의 값과 표현식 동작을 그대로 비춘다는 점에서, 어트리뷰트 이름을 매핑된 프로퍼티의 동의어로 표시합니다. |

***function* sqlalchemy.orm.synonym(*name: str*, *, *map_column: bool | None = None*, *descriptor: Any | None = None*, *comparator_factory: Type[[PropComparator](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")[_T]] | None = None*, *init: _NoArg | bool = _NoArg.NO_ARG*, *repr: _NoArg | bool = _NoArg.NO_ARG*, *default: _NoArg | _T = _NoArg.NO_ARG*, *default_factory: _NoArg | Callable[[], _T] = _NoArg.NO_ARG*, *compare: _NoArg | bool = _NoArg.NO_ARG*, *kw_only: _NoArg | bool = _NoArg.NO_ARG*, *hash: _NoArg | bool | None = _NoArg.NO_ARG*, *info: _InfoType | None = None*, *doc: str | None = None*, *dataclass_metadata: _NoArg | Mapping[Any, Any] | None = _NoArg.NO_ARG*) → [Synonym](internals.md#sqlalchemy.orm.Synonym "sqlalchemy.orm.Synonym")[Any]**
  어트리뷰트가 다른 어트리뷰트의 값과 표현식 동작을 그대로 비춘다는 점에서, 어트리뷰트 이름을 매핑된 프로퍼티의 동의어로 표시합니다.

  e.g.:

  ```python
  class MyClass(Base):
      __tablename__ = "my_table"

      id = Column(Integer, primary_key=True)
      job_status = Column(String(50))

      status = synonym("job_status")
  ```

  **매개변수:**
    - **name** – 기존 매핑된 프로퍼티의 이름입니다. 열에 바인딩된 어트리뷰트와 관계를 포함하여 클래스에 구성된 ORM 매핑된 어트리뷰트의 문자열 이름을 가리킬 수 있습니다.
    - **descriptor** – 인스턴스 수준에서 이 어트리뷰트에 접근할 때 getter로(그리고 경우에 따라 setter로) 사용할 Python [디스크립터](../glossary.md#term-descriptor)입니다.
    - **map_column** – **고전적 매핑과 기존 Table 객체에 대한 매핑에만 해당합니다**. `True`이면 [`synonym()`](#sqlalchemy.orm.synonym "sqlalchemy.orm.synonym") 구성 요소는 보통 이 동의어의 어트리뷰트 이름과 연관될 매핑된 테이블의 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 찾아, 대신 동의어의 “name” 인수로 주어진 대체 이름에 이 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 매핑하는 새 [`ColumnProperty`](internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")를 만듭니다. 이렇게 하면 다른 이름 아래로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")의 매핑을 다시 정의하는 일반적인 단계가 필요하지 않습니다. 이는 보통 디스크립터도 사용하는 어트리뷰트로 [`Column`](../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")을 대체할 때, 즉 [`synonym.descriptor`](#sqlalchemy.orm.synonym.params.descriptor "sqlalchemy.orm.synonym") 매개변수와 함께 사용하기 위한 것입니다:: my_table = Table( “my_table”, metadata, Column(“id”, Integer, primary_key=True), Column(“job_status”, String(50)), ) class MyClass: @property def _job_status_descriptor(self): return “Status: %s” % self._job_status mapper( MyClass, my_table, properties={ “job_status”: synonym( “_job_status”, map_column=True, descriptor=MyClass._job_status_descriptor, ) }, ) 위에서 `_job_status`라는 어트리뷰트는 `job_status` 열에 자동으로 매핑됩니다:: >>> j1 = MyClass() >>> j1._job_status = “employed” >>> j1.job_status Status: employed 선언적 방식을 사용할 때 동의어와 함께 디스크립터를 제공하려면 `sqlalchemy.ext.declarative.synonym_for()` 도우미를 사용하세요. 그러나 특히 어트리뷰트 동작을 다시 정의할 때는 보통 [하이브리드 프로퍼티](#mapper-hybrids) 기능을 우선해야 한다는 점에 유의하세요.
    - **info** – 이 객체의 `InspectionAttr.info` 어트리뷰트에 채워질 선택적 데이터 딕셔너리입니다.
    - **comparator_factory** –

      SQL 표현식 수준에서 사용자 정의 비교 동작을 제공할 [`PropComparator`](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 서브클래스입니다.

      참고

      어트리뷰트의 Python 수준 동작과 SQL 표현식 수준 동작을 모두 다시 정의하는 어트리뷰트를 제공하는 사용 사례에는, 더 효과적인 기법인 [디스크립터와 하이브리드 사용하기](#mapper-hybrids)에서 소개하는 하이브리드 어트리뷰트를 참고하세요.

  더 보기

  [동의어](#synonyms) - 동의어 개요

  [`synonym_for()`](mapping_api.md#sqlalchemy.orm.synonym_for "sqlalchemy.orm.synonym_for") - 선언적 방식에 맞춘 도우미

  [디스크립터와 하이브리드 사용하기](#mapper-hybrids) - 하이브리드 어트리뷰트 확장은 동의어로 할 수 있는 것보다 더 유연하게 어트리뷰트 동작을 보강하는 새로운 방식을 제공합니다.

## 연산자 사용자 정의

SQLAlchemy ORM과 Core 표현식 언어가 사용하는 “연산자”는 완전히 사용자 정의할 수 있습니다. 예를 들어 비교 표현식 `User.name == 'ed'`는 Python 자체에 내장된 `operator.eq`라는 연산자를 사용하며, SQLAlchemy가 이런 연산자와 연관시키는 실제 SQL 구성 요소를 수정할 수 있습니다. 새 연산을 열 표현식과 연관시킬 수도 있습니다. 열 표현식에 대해 일어나는 연산자는 타입 수준에서 가장 직접적으로 다시 정의합니다. 설명은 [연산자 재정의하기와 새로 만들기](../core/custom_types.md#types-operators) 섹션을 참고하세요.

[`column_property()`](mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property"), [`relationship()`](relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship"), [`composite()`](composites.md#sqlalchemy.orm.composite "sqlalchemy.orm.composite") 같은 ORM 수준 함수도 각 함수의 `comparator_factory` 인수에 [`PropComparator`](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator") 서브클래스를 전달하여 ORM 수준에서 연산자를 다시 정의할 수 있게 합니다. 이 수준에서 연산자를 사용자 정의하는 경우는 드뭅니다. 개요는 [`PropComparator`](internals.md#sqlalchemy.orm.PropComparator "sqlalchemy.orm.PropComparator")의 문서를 참고하세요.
