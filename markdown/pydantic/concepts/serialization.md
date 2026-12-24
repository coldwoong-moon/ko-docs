<!-- 원문: https://docs.pydantic.dev/2.14/concepts/serialization/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

필드 이름을 통해 모델 어트리뷰트에 직접 접근하는 것(예: `model.foobar`) 외에도, 모델은 여러 가지 방법으로 변환, 덤프,
직렬화하고 내보낼 수 있습니다. 직렬화는 전체 모델에 대해, 또는 필드별이나 타입별로
사용자 정의할 수 있습니다.

??? abstract "직렬화(serialize)와 덤프(dump)"
    Pydantic은 "직렬화"와 "덤프"라는 용어를 서로 바꿔 사용합니다. 둘 다 모델을 딕셔너리나 JSON으로 인코딩된 문자열로
    변환하는 과정을 가리킵니다.

    Pydantic 밖에서 "직렬화"라는 단어는 보통 메모리에 있는 데이터를 문자열이나 바이트열로 변환하는 것을 가리킵니다.
    하지만 Pydantic의 맥락에서는, Pydantic 모델, 데이터클래스 등 더 구조화된 형태의 객체를 딕셔너리 같은
    Python 내장 타입으로 구성된 덜 구조화된 형태로 변환하는 것과 매우 밀접한 관계가
    있습니다.

    기본 타입으로 변환할 때는 "덤프", 문자열로 변환할 때는 "직렬화"라는 단어를 사용하여 이러한 시나리오를 구별할 수
    있지만(그리고 때때로 그렇게 하지만), 실용적인 목적을 위해 항상 문자열이나 바이트열로의 변환을 의미하지는
    않더라도 두 상황을 모두 가리키는 데 "직렬화"라는 단어를 자주 사용합니다.

!!! tip
    관련 직렬화기 섹션으로 바로 이동하고 싶으신가요?

    <div class="grid cards" markdown>

    *   필드 직렬화기

        ---

        * [필드 *plain* 직렬화기](#field-plain-serializer)
        * [필드 *wrap* 직렬화기](#field-wrap-serializer)

    *   모델 직렬화기

        ---

        * [모델 *plain* 직렬화기](#model-plain-serializer)
        * [모델 *wrap* 직렬화기](#model-wrap-serializer)

    </div>

## 데이터 직렬화하기

Pydantic에서는 모델(그리고 [타입 어댑터](type_adapter.md)를 사용하는 다른 모든 타입)을 [Python](#python-mode)과
[JSON](#json-mode)의 *두 가지* 모드로 직렬화할 수 있습니다. Python 출력에는 JSON으로 직렬화할 수 없는 데이터가 포함될 수
있습니다(다만 이를 흉내 낼 수는 있습니다).

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#modelmodel_dump}

### Python 모드

Python 모드를 사용하면 Pydantic 모델(그리고 [데이터클래스](../../python/library/dataclasses.md#module-dataclasses) 같은 모델과 유사한 타입) (1) 은 (재귀적으로) 딕셔너리로 변환됩니다. [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump) 메서드를 사용하여 이를 수행할 수 있습니다:
{ .annotate }

1. 루트 값이 직접 덤프되는 [루트 모델](models.md#rootmodel-and-custom-root-types)은 예외입니다.

```python {group="python-dump"}
from pydantic import BaseModel, Field


class BarModel(BaseModel):
    whatever: tuple[int, ...]


class FooBarModel(BaseModel):
    banana: float | None = 1.1
    foo: str = Field(serialization_alias='foo_alias')
    bar: BarModel


m = FooBarModel(banana=3.14, foo='hello', bar={'whatever': (1, 2)})

# returns a dictionary:
print(m.model_dump())
#> {'banana': 3.14, 'foo': 'hello', 'bar': {'whatever': (1, 2)}}

print(m.model_dump(by_alias=True))
#> {'banana': 3.14, 'foo_alias': 'hello', 'bar': {'whatever': (1, 2)}}
```

`whatever`의 값이 튜플로 덤프되었다는 점에 주목하세요. 튜플은 알려진 JSON 타입이 아닙니다. JSON 호환 타입이
사용되도록 하려면 `mode` 인자를 `'json'`으로 설정할 수 있습니다:

```python {group="python-dump"}
print(m.model_dump(mode='json'))
#> {'banana': 3.14, 'foo': 'hello', 'bar': {'whatever': [1, 2]}}
```

!!! info "함께 보기"
    Pydantic 모델을 다루지 *않을* 때 유용한 [`TypeAdapter.dump_python()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter.dump_python) 메서드.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#modelmodel_dump_json}

### JSON 모드

Pydantic은 Python 값을 유효한 JSON 데이터로 변환하기 위해 최선을 다하여 데이터를 JSON으로 인코딩된 문자열로 직접
직렬화할 수 있게 합니다. [`model_dump_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump_json) 메서드를 사용하여 이를 수행할 수 있습니다:

```python
from datetime import datetime

from pydantic import BaseModel


class BarModel(BaseModel):
    whatever: tuple[int, ...]


class FooBarModel(BaseModel):
    foo: datetime
    bar: BarModel


m = FooBarModel(foo=datetime(2032, 6, 1, 12, 13, 14), bar={'whatever': (1, 2)})

print(m.model_dump_json(indent=2))
"""
{
  "foo": "2032-06-01T12:13:14",
  "bar": {
    "whatever": [
      1,
      2
    ]
  }
}
"""
```

표준 라이브러리 [`json`](../../python/library/json.md#module-json) 모듈이 [지원하는 타입](../../python/library/json.md#json.JSONEncoder) 외에도, Pydantic은 매우 다양한 타입
([날짜 및 시간 타입](../../python/library/datetime.md#module-datetime), [`UUID`](../../python/library/uuid.md#uuid.UUID) 객체, [집합](../../python/builtins/stdtypes.md#set) 등)을 지원합니다. 지원되지 않는 타입이
사용되어 JSON으로 직렬화할 수 없으면 [`PydanticSerializationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.PydanticSerializationError) 예외가
발생합니다.

이와 같은 직렬화 에러는 특정 객체가 직렬화되는 시점(흔히 응답을 만들 때)에 도달해야만 나타나는 경우가
많으므로, 프로덕션에서 발생할 때까지 놓치기 쉽습니다. 다른 예외와 마찬가지로, 애플리케이션을 계측했다면
[Logfire](../integrations/logfire.md)가 이를 유발한 요청의 맥락에서 포착하고, 다른 발생 사례와 함께
그룹화하므로 일회성 문제와 반복되는 문제를 구별할 수 있습니다.

!!! info "함께 보기"
    Pydantic 모델을 다루지 *않을* 때 유용한 [`TypeAdapter.dump_json()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter.dump_json) 메서드.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#dictmodel-and-iteration}

## 모델 반복하기

Pydantic 모델은 반복할 수도 있으며, `(field_name, field_value)` 쌍을 산출합니다. 필드 값은 그대로 유지되므로
하위 모델은 딕셔너리로 변환되지 *않는다*는 점에 유의하세요:

```python {group="iterating-model"}
from pydantic import BaseModel


class BarModel(BaseModel):
    whatever: int


class FooBarModel(BaseModel):
    banana: float
    foo: str
    bar: BarModel


m = FooBarModel(banana=3.14, foo='hello', bar={'whatever': 123})

for name, value in m:
    print(f'{name}: {value}')
    #> banana: 3.14
    #> foo: hello
    #> bar: whatever=123
```

즉 모델에 [`dict()`](../../python/builtins/stdtypes.md#dict)를 호출하여 모델의 딕셔너리를 만들 수 있습니다:

```python {group="iterating-model"}
print(dict(m))
#> {'banana': 3.14, 'foo': 'hello', 'bar': BarModel(whatever=123)}
```

!!! note
    [루트 모델](models.md#rootmodel-and-custom-root-types)은 키 `'root'`를 가진 딕셔너리로 변환*됩니다*.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#pickledumpsmodel}

## 피클링 지원

Pydantic 모델은 효율적인 피클링과 언피클링을 지원합니다.

<!-- TODO need to get pickling doctest to work -->
```python {test="skip"}
import pickle

from pydantic import BaseModel


class FooBarModel(BaseModel):
    a: str
    b: int


m = FooBarModel(a='hello', b=123)
print(m)
#> a='hello' b=123
data = pickle.dumps(m)
print(data[:20])
#> b'\x80\x05\x95\x95\x00\x00\x00\x00\x00\x00\x00\x8c\x08__main_'
m2 = pickle.loads(data)
print(m2)
#> a='hello' b=123
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#custom-serializers}

## 직렬화기

[사용자 정의 검증기](validators.md)와 비슷하게, 필드와 모델 수준에서 사용자 정의 직렬화기를 활용하여 직렬화 동작을
더 세밀하게 제어할 수 있습니다.

!!! warning
    필드/모델마다 *하나의* 직렬화기만 정의할 수 있습니다. 여러 직렬화기(*plain*과 *wrap* 직렬화기 포함)를 함께
    조합할 수 없습니다.

### 필드 직렬화기

??? api "API 문서"
    [`pydantic.functional_serializers.PlainSerializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.PlainSerializer)<br>
    [`pydantic.functional_serializers.WrapSerializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.WrapSerializer)<br>
    [`pydantic.functional_serializers.field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.field_serializer)<br>

가장 단순한 형태의 필드 직렬화기는 직렬화할 값을 인자로 받아 **직렬화된 값을 반환**하는
콜러블입니다.

직렬화기에 `return_type` 인자를 제공하면(또는 직렬화기 함수에 반환 타입 어노테이션이 있으면),
이를 사용하여 추가 직렬화기를 만들어 직렬화된 필드 값이 이 반환 타입을 준수하도록 보장합니다.

**두 가지** 유형의 직렬화기를 사용할 수 있습니다. 모두 [어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하거나,
인스턴스 메서드 또는 [정적 메서드](../../python/builtins/functions.md#staticmethod)에 적용하는 [`@field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.field_serializer) 데코레이터를
사용하여 정의할 수 있습니다.

* ***Plain* 직렬화기**: 필드를 직렬화하기 위해 무조건 호출됩니다. Pydantic이 지원하는 타입의 직렬화 로직은
  호출되지 *않습니다*. 이러한 직렬화기는 임의 타입에 대한 로직을 지정하는 데에도 유용합니다.
  {#field-plain-serializer}

    === "어노테이션 패턴"

        ```python
        from typing import Annotated, Any

        from pydantic import BaseModel, PlainSerializer


        def ser_number(value: Any) -> Any:
            if isinstance(value, int):
                return value * 2
            else:
                return value


        class Model(BaseModel):
            number: Annotated[int, PlainSerializer(ser_number)]


        print(Model(number=4).model_dump())
        #> {'number': 8}
        m = Model(number=1)
        m.number = 'invalid'
        print(m.model_dump())  # (1)!
        #> {'number': 'invalid'}
        ```

        1. Pydantic은 직렬화된 값이 `int` 타입을 준수하는지 검증하지 *않습니다*.

    === "데코레이터"

        ```python
        from typing import Any

        from pydantic import BaseModel, field_serializer


        class Model(BaseModel):
            number: int

            @field_serializer('number', mode='plain')  # (1)!
            def ser_number(self, value: Any) -> Any:
                if isinstance(value, int):
                    return value * 2
                else:
                    return value


        print(Model(number=4).model_dump())
        #> {'number': 8}
        m = Model(number=1)
        m.number = 'invalid'
        print(m.model_dump())  # (2)!
        #> {'number': 'invalid'}
        ```

        1. `'plain'`은 데코레이터의 기본 모드이며 생략할 수 있습니다.
        2. Pydantic은 직렬화된 값이 `int` 타입을 준수하는지 검증하지 *않습니다*.

* ***Wrap* 직렬화기**: 직렬화 동작을 사용자 정의하는 데 더 많은 유연성을 제공합니다. Pydantic 직렬화 로직의 전이나 후에
  코드를 실행할 수 있습니다.
  {#field-wrap-serializer}

    이러한 직렬화기는 **필수** 추가 매개변수 *handler*와 함께 정의해야 합니다. 이는 직렬화할 값을 인자로 받는
    콜러블입니다. 내부적으로 이 핸들러는 값의 직렬화를 Pydantic에 위임합니다. 핸들러를 아예 호출하지 *않아도*
    됩니다.

    === "어노테이션 패턴"

        ```python
        from typing import Annotated, Any

        from pydantic import BaseModel, SerializerFunctionWrapHandler, WrapSerializer


        def ser_number(value: Any, handler: SerializerFunctionWrapHandler) -> int:
            return handler(value) + 1


        class Model(BaseModel):
            number: Annotated[int, WrapSerializer(ser_number)]


        print(Model(number=4).model_dump())
        #> {'number': 5}
        ```

    === "데코레이터"

        ```python
        from typing import Any

        from pydantic import BaseModel, SerializerFunctionWrapHandler, field_serializer


        class Model(BaseModel):
            number: int

            @field_serializer('number', mode='wrap')
            def ser_number(
                self, value: Any, handler: SerializerFunctionWrapHandler
            ) -> int:
                return handler(value) + 1


        print(Model(number=4).model_dump())
        #> {'number': 5}
        ```

<!-- Note: keep this section updated with [the validator one](validators.md#which-validator-pattern-to-use) -->

#### 어떤 직렬화기 패턴을 사용할까

두 방식 모두 같은 일을 할 수 있지만, 각 패턴은 서로 다른 이점을 제공합니다.

##### 어노테이션 패턴 사용하기

[어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하는 주요 이점 중 하나는 직렬화기를 재사용할 수 있게
만드는 것입니다:

```python
from typing import Annotated

from pydantic import BaseModel, Field, PlainSerializer

DoubleNumber = Annotated[int, PlainSerializer(lambda v: v * 2)]


class Model1(BaseModel):
    my_number: DoubleNumber


class Model2(BaseModel):
    other_number: Annotated[DoubleNumber, Field(description='My other number')]


class Model3(BaseModel):
    list_of_even_numbers: list[DoubleNumber]  # (1)!
```

1. [어노테이션 패턴](fields.md#the-annotated-pattern) 문서에서 언급했듯이,
   어노테이션의 특정 부분에 직렬화기를 사용할 수도 있습니다(이 경우
   직렬화는 리스트 항목에 적용되지만 전체 리스트에는 적용되지 않습니다).

또한 필드 어노테이션만 보고도 타입에 어떤 직렬화기가 적용되는지 더 쉽게 이해할 수 있습니다.

##### 데코레이터 패턴 사용하기

[`@field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.field_serializer) 데코레이터를 사용하는 주요 이점 중 하나는 함수를 여러 필드에
적용하는 것입니다:

```python
from pydantic import BaseModel, field_serializer


class Model(BaseModel):
    f1: str
    f2: str

    @field_serializer('f1', 'f2', mode='plain')
    def capitalize(self, value: str) -> str:
        return value.capitalize()
```

다음은 데코레이터 사용에 대한 몇 가지 추가 참고 사항입니다:

* 직렬화기를 모든 필드(서브클래스에 정의된 필드 포함)에 적용하려면 필드 이름 인자로
  `'*'`를 전달할 수 있습니다.
* 기본적으로 데코레이터는 제공된 필드 이름이 모델에 정의되어 있는지 확인합니다. 클래스 생성 중에 이 검사를
  비활성화하려면 `check_fields` 인자에 `False`를 전달하면 됩니다.
  이는 필드 직렬화기가 베이스 클래스에 정의되어 있고 필드가 서브클래스에 있을 것으로 예상되는 경우에
  유용합니다.

### 모델 직렬화기

??? api "API 문서"
    [`pydantic.functional_serializers.model_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.model_serializer)<br>

[`@model_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.model_serializer) 데코레이터를 사용하여 전체 모델에 대한 직렬화도 사용자 정의할 수
있습니다.

[`@model_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.model_serializer) 데코레이터에 `return_type` 인자를 제공하면
(또는 직렬화기 함수에 반환 타입 어노테이션이 있으면), 이를 사용하여 추가 직렬화기를 만들어
직렬화된 모델 값이 이 반환 타입을 준수하도록 보장합니다.

[필드 직렬화기](#field-serializers)와 마찬가지로 **두 가지** 유형의 모델 직렬화기를 사용할 수 있습니다:

* ***Plain* 직렬화기**: 모델을 직렬화하기 위해 무조건 호출됩니다.
  {#model-plain-serializer}

    ```python
    from pydantic import BaseModel, model_serializer


    class UserModel(BaseModel):
        username: str
        password: str

        @model_serializer(mode='plain')  # (1)!
        def serialize_model(self) -> str:  # (2)!
            return f'{self.username} - {self.password}'


    print(UserModel(username='foo', password='bar').model_dump())
    #> foo - bar
    ```

      1. `'plain'`은 데코레이터의 기본 모드이며 생략할 수 있습니다.
      2. 딕셔너리가 *아닌* 값을 반환해도 됩니다. 하지만 이로 인해 타입 검사 문제가 발생할 수 있다는 점에 유의하세요
         ([`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump)의 반환 타입이
         `dict[str, Any]`이기 때문입니다).

* ***Wrap* 직렬화기**: 직렬화 동작을 사용자 정의하는 데 더 많은 유연성을 제공합니다. Pydantic 직렬화 로직의 전이나 후에
  코드를 실행할 수 있습니다.
  {#model-wrap-serializer}

    이러한 직렬화기는 **필수** 추가 매개변수 *handler*와 함께 정의해야 합니다. 이는 모델의 인스턴스를 인자로 받는
    콜러블입니다. 내부적으로 이 핸들러는 모델의 직렬화를 Pydantic에 위임합니다. 핸들러를 아예 호출하지 *않아도*
    됩니다.

      ```python
      from pydantic import BaseModel, SerializerFunctionWrapHandler, model_serializer


      class UserModel(BaseModel):
          username: str
          password: str

          @model_serializer(mode='wrap')
          def serialize_model(
              self, handler: SerializerFunctionWrapHandler
          ) -> dict[str, object]:
              serialized = handler(self)
              serialized['fields'] = list(serialized)
              return serialized


      print(UserModel(username='foo', password='bar').model_dump())
      #> {'username': 'foo', 'password': 'bar', 'fields': ['username', 'password']}
      ```

## 직렬화 정보

필드 직렬화기와 모델 직렬화기의 콜러블(모든 모드)은 선택적으로 추가 `info` 인자를 받을 수 있으며,
이 인자는 다음과 같은 유용한 추가 정보를 제공합니다:

* [사용자 정의 컨텍스트](#serialization-context)
* 현재 직렬화 모드: `'python'` 또는 `'json'` ([`mode`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.SerializationInfo.mode) 프로퍼티 참조)
* [직렬화 메서드](#serializing-data)를 사용하여 직렬화하는 동안 설정된 다양한 매개변수
  (예: [`exclude_unset`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.SerializationInfo.exclude_unset), [`serialize_as_any`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.SerializationInfo.serialize_as_any))
* [필드 직렬화기](#field-serializers)를 사용하는 경우 현재 필드 이름
  ([`field_name`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.FieldSerializationInfo.field_name) 프로퍼티 참조).

### 직렬화 컨텍스트

[직렬화 메서드](#serializing-data)에 컨텍스트 객체를 전달할 수 있으며, 직렬화기 함수 안에서
[`context`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.SerializationInfo.context) 프로퍼티를 사용하여 접근할 수 있습니다:

```python
from pydantic import BaseModel, FieldSerializationInfo, field_serializer


class Model(BaseModel):
    text: str

    @field_serializer('text', mode='plain')
    @classmethod
    def remove_stopwords(cls, v: str, info: FieldSerializationInfo) -> str:
        if isinstance(info.context, dict):
            stopwords = info.context.get('stopwords', set())
            v = ' '.join(w for w in v.split() if w.lower() not in stopwords)
        return v


model = Model(text='This is an example document')
print(model.model_dump())  # no context
#> {'text': 'This is an example document'}
print(model.model_dump(context={'stopwords': ['this', 'is', 'an']}))
#> {'text': 'example document'}
```

마찬가지로 [검증에 컨텍스트를 사용](validators.md#validation-context)할 수도 있습니다.

## 서브클래스 직렬화하기

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#subclasses-of-standard-types}

### 지원되는 타입의 서브클래스

지원되는 타입의 서브클래스는 그 슈퍼클래스에 따라 직렬화됩니다:

```python
from datetime import date

from pydantic import BaseModel


class MyDate(date):
    @property
    def my_date_format(self) -> str:
        return self.strftime('%d/%m/%Y')


class FooModel(BaseModel):
    date: date


m = FooModel(date=MyDate(2023, 1, 1))
print(m.model_dump_json())
#> {"date":"2023-01-01"}
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#subclass-instances-for-fields-of-basemodel-dataclasses-typeddict}

### 모델과 유사한 타입의 서브클래스

모델과 유사한 클래스(Pydantic 모델, [데이터클래스](dataclasses.md) 등)를 필드 어노테이션으로 사용할 때,
기본 동작은 필드 값이 서브클래스이더라도 어노테이션으로 사용된 클래스의 인스턴스인 것처럼 직렬화하는
것입니다. 더 구체적으로, 타입 어노테이션에 선언된 필드만 직렬화 결과에
포함됩니다:

```python
from pydantic import BaseModel


class User(BaseModel):
    name: str


class UserLogin(User):
    password: str


class OuterModel(BaseModel):
    user: User


user = UserLogin(name='pydantic', password='hunter2')

m = OuterModel(user=user)
print(m)
#> user=UserLogin(name='pydantic', password='hunter2')
print(m.model_dump())  # (1)!
#> {'user': {'name': 'pydantic'}}
```

1. 참고: password 필드는 포함되지 않습니다

!!! warning "마이그레이션 경고"
    이 동작은 모델을 딕셔너리로 재귀적으로 직렬화할 때 항상 모든 (서브클래스) 필드를 포함하던
    Pydantic V1의 동작 방식과 다릅니다. 이 동작 변경의 동기는, 객체를 인스턴스화할 때 서브클래스가
    전달되더라도 직렬화할 때 어떤 필드가 포함될 수 있는지 정확히 알 수 있도록 하는 데 도움이 되기
    때문입니다. 특히 비밀 정보 같은 민감한 정보를 서브클래스의 필드로 추가할 때 예상치 못한 일을 방지하는 데
    도움이 될 수 있습니다. 이전 V1 동작을 활성화하려면 다음 섹션을
    참조하세요.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#serializing-with-duck-typing}

### 다형성 직렬화

!!! version "버전 v2.13에서 추가"
    다형성 직렬화는 [Any로 직렬화](#serializing-as-any)하는 동작에 대한 더 나은 대안으로 추가되었으며,
    Pydantic 모델과 Pydantic 데이터클래스에만 적용됩니다.


다형성 직렬화는 타입으로 사용된 클래스의 스키마가 아니라 해당 인스턴스의 직렬화 스키마에 따라
모델(또는 [Pydantic 데이터클래스](dataclasses.md)) 인스턴스를 직렬화하는 동작입니다.
이렇게 하면 서브클래스에 정의된 모든 데이터가 직렬화된 페이로드에 노출됩니다.

이 동작은 다음과 같은 방법으로 설정할 수 있습니다:

* 설정 수준: 모델/데이터클래스 [설정](config.md)에서 [`polymorphic_serialization`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.polymorphic_serialization)
  설정을 사용합니다. 이 설정은 다형성 클래스를 참조하는 클래스가 아니라, 다형성이어야 하는 클래스에
  설정해야 합니다.

* 런타임 수준: [직렬화 메서드](#serializing-data)를 호출할 때 `polymorphic_serialization` 인자를 사용합니다.
  이는 모든 (중첩된) 타입에 적용되며 모든 설정을 재정의합니다.

!!! note "덕 타이핑 직렬화"
    이 동작(그리고 아래에서 설명하는 ["any" 직렬화](#serializing-as-any))은 이전에 덕 타이핑 직렬화라고
    불렸습니다. 이는 잘못된 명칭이었습니다. 일반적인 프로그래밍 언어 의미의
    [덕 타이핑](https://en.wikipedia.org/wiki/Duck_typing)처럼 동작하지 않았기 때문입니다.

!!! warning 표준 라이브러리 데이터클래스의 다형성 직렬화
    다형성 직렬화는 Pydantic 모델과 [Pydantic 데이터클래스](dataclasses.md)에서만 지원됩니다.
    [표준 라이브러리 데이터클래스](../../python/library/dataclasses.md#module-dataclasses)를 사용할 때는, 데이터클래스가 Pydantic 데이터클래스의 서브클래스이더라도
    다형성 직렬화가 지원되지 *않습니다*. 이는 향후 Pydantic 릴리스에서 수정될 수 있습니다.

아래 예제는 타입 `User`와 그 서브클래스 `UserLogin`을 정의합니다. 런타임 `polymorphic_serialization` 설정이
`User`로 어노테이션된 필드의 `UserLogin` 값에 어떤 영향을 주는지 보여 줍니다:

```python
from pydantic import BaseModel


class User(BaseModel):  # (1)!
    name: str


class UserLogin(User):
    password: str


class OuterModel(BaseModel):
    user: User


outer_model = OuterModel(
    user=UserLogin(name='pydantic', password='password'),
)


print(outer_model.model_dump())  # (2)!
#> {'user': {'name': 'pydantic'}}
print(outer_model.model_dump(polymorphic_serialization=True))  # (3)!
#> {'user': {'name': 'pydantic', 'password': 'password'}}
```

1. 아래의 런타임 설정과 같은 동작을 얻으려면 이 모델에 `polymorphic_serialization` 설정을
   지정합니다.
2. 다형성 직렬화가 비활성화되면 `user`는 베이스 타입으로 직렬화됩니다.
3. 다형성 직렬화가 활성화되면 `user`는 실제 런타임 서브클래스로 직렬화됩니다.

`outer_model.model_dump()`는 `user`를 `User` 값으로 직렬화하며 서브클래스의 `password` 필드를 제외합니다.
`polymorphic_serialization=True`를 사용하면 대신 전체 `UserLogin` 값을 직렬화합니다.

## "Any로" 직렬화하기

[다형성 직렬화](#polymorphic-serialization)의 더 극단적인 형태가 "any" 직렬화입니다. 이 모드에서 Pydantic은
값을 직렬화하는 방법을 추론하는 데 어떤 타입 어노테이션(더 정확히는 타입에서 파생된 직렬화 스키마)도 사용하지
*않고*, 대신 런타임에 값의 실제 타입을 검사하여 추론합니다(그리고 이는 Pydantic 모델과 데이터클래스뿐만 아니라
*모든* 타입에 적용됩니다).

즉 모든 값은 런타임 타입과 해당 타입을 직렬화하는 방법에 대해 Pydantic이 가진 지식에만 근거하여
직렬화됩니다. Pydantic은 다음 타입을 직렬화하는 방법을 추론할 수 있습니다:

* 많은 Python 표준 라이브러리 타입(정확한 집합은 Pydantic 버전에 따라 확장될 수 있음).
* `__pydantic_serializer__` 어트리뷰트가 있는 타입.
* [직렬화 메서드](#serializing-data)에 인자로 전달된 `fallback` 함수로 직렬화할 수 있는 모든 타입.

대부분의 경우 [다형성 직렬화](#polymorphic-serialization) 동작을 대신 사용하는 것이 좋습니다.

이 동작은 필드 수준에서, 그리고 특정 직렬화 호출에 대해 런타임에 설정할 수 있습니다:

* 필드 수준: [`SerializeAsAny`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.SerializeAsAny) 어노테이션을 사용합니다.
* 런타임 수준: [직렬화 메서드](#serializing-data)를 호출할 때 `serialize_as_any` 인자를 사용합니다.

이러한 옵션은 아래에서 더 자세히 설명합니다.

### `SerializeAsAny` 어노테이션

덕 타이핑 직렬화 동작을 원한다면 타입에 [`SerializeAsAny`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.SerializeAsAny)
어노테이션을 사용하면
됩니다:

```python
from pydantic import BaseModel, SerializeAsAny


class User(BaseModel):
    name: str


class UserLogin(User):
    password: str


class OuterModel(BaseModel):
    as_any: SerializeAsAny[User]
    as_user: User


user = UserLogin(name='pydantic', password='password')

print(OuterModel(as_any=user, as_user=user).model_dump())
"""
{
    'as_any': {'name': 'pydantic', 'password': 'password'},
    'as_user': {'name': 'pydantic'},
}
"""
```

타입이 `SerializeAsAny[<type>]`로 어노테이션되면 검증 동작은 `<type>`으로 어노테이션된 것과 같으며,
정적 타입 검사기는 어노테이션을 단순히 `<type>`인 것처럼 취급합니다.
직렬화할 때 필드는 필드의 타입 힌트가 [`Any`](../../python/library/typing.md#typing.Any)인 것처럼 직렬화되며,
이것이 이름의 유래입니다.

### `serialize_as_any` 런타임 설정

`serialize_as_any` 런타임 설정을 사용하여 덕 타이핑 직렬화 동작을 적용하거나 적용하지 않고 모델 데이터를 직렬화할 수 있습니다.
`serialize_as_any`는 다양한 [직렬화 메서드](#serializing-data)(예: Pydantic 모델의
[`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump)와 [`model_dump_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump_json))에 키워드 인자로 전달할 수 있습니다.

```python
from pydantic import BaseModel


class User(BaseModel):
    name: str


class UserLogin(User):
    password: str


class OuterModel(BaseModel):
    user1: User
    user2: User


user = UserLogin(name='pydantic', password='password')

outer_model = OuterModel(user1=user, user2=user)
print(outer_model.model_dump(serialize_as_any=True))  # (1)!
"""
{
    'user1': {'name': 'pydantic', 'password': 'password'},
    'user2': {'name': 'pydantic', 'password': 'password'},
}
"""

print(outer_model.model_dump(serialize_as_any=False))  # (2)!
#> {'user1': {'name': 'pydantic'}, 'user2': {'name': 'pydantic'}}
```

1. `serialize_as_any`가 `True`로 설정되면 결과가 V1의 결과와 일치합니다.
2. `serialize_as_any`가 `False`(V2 기본값)로 설정되면, 서브클래스에는 있지만 베이스 클래스에는 없는 필드는
   직렬화에 포함되지 않습니다.

하지만 *Any로 직렬화* 동작은 덕 타이핑이 관련된 값뿐만 아니라 *모든* 값에 적용된다는 점에 유의하세요.
대신 필요할 때 `SerializeAsAny` 어노테이션을 사용하는 편이 나을 수 있습니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#advanced-include-and-exclude}
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#model-and-field-level-include-and-exclude}

## 필드 포함과 제외

직렬화에서 필드 포함과 제외는 두 가지 방법으로 설정할 수 있습니다:

* 필드 수준에서, [`Field()` 함수](fields.md)의 `exclude`와 `exclude_if` 매개변수를 사용합니다.
* [직렬화 메서드](#serializing-data)의 다양한 직렬화 매개변수를 사용합니다.

### 필드 수준에서

필드 수준에서는 `exclude`와 `exclude_if` 매개변수를 사용할 수 있습니다:

```python
from pydantic import BaseModel, Field


class Transaction(BaseModel):
    id: int
    private_id: int = Field(exclude=True)
    value: int = Field(ge=0, exclude_if=lambda v: v == 0)


print(Transaction(id=1, private_id=2, value=0).model_dump())
#> {'id': 1}
```

필드 수준의 제외는 아래에 설명된 `include` 직렬화 매개변수보다 우선합니다.

### 직렬화 메서드의 매개변수로

[직렬화 메서드](#serializing-data)(예: [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump))를 사용할 때,
여러 매개변수를 사용하여 필드를 제외하거나 포함할 수 있습니다.

#### 특정 필드 제외 및 포함하기

다음 모델을 살펴보세요:

```python {group="simple-exclude-include"}
from pydantic import BaseModel, Field, SecretStr


class User(BaseModel):
    id: int
    username: str
    password: SecretStr


class Transaction(BaseModel):
    id: str
    private_id: str = Field(exclude=True)
    user: User
    value: int


t = Transaction(
    id='1234567890',
    private_id='123',
    user=User(id=42, username='JohnDoe', password='hashedpassword'),
    value=9876543210,
)
```

`exclude` 매개변수를 사용하여 (나머지를 포함하면서) 제외할 필드를 지정할 수 있고, `include` 매개변수를 사용하여
그 반대로 할 수 있습니다.

```python {group="simple-exclude-include"}
# using a set:
print(t.model_dump(exclude={'user', 'value'}))
#> {'id': '1234567890'}

# using a dictionary:
print(t.model_dump(exclude={'user': {'username', 'password'}, 'value': True}))
#> {'id': '1234567890', 'user': {'id': 42}}

# same configuration using `include`:
print(t.model_dump(include={'id': True, 'user': {'id'}}))
#> {'id': '1234567890', 'user': {'id': 42}}
```

`False`를 사용하여 `exclude`에서 필드를 *포함*하거나 `include`에서 필드를 *제외*하는 것은 지원되지 않는다는 점에 유의하세요.

시퀀스와 딕셔너리에서 특정 항목을 제외하거나 포함할 수도 있습니다:

```python {group="advanced-include-exclude"}
from pydantic import BaseModel


class Hobby(BaseModel):
    name: str
    info: str


class User(BaseModel):
    hobbies: list[Hobby]


user = User(
    hobbies=[
        Hobby(name='Programming', info='Writing code and stuff'),
        Hobby(name='Gaming', info='Hell Yeah!!!'),
    ],
)

print(user.model_dump(exclude={'hobbies': {-1: {'info'}}}))  # (1)!
"""
{
    'hobbies': [
        {'name': 'Programming', 'info': 'Writing code and stuff'},
        {'name': 'Gaming'},
    ]
}
"""
```

1. `include`를 사용한 동등한 호출은 다음과 같습니다:

     ```python {lint="skip" group="advanced-include-exclude"}
     user.model_dump(
        include={'hobbies': {0: True, -1: {'name'}}}
     )
     ```

특수 키 `'__all__'`을 사용하여 모든 멤버에 제외/포함 패턴을 적용할 수 있습니다:

```python {group="advanced-include-exclude"}
print(user.model_dump(exclude={'hobbies': {'__all__': {'info'}}}))
#> {'hobbies': [{'name': 'Programming'}, {'name': 'Gaming'}]}
```

#### 값에 따라 필드 제외 및 포함하기

[직렬화 메서드](#serializing-data)를 사용할 때 다음 매개변수를 사용하여 값에 따라 필드를 제외할 수
있습니다:

* `exclude_defaults`: (동등(`==`) 비교 연산자를 사용하여) 값이 기본값과 같다고 비교되는 모든 필드를
  제외합니다.
* `exclude_none`: 값이 `None`인 모든 필드를 제외합니다.
* `exclude_unset`: Pydantic은 인스턴스화 중에 *명시적으로* 설정된 필드를
  ([`model_fields_set`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_fields_set) 프로퍼티를 사용하여) 추적합니다. `exclude_unset`을 사용하면
  명시적으로 제공되지 않은 모든 필드가 제외됩니다:

    ```python {group="exclude-unset"}
    from pydantic import BaseModel


    class UserModel(BaseModel):
        name: str
        age: int = 18


    user = UserModel(name='John')
    print(user.model_fields_set)
    #> {'name'}

    print(user.model_dump(exclude_unset=True))
    #> {'name': 'John'}
    ```

    인스턴스가 만들어진 *후에* 필드를 변경하면 설정되지 않은 필드에서 제거된다는 점에 유의하세요:

    ```python {group="exclude-unset"}
    user.age = 21

    print(user.model_dump(exclude_unset=True))
    #> {'name': 'John', 'age': 21}
    ```

    !!! tip
        `exclude_unset`의 대안으로 [`MISSING` 센티널](types.md#missing-sentinel)을 사용할 수 있습니다.
        값이 `MISSING`인 모든 필드는 직렬화 출력에서 자동으로 제외됩니다.
