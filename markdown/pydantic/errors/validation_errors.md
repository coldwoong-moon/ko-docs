<!-- 원문: https://docs.pydantic.dev/2.14/errors/validation_errors/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 유용한 검증 에러를 제공하려고 합니다. 아래는 사용자가 pydantic으로 작업할 때 접할 수 있는
흔한 검증 에러에 대한 세부 정보와 이를 해결하는 방법에 대한 몇 가지 제안입니다.

아래 항목들은 각 에러 타입의 의미를 설명합니다. 운영 중인 서비스에서 에러가 발생했을 때 거부된 값과 주변 트레이스를
보려면, [Logfire](troubleshooting.md)로 실패한 검증을 구조화된 에러와 함께 기록할 수 있습니다. 설정과
민감한 데이터에 대한 고려 사항은 [검증 에러 문제 해결하기](troubleshooting.md)를
참조하세요.

## `arguments_type`

이 에러는 검증 중에 함수의 인자로 전달될 객체가 `tuple`, `list`, `dict`가 아닐 때 발생합니다:

```python
from pydantic import TypeAdapter, ValidationError


def func(x: int) -> None: ...


ta = TypeAdapter(func)

try:
    ta.validate_python('invalid')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'arguments_type'
```

## `assertion_error`

이 에러는 검증 중에 실패하는 `assert` 문을 만났을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError, field_validator


class Model(BaseModel):
    x: int

    @field_validator('x')
    @classmethod
    def force_x_positive(cls, v):
        assert v > 0
        return v


try:
    Model(x=-1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'assertion_error'
```

## `bool_parsing`

이 에러는 입력 값이 불리언으로 강제 변환하기에 유효하지 않은 문자열일 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: bool


Model(x='true')  # OK

try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bool_parsing'
```

## `bool_type`

이 에러는 입력 값의 타입이 `bool` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: bool


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bool_type'
```

이 에러는 엄격 필드에서 입력 값이 `bool`의 인스턴스가 아닐 때도 발생합니다.

## `bytes_invalid_encoding`

이 에러는 `bytes` 값이 설정된 인코딩에서 유효하지 않을 때 발생합니다.
다음 예제에서 `'a'`는 유효하지 않은 16진수입니다(자릿수가 홀수).

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: bytes
    model_config = {'val_json_bytes': 'hex'}


try:
    Model(x='a')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bytes_invalid_encoding'
```

## `bytes_too_long`

이 에러는 `bytes` 값의 길이가 필드의 `max_length` 제약 조건보다 클 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: bytes = Field(max_length=3)


try:
    Model(x=b'test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bytes_too_long'
```

## `bytes_too_short`

이 에러는 `bytes` 값의 길이가 필드의 `min_length` 제약 조건보다 작을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: bytes = Field(min_length=3)


try:
    Model(x=b't')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bytes_too_short'
```

## `bytes_type`

이 에러는 입력 값의 타입이 `bytes` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: bytes


try:
    Model(x=123)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'bytes_type'
```

이 에러는 엄격 필드에서 입력 값이 `bytes`의 인스턴스가 아닐 때도 발생합니다.

## `callable_type`

이 에러는 입력 값이 콜러블로 유효하지 않을 때 발생합니다:

```python
from collections.abc import Callable
from typing import Any

from pydantic import BaseModel, ImportString, ValidationError


class Model(BaseModel):
    x: ImportString[Callable[[Any], Any]]


Model(x='math:cos')  # OK

try:
    Model(x='os.path')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'callable_type'
```

## `complex_str_parsing`

이 에러는 입력 값이 문자열이지만 Python의 [규칙](https://docs.python.org/3/library/functions.html#complex)을 따르지 않아
복소수로 구문 분석할 수 없을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    num: complex


try:
    # Complex numbers in json are expected to be valid complex strings.
    # This value `abc` is not a valid complex string.
    Model.model_validate_json('{"num": "abc"}')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'complex_str_parsing'
```

## `complex_type`

이 에러는 입력 값을 복소수로 해석할 수 없을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    num: complex


try:
    Model(num='not a complex number')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'complex_type'
```

## `counter_type`

이 에러는 입력 값의 타입이 [`Counter`](../../python/library/collections.md#collections.Counter) 필드에 유효하지 않을 때 발생합니다:

```python
from collections import Counter

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: Counter[str]


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'counter_type'
```

## `dataclass_exact_type`

이 에러는 `strict=True`로 데이터클래스를 검증할 때 입력이 해당 데이터클래스의 인스턴스가 아니면 발생합니다:

```python
import pydantic.dataclasses
from pydantic import TypeAdapter, ValidationError


@pydantic.dataclasses.dataclass
class MyDataclass:
    x: str


adapter = TypeAdapter(MyDataclass)

print(adapter.validate_python(MyDataclass(x='test'), strict=True))
#> MyDataclass(x='test')
print(adapter.validate_python({'x': 'test'}))
#> MyDataclass(x='test')

try:
    adapter.validate_python({'x': 'test'}, strict=True)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'dataclass_exact_type'
```

## `dataclass_type`

이 에러는 입력 값이 `dataclass` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import ValidationError, dataclasses


@dataclasses.dataclass
class Inner:
    x: int


@dataclasses.dataclass
class Outer:
    y: Inner


Outer(y=Inner(x=1))  # OK

try:
    Outer(y=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'dataclass_type'
```

## `date_from_datetime_inexact`

이 에러는 `date` 필드에 제공된 입력 `datetime` 값의 시간 구성 요소가 0이 아닐 때 발생합니다.
타임스탬프를 `date` 타입의 필드로 구문 분석하려면 시간 구성 요소가 모두 0이어야 합니다:

```python
from datetime import date, datetime

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: date


Model(x='2023-01-01')  # OK
Model(x=datetime(2023, 1, 1))  # OK

try:
    Model(x=datetime(2023, 1, 1, 12))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_from_datetime_inexact'
```

## `date_from_datetime_parsing`

이 에러는 입력 값이 `date` 필드로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
from datetime import date

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: date


try:
    Model(x='XX1494012000')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_from_datetime_parsing'
```

## `date_future`

이 에러는 `FutureDate` 필드에 제공된 입력 값이 미래가 아닐 때 발생합니다:

```python
from datetime import date

from pydantic import BaseModel, FutureDate, ValidationError


class Model(BaseModel):
    x: FutureDate


try:
    Model(x=date(2000, 1, 1))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_future'
```

## `date_parsing`

이 에러는 JSON을 검증할 때 입력 값이 `date` 필드로 구문 분석할 수 없는 문자열이면 발생합니다:

```python
import json
from datetime import date

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: date = Field(strict=True)


try:
    Model.model_validate_json(json.dumps({'x': '1'}))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_parsing'
```

## `date_past`

이 에러는 `PastDate` 필드에 제공된 값이 과거가 아닐 때 발생합니다:

```python
from datetime import date, timedelta

from pydantic import BaseModel, PastDate, ValidationError


class Model(BaseModel):
    x: PastDate


try:
    Model(x=date.today() + timedelta(1))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_past'
```

## `date_type`

이 에러는 입력 값의 타입이 `date` 필드에 유효하지 않을 때 발생합니다:

```python
from datetime import date

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: date


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'date_type'
```

이 에러는 엄격 필드에서 입력 값이 `date`의 인스턴스가 아닐 때도 발생합니다.

## `datetime_from_date_parsing`

이 에러는 입력 값이 `datetime` 필드로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
from datetime import datetime

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: datetime


try:
    # there is no 13th month
    Model(x='2023-13-01')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_from_date_parsing'
```

## `datetime_future`

이 에러는 `FutureDatetime` 필드에 제공된 값이 미래가 아닐 때 발생합니다:

```python
from datetime import datetime

from pydantic import BaseModel, FutureDatetime, ValidationError


class Model(BaseModel):
    x: FutureDatetime


try:
    Model(x=datetime(2000, 1, 1))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_future'
```

## `datetime_object_invalid`

이 에러는 `datetime` 객체의 무언가가 유효하지 않을 때 발생합니다:

```python
from datetime import datetime, tzinfo

from pydantic import AwareDatetime, BaseModel, ValidationError


class CustomTz(tzinfo):
    # utcoffset is not implemented!

    def tzname(self, _dt):
        return 'CustomTZ'


class Model(BaseModel):
    x: AwareDatetime


try:
    Model(x=datetime(2023, 1, 1, tzinfo=CustomTz()))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_object_invalid'
```

## `datetime_parsing`

이 에러는 값이 `datetime` 필드로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
import json
from datetime import datetime

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: datetime = Field(strict=True)


try:
    Model.model_validate_json(json.dumps({'x': 'not a datetime'}))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_parsing'
```

## `datetime_past`

이 에러는 `PastDatetime` 필드에 제공된 값이 과거가 아닐 때 발생합니다:

```python
from datetime import datetime, timedelta

from pydantic import BaseModel, PastDatetime, ValidationError


class Model(BaseModel):
    x: PastDatetime


try:
    Model(x=datetime.now() + timedelta(100))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_past'
```

## `datetime_type`

이 에러는 입력 값의 타입이 `datetime` 필드에 유효하지 않을 때 발생합니다:

```python
from datetime import datetime

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: datetime


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'datetime_type'
```

이 에러는 엄격 필드에서 입력 값이 `datetime`의 인스턴스가 아닐 때도 발생합니다.

## `decimal_max_digits`

이 에러는 `Decimal`에 제공된 값의 자릿수가 너무 많을 때 발생합니다:

```python
from decimal import Decimal

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: Decimal = Field(max_digits=3)


try:
    Model(x='42.1234')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'decimal_max_digits'
```

## `decimal_max_places`

이 에러는 `Decimal`에 제공된 값의 소수점 이하 자릿수가 너무 많을 때 발생합니다:

```python
from decimal import Decimal

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: Decimal = Field(decimal_places=3)


try:
    Model(x='42.1234')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'decimal_max_places'
```

## `decimal_parsing`

이 에러는 `Decimal`에 제공된 값을 십진수로 구문 분석할 수 없을 때 발생합니다:

```python
from decimal import Decimal

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: Decimal = Field(decimal_places=3)


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'decimal_parsing'
```

## `decimal_type`

이 에러는 `Decimal`에 제공된 값의 타입이 잘못되었을 때 발생합니다:

```python
from decimal import Decimal

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: Decimal = Field(decimal_places=3)


try:
    Model(x=[1, 2, 3])
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'decimal_type'
```

이 에러는 엄격 필드에서 입력 값이 `Decimal`의 인스턴스가 아닐 때도 발생합니다.

## `decimal_whole_digits`

이 에러는 `Decimal`에 제공된 값의 소수점 앞 자릿수가 `max_digits` - `decimal_places`보다 많을 때 발생합니다(둘 다 지정된 경우에 한함):

```python
from decimal import Decimal

from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: Decimal = Field(max_digits=6, decimal_places=3)


try:
    Model(x='12345.6')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'decimal_whole_digits'
```

## `default_factory_not_called`

이 에러는 이전 필드에서 검증이 실패하여
[검증된 데이터를 받는 기본값 팩토리](../concepts/fields.md#default-factory-validated-data)를 호출할 수 없을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    a: int = Field(gt=10)
    b: int = Field(default_factory=lambda data: data['a'])


try:
    Model(a=1)
except ValidationError as exc:
    print(exc)
    """
    2 validation errors for Model
    a
      Input should be greater than 10 [type=greater_than, input_value=1, input_type=int]
    b
      The default factory uses validated data, but at least one validation error occurred [type=default_factory_not_called]
    """
    print(repr(exc.errors()[1]['type']))
    #> 'default_factory_not_called'
```

## `deque_type`

이 에러는 입력 값의 타입이 [`deque`](../../python/library/collections.md#collections.deque) 필드에 유효하지 않을 때 발생합니다:

```python
from collections import deque

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: deque[int]


try:
    Model(x=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'deque_type'
```

## `dict_type`

이 에러는 `dict` 필드에 대한 입력 값의 타입이 `dict`가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: dict


try:
    Model(x=['1', '2'])
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'dict_type'
```

## `ellipsis_error`

이 에러는 입력이 [`Ellipsis`](../../python/builtins/constants.md#Ellipsis) 리터럴이 아닐 때 발생합니다:

```python
from types import EllipsisType

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    e: EllipsisType


try:
    Model(e=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'ellipsis_error'
```

## `enum`

이 에러는 입력 값이 `enum` 필드 멤버에 존재하지 않을 때 발생합니다:

```python
from enum import Enum

from pydantic import BaseModel, ValidationError


class MyEnum(str, Enum):
    option = 'option'


class Model(BaseModel):
    x: MyEnum


try:
    Model(x='other_option')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'enum'
```

## `extra_forbidden`

이 에러는 입력 값에 추가 필드가 있지만 `model_config['extra'] == 'forbid'`일 때 발생합니다:

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class Model(BaseModel):
    x: str

    model_config = ConfigDict(extra='forbid')


try:
    Model(x='test', y='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'extra_forbidden'
```

`extra` 설정에 대한 자세한 내용은 [추가 어트리뷰트](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.extra) 섹션에서 읽을 수 있습니다.

## `finite_number`

이 에러는 검증 중에 값이 무한대이거나 너무 커서 64비트 부동 소수점 숫자로 나타낼 수 없을 때
발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


try:
    Model(x=2.2250738585072011e308)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'finite_number'
```

## `float_parsing`

이 에러는 값이 `float`로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: float


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'float_parsing'
```

## `float_type`

이 에러는 입력 값의 타입이 `float` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: float


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'float_type'
```

## `fraction_parsing`

이 에러는 입력에 제공된 값을 분수로 구문 분석할 수 없을 때 발생합니다:

```python
from fractions import Fraction

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: Fraction


try:
    Model(x='invalid')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'fraction_parsing'
```

## `fraction_type`

이 에러는 [`Fraction`](../../python/library/fractions.md#fractions.Fraction)에 제공된 값의 타입이 잘못되었을 때 발생합니다:

```python
from fractions import Fraction

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: Fraction


try:
    Model.model_validate_json('{"x": [1, 2]}')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'fraction_type'
```

## `frozen_dict_type`

이 에러는 입력 값의 타입이 `frozendict` 필드에 유효하지 않을 때 발생합니다:

```python {requires="3.15" lint="skip"}
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: frozendict


try:
    model = Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_dict_type'
```

## `frozen_field`

이 에러는 `frozen=True`인 필드에 값을 대입하거나 그러한 필드를 삭제하려고 할 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: str = Field('test', frozen=True)


model = Model()

try:
    model.x = 'test1'
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_field'

try:
    del model.x
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_field'
```

## `frozen_instance`

이 에러는 [설정](../concepts/config.md)에 `frozen`이 설정되어 있는데 필드 중 하나를 삭제하거나 새 값을 대입하려고 할 때
발생합니다:

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class Model(BaseModel):
    x: int

    model_config = ConfigDict(frozen=True)


m = Model(x=1)

try:
    m.x = 2
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_instance'

try:
    del m.x
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_instance'
```

## `frozen_set_type`

이 에러는 입력 값의 타입이 `frozenset` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: frozenset


try:
    model = Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'frozen_set_type'
```

## `get_attribute_error`

이 에러는 `model_config['from_attributes'] == True`이고 어트리뷰트를 읽는 동안 에러가 발생했을 때 발생합니다:

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class Foobar:
    def __init__(self):
        self.x = 1

    @property
    def y(self):
        raise RuntimeError('intentional error')


class Model(BaseModel):
    x: int
    y: str

    model_config = ConfigDict(from_attributes=True)


try:
    Model.model_validate(Foobar())
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'get_attribute_error'
```

## `greater_than`

이 에러는 값이 필드의 `gt` 제약 조건보다 크지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: int = Field(gt=10)


try:
    Model(x=10)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'greater_than'
```

## `greater_than_equal`

이 에러는 값이 필드의 `ge` 제약 조건보다 크거나 같지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: int = Field(ge=10)


try:
    Model(x=9)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'greater_than_equal'
```

## `int_from_float`

이 에러는 `int` 필드에 `float` 값을 제공할 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


try:
    Model(x=0.5)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'int_from_float'
```

## `int_parsing`

이 에러는 값을 `int`로 구문 분석할 수 없을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'int_parsing'
```

## `int_parsing_size`

이 에러는 Python의 `str`에서 `int`로의 구문 분석이 허용하는 최대 범위를 벗어난 문자열에서 python 또는 JSON 값을
구문 분석하려고 할 때 발생합니다:

```python
import json

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


# from Python
assert Model(x='1' * 4_300).x == int('1' * 4_300)  # OK

too_long = '1' * 4_301
try:
    Model(x=too_long)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'int_parsing_size'

# from JSON
try:
    Model.model_validate_json(json.dumps({'x': too_long}))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'int_parsing_size'
```

## `int_type`

이 에러는 입력 값의 타입이 `int` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'int_type'
```

## `invalid_key`

이 에러는 `str`의 인스턴스가 아닌 키를 가진 `dict`를 검증하려고 할 때 발생합니다:

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class Model(BaseModel):
    x: int

    model_config = ConfigDict(extra='allow')


try:
    Model.model_validate({'x': 1, b'y': 2})
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'invalid_key'
```

## `is_instance_of`

이 에러는 입력 값이 예상 타입의 인스턴스가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class Nested:
    x: str


class Model(BaseModel):
    y: Nested

    model_config = ConfigDict(arbitrary_types_allowed=True)


try:
    Model(y='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'is_instance_of'
```

## `is_subclass_of`

이 에러는 입력 값이 예상 타입의 서브클래스가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Nested:
    x: str


class Model(BaseModel):
    y: type[Nested]


try:
    Model(y='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'is_subclass_of'
```

## `iterable_type`

이 에러는 입력 값이 `Iterable`로 유효하지 않을 때 발생합니다:

```python
from collections.abc import Iterable

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    y: Iterable[str]


try:
    Model(y=123)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'iterable_type'
```

## `iteration_error`

이 에러는 이터레이션 중에 에러가 발생했을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


def gen():
    yield 1
    raise RuntimeError('error')


class Model(BaseModel):
    x: list[int]


try:
    Model(x=gen())
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'iteration_error'
```

## `json_invalid`

이 에러는 입력 값이 유효한 JSON 문자열이 아닐 때 발생합니다:

```python
from pydantic import BaseModel, Json, ValidationError


class Model(BaseModel):
    x: Json


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'json_invalid'
```

## `json_type`

이 에러는 입력 값이 JSON으로 구문 분석할 수 없는 타입일 때 발생합니다:

```python
from pydantic import BaseModel, Json, ValidationError


class Model(BaseModel):
    x: Json


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'json_type'
```

## `less_than`

이 에러는 입력 값이 필드의 `lt` 제약 조건보다 작지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: int = Field(lt=10)


try:
    Model(x=10)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'less_than'
```

## `less_than_equal`

이 에러는 입력 값이 필드의 `le` 제약 조건보다 작거나 같지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: int = Field(le=10)


try:
    Model(x=11)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'less_than_equal'
```

## `list_type`

이 에러는 입력 값의 타입이 `list` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: list[int]


try:
    Model(x=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'list_type'
```

## `literal_error`

이 에러는 입력 값이 예상되는 리터럴 값 중 하나가 아닐 때 발생합니다:

```python
from typing import Literal

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: Literal['a', 'b']


Model(x='a')  # OK

try:
    Model(x='c')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'literal_error'
```

## `mapping_type`

이 에러는 검증 중에 `.items()` 같은 `Mapping` 프로토콜의 메서드 호출이 실패하여 문제가 생겼을 때
발생합니다:

```python
from collections.abc import Mapping

from pydantic import BaseModel, ValidationError


class BadMapping(Mapping):
    def items(self):
        raise ValueError()

    def __iter__(self):
        raise ValueError()

    def __getitem__(self, key):
        raise ValueError()

    def __len__(self):
        return 1


class Model(BaseModel):
    x: dict[str, str]


try:
    Model(x=BadMapping())
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'mapping_type'
```

## `missing`

이 에러는 입력 값에 필수 필드가 누락되었을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: str


try:
    Model()
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'missing'
```

## `missing_argument`

이 에러는 `validate_call`로 데코레이트된 함수에 필수 위치 또는 키워드 인자가 전달되지 않았을 때
발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(a: int):
    return a


try:
    foo()
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'missing_argument'
```

## `missing_keyword_only_argument`

이 에러는 `validate_call`로 데코레이트된 함수에 필수 키워드 전용 인자가 전달되지 않았을 때 발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(*, a: int):
    return a


try:
    foo()
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'missing_keyword_only_argument'
```

## `missing_positional_only_argument`

이 에러는 `validate_call`로 데코레이트된 함수에 필수 위치 전용 인자가 전달되지 않았을 때
발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(a: int, /):
    return a


try:
    foo()
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'missing_positional_only_argument'
```

## `missing_sentinel_error`

이 에러는 `MISSING` 센티널이 허용되는 유일한 값인데 검증 중에 제공되지 않았을 때 발생합니다:

```python
from pydantic import MISSING, BaseModel, ValidationError


class Model(BaseModel):
    f: MISSING


try:
    Model(f=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'missing_sentinel_error'
```

## `model_attributes_type`

이 에러는 입력 값이 유효한 딕셔너리, 모델 인스턴스, 또는 필드를 추출할 수 있는 인스턴스가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    a: int
    b: int


# simply validating a dict
print(Model.model_validate({'a': 1, 'b': 2}))
#> a=1 b=2


class CustomObj:
    def __init__(self, a, b):
        self.a = a
        self.b = b


# using from attributes to extract fields from an objects
print(Model.model_validate(CustomObj(3, 4), from_attributes=True))
#> a=3 b=4

try:
    Model.model_validate('not an object', from_attributes=True)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'model_attributes_type'
```

## `model_type`

이 에러는 모델에 대한 입력이 해당 모델의 인스턴스나 dict가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    a: int
    b: int


# simply validating a dict
m = Model.model_validate({'a': 1, 'b': 2})
print(m)
#> a=1 b=2

# validating an existing model instance
print(Model.model_validate(m))
#> a=1 b=2

try:
    Model.model_validate('not an object')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'model_type'
```

## `multiple_argument_values`

이 에러는 `validate_call`로 데코레이트된 함수를 호출하면서 단일 인자에 여러 값을 제공할 때
발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(a: int):
    return a


try:
    foo(1, a=2)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'multiple_argument_values'
```

## `multiple_of`

이 에러는 입력이 필드의 `multiple_of` 제약 조건의 배수가 아닐 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: int = Field(multiple_of=5)


try:
    Model(x=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'multiple_of'
```

## `named_tuple_type`

이 에러는 입력 값이 네임드 튜플 필드에 유효하지 않을 때 발생합니다:

```python
from typing import NamedTuple

from pydantic import BaseModel, ValidationError


class Point(NamedTuple):
    x: int
    y: int


class Model(BaseModel):
    p: Point


try:
    Model(p='invalid')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'named_tuple_type'
```

## `needs_python_object`

이 타입의 에러는 Python 객체로 변환할 수 없는 형식에서 검증을 시도할 때 발생합니다.
예를 들어 JSON에서는 `isinstance`나 `issubclass`를 검사할 수 없습니다:

```python
import json

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    bm: type[BaseModel]


try:
    Model.model_validate_json(json.dumps({'bm': 'not a basemodel class'}))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'needs_python_object'
```

## `no_such_attribute`

이 에러는 설정에 `validate_assignment=True`가 있고 기존 필드가 아닌 어트리뷰트에 값을 대입하려고 할 때
발생합니다:

```python
from pydantic import ConfigDict, ValidationError, dataclasses


@dataclasses.dataclass(config=ConfigDict(validate_assignment=True))
class MyDataclass:
    x: int


m = MyDataclass(x=1)
try:
    m.y = 10
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'no_such_attribute'
```

## `none_required`

이 에러는 `None`을 요구하는 필드에 대한 입력 값이 `None`이 아닐 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: None


try:
    Model(x=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'none_required'
```

!!! note
    모델에서 필드 이름과 그 타입 사이에 이름 충돌이 있을 때 이 에러를 접할 수 있습니다. 더 구체적으로, 해당 필드의 기본값이 `None`일 때 이 에러가 발생할 가능성이 높습니다.

    예를 들어 다음은 `none_required` 검증 에러를 발생시킵니다. 필드 `int`가 기본값 `None`으로 설정되어 있고 이름이 타입과 똑같아서 검증에 문제를 일으키기 때문입니다.

    ```python {test="skip" lint="skip" upgrade="skip"}
    from typing import Optional

    from pydantic import BaseModel


    class M1(BaseModel):
        int: Optional[int] = None


    m = M1(int=123)  # errors
    ```

## `ordered_dict_type`

이 에러는 입력 값의 타입이 [`OrderedDict`](../../python/library/collections.md#collections.OrderedDict) 필드에 유효하지 않을 때 발생합니다:

```python
from collections import OrderedDict

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: OrderedDict[str, int]


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'ordered_dict_type'
```

## `recursion_depth_exceeded`

이 에러는 입력이 Pydantic이 허용하는 최대 깊이보다 깊게 중첩되어 있을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: 'Model | None' = None


data = {}
for _ in range(1_000):
    data = {'x': data}

try:
    Model.model_validate(data)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'recursion_depth_exceeded'
```

허용되는 최대 깊이는 플랫폼에 따라 다르며 릴리스 사이에 변경될 수 있습니다.

## `recursion_loop`

이 에러는 순환 참조가 감지될 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: list['Model']


d = {'x': []}
d['x'].append(d)
try:
    Model(**d)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'recursion_loop'
```

## `set_item_not_hashable`

이 에러는 해시 불가능한 값이 [`set`](../../python/builtins/stdtypes.md#set) 또는 [`frozenset`](../../python/builtins/stdtypes.md#frozenset)에 대해 검증될 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: set[object]


class Unhashable:
    __hash__ = None


try:
    Model(x=[{'a': 'b'}, Unhashable()])
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'set_item_not_hashable'
    print(repr(exc.errors()[1]['type']))
    #> 'set_item_not_hashable'
```

## `set_type`

이 에러는 입력 값의 타입이 `set` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: set[int]


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'set_type'
```

## `string_not_ascii`

이 에러는 입력 문자열에 ASCII가 아닌 문자가 포함되어 있을 때 발생합니다:

```python
from typing import Annotated

from pydantic import BaseModel, StringConstraints, ValidationError


class Model(BaseModel):
    v: Annotated[str, StringConstraints(ascii_only=True)]


try:
    Model(v='caf\u00e9')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_not_ascii'
```

## `string_pattern_mismatch`

이 에러는 입력 값이 필드의 `pattern` 제약 조건과 일치하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: str = Field(pattern='test')


try:
    Model(x='1')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_pattern_mismatch'
```

## `string_too_long`

이 에러는 입력 값이 필드의 `max_length` 제약 조건보다 긴 문자열일 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: str = Field(max_length=3)


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_too_long'
```

## `string_too_short`

이 에러는 입력 값이 필드의 `min_length` 제약 조건보다 짧은 문자열일 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: str = Field(min_length=3)


try:
    Model(x='t')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_too_short'
```

## `string_type`

이 에러는 입력 값의 타입이 `str` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: str


try:
    Model(x=1)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_type'
```

이 에러는 엄격 필드에서 입력 값이 `str`의 인스턴스가 아닐 때도 발생합니다.

## `string_unicode`

이 에러는 값을 유니코드 문자열로 구문 분석할 수 없을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: str


try:
    Model(x=b'\x81')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'string_unicode'
```

## `time_delta_parsing`

이 에러는 입력 값이 `timedelta` 필드로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
from datetime import timedelta

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: timedelta


try:
    Model(x='t')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'time_delta_parsing'
```

## `time_delta_type`

이 에러는 입력 값의 타입이 `timedelta` 필드에 유효하지 않을 때 발생합니다:

```python
from datetime import timedelta

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: timedelta


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'time_delta_type'
```

이 에러는 엄격 필드에서 입력 값이 `timedelta`의 인스턴스가 아닐 때도 발생합니다.

## `time_parsing`

이 에러는 입력 값이 `time` 필드로 구문 분석할 수 없는 문자열일 때 발생합니다:

```python
from datetime import time

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: time


try:
    Model(x='25:20:30.400')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'time_parsing'
```

## `time_type`

이 에러는 입력 값의 타입이 `time` 필드에 유효하지 않을 때 발생합니다:

```python
from datetime import time

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: time


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'time_type'
```

이 에러는 엄격 필드에서 입력 값이 `time`의 인스턴스가 아닐 때도 발생합니다.

## `timezone_aware`

이 에러는 시간대를 인식하는 `datetime` 필드에 제공된 `datetime` 값에
시간대 정보가 없을 때 발생합니다:

```python
from datetime import datetime

from pydantic import AwareDatetime, BaseModel, ValidationError


class Model(BaseModel):
    x: AwareDatetime


try:
    Model(x=datetime.now())
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'timezone_aware'
```

## `timezone_naive`

이 에러는 시간대를 인식하지 않는(naive) `datetime` 필드에 제공된 `datetime` 값에
시간대 정보가 있을 때 발생합니다:

```python
from datetime import datetime, timezone

from pydantic import BaseModel, NaiveDatetime, ValidationError


class Model(BaseModel):
    x: NaiveDatetime


try:
    Model(x=datetime.now(tz=timezone.utc))
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'timezone_naive'
```

## `too_long`

이 에러는 입력 값의 길이가 필드의 `max_length` 제약 조건보다 클 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: list[int] = Field(max_length=3)


try:
    Model(x=[1, 2, 3, 4])
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'too_long'
```

## `too_short`

이 에러는 값의 길이가 필드의 `min_length` 제약 조건보다 작을 때 발생합니다:

```python
from pydantic import BaseModel, Field, ValidationError


class Model(BaseModel):
    x: list[int] = Field(min_length=3)


try:
    Model(x=[1, 2])
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'too_short'
```

## `tuple_type`

이 에러는 입력 값의 타입이 `tuple` 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: tuple[int]


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'tuple_type'
```

이 에러는 엄격 필드에서 입력 값이 `tuple`의 인스턴스가 아닐 때도 발생합니다.

## `unexpected_keyword_argument`

이 에러는 `validate_call`로 데코레이트된 함수를 호출하면서 위치 전용 인자에 키워드로 값을 제공할 때
발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(a: int, /):
    return a


try:
    foo(a=2)
except ValidationError as exc:
    print(repr(exc.errors()[1]['type']))
    #> 'unexpected_keyword_argument'
```

pydantic.dataclasses와 `extra=forbid`를 사용할 때도 발생합니다:

```python
from pydantic import TypeAdapter, ValidationError
from pydantic.dataclasses import dataclass


@dataclass(config={'extra': 'forbid'})
class Foo:
    bar: int


try:
    TypeAdapter(Foo).validate_python({'bar': 1, 'foobar': 2})
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'unexpected_keyword_argument'
```

## `unexpected_positional_argument`

이 에러는 `validate_call`로 데코레이트된 함수를 호출하면서 키워드 전용 인자에 위치로 값을 제공할 때
발생합니다:

```python
from pydantic import ValidationError, validate_call


@validate_call
def foo(*, a: int):
    return a


try:
    foo(2)
except ValidationError as exc:
    print(repr(exc.errors()[1]['type']))
    #> 'unexpected_positional_argument'
```

## `union_tag_invalid`

이 에러는 입력의 판별자가 예상되는 값 중 하나가 아닐 때 발생합니다:

```python
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class BlackCat(BaseModel):
    pet_type: Literal['blackcat']


class WhiteCat(BaseModel):
    pet_type: Literal['whitecat']


class Model(BaseModel):
    cat: BlackCat | WhiteCat = Field(discriminator='pet_type')


try:
    Model(cat={'pet_type': 'dog'})
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'union_tag_invalid'
```

## `union_tag_not_found`

이 에러는 입력에서 판별자 값을 추출할 수 없을 때 발생합니다:

```python
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class BlackCat(BaseModel):
    pet_type: Literal['blackcat']


class WhiteCat(BaseModel):
    pet_type: Literal['whitecat']


class Model(BaseModel):
    cat: BlackCat | WhiteCat = Field(discriminator='pet_type')


try:
    Model(cat={'name': 'blackcat'})
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'union_tag_not_found'
```

## `url_parsing`

이 에러는 입력 값을 URL로 구문 분석할 수 없을 때 발생합니다:

```python
from pydantic import AnyUrl, BaseModel, ValidationError


class Model(BaseModel):
    x: AnyUrl


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'url_parsing'
```

## `url_scheme`

이 에러는 URL 스킴이 필드의 URL 타입에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, HttpUrl, ValidationError


class Model(BaseModel):
    x: HttpUrl


try:
    Model(x='ftp://example.com')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'url_scheme'
```

## `url_syntax_violation`

이 에러는 URL 구문이 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, Field, HttpUrl, ValidationError


class Model(BaseModel):
    x: HttpUrl = Field(strict=True)


try:
    Model(x='http:////example.com')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'url_syntax_violation'
```

## `url_too_long`

이 에러는 URL 길이가 2083보다 클 때 발생합니다:

```python
from pydantic import BaseModel, HttpUrl, ValidationError


class Model(BaseModel):
    x: HttpUrl


try:
    Model(x='x' * 2084)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'url_too_long'
```

## `url_type`

이 에러는 입력 값의 타입이 URL 필드에 유효하지 않을 때 발생합니다:

```python
from pydantic import BaseModel, HttpUrl, ValidationError


class Model(BaseModel):
    x: HttpUrl


try:
    Model(x=None)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'url_type'
```

## `uuid_parsing`

이 에러는 입력 값의 타입이 UUID 필드에 유효하지 않을 때 발생합니다:

```python
from uuid import UUID

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    u: UUID


try:
    Model(u='12345678-124-1234-1234-567812345678')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'uuid_parsing'
```

## `uuid_type`

이 에러는 입력 값의 타입이 UUID 필드에 유효한 인스턴스(str, bytes 또는 UUID)가 아닐 때 발생합니다:

```python
from uuid import UUID

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    u: UUID


try:
    Model(u=1234567812412341234567812345678)
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'uuid_type'
```

## `uuid_version`

이 에러는 입력 값의 타입이 UUID 버전과 일치하지 않을 때 발생합니다:

```python
from pydantic import UUID5, BaseModel, ValidationError


class Model(BaseModel):
    u: UUID5


try:
    Model(u='a6cc5730-2261-11ee-9c43-2eb5a363657c')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'uuid_version'
```

## `value_error`

이 에러는 검증 중에 `ValueError`가 발생할 때 발생합니다:

```python
from pydantic import BaseModel, ValidationError, field_validator


class Model(BaseModel):
    x: str

    @field_validator('x')
    @classmethod
    def repeat_b(cls, v):
        raise ValueError()


try:
    Model(x='test')
except ValidationError as exc:
    print(repr(exc.errors()[0]['type']))
    #> 'value_error'
```
