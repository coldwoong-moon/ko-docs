<!-- 원문: https://docs.pydantic.dev/2.14/concepts/alias/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

별칭은 데이터를 직렬화하고 역직렬화할 때 사용되는, 필드의 대체 이름입니다.

다음과 같은 방법으로 별칭을 지정할 수 있습니다:

* [`Field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)의 `alias`
    * `str`이어야 합니다
* [`Field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)의 `validation_alias`
    * `str`, [`AliasPath`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasPath) 또는 [`AliasChoices`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasChoices)의 인스턴스일 수 있습니다
* [`Field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)의 `serialization_alias`
    * `str`이어야 합니다
* [`Config`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.alias_generator)의 `alias_generator`
    * 콜러블 또는 [`AliasGenerator`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasGenerator)의 인스턴스일 수 있습니다

`alias`, `validation_alias`, `serialization_alias`를 사용하는 방법의 예제는 [필드 별칭](fields.md#field-aliases)을 참조하세요.

## `AliasPath`와 `AliasChoices`

??? api "API 문서"

    [`pydantic.aliases.AliasPath`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasPath)<br>
    [`pydantic.aliases.AliasChoices`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasChoices)<br>

Pydantic은 `validation_alias`를 사용할 때의 편의를 위해 `AliasPath`와 `AliasChoices`라는 두 가지 특수 타입을 제공합니다.

`AliasPath`는 별칭을 사용하여 필드로 가는 경로를 지정하는 데 사용됩니다. 예를 들면 다음과 같습니다:

```python {lint="skip"}
from pydantic import BaseModel, Field, AliasPath


class User(BaseModel):
    first_name: str = Field(validation_alias=AliasPath('names', 0))
    last_name: str = Field(validation_alias=AliasPath('names', 1))
    address: str = Field(validation_alias=AliasPath('contact', 'address'))

user = User.model_validate({  # (1)!
    'names': ['John', 'Doe'],
    'contact': {'address': '221B Baker Street'}
})
print(user)
#> first_name='John' last_name='Doe' address='221B Baker Street'
```

1. 필드 별칭을 사용하여 딕셔너리를 검증하기 위해 [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_validate)를 사용합니다.
   자세한 내용은 [데이터 검증하기](models.md#validating-data) 문서를 참조하세요.

`'first_name'` 필드에서는 별칭 `'names'`와 인덱스 `0`을 사용하여 이름(first name)으로 가는 경로를 지정합니다.
`'last_name'` 필드에서는 별칭 `'names'`와 인덱스 `1`을 사용하여 성(last name)으로 가는 경로를 지정합니다.

`AliasChoices`는 별칭의 선택지 목록을 지정하는 데 사용됩니다. 목록에서 먼저 나타나는 선택지가 검증 중에 더 높은
우선순위를 갖습니다. 예를 들면 다음과 같습니다:

```python {lint="skip"}
from pydantic import BaseModel, Field, AliasChoices


class User(BaseModel):
    first_name: str = Field(validation_alias=AliasChoices('first_name', 'fname'))
    last_name: str = Field(validation_alias=AliasChoices('last_name', 'lname'))

user = User.model_validate({'fname': 'John', 'lname': 'Doe'})  # (1)!
print(user)
#> first_name='John' last_name='Doe'
user = User.model_validate({'first_name': 'John', 'lname': 'Doe'})  # (2)!
print(user)
#> first_name='John' last_name='Doe'
user = User.model_validate({'first_name': 'John', 'fname': 'J', 'lname': 'Doe'})  # (3)!
print(user)
#> first_name='John' last_name='Doe'
```

1. 두 필드 모두 두 번째 별칭 선택지를 사용합니다.
2. 필드 `'first_name'`에는 첫 번째 별칭 선택지를, 필드 `'last_name'`에는 두 번째 별칭 선택지를
   사용합니다.
3. `'first_name'`과 `'fname'`이 모두 제공되었으며, 우선순위가 더 높은 `'first_name'`이 사용됩니다.
   `'fname'`은 사용되지 않으며 [추가 데이터](models.md#extra-data)로 간주됩니다.

`AliasChoices`를 `AliasPath`와 함께 사용할 수도 있습니다:

```python {lint="skip"}
from pydantic import BaseModel, Field, AliasPath, AliasChoices


class User(BaseModel):
    first_name: str = Field(validation_alias=AliasChoices('first_name', AliasPath('names', 0)))
    last_name: str = Field(validation_alias=AliasChoices('last_name', AliasPath('names', 1)))


user = User.model_validate({'first_name': 'John', 'last_name': 'Doe'})
print(user)
#> first_name='John' last_name='Doe'
user = User.model_validate({'names': ['John', 'Doe']})
print(user)
#> first_name='John' last_name='Doe'
user = User.model_validate({'names': ['John'], 'last_name': 'Doe'})
print(user)
#> first_name='John' last_name='Doe'
```

## 별칭 생성기 사용하기

[`Config`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.alias_generator)의 `alias_generator` 매개변수를 사용하여 모델의 모든 필드에 대한
별칭을 생성하는 콜러블(또는 `AliasGenerator`를 통한 콜러블 그룹)을 지정할 수 있습니다.
이는 모델의 모든 필드에 일관된 명명 규칙을 사용하고 싶지만, 각 필드의 별칭을 개별적으로 지정하고 싶지 않을 때
유용합니다.

!!! note
    Pydantic은 바로 사용할 수 있는 세 가지 내장 별칭 생성기를 제공합니다:

    [`to_pascal`](https://docs.pydantic.dev/2.14/api/config/#pydantic.alias_generators.to_pascal)<br>
    [`to_camel`](https://docs.pydantic.dev/2.14/api/config/#pydantic.alias_generators.to_camel)<br>
    [`to_snake`](https://docs.pydantic.dev/2.14/api/config/#pydantic.alias_generators.to_snake)<br>

### 콜러블 사용하기

다음은 콜러블을 사용하는 기본 예제입니다:

```python
from pydantic import BaseModel, ConfigDict


class Tree(BaseModel):
    model_config = ConfigDict(
        alias_generator=lambda field_name: field_name.upper()
    )

    age: int
    height: float
    kind: str


t = Tree.model_validate({'AGE': 12, 'HEIGHT': 1.2, 'KIND': 'oak'})
print(t.model_dump(by_alias=True))
#> {'AGE': 12, 'HEIGHT': 1.2, 'KIND': 'oak'}
```

### `AliasGenerator` 사용하기

??? api "API 문서"

    [`pydantic.aliases.AliasGenerator`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.aliases.AliasGenerator)<br>

`AliasGenerator`는 모델에 여러 별칭 생성기를 지정할 수 있게 하는 클래스입니다.
`AliasGenerator`를 사용하여 검증과 직렬화에 서로 다른 별칭 생성기를 지정할 수 있습니다.

이는 데이터를 불러올 때와 저장할 때 서로 다른 명명 규칙을 사용해야 하지만,
각 필드의 검증 별칭과 직렬화 별칭을 개별적으로 지정하고 싶지 않을 때 특히 유용합니다.

예를 들면 다음과 같습니다:

```python
from pydantic import AliasGenerator, BaseModel, ConfigDict


class Tree(BaseModel):
    model_config = ConfigDict(
        alias_generator=AliasGenerator(
            validation_alias=lambda field_name: field_name.upper(),
            serialization_alias=lambda field_name: field_name.title(),
        )
    )

    age: int
    height: float
    kind: str


t = Tree.model_validate({'AGE': 12, 'HEIGHT': 1.2, 'KIND': 'oak'})
print(t.model_dump(by_alias=True))
#> {'Age': 12, 'Height': 1.2, 'Kind': 'oak'}
```

## 별칭 우선순위

[`Field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)에 `alias`를 지정하면, 기본적으로 생성된 별칭보다 우선합니다:

```python
from pydantic import BaseModel, ConfigDict, Field


def to_camel(string: str) -> str:
    return ''.join(word.capitalize() for word in string.split('_'))


class Voice(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel)

    name: str
    language_code: str = Field(alias='lang')


voice = Voice(Name='Filiz', lang='tr-TR')
print(voice.language_code)
#> tr-TR
print(voice.model_dump(by_alias=True))
#> {'Name': 'Filiz', 'lang': 'tr-TR'}
```

### 별칭 우선순위 값

필드에 `alias_priority`를 설정하여 이 동작을 변경할 수 있습니다:

* `alias_priority=2`: 별칭이 별칭 생성기에 의해 재정의되지 *않습니다*.
* `alias_priority=1`: 별칭이 별칭 생성기에 의해 재정의*됩니다*.
* `alias_priority`가 설정되지 않음:
    * 별칭이 설정됨: 별칭이 별칭 생성기에 의해 재정의되지 *않습니다*.
    * 별칭이 설정되지 않음: 별칭이 별칭 생성기에 의해 재정의*됩니다*.

`validation_alias`와 `serialization_alias`에도 같은 우선순위가 적용됩니다.
여러 필드 별칭에 대한 자세한 내용은 [필드 별칭](fields.md#field-aliases)을 참조하세요.

## 별칭 설정

[`ConfigDict`](config.md) 설정이나 런타임 검증/직렬화 설정을 사용하여
별칭 사용 여부를 제어할 수 있습니다.

### `ConfigDict` 설정

[설정 값](config.md)을 사용하여 검증과 직렬화에 별칭을 사용할지 여부를 모델 수준에서 제어할 수
있습니다. 중첩 모델에 대해, 또는 설정-모델 경계를 넘어 이 동작을 제어하고 싶다면
[런타임 설정](#runtime-settings)을 사용하세요.

#### 검증

데이터를 검증할 때 어트리뷰트 이름, 별칭 또는 둘 다로 어트리뷰트를 채우도록 활성화할 수 있습니다.
**기본적으로** Pydantic은 검증에 별칭을 사용합니다. 추가 설정은 다음을 통해 가능합니다:

* [`validate_by_alias`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.validate_by_alias): 기본값은 `True`
* [`validate_by_name`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.validate_by_name): 기본값은 `False`

=== "`validate_by_alias`"

    ```python
    from pydantic import BaseModel, ConfigDict, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')

        model_config = ConfigDict(validate_by_alias=True, validate_by_name=False)


    print(repr(Model(my_alias='foo')))  # (1)!
    #> Model(my_field='foo')
    ```

    1. 검증에 별칭 `my_alias`가 사용됩니다.

=== "`validate_by_name`"

    ```python
    from pydantic import BaseModel, ConfigDict, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')

        model_config = ConfigDict(validate_by_alias=False, validate_by_name=True)


    print(repr(Model(my_field='foo')))  # (1)!
    #> Model(my_field='foo')
    ```

    1. 검증에 어트리뷰트 식별자 `my_field`가 사용됩니다.

=== "`validate_by_alias`와 `validate_by_name`"

    ```python
    from pydantic import BaseModel, ConfigDict, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')

        model_config = ConfigDict(validate_by_alias=True, validate_by_name=True)


    print(repr(Model(my_alias='foo')))  # (1)!
    #> Model(my_field='foo')

    print(repr(Model(my_field='foo')))  # (2)!
    #> Model(my_field='foo')

    print(repr(Model(my_alias='foo', my_field='bar')))  # (3)!
    #> Model(my_field='foo')
    ```

    1. 검증에 별칭 `my_alias`가 사용됩니다.
    2. 검증에 어트리뷰트 식별자 `my_field`가 사용됩니다.
    3. 둘 다 제공되면 별칭이 우선합니다.

!!! warning
    `validate_by_alias`와 `validate_by_name`을 모두 `False`로 설정할 수는 없습니다.
    이 경우 [사용자 에러](../errors/usage_errors.md#validate-by-alias-and-name-false)가 발생합니다.

#### 직렬화

데이터를 직렬화할 때 별칭을 사용한 직렬화를 활성화할 수 있으며, 이는 기본적으로 비활성화되어 있습니다.
자세한 내용은 [`ConfigDict.serialize_by_alias`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.serialize_by_alias) API 문서를
참조하세요.

```python
from pydantic import BaseModel, ConfigDict, Field


class Model(BaseModel):
    my_field: str = Field(serialization_alias='my_alias')

    model_config = ConfigDict(serialize_by_alias=True)


m = Model(my_field='foo')
print(m.model_dump())  # (1)!
#> {'my_alias': 'foo'}
```

1. 직렬화에 별칭 `my_alias`가 사용됩니다.

!!! note
    별칭을 사용한 직렬화가 기본적으로 비활성화되어 있다는 사실은 (기본적으로 별칭이 사용되는) 검증의 기본값과
    눈에 띄게 일관되지 않습니다. V3에서 이 기본값을 변경할 예정입니다.

### 런타임 설정

런타임 별칭 플래그를 사용하여 호출마다 검증과 직렬화의 별칭 사용을 제어할 수
있습니다. 모델 수준에서 이 동작을 제어하고 싶다면 [`ConfigDict` 설정](#configdict-settings)을
사용하세요.

#### 검증

데이터를 검증할 때 어트리뷰트 이름, 별칭 또는 둘 다로 어트리뷰트를 채우도록 활성화할 수 있습니다.

`by_alias`와 `by_name` 플래그는 [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate),
[`model_validate_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json), [`model_validate_strings()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_strings) 메서드와 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 검증 메서드에서 사용할 수 있습니다.

기본값은 다음과 같습니다:

* `by_alias`는 `True`
* `by_name`은 `False`

=== "`by_alias`"

    ```python
    from pydantic import BaseModel, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')


    m = Model.model_validate(
        {'my_alias': 'foo'},  # (1)!
        by_alias=True,
        by_name=False,
    )
    print(repr(m))
    #> Model(my_field='foo')
    ```

    1. 검증에 별칭 `my_alias`가 사용됩니다.

=== "`by_name`"

    ```python
    from pydantic import BaseModel, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')


    m = Model.model_validate(
        {'my_field': 'foo'}, by_alias=False, by_name=True  # (1)!
    )
    print(repr(m))
    #> Model(my_field='foo')
    ```

    1. 검증에 어트리뷰트 이름 `my_field`가 사용됩니다.

=== "`validate_by_alias`와 `validate_by_name`"

    ```python
    from pydantic import BaseModel, Field


    class Model(BaseModel):
        my_field: str = Field(validation_alias='my_alias')


    m = Model.model_validate(
        {'my_alias': 'foo'}, by_alias=True, by_name=True  # (1)!
    )
    print(repr(m))
    #> Model(my_field='foo')

    m = Model.model_validate(
        {'my_field': 'foo'}, by_alias=True, by_name=True  # (2)!
    )
    print(repr(m))
    #> Model(my_field='foo')
    ```

    1. 검증에 별칭 `my_alias`가 사용됩니다.
    2. 검증에 어트리뷰트 이름 `my_field`가 사용됩니다.

!!! warning
    `by_alias`와 `by_name`을 모두 `False`로 설정할 수는 없습니다.
    이 경우 [사용자 에러](../errors/usage_errors.md#validate-by-alias-and-name-false)가 발생합니다.

#### 직렬화

데이터를 직렬화할 때 `by_alias` 플래그를 통해 별칭을 사용한 직렬화를 활성화할 수 있습니다.
이 플래그는 [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump)와
[`model_dump_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump_json) 메서드,
그리고 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)의 메서드에서 사용할 수 있습니다.

기본적으로 `by_alias`는 `False`입니다.

```py
from pydantic import BaseModel, Field


class Model(BaseModel):
    my_field: str = Field(serialization_alias='my_alias')


m = Model(my_field='foo')
print(m.model_dump(by_alias=True))  # (1)!
#> {'my_alias': 'foo'}
```

1. 직렬화에 별칭 `my_alias`가 사용됩니다.

!!! note
    별칭을 사용한 직렬화가 기본적으로 비활성화되어 있다는 사실은 (기본적으로 별칭이 사용되는) 검증의 기본값과
    눈에 띄게 일관되지 않습니다. V3에서 이 기본값을 변경할 예정입니다.
