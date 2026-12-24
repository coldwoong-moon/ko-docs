<!-- 원문: https://docs.pydantic.dev/2.14/concepts/fields/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`pydantic.fields.Field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)<br>

이 섹션에서는 Pydantic 모델 필드를 사용자 정의하는 데 사용할 수 있는 메커니즘을 살펴봅니다:
[기본값](#default-values), [JSON 스키마 메타데이터](#customizing-json-schema),
[제약 조건](#field-constraints) 등.

이를 위해 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수를 많이 사용하며, 어노테이션된 어트리뷰트에 대입한다는 점에서
표준 라이브러리의 데이터클래스용 [`field()`](../../python/library/dataclasses.md#dataclasses.field) 함수와 같은 방식으로
동작합니다:

```python
from pydantic import BaseModel, Field


class Model(BaseModel):
    name: str = Field(frozen=True)
```

!!! note
    `name`에 값이 대입되어 있지만 여전히 필수이며 기본값이 없습니다. 값을 반드시 제공해야 한다는 사실을
    강조하고 싶다면 [줄임표](../../python/builtins/constants.md#Ellipsis)를 사용할 수 있습니다:

    ```python {lint="skip" test="skip"}
    class Model(BaseModel):
        name: str = Field(..., frozen=True)
    ```

    하지만 정적 타입 검사기와 잘 맞지 않으므로 사용을 권장하지 않습니다.

## 어노테이션 패턴

모델 필드에 제약 조건을 적용하거나 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수를 붙이기 위해, Pydantic은
어노테이션에 메타데이터를 붙이는 [`Annotated`](../../python/library/typing.md#typing.Annotated) 타이핑 구성 요소도 지원합니다:

```python
from typing import Annotated

from pydantic import BaseModel, Field, WithJsonSchema


class Model(BaseModel):
    name: Annotated[str, Field(strict=True), WithJsonSchema({'extra': 'data'})]
```

정적 타입 검사기 입장에서 `name`은 여전히 `str` 타입이지만, Pydantic은 사용 가능한 메타데이터를
활용하여 검증 로직, 타입 제약 조건 등을 추가합니다.

이 패턴을 사용하면 다음과 같은 장점이 있습니다:

* `f: <type> = Field(...)` 형태를 사용하면 혼란스러울 수 있으며, 실제로는 여전히 필수인데도 사용자가 `f`에
  기본값이 있다고 착각하게 만들 수 있습니다.
* 필드에 임의의 개수의 메타데이터 요소를 제공할 수 있습니다. 위 예제에서 보듯이
  [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수는 제한된 제약 조건/메타데이터 집합만 지원하며,
  경우에 따라 [`WithJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.WithJsonSchema) 같은 다른 Pydantic 유틸리티를
  사용해야 할 수도 있습니다.
* 타입을 재사용 가능하게 만들 수 있습니다(이 패턴을 사용하는 [사용자 정의 타입](types.md#using-the-annotated-pattern)
  문서를 참조하세요).

하지만 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수의 특정 인자(즉 `default`,
`default_factory`, `alias`)는 정적 타입 검사기가 올바른 `__init__()` 메서드를 합성하는 데 고려된다는 점에
유의하세요. 어노테이션 패턴은 타입 검사기가 이해하지 *못하므로*, 대신 일반적인 대입 형태를
사용해야 합니다.

!!! tip
    어노테이션 패턴은 타입의 특정 부분에 메타데이터를 추가하는 데에도 사용할 수 있습니다. 예를 들어
    [검증 제약 조건](#field-constraints)을 다음과 같이 추가할 수 있습니다:

    ```python
    from typing import Annotated

    from pydantic import BaseModel, Field


    class Model(BaseModel):
        int_list: list[Annotated[int, Field(gt=0)]]
        # Valid: [1, 3]
        # Invalid: [-1, 2]
    ```

    *필드* 메타데이터와 *타입* 메타데이터를 섞지 않도록 주의하세요:

    ```python {test="skip" lint="skip"}
    class Model(BaseModel):
        field_bad: Annotated[int, Field(deprecated=True)] | None = None  # (1)!
        field_ok: Annotated[int | None, Field(deprecated=True)] = None  # (2)!
    ```

      1. [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수가 `int` 타입에 적용되었으므로
         `deprecated` 플래그는 아무 효과가 없습니다. [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수의 이름을 보면
         필드에 적용되어야 할 것 같아 혼란스러울 수 있지만, 이 API는 이 함수가 메타데이터를 제공하는 유일한
         방법이던 때에 설계되었습니다. 대신 이제 Pydantic이 지원하는
         [`annotated_types`](https://github.com/annotated-types/annotated-types)
         라이브러리를 사용할 수도 있습니다.

      2. [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field) 함수가 "최상위" 유니언 타입에 적용되었으므로
         `deprecated` 플래그가 필드에 적용됩니다.

## 모델 필드 검사하기

모델의 필드는 [`model_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields) 클래스 어트리뷰트
([Pydantic 데이터클래스](dataclasses.md)의 경우 `__pydantic_fields__` 어트리뷰트)를 사용하여 검사할 수 있습니다. 이는 필드 이름을
그 정의([`FieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo) 인스턴스로 표현됨)에 매핑한 것입니다.

```python
from typing import Annotated

from pydantic import BaseModel, Field, WithJsonSchema


class Model(BaseModel):
    a: Annotated[
        int, Field(gt=1), WithJsonSchema({'extra': 'data'}), Field(alias='b')
    ] = 1


field_info = Model.model_fields['a']
print(field_info.annotation)
#> <class 'int'>
print(field_info.alias)
#> b
print(field_info.metadata)
#> [Gt(gt=1), WithJsonSchema(json_schema={'extra': 'data'}, mode=None)]
```

!!! version "버전 v2.11에서 사용 중단, 버전 v3에서 제거"
    [`model_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields)는 인스턴스가 아니라 클래스 객체에서만 접근할 수 있습니다.


## 기본값

필드의 기본값은 일반적인 대입 구문을 사용하거나 `default` 인자에 값을 제공하여
지정할 수 있습니다:

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    # Both fields aren't required:
    name: str = 'John Doe'
    age: int = Field(default=20)
```

!!! version "버전 v2에서 변경"
    [Pydantic V1에서는](../migration.md#required-optional-and-nullable-fields) [`Any`](../../python/library/typing.md#typing.Any)로 어노테이션되거나
    [`Optional`](../../python/library/typing.md#typing.Optional)로 감싼 타입에 기본값을 명시적으로 지정하지 않아도 암묵적인 기본값 `None`이
    주어졌습니다. Pydantic V2에서는 더 이상 그렇지 않습니다.


기본값을 생성하기 위해 호출될 콜러블을 `default_factory` 인자에 전달할 수도 있습니다:

```python
from uuid import uuid4

from pydantic import BaseModel, Field


class User(BaseModel):
    id: str = Field(default_factory=lambda: uuid4().hex)
```

<!-- markdownlint-disable-next-line no-empty-links -->
[](){#default-factory-validated-data}

기본값 팩토리는 하나의 필수 인자를 받을 수도 있으며, 이 경우 이미 검증된 데이터가 딕셔너리로 전달됩니다.

```python
from pydantic import BaseModel, EmailStr, Field


class User(BaseModel):
    email: EmailStr
    username: str = Field(default_factory=lambda data: data['email'])


user = User(email='user@example.com')
print(user.username)
#> user@example.com
```

`data` 인자에는 [모델 필드의 순서](models.md#field-ordering)를 기준으로 이미 검증된 데이터*만* 포함됩니다
(위 예제에서 `username`이 `email`보다 먼저 정의되면 실패합니다).

!!! version "버전 v2.10에서 추가"
    기본값 팩토리가 이미 검증된 데이터를 인자로 받을 수 있습니다.


!!! version "버전 v2.13에서 추가"
    [비공개 어트리뷰트](models.md#private-model-attributes)의 기본값 팩토리가 검증된 데이터를 인자로 받을 수 있습니다.


## 기본값 검증하기

기본적으로 Pydantic은 기본값을 검증하지 *않습니다*. `validate_default` 필드 매개변수
(또는 [`validate_default`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.validate_default) 설정 값)를 사용하여
이 동작을 활성화할 수 있습니다:

```python
from pydantic import BaseModel, Field, ValidationError


class User(BaseModel):
    age: int = Field(default='twelve', validate_default=True)


try:
    user = User()
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    age
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='twelve', input_type=str]
    """
```

### 가변 기본값

Python에서 흔한 버그의 원인은 함수나 메서드 인자의 기본값으로 가변 객체를 사용하는 것입니다.
호출할 때마다 같은 인스턴스가 재사용되기 때문입니다.

[`dataclasses`](../../python/library/dataclasses.md#module-dataclasses) 모듈은 실제로 이 경우 에러를 발생시키며, 대신
[기본값 팩토리](https://docs.python.org/3/library/dataclasses.html#default-factory-functions)를 사용해야 한다고 알려 줍니다.

Pydantic에서도 같은 방법을 사용할 수 있지만 필수는 아닙니다. 기본값이 해시 가능하지 않은 경우,
Pydantic은 모델의 각 인스턴스를 만들 때 기본값의 깊은 복사본을 만듭니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    item_counts: list[dict[str, int]] = [{}]


m1 = Model()
m1.item_counts[0]['a'] = 1
print(m1.item_counts)
#> [{'a': 1}]

m2 = Model()
print(m2.item_counts)
#> [{}]
```

## 필드 별칭

!!! tip
    별칭에 대한 자세한 내용은 [전용 섹션](alias.md)에서 읽어 보세요.

검증과 직렬화를 위해 필드의 별칭을 정의할 수 있습니다.

별칭을 정의하는 방법은 세 가지입니다:

* `Field(alias='foo')`
* `Field(validation_alias='foo')`
* `Field(serialization_alias='foo')`

`alias` 매개변수는 검증*과* 직렬화 모두에 사용됩니다. 검증과 직렬화에 각각 *다른* 별칭을 사용하려면
`validation_alias`와 `serialization_alias` 매개변수를 사용할 수 있으며, 이들은 각자의 용도에만
적용됩니다.

다음은 `alias` 매개변수를 사용하는 예제입니다:

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(alias='username')


user = User(username='johndoe')  # (1)!
print(user)
#> name='johndoe'
print(user.model_dump(by_alias=True))  # (2)!
#> {'username': 'johndoe'}
```

1. 별칭 `'username'`은 인스턴스 생성과 검증에 사용됩니다.
2. [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump)를 사용하여 모델을 직렬화 가능한 형식으로 변환합니다.

    `by_alias` 키워드 인자의 기본값은 `False`이며, 필드 (직렬화) 별칭을 사용하여 모델을 덤프하려면
    명시적으로 지정해야 한다는 점에 유의하세요.

    [`ConfigDict.serialize_by_alias`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.serialize_by_alias)를 사용하여
    모델 수준에서 이 동작을 설정할 수도 있습니다.

    `by_alias=True`이면 직렬화 중에 별칭 `'username'`이 사용됩니다.

검증에*만* 별칭을 사용하려면 `validation_alias` 매개변수를 사용할 수 있습니다:

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(validation_alias='username')


user = User(username='johndoe')  # (1)!
print(user)
#> name='johndoe'
print(user.model_dump(by_alias=True))  # (2)!
#> {'name': 'johndoe'}
```

1. 검증 중에는 검증 별칭 `'username'`이 사용됩니다.
2. 직렬화 중에는 필드 이름 `'name'`이 사용됩니다.

*직렬화*에 대해서만 별칭을 정의하려면 `serialization_alias` 매개변수를 사용할 수 있습니다:

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(serialization_alias='username')


user = User(name='johndoe')  # (1)!
print(user)
#> name='johndoe'
print(user.model_dump(by_alias=True))  # (2)!
#> {'username': 'johndoe'}
```

1. 검증에는 필드 이름 `'name'`이 사용됩니다.
2. 직렬화에는 직렬화 별칭 `'username'`이 사용됩니다.

!!! note "별칭의 우선순위"
    `alias`를 `validation_alias` 또는 `serialization_alias`와 동시에 사용하는 경우,
    검증에서는 `validation_alias`가 `alias`보다 우선하고, 직렬화에서는 `serialization_alias`가
    `alias`보다 우선합니다.

    [`alias_generator`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.alias_generator) 모델 설정에 값을 제공하면, `alias_priority` 필드 매개변수를 통해 필드 별칭과 생성된 별칭의 우선순위를 제어할 수 있습니다. 별칭 우선순위에 대한 자세한 내용은 [여기](alias.md#alias-precedence)에서 읽을 수 있습니다.

??? tip "정적 타입 검사/IDE 지원"
    `alias` 필드 매개변수에 값을 제공하면, 정적 타입 검사기는 `__init__` 메서드를 합성할 때 실제 필드 이름 대신
    이 별칭을 사용합니다:

    ```python
    from pydantic import BaseModel, Field


    class User(BaseModel):
        name: str = Field(alias='username')


    user = User(username='johndoe')  # (1)!
    ```

    1. 타입 검사기가 허용합니다.

    이는 (모델 검증 중에 필드 이름과 별칭을 모두 사용할 수 있게 하는) [`validate_by_name`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.validate_by_name) 모델 설정을 사용할 때, 실제 필드 이름을 사용하면 타입 검사기가 에러를 낸다는 것을 의미합니다:

    ```python
    from pydantic import BaseModel, ConfigDict, Field


    class User(BaseModel):
        model_config = ConfigDict(validate_by_name=True)

        name: str = Field(alias='username')


    user = User(name='johndoe')  # (1)!
    ```

    1. 타입 검사기가 허용하지 *않습니다*.

    그래도 타입 검사기가 별칭이 아니라 필드 이름을 사용하기를 원한다면 (Pydantic만 이해하는) [어노테이션 패턴](#the-annotated-pattern)을
    사용할 수 있습니다:

    ```python
    from typing import Annotated

    from pydantic import BaseModel, ConfigDict, Field


    class User(BaseModel):
        model_config = ConfigDict(validate_by_name=True, validate_by_alias=True)

        name: Annotated[str, Field(alias='username')]


    user = User(name='johndoe')  # (1)!
    user = User(username='johndoe')  # (2)!
    ```

    1. 타입 검사기가 허용합니다.
    2. 타입 검사기가 허용하지 *않습니다*.

    <h3>검증 별칭</h3>

    Pydantic은 모델 인스턴스를 만들 때 `alias`와 `validation_alias`를 똑같이 취급하지만, 타입 검사기는
    `alias` 필드 매개변수만 이해합니다. 우회 방법으로, 직렬화 중에는 `serialization_alias`가 `alias`를 재정의하므로
    `alias`와 (필드 이름과 동일한) `serialization_alias`를 모두 지정할 수
    있습니다:

    ```python
    from pydantic import BaseModel, Field


    class MyModel(BaseModel):
        my_field: int = Field(validation_alias='myValidationAlias')
    ```

    대신 다음과 같이 합니다:

    ```python
    from pydantic import BaseModel, Field


    class MyModel(BaseModel):
        my_field: int = Field(
            alias='myValidationAlias',
            serialization_alias='my_field',
        )


    m = MyModel(myValidationAlias=1)
    print(m.model_dump(by_alias=True))
    #> {'my_field': 1}
    ```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#numeric-constraints}
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#string-constraints}
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#decimal-constraints}

## 필드 제약 조건

[`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수는 특정 타입에 제약 조건을 추가하는 데에도 사용할 수 있습니다:

```python
from decimal import Decimal

from pydantic import BaseModel, Field


class Model(BaseModel):
    positive: int = Field(gt=0)
    short_str: str = Field(max_length=3)
    precise_decimal: Decimal = Field(max_digits=5, decimal_places=2)
```

각 타입에 사용할 수 있는 제약 조건(그리고 그것이 JSON 스키마에 영향을 주는 방식)은
[표준 라이브러리 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/) 문서에서 설명합니다.

!!! note
    유니언 타입에 제약 조건을 추가할 때, 유니언의 멤버가 `None` 또는 [`MISSING` 센티널](types.md#missing-sentinel)이면
    제약 조건은 유니언의 나머지 타입에 자동으로 적용됩니다:

    ```python
    from typing import Annotated

    from pydantic import BaseModel, Field


    class Model(BaseModel):
        positive: int | None = Field(gt=0)
        # Also works with the annotated pattern:
        negative: Annotated[int | None, Field(lt=0)]
    ```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#strict-mode}

## 엄격한 필드

[`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수의 `strict` 매개변수는 필드를 [엄격 모드](strict_mode.md)로 검증해야 하는지를
지정합니다.

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(strict=True)
    age: int = Field(strict=False)  # (1)!


user = User(name='John', age='42')  # (2)!
print(user)
#> name='John' age=42
```

1. 이것이 기본값입니다.
2. `age` 필드는 느슨한 모드로 검증됩니다. 따라서 문자열을 대입할 수 있습니다.

[표준 라이브러리 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/) 문서에서 각 타입의 엄격한 동작을 설명합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#dataclass-constraints}

## 데이터클래스 필드

[`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수의 일부 매개변수는 [데이터클래스](dataclasses.md)에서 사용할 수 있습니다:

* `init`: 데이터클래스의 합성된 `__init__()` 메서드에 필드를 포함할지 여부.
* `init_var`: 데이터클래스에서 필드를 [초기화 전용](../../python/library/dataclasses.md#dataclasses-init-only-variables)으로 할지 여부.
* `kw_only`: 데이터클래스 생성자에서 필드를 키워드 전용 인자로 할지 여부.

예제는 다음과 같습니다:

```python
from pydantic import BaseModel, Field
from pydantic.dataclasses import dataclass


@dataclass
class Foo:
    bar: str
    baz: str = Field(init_var=True)
    qux: str = Field(kw_only=True)


class Model(BaseModel):
    foo: Foo


model = Model(foo=Foo('bar', baz='baz', qux='qux'))
print(model.model_dump())  # (1)!
#> {'foo': {'bar': 'bar', 'qux': 'qux'}}
```

1. `baz` 필드는 초기화 전용 필드이므로 직렬화된 출력에 포함되지 않습니다.

## 필드 표현

매개변수 `repr`을 사용하여 모델의 문자열 표현에 필드를 포함할지 여부를
제어할 수 있습니다.

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str = Field(repr=True)  # (1)!
    age: int = Field(repr=False)


user = User(name='John', age=42)
print(user)
#> name='John'
```

1. 이것이 기본값입니다.

## 판별자

매개변수 `discriminator`를 사용하여 유니언에서 서로 다른 모델을 구별하는 데 사용할 필드를 제어할 수
있습니다. 필드의 이름이나 `Discriminator` 인스턴스를 받습니다. `Discriminator` 방식은
유니언의 모든 모델에서 판별자 필드가 같지 않을 때 유용할 수 있습니다.

다음 예제는 필드 이름과 함께 `discriminator`를 사용하는 방법을 보여 줍니다:

```python
from typing import Literal

from pydantic import BaseModel, Field


class Cat(BaseModel):
    pet_type: Literal['cat']
    age: int


class Dog(BaseModel):
    pet_type: Literal['dog']
    age: int


class Model(BaseModel):
    pet: Cat | Dog = Field(discriminator='pet_type')


print(Model.model_validate({'pet': {'pet_type': 'cat', 'age': 12}}))  # (1)!
#> pet=Cat(pet_type='cat', age=12)
```

1. `model_validate()`에 대한 자세한 내용은 [데이터 검증하기](models.md#validating-data) 문서를 참조하세요.

다음 예제는 `Discriminator` 인스턴스와 함께 `discriminator` 키워드 인자를 사용하는 방법을 보여 줍니다:

```python
from typing import Annotated, Literal

from pydantic import BaseModel, Discriminator, Field, Tag


class Cat(BaseModel):
    pet_type: Literal['cat']
    age: int


class Dog(BaseModel):
    pet_kind: Literal['dog']
    age: int


def pet_discriminator(v):
    if isinstance(v, dict):
        return v.get('pet_type', v.get('pet_kind'))
    return getattr(v, 'pet_type', getattr(v, 'pet_kind', None))


class Model(BaseModel):
    pet: Annotated[Cat, Tag('cat')] | Annotated[Dog, Tag('dog')] = Field(
        discriminator=Discriminator(pet_discriminator)
    )


print(repr(Model.model_validate({'pet': {'pet_type': 'cat', 'age': 12}})))
#> Model(pet=Cat(pet_type='cat', age=12))

print(repr(Model.model_validate({'pet': {'pet_kind': 'dog', 'age': 12}})))
#> Model(pet=Dog(pet_kind='dog', age=12))
```

`Annotated`를 활용하여 판별 유니언을 정의할 수도 있습니다.
자세한 내용은 [판별 유니언](unions.md#discriminated-unions) 문서를 참조하세요.

## 불변성

매개변수 `frozen`은 고정된 데이터클래스의 동작을 흉내 내는 데 사용됩니다. 모델이 만들어진 후 필드에 새 값이
대입되는 것을 방지하는 데 사용됩니다(불변성).

자세한 내용은 [고정된 데이터클래스 문서][frozen dataclass documentation]를 참조하세요.

```python
from pydantic import BaseModel, Field, ValidationError


class User(BaseModel):
    name: str = Field(frozen=True)
    age: int


user = User(name='John', age=42)

try:
    user.name = 'Jane'  # (1)!
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    name
      Field is frozen [type=frozen_field, input_value='Jane', input_type=str]
    """
```

1. `name` 필드가 고정되어 있으므로 대입이 허용되지 않습니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#exclude}

## 필드 제외하기

`exclude`와 `exclude_if` 매개변수를 사용하여 모델을 내보낼 때 모델에서 제외할 필드를
제어할 수 있습니다.

다음 예제를 참조하세요:

```python
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str
    age: int = Field(exclude=True)


user = User(name='John', age=42)
print(user.model_dump())  # (1)!
#> {'name': 'John'}
```

1. `age` 필드는 제외되었으므로 [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump) 출력에 포함되지 않습니다.

자세한 내용은 전용 [직렬화 섹션](serialization.md#field-inclusion-and-exclusion)을 참조하세요.

!!! version "버전 v2.12에서 추가"
    `exclude_if` 매개변수.


## 사용 중단된 필드

*버전 v2.7.0에서 추가*


`deprecated` 매개변수를 사용하여 필드를 사용 중단된 것으로 표시할 수 있습니다. 그 결과는 다음과 같습니다:

* 필드에 접근할 때 런타임 사용 중단 경고가 발생합니다.
* 생성된 JSON 스키마에 [deprecated](https://json-schema.org/draft/2020-12/json-schema-validation#section-9.3) 키워드가
  설정됩니다.

이 매개변수는 아래에 설명된 여러 타입을 받습니다.

### 문자열로 지정하는 `deprecated`

값이 사용 중단 메시지로 사용됩니다.

```python
from typing import Annotated

from pydantic import BaseModel, Field


class Model(BaseModel):
    deprecated_field: Annotated[int, Field(deprecated='This is deprecated')]


print(Model.model_json_schema()['properties']['deprecated_field'])
#> {'deprecated': True, 'title': 'Deprecated Field', 'type': 'integer'}
```

### `@warnings.deprecated` 데코레이터를 통한 `deprecated`

[`@warnings.deprecated`](../../python/library/warnings.md#warnings.deprecated) 데코레이터(또는 Python 3.12 이하에서는
[`typing_extensions` 백포트][typing_extensions.deprecated])를
인스턴스로 사용할 수 있습니다.

<!-- TODO: tabs should be auto-generated if using Ruff (https://github.com/pydantic/pydantic/issues/10083) -->

=== "Python 3.10 이상"

    ```python
    from typing import Annotated

    from typing_extensions import deprecated

    from pydantic import BaseModel, Field


    class Model(BaseModel):
        deprecated_field: Annotated[int, deprecated('This is deprecated')]

        # Or explicitly using `Field`:
        alt_form: Annotated[int, Field(deprecated=deprecated('This is deprecated'))]
    ```

=== "Python 3.13 이상"

    ```python {requires="3.13"}
    from typing import Annotated
    from warnings import deprecated

    from pydantic import BaseModel, Field


    class Model(BaseModel):
        deprecated_field: Annotated[int, deprecated('This is deprecated')]

        # Or explicitly using `Field`:
        alt_form: Annotated[int, Field(deprecated=deprecated('This is deprecated'))]
    ```

!!! note "`category`와 `stacklevel` 지원"
    이 기능의 현재 구현은 `deprecated` 데코레이터의 `category`와 `stacklevel` 인자를
    고려하지 않습니다. 향후 Pydantic 버전에서 지원될 수 있습니다.

### 불리언으로 지정하는 `deprecated`

```python
from typing import Annotated

from pydantic import BaseModel, Field


class Model(BaseModel):
    deprecated_field: Annotated[int, Field(deprecated=True)]


print(Model.model_json_schema()['properties']['deprecated_field'])
#> {'deprecated': True, 'title': 'Deprecated Field', 'type': 'integer'}
```

!!! warning "검증기에서 사용 중단된 필드에 접근하기"
    검증기 안에서 사용 중단된 필드에 접근하면 사용 중단 경고가 발생합니다. [`catch_warnings`](../../python/library/warnings.md#warnings.catch_warnings)를
    사용하여 명시적으로 무시할 수 있습니다:

    ```python
    import warnings

    from typing_extensions import Self

    from pydantic import BaseModel, Field, model_validator


    class Model(BaseModel):
        deprecated_field: int = Field(deprecated='This is deprecated')

        @model_validator(mode='after')
        def validate_model(self) -> Self:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore', DeprecationWarning)
                self.deprecated_field = self.deprecated_field * 2
    ```

## JSON 스키마 사용자 정의하기

일부 필드 매개변수는 생성된 JSON 스키마를 사용자 정의하는 데에만 사용됩니다. 해당 매개변수는 다음과 같습니다:

* `title`
* `description`
* `examples`
* `json_schema_extra`

필드를 사용한 JSON 스키마 사용자 정의/수정에 대한 자세한 내용은 JSON 스키마 문서의 [JSON 스키마 사용자 정의하기][Customizing JSON Schema] 섹션에서 읽어 보세요.

## `computed_field` 데코레이터

??? api "API 문서"
    [`@computed_field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.computed_field)<br>

!!! version "버전 v2.13에서 추가"
    데코레이터의 `exclude_if` 매개변수를 사용하여 계산된 필드를 직렬화 출력에서 조건부로 제외할 수 있습니다.


[`@computed_field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.computed_field) 데코레이터를 사용하면 모델이나 데이터클래스를 직렬화할 때
[프로퍼티](../../python/builtins/functions.md#property) (또는 [캐시된 프로퍼티](../../python/library/functools.md#functools.cached_property))를 포함할 수 있습니다.
프로퍼티는 JSON 스키마에도 포함됩니다(직렬화 모드에서).

!!! note
    프로퍼티는 다른 필드로부터 계산되는 필드나, 계산 비용이 큰 필드에 유용할 수 있습니다
    (후자의 경우 [`@cached_property`](../../python/library/functools.md#functools.cached_property)를 사용하면 캐시됩니다).

    하지만 Pydantic은 래핑된 프로퍼티에 대해 어떤 추가 로직(검증, 캐시 무효화 등)도
    수행하지 *않는다*는 점에 유의하세요.

다음은 계산된 필드가 있는 모델에 대해 (직렬화 모드로) 생성된 JSON 스키마의 예제입니다:

```python
from pydantic import BaseModel, computed_field


class Box(BaseModel):
    width: float
    height: float
    depth: float

    @computed_field
    @property  # (1)!
    def volume(self) -> float:
        return self.width * self.height * self.depth


print(Box.model_json_schema(mode='serialization'))
"""
{
    'properties': {
        'width': {'title': 'Width', 'type': 'number'},
        'height': {'title': 'Height', 'type': 'number'},
        'depth': {'title': 'Depth', 'type': 'number'},
        'volume': {'readOnly': True, 'title': 'Volume', 'type': 'number'},
    },
    'required': ['width', 'height', 'depth', 'volume'],
    'title': 'Box',
    'type': 'object',
}
"""
```

1. 지정하지 않으면 [`@computed_field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.computed_field)가 메서드를 암묵적으로
   [`@property`](../../python/builtins/functions.md#property)로 변환합니다. 하지만 타입 검사를 위해 [`@property`](../../python/builtins/functions.md#property) 데코레이터를 명시적으로
   사용하는 것이 좋습니다.

다음은 계산된 필드와 함께 [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump) 메서드를 사용하는 예제입니다:

```python
from pydantic import BaseModel, computed_field


class Box(BaseModel):
    width: float
    height: float
    depth: float

    @computed_field
    @property
    def volume(self) -> float:
        return self.width * self.height * self.depth


b = Box(width=1, height=2, depth=3)
print(b.model_dump())
#> {'width': 1.0, 'height': 2.0, 'depth': 3.0, 'volume': 6.0}
```

일반 필드와 마찬가지로, 계산된 필드도 사용 중단된 것으로 표시할 수 있습니다:

```python
from typing_extensions import deprecated

from pydantic import BaseModel, computed_field


class Box(BaseModel):
    width: float
    height: float
    depth: float

    @computed_field
    @property
    @deprecated("'volume' is deprecated")
    def volume(self) -> float:
        return self.width * self.height * self.depth
```

[frozen dataclass documentation]: https://docs.python.org/3/library/dataclasses.html#frozen-instances
[Customizing JSON Schema]: json_schema.md#field-level-customization
