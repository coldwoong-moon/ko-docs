<!-- 원문: https://docs.sqlalchemy.org/en/21/orm/extensions/indexable.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Indexable

[`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 타입의 열에 대한 “인덱스” 어트리뷰트를 가진 어트리뷰트를 ORM 매핑 클래스에 정의합니다.

“인덱스”란 어트리뷰트가 접근을 위해 미리 정의된 인덱스로 [`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 열의 요소와 연관됨을 뜻합니다. [`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 타입에는 [`ARRAY`](../../core/type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY"), [`JSON`](../../core/type_basics.md#sqlalchemy.types.JSON "sqlalchemy.types.JSON"), [`HSTORE`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.HSTORE "sqlalchemy.dialects.postgresql.HSTORE") 같은 타입이 포함됩니다.

[`indexable`](#module-sqlalchemy.ext.indexable "sqlalchemy.ext.indexable") 확장은 [`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 타입 열의 모든 요소에 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 유사한 인터페이스를 제공합니다. 간단한 경우 이를 [`Column`](../../core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 매핑 어트리뷰트로 취급할 수 있습니다.

## 개요

기본 키와 JSON 데이터 필드를 가진 모델 `Person`이 있다고 합시다. 이 필드에는 임의 개수의 요소가 인코딩되어 있을 수 있지만, `name`이라는 요소를 독립적인 열처럼 동작하는 전용 어트리뷰트로 개별적으로 참조하려고 합니다:

```python
from sqlalchemy import Column, JSON, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.ext.indexable import index_property

Base = declarative_base()

class Person(Base):
    __tablename__ = "person"

    id = Column(Integer, primary_key=True)
    data = Column(JSON)

    name = index_property("data", "name")
```

위에서 `name` 어트리뷰트는 이제 매핑된 열처럼 동작합니다. 새 `Person`을 구성하고 `name`의 값을 설정할 수 있습니다:

```python
>>> person = Person(name="Alchemist")
```

이제 값에 접근할 수 있습니다:

```python
>>> person.name
'Alchemist'
```

내부적으로는 JSON 필드가 새 빈 딕셔너리로 초기화되고 필드가 설정되었습니다:

```python
>>> person.data
{'name': 'Alchemist'}
```

필드는 제자리에서 변경할 수 있습니다:

```python
>>> person.name = "Renamed"
>>> person.name
'Renamed'
>>> person.data
{'name': 'Renamed'}
```

[`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")를 사용하면 인덱싱 가능한 구조에 가한 변경도 이력으로 자동 추적됩니다. 작업 단위를 위해 이 변경을 추적하는 데 더 이상 [`MutableDict`](mutable.md#sqlalchemy.ext.mutable.MutableDict "sqlalchemy.ext.mutable.MutableDict")를 사용할 필요가 없습니다.

삭제도 정상적으로 작동합니다:

```python
>>> del person.name
>>> person.data
{}
```

위에서 `person.name`을 삭제하면 딕셔너리에서 값이 삭제되지만 딕셔너리 자체는 삭제되지 않습니다.

없는 키는 `AttributeError`를 만듭니다:

```python
>>> person = Person()
>>> person.name
AttributeError: 'name'
```

기본값을 설정한 경우에는 그렇지 않습니다:

```python
>>> class Person(Base):
...     __tablename__ = "person"
...
...     id = Column(Integer, primary_key=True)
...     data = Column(JSON)
...
...     name = index_property("data", "name", default=None)  # See default

>>> person = Person()
>>> print(person.name)
None
```

어트리뷰트는 클래스 수준에서도 접근할 수 있습니다. 아래에서는 인덱싱된 SQL 조건을 생성하는 데 사용된 `Person.name`을 보입니다:

```python
>>> from sqlalchemy.orm import Session
>>> session = Session()
>>> query = session.query(Person).filter(Person.name == "Alchemist")
```

위 쿼리는 다음과 동등합니다:

```python
>>> query = session.query(Person).filter(Person.data["name"] == "Alchemist")
```

여러 [`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property") 객체를 연결하여 여러 수준의 인덱싱을 만들 수 있습니다:

```python
from sqlalchemy import Column, JSON, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.ext.indexable import index_property

Base = declarative_base()

class Person(Base):
    __tablename__ = "person"

    id = Column(Integer, primary_key=True)
    data = Column(JSON)

    birthday = index_property("data", "birthday")
    year = index_property("birthday", "year")
    month = index_property("birthday", "month")
    day = index_property("birthday", "day")
```

위에서 다음과 같은 쿼리는:

```python
q = session.query(Person).filter(Person.year == "1980")
```

PostgreSQL 백엔드에서 위 쿼리는 다음과 같이 렌더링됩니다.

```sql
SELECT person.id, person.data
FROM person
WHERE person.data -> %(data_1)s -> %(param_1)s = %(param_2)s
```

## 기본값

[`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")에는 인덱싱된 데이터 구조가 존재하지 않을 때 설정 연산이 호출되는 경우에 대한 특별한 동작이 포함됩니다.

- 정수 인덱스 값이 주어진 [`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")의 경우 기본 데이터 구조는 적어도 인덱스 값만큼 긴 `None` 값의 Python 리스트입니다. 그런 다음 값이 리스트의 해당 위치에 설정됩니다. 즉 인덱스 값이 0이면 주어진 값을 설정하기 전에 리스트가 `[None]`으로 초기화되고, 인덱스 값이 5이면 다섯 번째 요소를 주어진 값으로 설정하기 전에 리스트가 `[None, None, None, None, None]`으로 초기화됩니다. 값을 받기 위해 기존 리스트를 제자리에서 확장하지는 **않는다**는 점에 유의하세요.
- 다른 종류의 인덱스 값(예: 보통 문자열)이 주어진 [`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")의 경우 Python 딕셔너리가 기본 데이터 구조로 사용됩니다.
- 기본 데이터 구조는 앞의 규칙을 재정의하여 [`index_property.datatype`](#sqlalchemy.ext.indexable.index_property.params.datatype "sqlalchemy.ext.indexable.index_property") 매개변수로 임의의 Python 콜러블로 설정할 수 있습니다.

## 서브클래스 만들기

[`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")의 서브클래스를 만들 수 있으며, 특히 값이나 SQL 표현식에 접근할 때 강제 변환을 제공하는 일반적인 사용 사례에 유용합니다. 아래는 PostgreSQL JSON 타입과 함께 사용하는 일반적인 레시피로, 자동 캐스팅과 `astext()`도 포함하려는 경우입니다:

```python
class pg_json_property(index_property):
    def __init__(self, attr_name, index, cast_type):
        super(pg_json_property, self).__init__(attr_name, index)
        self.cast_type = cast_type

    def expr(self, model):
        expr = super(pg_json_property, self).expr(model)
        return expr.astext.cast(self.cast_type)
```

위의 서브클래스는 PostgreSQL 전용 버전의 [`JSON`](../../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON")과 함께 사용할 수 있습니다:

```python
from sqlalchemy import Column, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.postgresql import JSON

Base = declarative_base()

class Person(Base):
    __tablename__ = "person"

    id = Column(Integer, primary_key=True)
    data = Column(JSON)

    age = pg_json_property("data", "age", Integer)
```

인스턴스 수준의 `age` 어트리뷰트는 이전과 같이 작동합니다. 그러나 SQL을 렌더링할 때 인덱스 접근에 일반 인덱스 연산자 `->` 대신 PostgreSQL의 `->>` 연산자가 사용됩니다:

```python
>>> query = session.query(Person).filter(Person.age < 20)
```

위 쿼리는 다음과 같이 렌더링됩니다.

```sql
SELECT person.id, person.data
FROM person
WHERE CAST(person.data ->> %(data_1)s AS INTEGER) < %(param_1)s
```

## API 레퍼런스

| 객체 이름 | 설명 |
| --- | --- |
| [index_property](#sqlalchemy.ext.indexable.index_property) | 프로퍼티 생성기입니다. 생성된 프로퍼티는 [`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 열에 대응하는 객체 어트리뷰트를 기술합니다. |

***class* sqlalchemy.ext.indexable.index_property**
  *상속 원본*: [`sqlalchemy.ext.hybrid.hybrid_property`](hybrid.md#sqlalchemy.ext.hybrid.hybrid_property "sqlalchemy.ext.hybrid.hybrid_property")

  프로퍼티 생성기입니다. 생성된 프로퍼티는 [`Indexable`](../../core/type_api.md#sqlalchemy.types.Indexable "sqlalchemy.types.Indexable") 열에 대응하는 객체 어트리뷰트를 기술합니다.

  더 보기

  [`sqlalchemy.ext.indexable`](#module-sqlalchemy.ext.indexable "sqlalchemy.ext.indexable")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.ext.indexable.index_property.__init__)() | 새 [`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")를 생성합니다. |

  ***method* [`sqlalchemy.ext.indexable.index_property.`](#sqlalchemy.ext.indexable.index_property)__init__(*attr_name: str*, *index: int | str*, *default: ~sqlalchemy.ext.indexable._T = <object object>*, *datatype: ~typing.Callable[[]*, *~typing.Any] | None = None*, *mutable: bool = True*, *onebased: bool = True*)**
    새 [`index_property`](#sqlalchemy.ext.indexable.index_property "sqlalchemy.ext.indexable.index_property")를 생성합니다.

    **매개변수:**
      - **attr_name** – Indexable 타입 열이나 인덱싱 가능한 구조를 반환하는 다른 어트리뷰트의 이름입니다.
      - **index** – 이 값을 가져오고 설정하는 데 사용할 인덱스입니다. 정수의 경우 Python 쪽 인덱스 값이어야 합니다.
      - **default** – 주어진 인덱스에 값이 없을 때 AttributeError 대신 반환될 값입니다.
      - **datatype** – 필드가 비어 있을 때 사용할 기본 데이터 타입입니다. 기본적으로 이는 사용된 인덱스의 타입에서 파생됩니다. 정수 인덱스의 경우 Python 리스트이고, 다른 스타일의 인덱스의 경우 Python 딕셔너리입니다. 리스트의 경우 적어도 `index`개의 요소를 가진 None 값의 리스트로 초기화됩니다.
      - **mutable** – False이면 어트리뷰트에 대한 쓰기와 삭제가 허용되지 않습니다.
      - **onebased** – 이 값의 SQL 표현이 1부터 시작한다고 가정합니다. 즉 SQL의 첫 번째 인덱스는 0이 아니라 1입니다.
