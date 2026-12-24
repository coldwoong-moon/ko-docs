<!-- 원문: https://docs.pydantic.dev/2.14/concepts/unions/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

유니언은 Pydantic이 검증하는 다른 모든 타입과 근본적으로 다릅니다. 모든 필드/항목/값이 유효해야 하는 대신, 유니언은 하나의 멤버만 유효하면 됩니다.

이로 인해 유니언을 검증하는 방법에는 몇 가지 미묘한 점이 있습니다:

* 유니언의 어떤 멤버에 대해, 그리고 어떤 순서로 데이터를 검증해야 할까요?
* 검증에 실패하면 어떤 에러를 발생시켜야 할까요?

유니언 검증은 검증 과정에 또 다른 직교 차원을 추가하는 것처럼 느껴집니다.

이러한 문제를 해결하기 위해 Pydantic은 유니언을 검증하는 세 가지 기본 접근 방식을 지원합니다:

1. [왼쪽에서 오른쪽 모드](#left-to-right-mode) - 가장 단순한 접근 방식으로, 유니언의 각 멤버를 순서대로 시도하고 첫 번째로 일치하는 것을 반환합니다
2. [스마트 모드](#smart-mode) - "왼쪽에서 오른쪽 모드"와 비슷하게 멤버를 순서대로 시도하지만, 더 나은 일치를 찾기 위해 첫 번째 일치 이후에도 검증을 계속합니다. 대부분의 유니언 검증에서 기본 모드입니다
3. [판별 유니언](#discriminated-unions) - 판별자에 근거하여 유니언의 한 멤버만 시도합니다

!!! tip

    일반적으로 [판별 유니언](#discriminated-unions)을 사용하는 것이 좋습니다. 유니언의 어떤 멤버에 대해 검증할지 제어할 수 있으므로, 태그 없는 유니언보다 성능이 좋고 예측하기 쉽습니다.

    복잡한 경우에 태그 없는 유니언을 사용한다면, 유니언 멤버에 대한 검증 시도 순서를 보장해야 할 때 `union_mode='left_to_right'`를 사용하는 것이 좋습니다.

    매우 특수한 동작이 필요하다면 [사용자 정의 검증기](validators.md#field-validators)를 사용할 수 있습니다.

## 유니언 모드

### 왼쪽에서 오른쪽 모드

!!! note
    이 모드는 예상치 못한 검증 결과로 이어지는 경우가 많으므로 Pydantic >=2에서는 기본값이 아니며, 대신 `union_mode='smart'`가 기본값입니다.

이 접근 방식에서는 유니언의 각 멤버에 대해 정의된 순서대로 검증을 시도하고, 첫 번째로 성공한 검증을 입력으로 받아들입니다.

모든 멤버에서 검증에 실패하면, 검증 에러에는 유니언의 모든 멤버에서 발생한 에러가 포함됩니다.

이를 사용하려는 유니언 필드에는 [`Field`](fields.md) 매개변수로 `union_mode='left_to_right'`를 설정해야 합니다.

```python {title="Union with left to right mode"}
from pydantic import BaseModel, Field, ValidationError


class User(BaseModel):
    id: str | int = Field(union_mode='left_to_right')


print(User(id=123))
#> id=123
print(User(id='hello'))
#> id='hello'

try:
    User(id=[])
except ValidationError as e:
    print(e)
    """
    2 validation errors for User
    id.str
      Input should be a valid string [type=string_type, input_value=[], input_type=list]
    id.int
      Input should be a valid integer [type=int_type, input_value=[], input_type=list]
    """
```

위 예제를 조금 수정하여 보여 주듯이, 이 경우 멤버의 순서가 매우 중요합니다:

```python {title="Union with left to right - unexpected results"}
from pydantic import BaseModel, Field


class User(BaseModel):
    id: int | str = Field(union_mode='left_to_right')


print(User(id=123))  # (1)
#> id=123
print(User(id='456'))  # (2)
#> id=456
```

1. 예상대로 입력이 `int` 멤버에 대해 검증되며 결과도 예상과 같습니다.
2. 느슨한 모드이므로 숫자 문자열 `'123'`은 유니언의 첫 번째 멤버인 `int`의 입력으로 유효합니다.
   이것이 먼저 시도되므로 `id`가 `str`이 아니라 `int`가 되는 의외의 결과를 얻습니다.

### 스마트 모드

`union_mode='left_to_right'`의 결과가 의외일 수 있으므로, Pydantic >=2에서 유니언 검증의 기본 모드는 `union_mode='smart'`입니다.

이 모드에서 pydantic은 유니언 멤버 중 입력에 가장 잘 일치하는 것을 선택하려고 시도합니다. 정확한 알고리즘은 성능과 정확도를 모두 개선할 수 있도록 Pydantic 마이너 릴리스 사이에 변경될 수 있습니다.

!!! note

    우리는 향후 Pydantic 버전에서 내부 `smart` 매칭 알고리즘을 조정할 권리를 보유합니다. 매우 특정한 매칭 동작에
    의존한다면 `union_mode='left_to_right'`나 [판별 유니언](#discriminated-unions)을 사용하는 것이 좋습니다.

??? info "스마트 모드 알고리즘"

    스마트 모드 알고리즘은 두 가지 지표를 사용하여 입력에 가장 잘 일치하는 것을 결정합니다:

    1. 설정된 유효한 필드의 수(모델, 데이터클래스, 타입이 지정된 딕셔너리와 관련됨)
    2. 일치의 정확도(모든 타입과 관련됨)

    #### 설정된 유효한 필드의 수

    !!! note
        이 지표는 Pydantic v2.8.0에서 도입되었습니다. 이 버전 이전에는 정확도만 사용하여 가장 잘 일치하는 것을 결정했습니다.

    이 지표는 현재 모델, 데이터클래스, 타입이 지정된 딕셔너리에만 관련됩니다.

    설정된 유효한 필드의 수가 많을수록 더 잘 일치하는 것입니다. 중첩 모델에 설정된 필드의 수도 고려됩니다.
    이러한 수는 최상위 유니언까지 올라가며, 그 수가 가장 많은 유니언 멤버가 가장 잘 일치하는 것으로 간주됩니다.

    이 지표가 관련된 데이터 타입의 경우, 이 수를 정확도보다 우선합니다. 다른 모든 타입의 경우 정확도만 사용합니다.

    #### 정확도

    `정확도`에 대해 Pydantic은 유니언 멤버의 일치를 다음 세 그룹 중 하나로 점수를 매깁니다(높은 점수부터 낮은 점수 순서):

    * 정확한 타입 일치. 예를 들어 `float | int` 유니언 검증에 대한 `int` 입력은 `int` 멤버에 대한 정확한 타입 일치입니다
    * [`strict` 모드](strict_mode.md)에서 검증에 성공했을 경우
    * 느슨한 모드에서 검증에 성공했을 경우

    가장 높은 정확도 점수를 낸 유니언 일치가 가장 잘 일치하는 것으로 간주됩니다.

    스마트 모드에서는 입력에 가장 잘 일치하는 것을 선택하기 위해 다음 단계를 거칩니다:

    === "`BaseModel`, `dataclass`, `TypedDict`"

        1. 유니언 멤버를 왼쪽에서 오른쪽으로 시도하며, 성공한 일치는 위에서 설명한 세 가지 정확도 범주 중 하나로 점수를 매기고,
        설정된 유효한 필드의 수도 집계합니다.
        2. 모든 멤버를 평가한 후, "설정된 유효한 필드" 수가 가장 많은 멤버를 반환합니다.
        3. "설정된 유효한 필드" 수가 가장 많은 멤버가 여럿이면 정확도 점수를 동점 처리 기준으로 사용하여, 정확도 점수가 가장 높은 멤버를 반환합니다.
        4. 모든 멤버에서 검증에 실패하면 모든 에러를 반환합니다.

    === "다른 모든 데이터 타입"

        1. 유니언 멤버를 왼쪽에서 오른쪽으로 시도하며, 성공한 일치는 위에서 설명한 세 가지 정확도 범주 중 하나로 점수를 매깁니다.
            * 정확한 타입 일치로 검증에 성공하면 해당 멤버를 즉시 반환하고 이후 멤버는 시도하지 않습니다.
        2. 적어도 하나의 멤버에서 "엄격한" 일치로 검증에 성공했다면, 그러한 "엄격한" 일치 중 가장 왼쪽 것을 반환합니다.
        3. 적어도 하나의 멤버에서 "느슨한" 모드로 검증에 성공했다면, 가장 왼쪽 일치를 반환합니다.
        4. 모든 멤버에서 검증에 실패하면 모든 에러를 반환합니다.

```python
from uuid import UUID

from pydantic import BaseModel


class User(BaseModel):
    id: int | str | UUID
    name: str


user_01 = User(id=123, name='John Doe')
print(user_01)
#> id=123 name='John Doe'
print(user_01.id)
#> 123
user_02 = User(id='1234', name='John Doe')
print(user_02)
#> id='1234' name='John Doe'
print(user_02.id)
#> 1234
user_03_uuid = UUID('cf57432e-809e-4353-adbd-9d5c0d733868')
user_03 = User(id=user_03_uuid, name='John Doe')
print(user_03)
#> id=UUID('cf57432e-809e-4353-adbd-9d5c0d733868') name='John Doe'
print(user_03.id)
#> cf57432e-809e-4353-adbd-9d5c0d733868
print(user_03_uuid.int)
#> 275603287559914445491632874575877060712
```

## 판별 유니언

**판별 유니언은 때때로 "태그된 유니언(Tagged unions)"이라고도 합니다.**

판별자를 사용하여 유니언의 어떤 멤버에 대해 검증할지 구체적으로 선택하면 유니언을 더 효율적으로 검증할 수 있습니다.
이렇게 하면 검증이 더 효율적일 뿐 아니라, 검증에 실패했을 때 에러가 급증하는 것도 피할 수 있습니다.

유니언에 판별자를 추가하면 생성된 JSON 스키마가 [OpenAPI 명세](https://swagger.io/specification/#discriminator-object)의
`discriminator` 어트리뷰트를 구현하게 됩니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#discriminated-unions-with-str-discriminators}

### 문자열 판별자를 사용하는 판별 유니언

여러 모델로 이루어진 유니언의 경우, 유니언의 모든 멤버에 공통된 필드가 있어서 데이터를 어떤 유니언 경우에 대해
검증해야 하는지 구별하는 데 사용할 수 있는 경우가 많습니다.

그 정보를 기반으로 모델을 검증하려면, 하나 또는 여러 개의 리터럴 값을 받는 타입의 공통 필드(아래 예제의 `pet_type`)를
유니언의 각 모델에 설정하면 됩니다. 판별 유니언 타입을 정의할 때는 [`Field()` 함수](fields.md)의 `discriminator`
매개변수를 지정해야 합니다([`Discriminator`](https://docs.pydantic.dev/2.14/api/types/#pydantic.Discriminator) 타입을 사용할 수도 있습니다).

```python
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class Cat(BaseModel):
    pet_type: Literal['cat']
    meows: int


class Dog(BaseModel):
    pet_type: Literal['dog']
    barks: float


class Lizard(BaseModel):
    pet_type: Literal['reptile', 'lizard']
    scales: bool


class Model(BaseModel):
    pet: Cat | Dog | Lizard = Field(discriminator='pet_type')
    n: int


print(Model(pet={'pet_type': 'dog', 'barks': 3.14}, n=1))
#> pet=Dog(pet_type='dog', barks=3.14) n=1
try:
    Model(pet={'pet_type': 'dog'}, n=1)
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    pet.dog.barks
      Field required [type=missing, input_value={'pet_type': 'dog'}, input_type=dict]
    """
```

!!! version "버전 v2.13에서 추가"
    [`Literal`](../../python/library/typing.md#typing.Literal) 타입 대신 [`Literal`](../../python/library/typing.md#typing.Literal) 루트 타입을 가진 [루트 모델](models.md#rootmodel-and-custom-root-types)을 사용할 수 있습니다.


### 콜러블 `Discriminator`를 사용하는 판별 유니언

??? api "API 문서"
    [`pydantic.types.Discriminator`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Discriminator)<br>

여러 모델로 이루어진 유니언의 경우, 모든 모델에서 판별자로 사용할 수 있는 단일한 공통 필드가
없을 때가 있습니다.
이때가 콜러블 `Discriminator`를 사용하기에 완벽한 경우입니다.

!!! tip
    콜러블 판별자를 설계할 때는 `dict`와 모델 타입의 입력을 모두 고려해야 할 수 있다는 점을 기억하세요.
    이 패턴은 다양한 형태의 입력을 예상해야 하는 `mode='before'` 검증기의 패턴과
    비슷합니다.

    그런데 잠깐! `dict` 타입만 전달할 예정인데 왜 모델을 고려해야 할까요?
    Pydantic은 직렬화에도 콜러블 판별자를 사용하며, 이때 콜러블의 입력은 모델 인스턴스일
    가능성이 매우 높습니다.

    다음 예제에서 콜러블 판별자가 `dict`와 모델 입력을 모두 처리하도록 설계된 것을 볼 수 있습니다.
    이 관행을 따르지 않으면, 가장 좋은 경우 직렬화 중에 경고가 발생하고,
    최악의 경우 검증 중에 런타임 에러가 발생할 가능성이 높습니다.

```python {lint="skip"}
from typing import Annotated, Any, Literal

from pydantic import BaseModel, Discriminator, Tag


class Pie(BaseModel):
    time_to_cook: int
    num_ingredients: int


class ApplePie(Pie):
    fruit: Literal['apple'] = 'apple'


class PumpkinPie(Pie):
    filling: Literal['pumpkin'] = 'pumpkin'


def get_discriminator_value(v: Any) -> str | None:
    if isinstance(v, dict):
        return v.get('fruit', v.get('filling'))
    return getattr(v, 'fruit', getattr(v, 'filling', None))


class ThanksgivingDinner(BaseModel):
    dessert: Annotated[
        Annotated[ApplePie, Tag('apple')] | Annotated[PumpkinPie, Tag('pumpkin')],
        Discriminator(get_discriminator_value),
    ]


apple_variation = ThanksgivingDinner.model_validate(
    {'dessert': {'fruit': 'apple', 'time_to_cook': 60, 'num_ingredients': 8}}
)
print(repr(apple_variation))
"""
ThanksgivingDinner(dessert=ApplePie(time_to_cook=60, num_ingredients=8, fruit='apple'))
"""

pumpkin_variation = ThanksgivingDinner.model_validate(
    {
        'dessert': {
            'filling': 'pumpkin',
            'time_to_cook': 40,
            'num_ingredients': 6,
        }
    }
)
print(repr(pumpkin_variation))
"""
ThanksgivingDinner(dessert=PumpkinPie(time_to_cook=40, num_ingredients=6, filling='pumpkin'))
"""
```

`Discriminator`는 모델과 기본 타입이 조합된 유니언 타입을 검증하는 데에도 사용할 수 있습니다.

예를 들면 다음과 같습니다:

```python {lint="skip"}
from typing import Annotated, Any

from pydantic import BaseModel, Discriminator, Tag, ValidationError


def model_x_discriminator(v: Any) -> str | None:
    if isinstance(v, int):
        return 'int'
    if isinstance(v, (dict, BaseModel)):
        return 'model'
    else:
        # return None if the discriminator value isn't found
        return None


class SpecialValue(BaseModel):
    value: int


class DiscriminatedModel(BaseModel):
    value: Annotated[
        Annotated[int, Tag('int')] | Annotated['SpecialValue', Tag('model')],
        Discriminator(model_x_discriminator),
    ]


model_data = {'value': {'value': 1}}
m = DiscriminatedModel.model_validate(model_data)
print(m)
#> value=SpecialValue(value=1)

int_data = {'value': 123}
m = DiscriminatedModel.model_validate(int_data)
print(m)
#> value=123

try:
    DiscriminatedModel.model_validate({'value': 'not an int or a model'})
except ValidationError as e:
    print(e)  # (1)!
    """
    1 validation error for DiscriminatedModel
    value
      Unable to extract tag using discriminator model_x_discriminator() [type=union_tag_not_found, input_value='not an int or a model', input_type=str]
    """
```

1. 판별자 값을 찾지 못하면 콜러블 판별자 함수가 `None`을 반환한다는 점에 주목하세요.
   `None`이 반환되면 이 `union_tag_not_found` 에러가 발생합니다.

!!! note
    [어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하면 유니언과 `discriminator` 정보를
    함께 묶기에 편리할 수 있습니다. 자세한 내용은 다음 예제를 참조하세요.

    필드에 판별자를 설정하는 방법은 몇 가지가 있으며, 구문이 조금씩 다릅니다.

    `str` 판별자의 경우:

    ```python {lint="skip" test="skip"}
    some_field: ... | ... = Field(discriminator='my_discriminator')
    some_field: Annotated[... | ..., Field(discriminator='my_discriminator')]
    ```

    콜러블 `Discriminator`의 경우:

    ```python {lint="skip" test="skip"}
    some_field: ... | ... = Field(discriminator=Discriminator(...))
    some_field: Annotated[... | ..., Discriminator(...)]
    some_field: Annotated[... | ..., Field(discriminator=Discriminator(...))]
    ```

### 중첩 판별 유니언

필드에는 하나의 판별자만 설정할 수 있지만, 때로는 여러 판별자를 조합하고 싶을 수 있습니다.
중첩된 `Annotated` 타입을 만들어 이를 수행할 수 있습니다. 예를 들면 다음과 같습니다:

```python
from typing import Annotated, Literal

from pydantic import BaseModel, Field, ValidationError


class BlackCat(BaseModel):
    pet_type: Literal['cat']
    color: Literal['black']
    black_name: str


class WhiteCat(BaseModel):
    pet_type: Literal['cat']
    color: Literal['white']
    white_name: str


Cat = Annotated[BlackCat | WhiteCat, Field(discriminator='color')]


class Dog(BaseModel):
    pet_type: Literal['dog']
    name: str


Pet = Annotated[Cat | Dog, Field(discriminator='pet_type')]


class Model(BaseModel):
    pet: Pet
    n: int


m = Model(pet={'pet_type': 'cat', 'color': 'black', 'black_name': 'felix'}, n=1)
print(m)
#> pet=BlackCat(pet_type='cat', color='black', black_name='felix') n=1
try:
    Model(pet={'pet_type': 'cat', 'color': 'red'}, n='1')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    pet.cat
      Input tag 'red' found using 'color' does not match any of the expected tags: 'black', 'white' [type=union_tag_invalid, input_value={'pet_type': 'cat', 'color': 'red'}, input_type=dict]
    """
try:
    Model(pet={'pet_type': 'cat', 'color': 'black'}, n='1')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    pet.cat.black.black_name
      Field required [type=missing, input_value={'pet_type': 'cat', 'color': 'black'}, input_type=dict]
    """
```

!!! tip
    유니언에 대해, 그리고 오직 유니언에 대해서만 데이터를 검증하고 싶다면, 표준 `BaseModel`을 상속하는 대신 pydantic의 [`TypeAdapter`](type_adapter.md) 구성 요소를 사용할 수 있습니다.

    이전 예제의 맥락에서는 다음과 같습니다:

    ```python {lint="skip" test="skip"}
    type_adapter = TypeAdapter(Pet)

    pet = type_adapter.validate_python(
        {'pet_type': 'cat', 'color': 'black', 'black_name': 'felix'}
    )
    print(repr(pet))
    #> BlackCat(pet_type='cat', color='black', black_name='felix')
    ```

## 유니언 검증 에러

유니언 검증에 실패하면 유니언의 각 경우에 대한 검증 에러가 생성되므로 에러 메시지가 상당히
장황할 수 있습니다.
이는 재귀의 각 수준에서 이유가 생성될 수 있는 재귀 모델을 다룰 때 특히
두드러집니다.
판별 유니언은 일치하는 판별자 값을 가진 경우에 대해서만 검증 에러가 생성되므로,
이 경우 에러 메시지를 단순화하는 데 도움이 됩니다.

유니언 실패를 이해한다는 것은 어떤 멤버가 일치*했어야* 하는지 알아내는 것을 의미합니다.
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)에는 각 멤버의 에러와 거부된 값이 포함됩니다.
배포된 서비스에서 실패가 발생하면 [Logfire가 이러한 세부 정보를 주변 트레이스와 함께
보관](../errors/troubleshooting.md)하므로, 사후에 비교할 수 있습니다.

아래 예제에서 보듯이, `Discriminator` 생성자에 매개변수로 전달하여 `Discriminator`의 에러 타입, 메시지,
컨텍스트를 사용자 정의할 수도 있습니다.

```python {lint="skip"}
from typing import Annotated

from pydantic import BaseModel, Discriminator, Tag, ValidationError


# Errors are quite verbose with a normal union:
class Model(BaseModel):
    x: 'str | Model'


try:
    Model.model_validate({'x': {'x': {'x': 1}}})
except ValidationError as e:
    print(e)
    """
    4 validation errors for Model
    x.str
      Input should be a valid string [type=string_type, input_value={'x': {'x': 1}}, input_type=dict]
    x.Model.x.str
      Input should be a valid string [type=string_type, input_value={'x': 1}, input_type=dict]
    x.Model.x.Model.x.str
      Input should be a valid string [type=string_type, input_value=1, input_type=int]
    x.Model.x.Model.x.Model
      Input should be a valid dictionary or instance of Model [type=model_type, input_value=1, input_type=int]
    """

try:
    Model.model_validate({'x': {'x': {'x': {}}}})
except ValidationError as e:
    print(e)
    """
    4 validation errors for Model
    x.str
      Input should be a valid string [type=string_type, input_value={'x': {'x': {}}}, input_type=dict]
    x.Model.x.str
      Input should be a valid string [type=string_type, input_value={'x': {}}, input_type=dict]
    x.Model.x.Model.x.str
      Input should be a valid string [type=string_type, input_value={}, input_type=dict]
    x.Model.x.Model.x.Model.x
      Field required [type=missing, input_value={}, input_type=dict]
    """


# Errors are much simpler with a discriminated union:
def model_x_discriminator(v):
    if isinstance(v, str):
        return 'str'
    if isinstance(v, (dict, BaseModel)):
        return 'model'


class DiscriminatedModel(BaseModel):
    x: Annotated[
        Annotated[str, Tag('str')] | Annotated['DiscriminatedModel', Tag('model')],
        Discriminator(
            model_x_discriminator,
            custom_error_type='invalid_union_member',  # (1)!
            custom_error_message='Invalid union member',  # (2)!
            custom_error_context={'discriminator': 'str_or_model'},  # (3)!
        ),
    ]


try:
    DiscriminatedModel.model_validate({'x': {'x': {'x': 1}}})
except ValidationError as e:
    print(e)
    """
    1 validation error for DiscriminatedModel
    x.model.x.model.x
      Invalid union member [type=invalid_union_member, input_value=1, input_type=int]
    """

try:
    DiscriminatedModel.model_validate({'x': {'x': {'x': {}}}})
except ValidationError as e:
    print(e)
    """
    1 validation error for DiscriminatedModel
    x.model.x.model.x.model.x
      Field required [type=missing, input_value={}, input_type=dict]
    """

# The data is still handled properly when valid:
data = {'x': {'x': {'x': 'a'}}}
m = DiscriminatedModel.model_validate(data)
print(m.model_dump())
#> {'x': {'x': {'x': 'a'}}}
```

1. `custom_error_type`은 검증에 실패했을 때 발생하는 `ValidationError`의 `type` 어트리뷰트입니다.
2. `custom_error_message`는 검증에 실패했을 때 발생하는 `ValidationError`의 `msg` 어트리뷰트입니다.
3. `custom_error_context`는 검증에 실패했을 때 발생하는 `ValidationError`의 `ctx` 어트리뷰트입니다.

각 경우에 [`Tag`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Tag)로 레이블을 붙여 에러 메시지를 단순화할 수도 있습니다.
이는 이 예제와 같이 복잡한 타입이 있을 때 특히 유용합니다:

```python {lint="skip"}
from typing import Annotated

from pydantic import AfterValidator, Tag, TypeAdapter, ValidationError

DoubledList = Annotated[list[int], AfterValidator(lambda x: x * 2)]
StringsMap = dict[str, str]


# Not using any `Tag`s for each union case, the errors are not so nice to look at
adapter = TypeAdapter(DoubledList | StringsMap)

try:
    adapter.validate_python(['a'])
except ValidationError as exc_info:
    print(exc_info)
    """
    2 validation errors for union[function-after[<lambda>(), list[int]],dict[str,str]]
    function-after[<lambda>(), list[int]].0
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    dict[str,str]
      Input should be a valid dictionary [type=dict_type, input_value=['a'], input_type=list]
    """

tag_adapter = TypeAdapter(
    Annotated[DoubledList, Tag('DoubledList')] | Annotated[StringsMap, Tag('StringsMap')]
)

try:
    tag_adapter.validate_python(['a'])
except ValidationError as exc_info:
    print(exc_info)
    """
    2 validation errors for union[DoubledList,StringsMap]
    DoubledList.0
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    StringsMap
      Input should be a valid dictionary [type=dict_type, input_value=['a'], input_type=list]
    """
```
