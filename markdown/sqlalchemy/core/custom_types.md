<!-- 원문: https://docs.sqlalchemy.org/en/21/core/custom_types.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 정의 타입

기존 타입의 동작을 재정의하고 새 타입을 제공하는 다양한 방법이 있습니다.

## 타입 컴파일 재정의하기

타입의 “문자열” 버전, 즉 CREATE TABLE 문이나 CAST 같은 다른 SQL 함수에 렌더링되는 버전을 강제로 변경해야 하는 경우가 많습니다. 예를 들어 애플리케이션이 `BLOB`을 렌더링하려는 한 플랫폼을 제외한 모든 플랫폼에서 `BINARY`의 렌더링을 강제하고 싶을 수 있습니다. 대부분의 사용 사례에서는 기존 범용 타입, 이 경우 [`LargeBinary`](type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary")를 사용하는 것이 좋습니다. 그러나 타입을 더 정확하게 제어하기 위해 방언별 컴파일 지시어를 어떤 타입과도 연관시킬 수 있습니다:

```python
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.types import BINARY

@compiles(BINARY, "sqlite")
def compile_binary_sqlite(type_, compiler, **kw):
    return "BLOB"
```

위 코드는 [`BINARY`](type_basics.md#sqlalchemy.types.BINARY "sqlalchemy.types.BINARY")를 사용할 수 있게 합니다. 이 타입은 SQLite를 제외한 모든 백엔드에 대해 문자열 `BINARY`를 만들고, SQLite의 경우 `BLOB`을 만듭니다.

추가 예제는 [사용자 정의 SQL 구성 요소와 컴파일 확장](compiler.md#sqlalchemy-ext-compiler-toplevel)의 하위 섹션인 [타입의 컴파일 변경하기](compiler.md#type-compilation-extension) 섹션을 참고하세요.

## 기존 타입 보강하기

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면 기존 타입 객체에 바인딩 매개변수 처리 동작과 결과 처리 동작을 추가하는 사용자 정의 타입을 생성할 수 있습니다. 데이터베이스로 보내거나 데이터베이스에서 받는 데이터에 추가적인 Python 내 [마샬링](../glossary.md#term-marshalling)이 필요할 때 사용합니다.

참고

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 바인딩 처리와 결과 처리는 호스팅되는 타입이 이미 수행하는 처리에 **추가되는** 것입니다. 후자는 해당 DBAPI에 특화된 처리를 수행하도록 SQLAlchemy가 DBAPI별로 사용자 정의한 것입니다. 직접 서브클래스를 만들어 주어진 타입의 이 처리를 대체할 수도 있지만, 실제로는 전혀 필요하지 않으며 SQLAlchemy는 더 이상 이를 공개 사용 사례로 지원하지 않습니다.

ORM 팁

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")는 어떤 타입의 값이 데이터베이스로 전달되고 데이터베이스에서 나올 때 값을 변환하는 일관된 수단을 제공하는 데 사용할 수 있습니다. ORM을 사용할 때는 임의의 형식에서 사용자 데이터를 변환하는 비슷한 기법으로 [`validates()`](../orm/mapped_attributes.md#sqlalchemy.orm.validates "sqlalchemy.orm.validates") 데코레이터를 사용하는 것이 있습니다. ORM 모델로 들어오는 데이터를 비즈니스 사례에 특화되어 데이터 타입만큼 일반적이지 않은 방식으로 정규화해야 할 때는 이 기법이 더 적절할 수 있습니다.

| 객체 이름 | 설명 |
| --- | --- |
| [TypeDecorator](#sqlalchemy.types.TypeDecorator) | 기존 타입에 추가 기능을 더하는 타입을 생성할 수 있게 합니다. |

***class* sqlalchemy.types.TypeDecorator**
  *상속 원본*: `sqlalchemy.sql.expression.SchemaEventTarget`, [`sqlalchemy.types.ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType"), [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")

  기존 타입에 추가 기능을 더하는 타입을 생성할 수 있게 합니다.

  이 방법은 기반 타입의 필요한 모든 기능이 그대로 유지되도록 보장하므로 SQLAlchemy 내장 타입의 서브클래스를 직접 만드는 것보다 선호됩니다.

  전형적인 사용법:

  ```python
  import sqlalchemy.types as types

  class MyType(types.TypeDecorator):
      """Prefixes Unicode values with "PREFIX:" on the way in and
      strips it off on the way out.
      """

      impl = types.Unicode

      cache_ok = True

      def process_bind_param(self, value, dialect):
          return "PREFIX:" + value

      def process_result_value(self, value, dialect):
          return value[7:]

      def copy(self, **kw):
          return MyType(self.impl.length)
  ```

  클래스 수준 `impl` 어트리뷰트는 필수이며 임의의 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 클래스를 참조할 수 있습니다. 또는 [`load_dialect_impl()`](#sqlalchemy.types.TypeDecorator.load_dialect_impl "sqlalchemy.types.TypeDecorator.load_dialect_impl") 메서드를 사용하여 주어진 방언에 따라 다른 타입 클래스를 제공할 수 있습니다. 이 경우 `impl` 변수는 자리 표시자로 `TypeEngine`을 참조할 수 있습니다.

  [`TypeDecorator.cache_ok`](#sqlalchemy.types.TypeDecorator.cache_ok "sqlalchemy.types.TypeDecorator.cache_ok") 클래스 수준 플래그는 이 사용자 정의 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 캐시 키의 일부로 안전하게 사용할 수 있는지 나타냅니다. 이 플래그의 기본값은 `None`이며, 이 경우 SQL 컴파일러가 이 타입을 사용하는 문의 캐시 키를 생성하려고 할 때 처음에 경고를 생성합니다. [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 매번 같은 바인딩/결과 동작과 SQL 생성을 만든다고 보장되지 않으면 이 플래그를 `False`로 설정해야 합니다. 그렇지 않고 클래스가 매번 같은 동작을 만들면 `True`로 설정할 수 있습니다. 작동 방식에 관한 추가 참고 사항은 [`TypeDecorator.cache_ok`](#sqlalchemy.types.TypeDecorator.cache_ok "sqlalchemy.types.TypeDecorator.cache_ok")를 참고하세요.

  최종적으로 사용되는 타입과 비슷하지 않은 Python 타입을 받는 타입은 [`TypeDecorator.coerce_compared_value()`](#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value") 메서드를 정의하는 것이 좋을 수 있습니다. 이는 표현식 안에서 Python 객체를 바인딩 매개변수로 강제 변환할 때 표현식 시스템에 힌트를 주는 데 사용됩니다. 다음 표현식을 생각해 보세요:

  ```python
  mytable.c.somecol + datetime.date(2009, 5, 15)
  ```

  위에서 “somecol”이 `Integer` 변형이면 날짜 연산을 하고 있다고 보는 것이 타당하며, 위의 식은 보통 데이터베이스가 주어진 날짜에 일수를 더하는 것으로 해석합니다. 표현식 시스템은 “date()” 값을 정수 지향 바인딩 매개변수로 강제 변환하려고 시도하지 않음으로써 올바르게 동작합니다.

  그러나 `TypeDecorator`의 경우 보통 들어오는 Python 타입을 새로운 것으로 변경합니다. `TypeDecorator`는 기본적으로 타입이 없는 쪽을 자신과 같은 타입으로 “강제 변환”합니다. 예를 들어 아래에서는 날짜 값을 정수로 저장하는 “epoch” 타입을 정의합니다:

  ```python
  class MyEpochType(types.TypeDecorator):
      impl = types.Integer

      cache_ok = True

      epoch = datetime.date(1970, 1, 1)

      def process_bind_param(self, value, dialect):
          return (value - self.epoch).days

      def process_result_value(self, value, dialect):
          return self.epoch + timedelta(days=value)
  ```

  위 타입을 사용한 `somecol + date` 표현식은 오른쪽의 “date”도 `MyEpochType`으로 취급되도록 강제 변환합니다.

  이 동작은 표현식의 값에 사용해야 하는 타입을 반환하는 [`TypeDecorator.coerce_compared_value()`](#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value") 메서드로 재정의할 수 있습니다. 아래에서는 정수 값은 `Integer`로 취급하고, 다른 모든 값은 날짜로 가정하여 `MyEpochType`으로 취급하도록 설정합니다:

  ```python
  def coerce_compared_value(self, op, value):
      if isinstance(value, int):
          return Integer()
      else:
          return self
  ```

  경고

  **coerce_compared_value의 동작은 기본적으로 기반 타입의 동작에서 상속되지 않는다**는 점에 유의하세요. [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 특정 타입의 연산자에 특별한 로직이 필요한 타입을 보강하는 경우 이 메서드를 **반드시** 재정의해야 합니다. 대표적인 예는 [`JSON`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSON "sqlalchemy.dialects.postgresql.JSON") 타입과 [`JSONB`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.JSONB "sqlalchemy.dialects.postgresql.JSONB") 타입을 장식하는 경우입니다. 인덱스 연산 같은 연산자를 처리하려면 [`TypeEngine.coerce_compared_value()`](type_api.md#sqlalchemy.types.TypeEngine.coerce_compared_value "sqlalchemy.types.TypeEngine.coerce_compared_value")의 기본 규칙을 사용해야 합니다:

  ```python
  from sqlalchemy import JSON
  from sqlalchemy import TypeDecorator

  class MyJsonType(TypeDecorator):
      impl = JSON

      cache_ok = True

      def coerce_compared_value(self, op, value):
          return self.impl.coerce_compared_value(op, value)
  ```

  위 단계가 없으면 `mycol['foo']` 같은 인덱스 연산에서 인덱스 값 `'foo'`가 JSON으로 인코딩됩니다.

  비슷하게 [`ARRAY`](type_basics.md#sqlalchemy.types.ARRAY "sqlalchemy.types.ARRAY") 데이터 타입으로 작업할 때 인덱스 연산(예: `mycol[5]`)의 타입 강제 변환도 [`TypeDecorator.coerce_compared_value()`](#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value")가 처리합니다. 여기서도 특정 연산자에 특별한 규칙이 필요하지 않으면 간단한 재정의로 충분합니다:

  ```python
  from sqlalchemy import ARRAY
  from sqlalchemy import TypeDecorator

  class MyArrayType(TypeDecorator):
      impl = ARRAY

      cache_ok = True

      def coerce_compared_value(self, op, value):
          return self.impl.coerce_compared_value(op, value)
  ```

  | Member Name | 설명 |
  | --- | --- |
  | [cache_ok](#sqlalchemy.types.TypeDecorator.cache_ok) | 이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다. |
  | [operate](#sqlalchemy.types.TypeDecorator.Comparator.operate)() | 인수에 대해 연산합니다. |
  | [reverse_operate](#sqlalchemy.types.TypeDecorator.Comparator.reverse_operate)() | 인수에 대해 역방향으로 연산합니다. |
  | [__init__](#sqlalchemy.types.TypeDecorator.__init__)() | [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 생성합니다. |
  | [bind_expression](#sqlalchemy.types.TypeDecorator.bind_expression)() | 바인딩 값(즉 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 인스턴스)이 주어지면, 보통 주어진 매개변수를 감싸는 SQL 표현식을 반환합니다. |
  | [bind_processor](#sqlalchemy.types.TypeDecorator.bind_processor)() | 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 바인딩 값 처리 함수를 제공합니다. |
  | [coerce_compared_value](#sqlalchemy.types.TypeDecorator.coerce_compared_value)() | 표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다. |
  | [coerce_to_is_types](#sqlalchemy.types.TypeDecorator.coerce_to_is_types) | `==`를 사용하여 비교할 때 표현식 수준에서 “IS <constant>”로 강제 변환해야 하는 Python 타입을 지정합니다(`!=`와 함께 `IS NOT`의 경우도 마찬가지입니다). |
  | [column_expression](#sqlalchemy.types.TypeDecorator.column_expression)() | SELECT 열 표현식이 주어지면 이를 감싸는 SQL 표현식을 반환합니다. |
  | [comparator_factory](#sqlalchemy.types.TypeDecorator.comparator_factory) | 소유하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체가 수행하는 연산에 적용될 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 클래스입니다. |
  | [compare_values](#sqlalchemy.types.TypeDecorator.compare_values)() | 두 값이 주어지면 같은지 비교합니다. |
  | [copy](#sqlalchemy.types.TypeDecorator.copy)() | 이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 인스턴스의 사본을 만듭니다. |
  | [get_dbapi_type](#sqlalchemy.types.TypeDecorator.get_dbapi_type)() | 이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 나타내는 DBAPI 타입 객체를 반환합니다. |
  | [literal_processor](#sqlalchemy.types.TypeDecorator.literal_processor)() | 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 리터럴 처리 함수를 제공합니다. |
  | [load_dialect_impl](#sqlalchemy.types.TypeDecorator.load_dialect_impl)() | 방언에 대응하는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 반환합니다. |
  | [operator_classes](#sqlalchemy.types.TypeDecorator.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |
  | [process_bind_param](#sqlalchemy.types.TypeDecorator.process_bind_param)() | 변환할 바인딩된 매개변수 값을 받습니다. |
  | [process_literal_param](#sqlalchemy.types.TypeDecorator.process_literal_param)() | 문 안에 인라인으로 렌더링할 리터럴 매개변수 값을 받습니다. |
  | [process_result_value](#sqlalchemy.types.TypeDecorator.process_result_value)() | 변환할 결과 행의 열 값을 받습니다. |
  | [repr_struct](#sqlalchemy.types.TypeDecorator.repr_struct)() | 이 타입을 나타내는 `GenericRepr` 객체를 반환합니다. |
  | [result_processor](#sqlalchemy.types.TypeDecorator.result_processor)() | 주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 결과 값 처리 함수를 제공합니다. |
  | [sort_key_function](#sqlalchemy.types.TypeDecorator.sort_key_function) | sorted에 key로 전달할 수 있는 정렬 함수입니다. |
  | [type_engine](#sqlalchemy.types.TypeDecorator.type_engine)() | 이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 대한 방언별 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인스턴스를 반환합니다. |

  ***attribute* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)cache_ok*: bool | None* *= None***
    *상속 원본*: [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")의 [`ExternalType.cache_ok`](type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok") 어트리뷰트

    이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다.

    기본값 `None`은 경고를 내보낸 다음 이 타입을 포함하는 문의 캐싱을 허용하지 않습니다. 경고 없이 이 타입을 사용하는 문이 전혀 캐시되지 않게 하려면 `False`로 설정하세요. `True`로 설정하면 객체의 클래스와 상태에서 선택된 요소가 캐시 키의 일부로 사용됩니다. 예를 들어 다음과 같은 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면:

    ```python
    class MyType(TypeDecorator):
        impl = String

        cache_ok = True

        def __init__(self, choices):
            self.choices = tuple(choices)
            self.internal_only = True
    ```

    위 타입의 캐시 키는 다음과 동등합니다:

    ```python
    >>> MyType(["a", "b", "c"])._static_cache_key
    (<class '__main__.MyType'>, ('choices', ('a', 'b', 'c')))
    ```

    캐싱 체계는 타입에서 `__init__()` 메서드의 매개변수 이름에 대응하는 어트리뷰트를 추출합니다. 위에서 “choices” 어트리뷰트는 캐시 키의 일부가 되지만, “internal_only”라는 매개변수가 없으므로 “internal_only”는 캐시 키의 일부가 되지 않습니다.

    캐시할 수 있는 요소의 요구 사항은 해시 가능해야 한다는 것과, 주어진 캐시 값에 대해 이 타입을 사용하는 표현식에 매번 같은 SQL이 렌더링됨을 나타내야 한다는 것입니다.

    딕셔너리, 집합, 리스트처럼 해시할 수 없는 구조를 참조하는 데이터 타입을 수용하기 위해, 인수 이름에 대응하는 이름의 어트리뷰트에 해시 가능한 구조를 할당하여 이런 객체를 “캐시 가능하게” 만들 수 있습니다. 예를 들어 조회 값의 딕셔너리를 받는 데이터 타입은 이를 정렬된 튜플의 시퀀스로 공개할 수 있습니다. 이전에 캐시할 수 없던 타입이 다음과 같다고 합시다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        this is the non-cacheable version, as "self.lookup" is not
        hashable.

        """

        def __init__(self, lookup):
            self.lookup = lookup

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self.lookup" ...
    ```

    여기서 “lookup”은 딕셔너리입니다. 이 타입은 캐시 키를 생성할 수 없습니다:

    ```python
    >>> type_ = LookupType({"a": 10, "b": 20})
    >>> type_._static_cache_key
    <stdin>:1: SAWarning: UserDefinedType LookupType({'a': 10, 'b': 20}) will not
    produce a cache key because the ``cache_ok`` flag is not set to True.
    Set this flag to True if this type object's state is safe to use
    in a cache key, or False to disable this warning.
    symbol('no_cache')
    ```

    그런 캐시 키를 **실제로** 설정하더라도 사용할 수 없습니다. 안에 딕셔너리가 들어 있는 튜플 구조를 얻게 되는데, Python 딕셔너리는 해시할 수 없으므로 이는 SQLAlchemy의 문 캐시 같은 “캐시 딕셔너리”에서 키로 사용할 수 없습니다:

    ```python
    >>> # set cache_ok = True
    >>> type_.cache_ok = True

    >>> # this is the cache key it would generate
    >>> key = type_._static_cache_key
    >>> key
    (<class '__main__.LookupType'>, ('lookup', {'a': 10, 'b': 20}))

    >>> # however this key is not hashable, will fail when used with
    >>> # SQLAlchemy statement cache
    >>> some_cache = {key: "some sql value"}
    Traceback (most recent call last): File "<stdin>", line 1,
    in <module> TypeError: unhashable type: 'dict'
    ```

    “.lookup” 어트리뷰트에 튜플로 이루어진 정렬된 튜플을 할당하여 타입을 캐시 가능하게 만들 수 있습니다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        The dictionary is stored both as itself in a private variable,
        and published in a public variable as a sorted tuple of tuples,
        which is hashable and will also return the same value for any
        two equivalent dictionaries.  Note it assumes the keys and
        values of the dictionary are themselves hashable.

        """

        cache_ok = True

        def __init__(self, lookup):
            self._lookup = lookup

            # assume keys/values of "lookup" are hashable; otherwise
            # they would also need to be converted in some way here
            self.lookup = tuple((key, lookup[key]) for key in sorted(lookup))

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self._lookup" ...
    ```

    위에서 `LookupType({"a": 10, "b": 20})`의 캐시 키는 다음과 같습니다:

    ```python
    >>> LookupType({"a": 10, "b": 20})._static_cache_key
    (<class '__main__.LookupType'>, ('lookup', (('a', 10), ('b', 20))))
    ```

    버전 1.4.14에 추가: - added the `cache_ok` flag to allow
    some configurability of caching for [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") classes.

    버전 1.4.28에 추가: - added the [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType") mixin which
    generalizes the `cache_ok` flag to both the [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")
    and [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") classes.

    더 보기

    [SQL 컴파일 캐싱](connections.md#sql-caching)

  ***class* Comparator**
    *상속 원본*: `sqlalchemy.types.Comparator`

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 특화된 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator")입니다.

    사용자 정의 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스는 보통 이를 수정할 필요가 없습니다.

    ***method* [`sqlalchemy.types.TypeDecorator.Comparator.`](#sqlalchemy.types.TypeDecorator.Comparator)operate(*op: OperatorType*, other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_CT]**
      인수에 대해 연산합니다.

      이는 가장 낮은 수준의 연산이며, 기본적으로 `NotImplementedError`를 발생시킵니다.

      서브클래스에서 이를 재정의하면 모든 연산에 공통 동작을 적용할 수 있습니다. 예를 들어 좌변과 우변에 `func.lower()`를 적용하도록 [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators")를 재정의하면 다음과 같습니다:

      ```python
      class MyComparator(ColumnOperators):
          def operate(self, op, other, **kwargs):
              return op(func.lower(self), func.lower(other), **kwargs)
      ```

      **매개변수:**
        - **op** – 연산자 콜러블입니다.
        - ***other** – 연산의 ‘다른’ 쪽입니다. 대부분의 연산에서는 단일 스칼라입니다.
        - ****kwargs** – 수정자입니다. `ColumnOperators.contains()` 같은 특수 연산자가 전달할 수 있습니다.

    ***method* [`sqlalchemy.types.TypeDecorator.Comparator.`](#sqlalchemy.types.TypeDecorator.Comparator)reverse_operate(*op: OperatorType*, *other: Any*, *kwargs: Any*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_CT]**
      인수에 대해 역방향으로 연산합니다.

      사용법은 [`operate()`](#sqlalchemy.types.TypeDecorator.Comparator.operate "sqlalchemy.types.TypeDecorator.Comparator.operate")와 같습니다.

  ***class* TDComparatorContainer**
    즉석에서 만든 클래스를 반환하는 비교자 콜러블을 만들 수 있게 하는 특수 클래스입니다. 클래스가 여러 번 생성되지 않도록 메모리에 캐시하면서도, 실제 dumps() 작업에서는 즉석에서 만든 클래스를 생략하여 부모 TypeDecorator를 피클할 수 있게 합니다.

    이전 버전에서 리팩터링된 배경은 #13617을 참고하세요.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)__init__(args: Any*, *kwargs: Any*)**
    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 생성합니다.

    여기에 보낸 인수는 `impl`이 콜러블이라고 가정하고 `impl` 클래스 수준 어트리뷰트에 할당된 클래스의 생성자에 전달되며, 결과 객체는 `self.impl` 인스턴스 어트리뷰트에 할당됩니다(따라서 같은 이름의 클래스 어트리뷰트를 재정의합니다).

    클래스 수준 `impl`이 콜러블이 아니면(드문 경우) 생성자에 전달된 인수를 무시하고 같은 인스턴스 어트리뷰트에 ‘있는 그대로’ 할당됩니다.

    서브클래스는 이를 재정의하여 `self.impl`의 생성을 완전히 사용자 정의할 수 있습니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)bind_expression(*bindparam: [BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[_T]*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T] | None**
    바인딩 값(즉 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 인스턴스)이 주어지면, 보통 주어진 매개변수를 감싸는 SQL 표현식을 반환합니다.

    참고

    이 메서드는 문의 **SQL 컴파일** 단계에서 SQL 문자열을 렌더링할 때 호출됩니다. 반드시 특정 값에 대해 호출되는 것은 **아니며**, 문 실행 시점에 특정 매개변수에 전달된 실제 값을 처리하는 더 전형적인 메서드인 [`TypeDecorator.process_bind_param()`](#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param") 메서드와 혼동하지 않아야 합니다.

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 서브클래스는 이 메서드를 재정의하여 타입에 대한 사용자 정의 바인딩 표현식 동작을 제공할 수 있습니다. 이 구현은 기반 구현 타입의 구현을 **대체**합니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)bind_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _BindProcessorType[_T] | None**
    주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 바인딩 값 처리 함수를 제공합니다.

    이는 보통 [`TypeEngine.bind_processor()`](type_api.md#sqlalchemy.types.TypeEngine.bind_processor "sqlalchemy.types.TypeEngine.bind_processor") 메서드를 통해 일어나는 바인딩 값 변환에 대한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약을 이행하는 메서드입니다.

    참고

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 이 메서드를 구현하지 **않아야** 하며, 구현 타입이 제공하는 “내부” 처리가 유지되도록 대신 [`TypeDecorator.process_bind_param()`](#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")을 구현해야 합니다.

    **매개변수:**
      **dialect** – 사용 중인 Dialect 인스턴스입니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)coerce_compared_value(*op: OperatorType | None*, *value: Any*) → Any**
    표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다.

    기본적으로 self를 반환합니다. 이 메서드는 이 타입을 사용하는 객체가, 아직 SQLAlchemy 타입이 할당되지 않은 일반 Python 객체에 대한 표현식의 왼쪽이나 오른쪽에 있을 때 표현식 시스템이 호출합니다:

    ```python
    expr = table.c.somecolumn + 35
    ```

    위에서 `somecolumn`이 이 타입을 사용하면 이 메서드는 값 `operator.add`와 `35`로 호출됩니다. 반환 값은 이 특정 연산에서 `35`에 사용해야 하는 SQLAlchemy 타입입니다.

  ***attribute* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)coerce_to_is_types*: [Sequence](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")[Type[Any]]* *= (<class 'NoneType'>,)***
    `==`를 사용하여 비교할 때 표현식 수준에서 “IS <constant>”로 강제 변환해야 하는 Python 타입을 지정합니다(`!=`와 함께 `IS NOT`의 경우도 마찬가지입니다).

    대부분의 SQLAlchemy 타입에서 여기에는 `NoneType`과 `bool`이 포함됩니다.

    불리언 타입을 다루는 typedecorator 구현이 흔하므로 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")는 이 목록에 `NoneType`만 포함하도록 수정합니다.

    사용자 정의 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 클래스는 이 어트리뷰트를 재정의하여 빈 튜플을 반환할 수 있으며, 이 경우 어떤 값도 상수로 강제 변환되지 않습니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)column_expression(*column: [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T]*) → [ColumnElement](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement")[_T] | None**
    SELECT 열 표현식이 주어지면 이를 감싸는 SQL 표현식을 반환합니다.

    참고

    이 메서드는 문의 **SQL 컴파일** 단계에서 SQL 문자열을 렌더링할 때 호출됩니다. 특정 값에 대해 호출되지 **않으며**, 문 실행 이후 결과 행에 반환된 실제 값을 처리하는 더 전형적인 메서드인 [`TypeDecorator.process_result_value()`](#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value") 메서드와 혼동하지 않아야 합니다.

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 서브클래스는 이 메서드를 재정의하여 타입에 대한 사용자 정의 열 표현식 동작을 제공할 수 있습니다. 이 구현은 기반 구현 타입의 구현을 **대체**합니다.

    메서드의 사용에 관한 완전한 설명은 [`TypeEngine.column_expression()`](type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression")의 설명을 참고하세요.

  ***attribute* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)comparator_factory*: _ComparatorFactory[Any]***
    소유하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체가 수행하는 연산에 적용될 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 클래스입니다.

    [`comparator_factory`](#sqlalchemy.types.TypeDecorator.comparator_factory "sqlalchemy.types.TypeDecorator.comparator_factory") 어트리뷰트는 열 연산과 SQL 표현식 연산이 수행될 때 Core 표현식 시스템이 참조하는 훅입니다. [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 클래스가 이 어트리뷰트와 연관되면 기존의 모든 연산자를 사용자 정의로 재정의하고 새 연산자를 정의할 수 있습니다. 기존 연산자에는 `ColumnOperators.__add__()`와 `ColumnOperators.__eq__()`처럼 Python 연산자 오버로딩으로 제공되는 것과, `ColumnOperators.like()`와 `ColumnOperators.in_()`처럼 [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.operators.ColumnOperators")의 표준 어트리뷰트로 제공되는 것이 포함됩니다.

    이 훅의 기초적인 사용은 기존 타입의 간단한 서브클래스를 만들거나 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하여 할 수 있습니다. 예제는 문서 섹션 [연산자 재정의하기와 새로 만들기](#types-operators)를 참고하세요.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)compare_values(*x: Any*, *y: Any*) → bool**
    두 값이 주어지면 같은지 비교합니다.

    기본적으로 이는 기반 “impl”의 [`TypeEngine.compare_values()`](type_api.md#sqlalchemy.types.TypeEngine.compare_values "sqlalchemy.types.TypeEngine.compare_values")를 호출하며, 이는 다시 보통 Python 같음 연산자 `==`를 사용합니다.

    이 함수는 ORM이 원래 로드된 값을 가로챈 “변경된” 값과 비교하여 순 변경이 일어났는지 결정하는 데 사용합니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)copy(*kw: Any*) → Self**
    이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 인스턴스의 사본을 만듭니다.

    이는 얕은 복사이며 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약의 일부를 이행하기 위해 제공됩니다. 사용자 정의 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 깊은 복사가 필요한 로컬 상태가 있지 않은 한 보통 재정의할 필요가 없습니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)get_dbapi_type(*dbapi: DBAPIModule*) → Any | None**
    이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 나타내는 DBAPI 타입 객체를 반환합니다.

    기본적으로 이는 기반 “impl”의 [`TypeEngine.get_dbapi_type()`](type_api.md#sqlalchemy.types.TypeEngine.get_dbapi_type "sqlalchemy.types.TypeEngine.get_dbapi_type")을 호출합니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)literal_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _LiteralProcessorType[_T] | None**
    주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 리터럴 처리 함수를 제공합니다.

    이는 보통 [`TypeEngine.literal_processor()`](type_api.md#sqlalchemy.types.TypeEngine.literal_processor "sqlalchemy.types.TypeEngine.literal_processor") 메서드를 통해 일어나는 리터럴 값 변환에 대한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약을 이행하는 메서드입니다.

    참고

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 이 메서드를 구현하지 **않아야** 하며, 구현 타입이 제공하는 “내부” 처리가 유지되도록 대신 [`TypeDecorator.process_literal_param()`](#sqlalchemy.types.TypeDecorator.process_literal_param "sqlalchemy.types.TypeDecorator.process_literal_param")을 구현해야 합니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)load_dialect_impl(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]**
    방언에 대응하는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 반환합니다.

    이는 주어진 방언에 따라 다른 타입을 제공하는 데 사용할 수 있는 최종 사용자 재정의 훅입니다. [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 [`type_engine()`](#sqlalchemy.types.TypeDecorator.type_engine "sqlalchemy.types.TypeDecorator.type_engine") 구현이 주어진 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 대해 궁극적으로 어떤 타입을 반환해야 하는지 결정하는 데 사용합니다.

    기본적으로 `self.impl`을 반환합니다.

  ***attribute* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)process_bind_param(*value: _T | None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → Any**
    변환할 바인딩된 매개변수 값을 받습니다.

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 들어오는 데이터 값에 대한 사용자 정의 동작을 제공하기 위해 이 메서드를 재정의해야 합니다. 이 메서드는 **문 실행 시점**에 호출되며, 문의 바인딩된 매개변수와 연관될 리터럴 Python 데이터 값을 전달받습니다.

    작업은 데이터를 변환하거나 직렬화하는 것처럼 사용자 정의 동작을 수행하는 데 필요한 무엇이든 될 수 있습니다. 유효성 검사 로직을 위한 훅으로도 사용할 수 있습니다.

    **매개변수:**
      - **value** – 작업할 데이터이며, 서브클래스의 이 메서드가 기대하는 임의의 타입입니다. `None`일 수 있습니다.
      - **dialect** – 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.

    더 보기

    [기존 타입 보강하기](#types-typedecorator)

    [`TypeDecorator.process_result_value()`](#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)process_literal_param(*value: _T | None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → str**
    문 안에 인라인으로 렌더링할 리터럴 매개변수 값을 받습니다.

    참고

    이 메서드는 문의 **SQL 컴파일** 단계에서 SQL 문자열을 렌더링할 때 호출됩니다. 다른 SQL 컴파일 메서드와 달리 문자열로 렌더링할 특정 Python 값을 전달받습니다. 그러나 문 실행 시점에 특정 매개변수에 전달된 실제 값을 처리하는 더 전형적인 메서드인 [`TypeDecorator.process_bind_param()`](#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param") 메서드와 혼동하지 않아야 합니다.

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 리터럴로 렌더링되는 특수한 경우에 있는 들어오는 데이터 값에 대한 사용자 정의 동작을 제공하기 위해 이 메서드를 재정의해야 합니다.

    반환된 문자열은 출력 문자열에 렌더링됩니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)process_result_value(*value: Any | None*, *dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → _T | None**
    변환할 결과 행의 열 값을 받습니다.

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 데이터베이스에서 오는 결과 행으로 받는 데이터 값에 대한 사용자 정의 동작을 제공하기 위해 이 메서드를 재정의해야 합니다. 이 메서드는 **결과 가져오기 시점**에 호출되며, 데이터베이스 결과 행에서 추출한 리터럴 Python 데이터 값을 전달받습니다.

    작업은 데이터를 변환하거나 역직렬화하는 것처럼 사용자 정의 동작을 수행하는 데 필요한 무엇이든 될 수 있습니다.

    **매개변수:**
      - **value** – 작업할 데이터이며, 서브클래스의 이 메서드가 기대하는 임의의 타입입니다. `None`일 수 있습니다.
      - **dialect** – 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다.

    더 보기

    [기존 타입 보강하기](#types-typedecorator)

    [`TypeDecorator.process_bind_param()`](#sqlalchemy.types.TypeDecorator.process_bind_param "sqlalchemy.types.TypeDecorator.process_bind_param")

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)repr_struct() → GenericRepr**
    이 타입을 나타내는 `GenericRepr` 객체를 반환합니다.

    TypeDecorator의 경우 impl 인스턴스를 바탕으로 하되 TypeDecorator의 클래스 이름을 가진 repr 구조를 반환합니다.

    버전 2.1에 추가.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)result_processor(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *coltype: Any*) → _ResultProcessorType[_T] | None**
    주어진 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에 대한 결과 값 처리 함수를 제공합니다.

    이는 보통 [`TypeEngine.result_processor()`](type_api.md#sqlalchemy.types.TypeEngine.result_processor "sqlalchemy.types.TypeEngine.result_processor") 메서드를 통해 일어나는 바인딩 값 변환에 대한 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 계약을 이행하는 메서드입니다.

    참고

    [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 사용자 정의 서브클래스는 이 메서드를 구현하지 **않아야** 하며, 구현 타입이 제공하는 “내부” 처리가 유지되도록 대신 [`TypeDecorator.process_result_value()`](#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")를 구현해야 합니다.

    **매개변수:**
      - **dialect** – 사용 중인 Dialect 인스턴스입니다.
      - **coltype** – SQLAlchemy 데이터 타입

  ***attribute* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)sort_key_function*: Callable[[Any], Any] | None***
    sorted에 key로 전달할 수 있는 정렬 함수입니다.

    기본값 `None`은 이 타입이 저장하는 값이 스스로 정렬됨을 나타냅니다.

  ***method* [`sqlalchemy.types.TypeDecorator.`](#sqlalchemy.types.TypeDecorator)type_engine(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]**
    이 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")에 대한 방언별 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 인스턴스를 반환합니다.

    대부분의 경우 이는 `self.impl`이 나타내는 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 타입을 방언에 맞춘 형태를 반환합니다. `dialect_impl()`을 사용합니다. 여기의 동작은 [`load_dialect_impl()`](#sqlalchemy.types.TypeDecorator.load_dialect_impl "sqlalchemy.types.TypeDecorator.load_dialect_impl")을 재정의하여 사용자 정의할 수 있습니다.

## TypeDecorator 레시피

몇 가지 주요 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 레시피는 다음과 같습니다.

### 인코딩된 문자열을 유니코드로 강제 변환하기

[`Unicode`](type_basics.md#sqlalchemy.types.Unicode "sqlalchemy.types.Unicode") 타입과 관련하여 흔히 혼동하는 점은 이 타입이 Python 쪽에서 *오직* Python `unicode` 객체만 다루도록 의도되었다는 것입니다. 즉 Python 3이 아니라 Python 2를 사용하는 경우 바인딩 매개변수로 전달하는 값은 `u'some string'` 형식이어야 합니다. 이 타입이 수행하는 인코딩/디코딩 함수는 사용 중인 DBAPI가 요구하는 것에 맞추기 위한 것일 뿐이며, 주로 비공개 구현 세부 사항입니다.

Python 바이트 문자열, 즉 ASCII가 아닌 문자를 포함하며 Python 2에서 `u''` 객체가 아닌 문자열을 안전하게 받을 수 있는 타입의 사용 사례는 필요에 따라 강제 변환하는 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하여 달성할 수 있습니다:

```python
from sqlalchemy.types import TypeDecorator, Unicode

class CoerceUTF8(TypeDecorator):
    """Safely coerce Python bytestrings to Unicode
    before passing off to the database."""

    impl = Unicode

    def process_bind_param(self, value, dialect):
        if isinstance(value, str):
            value = value.decode("utf-8")
        return value
```

### 숫자 반올림하기

SQL Server의 것과 같은 일부 데이터베이스 커넥터는 소수점 이하 자릿수가 너무 많은 Decimal이 전달되면 제대로 처리하지 못합니다. 다음은 이를 줄여 반올림하는 레시피입니다:

```python
from sqlalchemy.types import TypeDecorator, Numeric
from decimal import Decimal

class SafeNumeric(TypeDecorator):
    """Adds quantization to Numeric."""

    impl = Numeric

    def __init__(self, *arg, **kw):
        TypeDecorator.__init__(self, *arg, **kw)
        self.quantize_int = -self.impl.scale
        self.quantize = Decimal(10) ** self.quantize_int

    def process_bind_param(self, value, dialect):
        if isinstance(value, Decimal) and value.as_tuple()[2] < self.quantize_int:
            value = value.quantize(self.quantize)
        return value
```

### 시간대 인식 타임스탬프를 시간대 정보가 없는 UTC로 저장하기

데이터베이스의 타임스탬프는 항상 시간대에 독립적인 방식으로 저장해야 합니다. 대부분의 데이터베이스에서 이는 타임스탬프를 저장하기 전에 먼저 UTC 시간대로 맞춘 다음 시간대 정보 없이(즉 연관된 시간대 없이, UTC를 “암묵적” 시간대로 가정하여) 저장하는 것을 뜻합니다. 또는 PostgreSQL의 “TIMESTAMP WITH TIMEZONE” 같은 데이터베이스별 타입이 더 풍부한 기능 때문에 선호되는 경우가 많습니다. 그러나 일반 UTC로 저장하면 모든 데이터베이스와 드라이버에서 작동합니다. 시간대를 다룰 수 있는 데이터베이스 타입을 선택할 수 없거나 선호하지 않는 경우, [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하여 시간대 인식 타임스탬프를 시간대 정보가 없는 타임스탬프로 변환하고 다시 되돌리는 데이터 타입을 만들 수 있습니다. 아래에서는 정규화와 역정규화에 Python의 내장 `datetime.timezone.utc` 시간대를 사용합니다:

```python
import datetime

class TZDateTime(TypeDecorator):
    impl = DateTime
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is not None:
            if not value.tzinfo or value.tzinfo.utcoffset(value) is None:
                raise TypeError("tzinfo is required")
            value = value.astimezone(datetime.timezone.utc).replace(tzinfo=None)
        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            value = value.replace(tzinfo=datetime.timezone.utc)
        return value
```

### 백엔드에 독립적인 GUID 타입

참고

버전 2.0부터는 비슷하게 동작하는 내장 [`Uuid`](type_basics.md#sqlalchemy.types.Uuid "sqlalchemy.types.Uuid") 타입을 우선해야 합니다. 이 예제는 Python 객체를 받고 반환하는 타입 데코레이터의 예로만 제시합니다.

Python uuid() 객체를 받고 반환합니다. PostgreSQL을 사용할 때는 PG UUID 타입을, MSSQL을 사용할 때는 UNIQUEIDENTIFIER를, 다른 백엔드에서는 CHAR(32)를 사용하여 문자열 형식으로 저장합니다. `GUIDHyphens` 버전은 CHAR(36) 타입을 사용하여 16진수 문자열만이 아니라 하이픈이 있는 값을 저장합니다:

```python
from operator import attrgetter
from sqlalchemy.types import TypeDecorator, CHAR
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.dialects.postgresql import UUID
import uuid

class GUID(TypeDecorator):
    """Platform-independent GUID type.

    Uses PostgreSQL's UUID type or MSSQL's UNIQUEIDENTIFIER,
    otherwise uses CHAR(32), storing as stringified hex values.

    """

    impl = CHAR
    cache_ok = True

    _default_type = CHAR(32)
    _uuid_as_str = attrgetter("hex")

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(UUID())
        elif dialect.name == "mssql":
            return dialect.type_descriptor(UNIQUEIDENTIFIER())
        else:
            return dialect.type_descriptor(self._default_type)

    def process_bind_param(self, value, dialect):
        if value is None or dialect.name in ("postgresql", "mssql"):
            return value
        else:
            if not isinstance(value, uuid.UUID):
                value = uuid.UUID(value)
            return self._uuid_as_str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        else:
            if not isinstance(value, uuid.UUID):
                value = uuid.UUID(value)
            return value

class GUIDHyphens(GUID):
    """Platform-independent GUID type.

    Uses PostgreSQL's UUID type or MSSQL's UNIQUEIDENTIFIER,
    otherwise uses CHAR(36), storing as stringified uuid values.

    """

    _default_type = CHAR(36)
    _uuid_as_str = str
```

#### ORM 매핑에서 Python `uuid.UUID`를 사용자 정의 타입에 연결하기

[Annotated Declarative Table](../orm/declarative_tables.md#orm-declarative-mapped-column) 매핑을 사용하여 ORM 매핑을 선언할 때, 위에서 정의한 사용자 정의 `GUID` 타입을 [타입 어노테이션 맵](../orm/declarative_tables.md#orm-declarative-mapped-column-type-map)에 추가하여 Python `uuid.UUID` 데이터 타입과 연관시킬 수 있습니다. 이 맵은 보통 [`DeclarativeBase`](../orm/mapping_api.md#sqlalchemy.orm.DeclarativeBase "sqlalchemy.orm.DeclarativeBase") 클래스에 정의합니다:

```python
import uuid
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    type_annotation_map = {
        uuid.UUID: GUID,
    }
```

위 구성을 사용하면 `Base`를 확장하는 ORM 매핑 클래스가 어노테이션에서 Python `uuid.UUID`를 참조할 수 있으며, 이는 자동으로 `GUID`를 사용합니다:

```python
class MyModel(Base):
    __tablename__ = "my_table"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
```

더 보기

[타입 맵 사용자 정의하기](../orm/declarative_tables.md#orm-declarative-mapped-column-type-map)

### JSON 문자열 마샬링하기

이 타입은 `simplejson`을 사용하여 Python 데이터 구조를 JSON으로, 또는 JSON에서 마샬링합니다. Python의 내장 json 인코더를 사용하도록 수정할 수 있습니다:

```python
from sqlalchemy.types import TypeDecorator, VARCHAR
import json

class JSONEncodedDict(TypeDecorator):
    """Represents an immutable structure as a json-encoded string.

    Usage:

        JSONEncodedDict(255)

    """

    impl = VARCHAR

    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is not None:
            value = json.dumps(value)

        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            value = json.loads(value)
        return value
```

#### 가변성 추가하기

ORM은 기본적으로 위와 같은 타입의 “가변성”을 감지하지 않습니다. 즉 값의 제자리 변경은 감지되지 않고 플러시되지 않습니다. 추가 단계가 없으면 변경을 감지하기 위해 각 부모 객체의 기존 값을 새 값으로 교체해야 합니다:

```python
obj.json_value["key"] = "value"  # will *not* be detected by the ORM

obj.json_value = {"key": "value"}  # *will* be detected by the ORM
```

많은 애플리케이션에서는 값이 한번 생성된 뒤 변경되어야 할 필요가 없으므로 위의 제한이 괜찮을 수 있습니다. 이런 요구 사항이 있는 애플리케이션에서는 `sqlalchemy.ext.mutable` 확장을 사용하여 가변성 지원을 적용하는 것이 가장 좋습니다. 딕셔너리 지향 JSON 구조에는 다음과 같이 적용할 수 있습니다:

```python
json_type = MutableDict.as_mutable(JSONEncodedDict)

class MyClass(Base):
    #  ...

    json_data = Column(json_type)
```

더 보기

[변경 추적](../orm/extensions/mutable.md#mutable-toplevel)

#### 비교 연산 다루기

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 기본 동작은 모든 표현식의 “오른쪽”을 같은 타입으로 강제 변환하는 것입니다. JSON 같은 타입에서 이는 사용하는 모든 연산자가 JSON의 관점에서 의미가 있어야 함을 뜻합니다. 경우에 따라 사용자는 타입이 어떤 상황에서는 JSON처럼, 다른 상황에서는 일반 텍스트처럼 동작하기를 원할 수 있습니다. JSON 타입에 LIKE 연산자를 처리하려는 경우가 한 예입니다. LIKE는 JSON 구조에 대해서는 의미가 없지만 기반이 되는 텍스트 표현에 대해서는 의미가 있습니다. `JSONEncodedDict` 같은 타입에서 이를 하려면 이 연산자를 사용하기 전에 [`cast()`](sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast")나 [`type_coerce()`](sqlelement.md#sqlalchemy.sql.expression.type_coerce "sqlalchemy.sql.expression.type_coerce")를 사용하여 열을 텍스트 형식으로 **강제 변환**해야 합니다:

```python
from sqlalchemy import type_coerce, String

stmt = select(my_table).where(type_coerce(my_table.c.json_data, String).like("%foo%"))
```

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")는 연산자를 바탕으로 이와 같은 타입 변환을 만드는 내장 시스템을 제공합니다. JSON 객체를 문자열로 해석하여 LIKE 연산자를 자주 사용하려면 [`TypeDecorator.coerce_compared_value()`](#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value") 메서드를 재정의하여 이를 타입에 내장할 수 있습니다:

```python
from sqlalchemy.sql import operators
from sqlalchemy import String

class JSONEncodedDict(TypeDecorator):
    impl = VARCHAR

    cache_ok = True

    def coerce_compared_value(self, op, value):
        if op in (operators.like_op, operators.not_like_op):
            return String()
        else:
            return self

    def process_bind_param(self, value, dialect):
        if value is not None:
            value = json.dumps(value)

        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            value = json.loads(value)
        return value
```

위는 “LIKE” 같은 연산자를 처리하는 한 가지 방식일 뿐입니다. 다른 애플리케이션에서는 “LIKE”처럼 JSON 객체에 의미가 없는 연산자에 대해 자동으로 텍스트로 강제 변환하는 대신 `NotImplementedError`를 발생시키고 싶을 수 있습니다.

## SQL 수준 바인딩/결과 처리 적용하기

[기존 타입 보강하기](#types-typedecorator) 섹션에서 보았듯이, SQLAlchemy에서는 매개변수를 문에 보낼 때와 데이터베이스에서 결과 행을 로드할 때 모두 Python 함수를 호출하여, 값이 데이터베이스로 전송되거나 데이터베이스에서 올 때 값에 변환을 적용할 수 있습니다. SQL 수준 변환도 정의할 수 있습니다. 그 이유는 애플리케이션과 영속 형식 사이에서 들어오고 나가는 데이터를 강제 변환하는 데 필요한 특정 함수들이 관계형 데이터베이스에만 있는 경우가 있기 때문입니다. 데이터베이스에 정의된 암호화/복호화 함수의 사용과 지리 데이터를 다루는 저장 프로시저가 그 예입니다.

모든 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine"), [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 또는 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") 서브클래스는 [`TypeEngine.bind_expression()`](type_api.md#sqlalchemy.types.TypeEngine.bind_expression "sqlalchemy.types.TypeEngine.bind_expression")과 [`TypeEngine.column_expression()`](type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 중 하나 또는 둘 다의 구현을 포함할 수 있습니다. `None`이 아닌 값을 반환하도록 정의된 경우, 이들은 바인딩된 매개변수나 열 표현식을 둘러싸며 SQL 문에 주입될 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식을 반환해야 합니다.

팁

SQL 수준 결과 처리 기능은 SELECT 문의 데이터를 Python의 결과 행으로 강제 변환하는 것을 돕기 위한 것이므로, [`TypeEngine.column_expression()`](type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 변환 메서드는 SELECT의 **가장 바깥쪽** 열 절에만 적용됩니다. 서브쿼리 안에 렌더링된 열에는 적용되지 **않습니다**. 이런 열 표현식은 결과로 직접 전달되지 않기 때문입니다. 표현식을 둘 다에 적용하면 열이 이중으로 변환되므로 그렇게 하지 않아야 합니다. “가장 안쪽” 수준이 아니라 “가장 바깥쪽” 수준을 사용하는 이유는, 변환 루틴이 문이 사용하는 내부 표현식을 방해하지 않고 결과 행으로 나가는 데이터만 실제로 변환의 대상이 되도록 하기 위해서이며, 이는 [`TypeDecorator.process_result_value()`](#sqlalchemy.types.TypeDecorator.process_result_value "sqlalchemy.types.TypeDecorator.process_result_value")가 제공하는 결과 행 처리 기능과 일관됩니다.

예를 들어 나가는 모든 값에 PostGIS 함수 `ST_GeomFromText`를 적용하고 들어오는 모든 데이터에 함수 `ST_AsText`를 적용하는 `Geometry` 타입을 만들려면, [`func`](sqlelement.md#sqlalchemy.sql.expression.func "sqlalchemy.sql.expression.func")와 함께 이 메서드들을 제공하는 [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")의 서브클래스를 직접 만들 수 있습니다:

```python
from sqlalchemy import func
from sqlalchemy.types import UserDefinedType

class Geometry(UserDefinedType):
    def get_col_spec(self):
        return "GEOMETRY"

    def bind_expression(self, bindvalue):
        return func.ST_GeomFromText(bindvalue, type_=self)

    def column_expression(self, col):
        return func.ST_AsText(col, type_=self)
```

`Geometry` 타입을 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터에 적용하고 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에서 사용할 수 있습니다:

```python
geometry = Table(
    "geometry",
    metadata,
    Column("geom_id", Integer, primary_key=True),
    Column("geom_data", Geometry),
)

print(
    select(geometry).where(
        geometry.c.geom_data == "LINESTRING(189412 252431,189631 259122)"
    )
)
```

결과 SQL에는 두 함수가 적절하게 포함됩니다. `ST_AsText`는 열 절에 적용되어 반환 값이 결과 집합으로 전달되기 전에 함수를 거치며, `ST_GeomFromText`는 바인딩된 매개변수에 실행되어 전달된 값이 변환됩니다.

```sql
SELECT geometry.geom_id, ST_AsText(geometry.geom_data) AS geom_data_1
FROM geometry
WHERE geometry.geom_data = ST_GeomFromText(:geom_data_2)
```

[`TypeEngine.column_expression()`](type_api.md#sqlalchemy.types.TypeEngine.column_expression "sqlalchemy.types.TypeEngine.column_expression") 메서드는 SQL 표현식이 감싸인 표현식의 레이블 지정을 방해하지 않도록 컴파일러의 메커니즘과 상호 작용합니다. 예를 들어 표현식의 [`label()`](sqlelement.md#sqlalchemy.sql.expression.label "sqlalchemy.sql.expression.label")에 대해 [`select()`](selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")를 렌더링하면 문자열 레이블이 감싸인 표현식의 바깥으로 이동합니다:

```python
print(select(geometry.c.geom_data.label("my_data")))
```

출력:

```sql
SELECT ST_AsText(geometry.geom_data) AS my_data
FROM geometry
```

또 다른 예로, [`BYTEA`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BYTEA "sqlalchemy.dialects.postgresql.BYTEA")를 장식하여 PostgreSQL `pgcrypto` 확장으로 값을 투명하게 암호화/복호화하는 `PGPString`을 제공합니다:

```python
from sqlalchemy import (
    create_engine,
    String,
    select,
    func,
    MetaData,
    Table,
    Column,
    type_coerce,
    TypeDecorator,
)

from sqlalchemy.dialects.postgresql import BYTEA

class PGPString(TypeDecorator):
    impl = BYTEA

    cache_ok = True

    def __init__(self, passphrase):
        super(PGPString, self).__init__()

        self.passphrase = passphrase

    def bind_expression(self, bindvalue):
        # convert the bind's type from PGPString to
        # String, so that it's passed to psycopg2 as is without
        # a dbapi.Binary wrapper
        bindvalue = type_coerce(bindvalue, String)
        return func.pgp_sym_encrypt(bindvalue, self.passphrase)

    def column_expression(self, col):
        return func.pgp_sym_decrypt(col, self.passphrase)

metadata_obj = MetaData()
message = Table(
    "message",
    metadata_obj,
    Column("username", String(50)),
    Column("message", PGPString("this is my passphrase")),
)

engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test", echo=True)
with engine.begin() as conn:
    metadata_obj.create_all(conn)

    conn.execute(
        message.insert(),
        {"username": "some user", "message": "this is my message"},
    )

    print(
        conn.scalar(select(message.c.message).where(message.c.username == "some user"))
    )
```

`pgp_sym_encrypt` 함수와 `pgp_sym_decrypt` 함수가 INSERT 문과 SELECT 문에 적용됩니다.

```sql
INSERT INTO message (username, message)
  VALUES (%(username)s, pgp_sym_encrypt(%(message)s, %(pgp_sym_encrypt_1)s))
  -- {'username': 'some user', 'message': 'this is my message',
  --  'pgp_sym_encrypt_1': 'this is my passphrase'}

SELECT pgp_sym_decrypt(message.message, %(pgp_sym_decrypt_1)s) AS message_1
  FROM message
  WHERE message.username = %(username_1)s
  -- {'pgp_sym_decrypt_1': 'this is my passphrase', 'username_1': 'some user'}
```

## 연산자 재정의하기와 새로 만들기

SQLAlchemy Core는 모든 열 표현식에서 사용할 수 있는 고정된 표현식 연산자 집합을 정의합니다. 이 연산 중 일부는 Python의 내장 연산자를 오버로딩하는 효과가 있습니다. 그런 연산자의 예로는 [`ColumnOperators.__eq__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__eq__ "sqlalchemy.sql.expression.ColumnOperators.__eq__") (`table.c.somecolumn == 'foo'`), [`ColumnOperators.__invert__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__invert__ "sqlalchemy.sql.expression.ColumnOperators.__invert__") (`~table.c.flag`), [`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__") (`table.c.x + table.c.y`)가 있습니다. 다른 연산자는 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") (`table.c.value.in_(['x', 'y'])`)과 [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like") (`table.c.value.like('%ed%')`)처럼 열 표현식의 명시적인 메서드로 노출됩니다.

위에서 이미 제공된 메서드가 직접 지원하지 않는 SQL 연산자가 필요할 때, 이 연산자를 만드는 가장 손쉬운 방법은 임의의 SQL 표현식 객체에서 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op") 메서드를 사용하는 것입니다. 이 메서드에는 렌더링할 SQL 연산자를 나타내는 문자열을 주며, 반환 값은 임의의 오른쪽 표현식을 받는 Python 콜러블입니다.

```pycon+sql
>>> from sqlalchemy import column
>>> expr = column("x").op(">>")(column("y"))
>>> print(expr)
x >> y
```

사용자 정의 SQL 타입을 사용할 때는, 연산자를 사용할 때마다 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 직접 호출할 필요 없이 그 열 타입을 사용하는 모든 열 표현식에 자동으로 존재하는 위와 같은 사용자 정의 연산자를 구현하는 수단도 있습니다.

이를 위해 SQL 표현식 구성 요소는 내장 연산자의 동작을 결정하고 호출되었을 수 있는 새 메서드를 찾기 위해 구성 요소와 연관된 [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체를 참조합니다. [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")은 SQL 연산자의 기본 동작을 제공하기 위해 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 클래스가 구현하는 “비교” 객체를 정의하며, 많은 특정 타입이 이 클래스의 자체 하위 구현을 제공합니다. 사용자 정의 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 구현은 새 연산을 재정의하거나 정의하기 위해 특정 타입의 간단한 서브클래스에 직접 내장할 수 있습니다. 아래에서는 [`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__") 연산자를 재정의하는 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 서브클래스를 만들며, 이 연산자는 다시 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 사용하여 사용자 정의 SQL 자체를 만듭니다:

```python
from sqlalchemy import Integer

class MyInt(Integer):
    class comparator_factory(Integer.Comparator):
        def __add__(self, other):
            return self.op("goofy")(other)
```

위 구성은 새 클래스 `MyInt`를 만들며, 이 클래스는 [`TypeEngine.comparator_factory`](type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory") 어트리뷰트가 [`Integer`](type_basics.md#sqlalchemy.types.Integer "sqlalchemy.types.Integer") 타입과 연관된 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator") 클래스의 서브클래스인 새 클래스를 참조하도록 설정합니다.

사용법:

```pycon+sql
>>> sometable = Table("sometable", metadata, Column("data", MyInt))
>>> print(sometable.c.data + 5)
sometable.data goofy :data_1
```

[`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__")의 구현은 소유하는 SQL 표현식이 자신을 `expr` 어트리뷰트로 하여 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator")를 인스턴스화함으로써 참조합니다. 이 어트리뷰트는 구현이 원본 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체를 직접 참조해야 할 때 사용할 수 있습니다:

```python
from sqlalchemy import Integer

class MyInt(Integer):
    class comparator_factory(Integer.Comparator):
        def __add__(self, other):
            return func.special_addition(self.expr, other)
```

[`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator")에 추가된 새 메서드는 동적 조회 체계를 사용하여 소유하는 SQL 표현식 객체에 노출됩니다. 이 체계는 [`Comparator`](type_api.md#sqlalchemy.types.TypeEngine.Comparator "sqlalchemy.types.TypeEngine.Comparator")에 추가된 메서드를 소유하는 [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 표현식 구성 요소에 노출합니다. 예를 들어 정수에 `log()` 함수를 추가하려면 다음과 같습니다:

```python
from sqlalchemy import Integer, func

class MyInt(Integer):
    class comparator_factory(Integer.Comparator):
        def log(self, other):
            return func.log(self.expr, other)
```

위 타입을 사용하면 다음과 같습니다.

```pycon+sql
>>> print(sometable.c.data.log(5))
log(:log_1, :log_2)
```

불리언 결과를 반환하는 비교 연산에 [`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")를 사용할 때는 [`Operators.op.is_comparison`](sqlelement.md#sqlalchemy.sql.expression.Operators.op.params.is_comparison "sqlalchemy.sql.expression.Operators.op") 플래그를 `True`로 설정해야 합니다:

```python
class MyInt(Integer):
    class comparator_factory(Integer.Comparator):
        def is_frobnozzled(self, other):
            return self.op("--is_frobnozzled->", is_comparison=True)(other)
```

단항 연산도 가능합니다. 예를 들어 PostgreSQL 팩토리얼 연산자의 구현을 추가하려면 [`UnaryExpression`](sqlelement.md#sqlalchemy.sql.expression.UnaryExpression "sqlalchemy.sql.expression.UnaryExpression") 구성 요소와 [`custom_op`](sqlelement.md#sqlalchemy.sql.expression.custom_op "sqlalchemy.sql.expression.custom_op")를 결합하여 팩토리얼 표현식을 만듭니다:

```python
from sqlalchemy import Integer
from sqlalchemy.sql.expression import UnaryExpression
from sqlalchemy.sql import operators

class MyInteger(Integer):
    class comparator_factory(Integer.Comparator):
        def factorial(self):
            return UnaryExpression(
                self.expr, modifier=operators.custom_op("!"), type_=MyInteger
            )
```

위 타입을 사용하면 다음과 같습니다.

```pycon+sql
>>> from sqlalchemy.sql import column
>>> print(column("x", MyInteger).factorial())
x !
```

더 보기

[`Operators.op()`](sqlelement.md#sqlalchemy.sql.expression.Operators.op "sqlalchemy.sql.expression.Operators.op")

[`TypeEngine.comparator_factory`](type_api.md#sqlalchemy.types.TypeEngine.comparator_factory "sqlalchemy.types.TypeEngine.comparator_factory")

## 새 타입 만들기

[`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 클래스는 완전히 새로운 데이터베이스 타입을 정의하기 위한 간단한 기본 클래스로 제공됩니다. SQLAlchemy가 알지 못하는 네이티브 데이터베이스 타입을 나타내려면 이를 사용하세요. Python 변환 동작만 필요하면 대신 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하세요.

| 객체 이름 | 설명 |
| --- | --- |
| [UserDefinedType](#sqlalchemy.types.UserDefinedType) | 사용자 정의 타입의 기본 클래스입니다. |

***class* sqlalchemy.types.UserDefinedType**
  *상속 원본*: [`sqlalchemy.types.ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType"), `sqlalchemy.types.TypeEngineMixin`, [`sqlalchemy.types.TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine"), `sqlalchemy.util.langhelpers.EnsureKWArg`

  사용자 정의 타입의 기본 클래스입니다.

  이는 새 타입의 기본 클래스여야 합니다. 대부분의 경우 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")가 아마도 더 적절하다는 점에 유의하세요:

  ```python
  import sqlalchemy.types as types

  class MyType(types.UserDefinedType):
      cache_ok = True

      def __init__(self, precision=8):
          self.precision = precision

      def get_col_spec(self, **kw):
          return "MYTYPE(%s)" % self.precision

      def bind_processor(self, dialect):
          def process(value):
              return value

          return process

      def result_processor(self, dialect, coltype):
          def process(value):
              return value

          return process
  ```

  타입을 만들면 즉시 사용할 수 있습니다:

  ```python
  table = Table(
      "foo",
      metadata_obj,
      Column("id", Integer, primary_key=True),
      Column("data", MyType(16)),
  )
  ```

  `get_col_spec()` 메서드는 대부분의 경우 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이나 [`cast()`](sqlelement.md#sqlalchemy.sql.expression.cast "sqlalchemy.sql.expression.cast") 구성 요소처럼 컴파일 중인 타입을 소유하는 표현식을 참조하는 키워드 인수 `type_expression`을 받습니다. 이 키워드는 메서드가 인수 시그니처에서 키워드 인수(예: `**kw`)를 받는 경우에만 전송됩니다. 이 함수의 레거시 형식을 지원하기 위해 인트로스펙션을 사용하여 이를 확인합니다.

  [`UserDefinedType.cache_ok`](#sqlalchemy.types.UserDefinedType.cache_ok "sqlalchemy.types.UserDefinedType.cache_ok") 클래스 수준 플래그는 이 사용자 정의 [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")을 캐시 키의 일부로 안전하게 사용할 수 있는지 나타냅니다. 이 플래그의 기본값은 `None`이며, 이 경우 SQL 컴파일러가 이 타입을 사용하는 문의 캐시 키를 생성하려고 할 때 처음에 경고를 생성합니다. [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")이 매번 같은 바인딩/결과 동작과 SQL 생성을 만든다고 보장되지 않으면 이 플래그를 `False`로 설정해야 합니다. 그렇지 않고 클래스가 매번 같은 동작을 만들면 `True`로 설정할 수 있습니다. 작동 방식에 관한 추가 참고 사항은 [`UserDefinedType.cache_ok`](#sqlalchemy.types.UserDefinedType.cache_ok "sqlalchemy.types.UserDefinedType.cache_ok")를 참고하세요.

  버전 1.4.28에 추가: [`ExternalType.cache_ok`](type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok") 플래그를 일반화하여 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")와 [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") 모두에서 사용할 수 있게 했습니다.

  | Member Name | 설명 |
  | --- | --- |
  | [cache_ok](#sqlalchemy.types.UserDefinedType.cache_ok) | 이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다. |
  | [coerce_compared_value](#sqlalchemy.types.UserDefinedType.coerce_compared_value)() | 표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다. |
  | [ensure_kwarg](#sqlalchemy.types.UserDefinedType.ensure_kwarg) | `**kw` 인수를 받아야 하는 메서드의 이름을 나타내는 정규 표현식입니다. |
  | [operator_classes](#sqlalchemy.types.UserDefinedType.operator_classes) | 이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다. |

  ***attribute* [`sqlalchemy.types.UserDefinedType.`](#sqlalchemy.types.UserDefinedType)cache_ok*: bool | None* *= None***
    *상속 원본*: [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")의 [`ExternalType.cache_ok`](type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok") 어트리뷰트

    이 [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType")을 사용하는 문을 “캐시해도 안전한지” 나타냅니다.

    기본값 `None`은 경고를 내보낸 다음 이 타입을 포함하는 문의 캐싱을 허용하지 않습니다. 경고 없이 이 타입을 사용하는 문이 전혀 캐시되지 않게 하려면 `False`로 설정하세요. `True`로 설정하면 객체의 클래스와 상태에서 선택된 요소가 캐시 키의 일부로 사용됩니다. 예를 들어 다음과 같은 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 사용하면:

    ```python
    class MyType(TypeDecorator):
        impl = String

        cache_ok = True

        def __init__(self, choices):
            self.choices = tuple(choices)
            self.internal_only = True
    ```

    위 타입의 캐시 키는 다음과 동등합니다:

    ```python
    >>> MyType(["a", "b", "c"])._static_cache_key
    (<class '__main__.MyType'>, ('choices', ('a', 'b', 'c')))
    ```

    캐싱 체계는 타입에서 `__init__()` 메서드의 매개변수 이름에 대응하는 어트리뷰트를 추출합니다. 위에서 “choices” 어트리뷰트는 캐시 키의 일부가 되지만, “internal_only”라는 매개변수가 없으므로 “internal_only”는 캐시 키의 일부가 되지 않습니다.

    캐시할 수 있는 요소의 요구 사항은 해시 가능해야 한다는 것과, 주어진 캐시 값에 대해 이 타입을 사용하는 표현식에 매번 같은 SQL이 렌더링됨을 나타내야 한다는 것입니다.

    딕셔너리, 집합, 리스트처럼 해시할 수 없는 구조를 참조하는 데이터 타입을 수용하기 위해, 인수 이름에 대응하는 이름의 어트리뷰트에 해시 가능한 구조를 할당하여 이런 객체를 “캐시 가능하게” 만들 수 있습니다. 예를 들어 조회 값의 딕셔너리를 받는 데이터 타입은 이를 정렬된 튜플의 시퀀스로 공개할 수 있습니다. 이전에 캐시할 수 없던 타입이 다음과 같다고 합시다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        this is the non-cacheable version, as "self.lookup" is not
        hashable.

        """

        def __init__(self, lookup):
            self.lookup = lookup

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self.lookup" ...
    ```

    여기서 “lookup”은 딕셔너리입니다. 이 타입은 캐시 키를 생성할 수 없습니다:

    ```python
    >>> type_ = LookupType({"a": 10, "b": 20})
    >>> type_._static_cache_key
    <stdin>:1: SAWarning: UserDefinedType LookupType({'a': 10, 'b': 20}) will not
    produce a cache key because the ``cache_ok`` flag is not set to True.
    Set this flag to True if this type object's state is safe to use
    in a cache key, or False to disable this warning.
    symbol('no_cache')
    ```

    그런 캐시 키를 **실제로** 설정하더라도 사용할 수 없습니다. 안에 딕셔너리가 들어 있는 튜플 구조를 얻게 되는데, Python 딕셔너리는 해시할 수 없으므로 이는 SQLAlchemy의 문 캐시 같은 “캐시 딕셔너리”에서 키로 사용할 수 없습니다:

    ```python
    >>> # set cache_ok = True
    >>> type_.cache_ok = True

    >>> # this is the cache key it would generate
    >>> key = type_._static_cache_key
    >>> key
    (<class '__main__.LookupType'>, ('lookup', {'a': 10, 'b': 20}))

    >>> # however this key is not hashable, will fail when used with
    >>> # SQLAlchemy statement cache
    >>> some_cache = {key: "some sql value"}
    Traceback (most recent call last): File "<stdin>", line 1,
    in <module> TypeError: unhashable type: 'dict'
    ```

    “.lookup” 어트리뷰트에 튜플로 이루어진 정렬된 튜플을 할당하여 타입을 캐시 가능하게 만들 수 있습니다:

    ```python
    class LookupType(UserDefinedType):
        """a custom type that accepts a dictionary as a parameter.

        The dictionary is stored both as itself in a private variable,
        and published in a public variable as a sorted tuple of tuples,
        which is hashable and will also return the same value for any
        two equivalent dictionaries.  Note it assumes the keys and
        values of the dictionary are themselves hashable.

        """

        cache_ok = True

        def __init__(self, lookup):
            self._lookup = lookup

            # assume keys/values of "lookup" are hashable; otherwise
            # they would also need to be converted in some way here
            self.lookup = tuple((key, lookup[key]) for key in sorted(lookup))

        def get_col_spec(self, **kw):
            return "VARCHAR(255)"

        def bind_processor(self, dialect): ...  # works with "self._lookup" ...
    ```

    위에서 `LookupType({"a": 10, "b": 20})`의 캐시 키는 다음과 같습니다:

    ```python
    >>> LookupType({"a": 10, "b": 20})._static_cache_key
    (<class '__main__.LookupType'>, ('lookup', (('a', 10), ('b', 20))))
    ```

    버전 1.4.14에 추가: - added the `cache_ok` flag to allow
    some configurability of caching for [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator") classes.

    버전 1.4.28에 추가: - added the [`ExternalType`](type_api.md#sqlalchemy.types.ExternalType "sqlalchemy.types.ExternalType") mixin which
    generalizes the `cache_ok` flag to both the [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")
    and [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType") classes.

    더 보기

    [SQL 컴파일 캐싱](connections.md#sql-caching)

  ***method* [`sqlalchemy.types.UserDefinedType.`](#sqlalchemy.types.UserDefinedType)coerce_compared_value(*op: OperatorType | None*, *value: Any*) → [TypeEngine](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")[Any]**
    표현식에서 ‘강제 변환된’ Python 값의 타입을 제안합니다.

    [`UserDefinedType`](#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")의 기본 동작은 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")의 기본 동작과 같습니다. 기본적으로 비교되는 값을 이 타입과 같은 타입으로 강제 변환해야 한다고 가정하고 `self`를 반환합니다. 자세한 내용은 [`TypeDecorator.coerce_compared_value()`](#sqlalchemy.types.TypeDecorator.coerce_compared_value "sqlalchemy.types.TypeDecorator.coerce_compared_value")를 참고하세요.

  ***attribute* [`sqlalchemy.types.UserDefinedType.`](#sqlalchemy.types.UserDefinedType)ensure_kwarg*: str* *= 'get_col_spec'***
    `**kw` 인수를 받아야 하는 메서드의 이름을 나타내는 정규 표현식입니다.

    클래스는 이름 템플릿과 일치하는 메서드를 검색하고, 필요하면 `**kw` 매개변수를 받도록 메서드를 장식합니다.

  ***attribute* [`sqlalchemy.types.UserDefinedType.`](#sqlalchemy.types.UserDefinedType)operator_classes*: ClassVar[[OperatorClass](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")]* *= 8190***
    이 타입에서 사용할 수 있어야 하는 연산자의 범주를 나타냅니다.

    버전 2.1에 추가.

    더 보기

    [`OperatorClass`](sqlelement.md#sqlalchemy.sql.expression.OperatorClass "sqlalchemy.sql.expression.OperatorClass")

## 사용자 정의 타입과 리플렉션 함께 사용하기

[`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")를 바탕으로 하는 타입과 다른 사용자 정의 데이터 타입 서브클래스를 포함하여, 추가적인 Python 내 동작을 갖도록 수정된 데이터베이스 타입은 데이터베이스 스키마 안에 아무런 표현이 없다는 점에 유의하는 것이 중요합니다. [데이터베이스 객체 리플렉션](reflection.md#metadata-reflection)에서 설명하는 데이터베이스 인트로스펙션 기능을 사용할 때, SQLAlchemy는 데이터베이스 서버가 보고하는 데이터 타입 정보를 SQLAlchemy 데이터 타입 객체에 연결하는 고정된 매핑을 사용합니다. 예를 들어 PostgreSQL 스키마에서 특정 데이터베이스 열의 정의를 살펴보면 문자열 `"VARCHAR"`를 돌려받을 수 있습니다. SQLAlchemy의 PostgreSQL 방언에는 문자열 이름 `"VARCHAR"`를 SQLAlchemy [`VARCHAR`](type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR") 클래스에 연결하는 하드코딩된 매핑이 있으며, `Table('my_table', m, autoload_with=engine)` 같은 문을 내보낼 때 그 안의 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 [`VARCHAR`](type_basics.md#sqlalchemy.types.VARCHAR "sqlalchemy.types.VARCHAR")의 인스턴스가 있게 되는 것은 이 때문입니다.

이것이 뜻하는 바는, [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체가 데이터베이스 네이티브 타입 이름에 직접 대응하지 않는 타입 객체를 사용하는 경우, 다른 곳에서 리플렉션을 사용하여 이 데이터베이스 테이블에 대해 새 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션에 새 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 만들면 이 데이터 타입이 없게 된다는 것입니다. 예를 들면 다음과 같습니다.

```pycon+sql
>>> from sqlalchemy import (
...     Table,
...     Column,
...     MetaData,
...     create_engine,
...     PickleType,
...     Integer,
... )
>>> metadata = MetaData()
>>> my_table = Table(
...     "my_table", metadata, Column("id", Integer), Column("data", PickleType)
... )
>>> engine = create_engine("sqlite://", echo="debug")
>>> my_table.create(engine)
INFO sqlalchemy.engine.base.Engine
CREATE TABLE my_table (
    id INTEGER,
    data BLOB
)
```

위에서는 [`LargeBinary`](type_basics.md#sqlalchemy.types.LargeBinary "sqlalchemy.types.LargeBinary") 데이터 타입 위에서 작동하는 [`TypeDecorator`](#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")인 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")을 사용했으며, 이는 SQLite에서 데이터베이스 타입 `BLOB`에 대응합니다. CREATE TABLE에서 `BLOB` 데이터 타입이 사용된 것을 볼 수 있습니다. SQLite 데이터베이스는 사용된 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")에 관해 아무것도 알지 못합니다.

`my_table.c.data.type`의 데이터 타입을 살펴보면, 이는 직접 생성한 Python 객체이므로 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")입니다:

```python
>>> my_table.c.data.type
PickleType()
```

그러나 리플렉션을 사용하여 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")의 다른 인스턴스를 만들면, 생성한 SQLite 데이터베이스에는 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")의 사용이 표현되어 있지 않으므로 대신 [`BLOB`](type_basics.md#sqlalchemy.types.BLOB "sqlalchemy.types.BLOB")을 돌려받습니다.

```pycon+sql
>>> metadata_two = MetaData()
>>> my_reflected_table = Table("my_table", metadata_two, autoload_with=engine)
INFO sqlalchemy.engine.base.Engine PRAGMA main.table_info("my_table")
INFO sqlalchemy.engine.base.Engine ()
DEBUG sqlalchemy.engine.base.Engine Col ('cid', 'name', 'type', 'notnull', 'dflt_value', 'pk')
DEBUG sqlalchemy.engine.base.Engine Row (0, 'id', 'INTEGER', 0, None, 0)
DEBUG sqlalchemy.engine.base.Engine Row (1, 'data', 'BLOB', 0, None, 0)

>>> my_reflected_table.c.data.type
BLOB()
```

보통 애플리케이션이 사용자 정의 타입으로 명시적 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터를 정의할 때는 필요한 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터가 이미 존재하므로 테이블 리플렉션을 사용할 필요가 없습니다. 그러나 하나의 애플리케이션이나 여러 애플리케이션의 조합이, 사용자 정의 Python 수준 데이터 타입을 포함하는 명시적 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 메타데이터와, 데이터베이스에서 리플렉션한 대로 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 설정하면서도 사용자 정의 데이터 타입의 추가 Python 동작을 여전히 보여야 하는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체를 모두 사용해야 하는 경우에는, 이를 가능하게 하는 추가 단계를 밟아야 합니다.

가장 간단한 방법은 [리플렉션된 열 재정의하기](reflection.md#reflection-overriding-columns)에서 설명하는 대로 특정 열을 재정의하는 것입니다. 이 기법에서는 단순히 사용자 정의 데이터 타입이나 장식된 데이터 타입을 사용하려는 열에 대해 명시적 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 리플렉션과 함께 사용합니다:

```python
>>> metadata_three = MetaData()
>>> my_reflected_table = Table(
...     "my_table",
...     metadata_three,
...     Column("data", PickleType),
...     autoload_with=engine,
... )
```

위의 `my_reflected_table` 객체는 리플렉션되며 SQLite 데이터베이스에서 “id” 열의 정의를 로드합니다. 그러나 “data” 열의 경우, 원하는 Python 내 데이터 타입인 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")을 포함하는 명시적 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 정의로 리플렉션된 객체를 재정의했습니다. 리플렉션 과정은 이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체를 그대로 둡니다:

```python
>>> my_reflected_table.c.data.type
PickleType()
```

데이터베이스 네이티브 타입 객체를 사용자 정의 데이터 타입으로 변환하는 더 정교한 방법은 [`DDLEvents.column_reflect()`](events.md#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트 핸들러를 사용하는 것입니다. 예를 들어 모든 [`BLOB`](type_basics.md#sqlalchemy.types.BLOB "sqlalchemy.types.BLOB") 데이터 타입이 실제로는 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")이기를 원한다는 것을 알고 있으면 전체에 적용되는 규칙을 설정할 수 있습니다:

```python
from sqlalchemy import BLOB
from sqlalchemy import event
from sqlalchemy import PickleType
from sqlalchemy import Table

@event.listens_for(Table, "column_reflect")
def _setup_pickletype(inspector, table, column_info):
    if isinstance(column_info["type"], BLOB):
        column_info["type"] = PickleType()
```

위 코드가 어떤 테이블 리플렉션이 일어나기 *전에* 호출되면(전역 규칙이므로 애플리케이션에서 **한 번만** 호출해야 한다는 점에도 유의하세요), [`BLOB`](type_basics.md#sqlalchemy.types.BLOB "sqlalchemy.types.BLOB") 데이터 타입의 열을 포함하는 임의의 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")을 리플렉션할 때 결과 데이터 타입이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체에 [`PickleType`](type_basics.md#sqlalchemy.types.PickleType "sqlalchemy.types.PickleType")으로 저장됩니다.

실제로 위의 이벤트 기반 방식에는, 어떤 열을 Python 내 데이터 타입으로 설정해야 하는지 정확히 결정하기 위해 테이블 이름과 경우에 따라 열 이름의 조회 테이블이나 다른 휴리스틱처럼, 데이터 타입이 중요한 열에만 영향을 주기 위한 추가 규칙이 있을 것입니다.
