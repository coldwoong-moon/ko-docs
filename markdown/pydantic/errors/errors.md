<!-- 원문: https://docs.pydantic.dev/2.14/errors/errors/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->


Pydantic은 검증하는 데이터에서 에러를 발견할 때마다 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 발생시킵니다.

!!! note
    검증 코드는 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 직접 발생시키지 말고,
    [`ValueError`](../../python/builtins/exceptions.md#ValueError)나 [`AssertionError`](../../python/builtins/exceptions.md#AssertionError) (또는 그 서브클래스)를 발생시켜야 합니다. 이는 포착되어
    최종 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 채우는 데 사용됩니다.

    자세한 내용은 검증기 문서의 [전용 섹션](../concepts/validators.md#raising-validation-errors)을
    참조하세요.

해당 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)에는 모든 에러와 에러가 발생한 방식에 대한 정보가 포함됩니다.

이러한 에러에는 여러 가지 방법으로 접근할 수 있습니다:

| 메서드                                                       | 설명                                                                                           |
|--------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| [`errors()`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError.errors)           | 입력 데이터에서 발견된 [`ErrorDetails`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails) 에러의 리스트를 반환합니다. |
| [`error_count()`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError.error_count) | 에러의 수를 반환합니다.                                                                        |
| [`json()`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError.json)               | 에러 리스트의 JSON 표현을 반환합니다.                                                          |
| `str(e)`                                                     | 사람이 읽을 수 있는 에러 표현을 반환합니다.                                                    |

[`ErrorDetails`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails) 객체는 딕셔너리입니다. 다음을 포함합니다:

| 속성                                        | 설명                                                                           |
|---------------------------------------------|--------------------------------------------------------------------------------|
| [`ctx`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.ctx)     | 에러 메시지를 렌더링하는 데 필요한 값을 담은 선택적 객체.                      |
| [`input`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.input) | 검증을 위해 제공된 입력.                                                       |
| [`loc`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.loc)     | 리스트로 나타낸 에러의 위치.                                                   |
| [`msg`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.msg)     | 사람이 읽을 수 있는 에러 설명.                                                 |
| [`type`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.type)   | 컴퓨터가 읽을 수 있는 에러 타입 식별자.                                        |
| [`url`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.url)     | 에러에 대한 정보를 제공하는 문서 URL.                                          |

[`loc`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ErrorDetails.loc) 리스트의 첫 번째 항목은 에러가 발생한 필드이며, 필드가
[하위 모델](../concepts/models.md#nested-models)인 경우 에러의 중첩된 위치를 나타내는 후속 항목이 있습니다.

실행 중인 서비스 전반에 걸친 검증의 경우, 각 호출을 `try`/`except`로 감싸지 않아도 [Logfire](troubleshooting.md)가
이와 같은 구조화된 에러 리스트와 주변 트레이스 컨텍스트를 기록합니다.

다음은 이를 보여 주는 예입니다:

```python
from pydantic import BaseModel, Field, ValidationError, field_validator


class Location(BaseModel):
    lat: float = 0.1
    lng: float = 10.1


class Model(BaseModel):
    is_required: float
    gt_int: int = Field(gt=42)
    list_of_ints: list[int]
    a_float: float
    recursive_model: Location

    @field_validator('a_float', mode='after')
    @classmethod
    def validate_float(cls, value: float) -> float:
        if value > 2.0:
            raise ValueError('Invalid float value')
        return value


data = {
    'list_of_ints': ['1', 2, 'bad'],
    'a_float': 3.0,
    'recursive_model': {'lat': 4.2, 'lng': 'New York'},
    'gt_int': 21,
}

try:
    Model(**data)
except ValidationError as e:
    print(e)
    """
    5 validation errors for Model
    is_required
      Field required [type=missing, input_value={'list_of_ints': ['1', 2,...ew York'}, 'gt_int': 21}, input_type=dict]
    gt_int
      Input should be greater than 42 [type=greater_than, input_value=21, input_type=int]
    list_of_ints.2
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='bad', input_type=str]
    a_float
      Value error, Invalid float value [type=value_error, input_value=3.0, input_type=float]
    recursive_model.lng
      Input should be a valid number, unable to parse string as a number [type=float_parsing, input_value='New York', input_type=str]
    """

try:
    Model(**data)
except ValidationError as e:
    print(e.errors())
    """
    [
        {
            'type': 'missing',
            'loc': ('is_required',),
            'msg': 'Field required',
            'input': {
                'list_of_ints': ['1', 2, 'bad'],
                'a_float': 3.0,
                'recursive_model': {'lat': 4.2, 'lng': 'New York'},
                'gt_int': 21,
            },
            'url': 'https://errors.pydantic.dev/2/v/missing',
        },
        {
            'type': 'greater_than',
            'loc': ('gt_int',),
            'msg': 'Input should be greater than 42',
            'input': 21,
            'ctx': {'gt': 42},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        },
        {
            'type': 'int_parsing',
            'loc': ('list_of_ints', 2),
            'msg': 'Input should be a valid integer, unable to parse string as an integer',
            'input': 'bad',
            'url': 'https://errors.pydantic.dev/2/v/int_parsing',
        },
        {
            'type': 'value_error',
            'loc': ('a_float',),
            'msg': 'Value error, Invalid float value',
            'input': 3.0,
            'ctx': {'error': ValueError('Invalid float value')},
            'url': 'https://errors.pydantic.dev/2/v/value_error',
        },
        {
            'type': 'float_parsing',
            'loc': ('recursive_model', 'lng'),
            'msg': 'Input should be a valid number, unable to parse string as a number',
            'input': 'New York',
            'url': 'https://errors.pydantic.dev/2/v/float_parsing',
        },
    ]
    """
```

## 에러 메시지

Pydantic은 검증 에러와 사용 에러에 대해 유용한 기본 에러 메시지를 제공하려고 하며, 이는 다음에서 찾을 수 있습니다:

* [검증 에러](validation_errors.md): 데이터 검증 중에 발생하는 에러.
* [사용 에러](usage_errors.md): Pydantic을 사용할 때 발생하는 에러.

### 에러 메시지 사용자 정의하기

사용자 정의 에러 핸들러를 만들어 에러 메시지를 사용자 정의할 수 있습니다.

```python
from pydantic_core import ErrorDetails

from pydantic import BaseModel, HttpUrl, ValidationError

CUSTOM_MESSAGES = {
    'int_parsing': 'This is not an integer! 🤦',
    'url_scheme': 'Hey, use the right URL scheme! I wanted {expected_schemes}.',
}


def convert_errors(
    e: ValidationError, custom_messages: dict[str, str]
) -> list[ErrorDetails]:
    new_errors: list[ErrorDetails] = []
    for error in e.errors():
        custom_message = custom_messages.get(error['type'])
        if custom_message:
            ctx = error.get('ctx')
            error['msg'] = (
                custom_message.format(**ctx) if ctx else custom_message
            )
        new_errors.append(error)
    return new_errors


class Model(BaseModel):
    a: int
    b: HttpUrl


try:
    Model(a='wrong', b='ftp://example.com')
except ValidationError as e:
    errors = convert_errors(e, CUSTOM_MESSAGES)
    print(errors)
    """
    [
        {
            'type': 'int_parsing',
            'loc': ('a',),
            'msg': 'This is not an integer! 🤦',
            'input': 'wrong',
            'url': 'https://errors.pydantic.dev/2/v/int_parsing',
        },
        {
            'type': 'url_scheme',
            'loc': ('b',),
            'msg': "Hey, use the right URL scheme! I wanted 'http' or 'https'.",
            'input': 'ftp://example.com',
            'ctx': {'expected_schemes': "'http' or 'https'"},
            'url': 'https://errors.pydantic.dev/2/v/url_scheme',
        },
    ]
    """
```

흔한 사용 사례는 에러 메시지를 번역하는 것입니다. 예를 들어 위의 예제에서
`CUSTOM_MESSAGES` 딕셔너리를 번역 딕셔너리로 바꾸어 에러 메시지를
번역할 수 있습니다.

또 다른 예는 에러의 `'loc'` 값이 표현되는 방식을 사용자 정의하는 것입니다.

```python
from typing import Any

from pydantic import BaseModel, ValidationError


def loc_to_dot_sep(loc: tuple[str | int, ...]) -> str:
    path = ''
    for i, x in enumerate(loc):
        if isinstance(x, str):
            if i > 0:
                path += '.'
            path += x
        elif isinstance(x, int):
            path += f'[{x}]'
        else:
            raise TypeError('Unexpected type')
    return path


def convert_errors(e: ValidationError) -> list[dict[str, Any]]:
    new_errors: list[dict[str, Any]] = e.errors()
    for error in new_errors:
        error['loc'] = loc_to_dot_sep(error['loc'])
    return new_errors


class TestNestedModel(BaseModel):
    key: str
    value: str


class TestModel(BaseModel):
    items: list[TestNestedModel]


data = {'items': [{'key': 'foo', 'value': 'bar'}, {'key': 'baz'}]}

try:
    TestModel.model_validate(data)
except ValidationError as e:
    print(e.errors())  # (1)!
    """
    [
        {
            'type': 'missing',
            'loc': ('items', 1, 'value'),
            'msg': 'Field required',
            'input': {'key': 'baz'},
            'url': 'https://errors.pydantic.dev/2/v/missing',
        }
    ]
    """
    pretty_errors = convert_errors(e)
    print(pretty_errors)  # (2)!
    """
    [
        {
            'type': 'missing',
            'loc': 'items[1].value',
            'msg': 'Field required',
            'input': {'key': 'baz'},
            'url': 'https://errors.pydantic.dev/2/v/missing',
        }
    ]
    """
```

1. 기본적으로 `e.errors()`는 튜플 형태의 `loc` 값을 가진 에러 리스트를 생성합니다.
2. 사용자 정의 `loc_to_dot_sep` 함수로 `loc` 표현의 형태를 수정했습니다.
