<!-- 원문: https://docs.pydantic.dev/2.14/examples/custom_validators/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

이 페이지에서는 Pydantic에서 더 복잡한 사용자 정의 검증기를 만들기 위한 예제 코드 조각을 제공합니다.
이 예제 중 상당수는 Pydantic 이슈와 논의에서 가져와 다듬은 것이며, Pydantic 검증 시스템의
유연성과 강력함을 보여 주기 위한 것입니다.

## [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터를 통한 사용자 정의 `datetime` 검증기

이 예제에서는 [`datetime`](../../python/library/datetime.md#datetime.datetime) 객체가 주어진 시간대 제약 조건을 준수하도록 보장하는,
[`Annotated`](../../python/library/typing.md#typing.Annotated) 타입에 연결된 사용자 정의 검증기를 만듭니다.

사용자 정의 검증기는 문자열로 시간대를 지정하는 것을 지원하며, [`datetime`](../../python/library/datetime.md#datetime.datetime) 객체의 시간대가 올바르지 않으면 에러를 발생시킵니다.

검증기에서 `__get_pydantic_core_schema__`를 사용하여 어노테이션된 타입(이 경우 [`datetime`](../../python/library/datetime.md#datetime.datetime))의 스키마를 사용자 정의하며, 이를 통해 사용자 정의 검증 로직을 추가할 수 있습니다. 특히 `wrap` 검증기 함수를 사용하여 [`datetime`](../../python/library/datetime.md#datetime.datetime)의 기본 `pydantic` 검증 전후 모두에서 작업을 수행할 수 있습니다.

```python
import datetime as dt
from dataclasses import dataclass
from pprint import pprint
from typing import Annotated, Any

import pytz
from pydantic_core import CoreSchema, core_schema

from pydantic import (
    GetCoreSchemaHandler,
    PydanticUserError,
    TypeAdapter,
    ValidationError,
    ValidatorFunctionWrapHandler,
)


@dataclass(frozen=True)
class MyDatetimeValidator:
    tz_constraint: str | None = None

    def tz_constraint_validator(
        self,
        value: Any,
        handler: ValidatorFunctionWrapHandler,  # (1)!
    ):
        """Validate tz_constraint and tz_info."""
        result = handler(value)  # (2)!

        # handle naive datetimes
        if self.tz_constraint is None:
            assert (
                result.tzinfo is None
            ), 'tz_constraint is None, but provided value is tz-aware.'
            return result

        # validate tz_constraint and tz-aware tzinfo
        if self.tz_constraint not in pytz.all_timezones:
            raise PydanticUserError(
                f'Invalid tz_constraint: {self.tz_constraint}',
                code='unevaluable-type-annotation',
            )
        assert self.tz_constraint == str(
            result.tzinfo
        ), f'Invalid tzinfo: {str(result.tzinfo)}, expected: {self.tz_constraint}'

        return result

    def __get_pydantic_core_schema__(
        self,
        source_type: Any,
        handler: GetCoreSchemaHandler,
    ) -> CoreSchema:
        return core_schema.no_info_wrap_validator_function(
            self.tz_constraint_validator,
            handler(source_type),
        )


LA = 'America/Los_Angeles'
ta = TypeAdapter(Annotated[dt.datetime, MyDatetimeValidator(LA)])
print(
    ta.validate_python(dt.datetime(2023, 1, 1, 0, 0, tzinfo=pytz.timezone(LA)))
)
#> 2023-01-01 00:00:00-07:53

naive_ta = TypeAdapter(Annotated[dt.datetime, MyDatetimeValidator()])
print(naive_ta.validate_python('2023-01-01T00:00:00'))
#> 2023-01-01 00:00:00

LONDON = 'Europe/London'
try:
    ta.validate_python(
        dt.datetime(2023, 1, 1, 0, 0, tzinfo=pytz.timezone(LONDON))
    )
except ValidationError as ve:
    pprint(ve.errors(), width=100)
    """
    [{'ctx': {'error': AssertionError('Invalid tzinfo: Europe/London, expected: America/Los_Angeles')},
    'input': datetime.datetime(2023, 1, 1, 0, 0, tzinfo=<DstTzInfo 'Europe/London' LMT-1 day, 23:59:00 STD>),
    'loc': (),
    'msg': 'Assertion failed, Invalid tzinfo: Europe/London, expected: America/Los_Angeles',
    'type': 'assertion_error',
    'url': 'https://errors.pydantic.dev/2/v/assertion_error'}]
    """
```

1. `handler` 함수는 표준 `pydantic` 검증으로 입력을 검증하기 위해 호출하는 것입니다
2. 이 wrap 검증기에서 표준 `pydantic` 검증으로 입력을 검증하기 위해 `handler` 함수를 호출합니다

비슷한 방식으로 UTC 오프셋 제약 조건도 강제할 수 있습니다.  `lower_bound`와 `upper_bound`가 있다고 가정하면, `datetime`의 UTC 오프셋이 정의한 경계(경계값 포함) 안에 있도록 보장하는 사용자 정의 검증기를 만들 수 있습니다:

```python
import datetime as dt
from dataclasses import dataclass
from pprint import pprint
from typing import Annotated, Any

import pytz
from pydantic_core import CoreSchema, core_schema

from pydantic import (
    GetCoreSchemaHandler,
    TypeAdapter,
    ValidationError,
    ValidatorFunctionWrapHandler,
)


@dataclass(frozen=True)
class MyDatetimeValidator:
    lower_bound: int
    upper_bound: int

    def validate_tz_bounds(
        self, value: Any, handler: ValidatorFunctionWrapHandler
    ):
        """Validate and test bounds"""
        assert self.lower_bound <= self.upper_bound, 'Invalid bounds'

        result = handler(value)
        assert result.utcoffset() is not None, 'UTC offset must exist'

        hours_offset = result.utcoffset().total_seconds() / 3600
        assert (
            self.lower_bound <= hours_offset <= self.upper_bound
        ), 'Value out of bounds'

        return result

    def __get_pydantic_core_schema__(
        self,
        source_type: Any,
        handler: GetCoreSchemaHandler,
    ) -> CoreSchema:
        return core_schema.no_info_wrap_validator_function(
            self.validate_tz_bounds,
            handler(source_type),
        )


LA = 'America/Los_Angeles'  # UTC-7 or UTC-8
ta = TypeAdapter(Annotated[dt.datetime, MyDatetimeValidator(-10, -5)])
print(
    ta.validate_python(dt.datetime(2023, 1, 1, 0, 0, tzinfo=pytz.timezone(LA)))
)
#> 2023-01-01 00:00:00-07:53

print(ta.validate_json('"2023-01-01T00:00:00-08:00"'))
#> 2023-01-01 00:00:00-08:00

LONDON = 'Europe/London'
try:
    print(
        ta.validate_python(
            dt.datetime(2023, 1, 1, 0, 0, tzinfo=pytz.timezone(LONDON))
        )
    )
except ValidationError as e:
    pprint(e.errors(), width=100)
    """
    [{'ctx': {'error': AssertionError('Value out of bounds')},
    'input': datetime.datetime(2023, 1, 1, 0, 0, tzinfo=<DstTzInfo 'Europe/London' LMT-1 day, 23:59:00 STD>),
    'loc': (),
    'msg': 'Assertion failed, Value out of bounds',
    'type': 'assertion_error',
    'url': 'https://errors.pydantic.dev/2/v/assertion_error'}]
    """
```

## 중첩 모델 필드 검증하기

여기서는 검증기가 부모 모델의 데이터를 활용하는, 중첩 모델의 필드를 검증하는 두 가지 방법을 보여 줍니다.

이 예제에서는 각 사용자의 비밀번호가 부모 모델이 지정한 금지된 비밀번호 목록에 없는지 확인하는 검증기를 만듭니다.

한 가지 방법은 바깥쪽 모델에 사용자 정의 검증기를 두는 것입니다:

```python
from typing_extensions import Self

from pydantic import BaseModel, ValidationError, model_validator


class User(BaseModel):
    username: str
    password: str


class Organization(BaseModel):
    forbidden_passwords: list[str]
    users: list[User]

    @model_validator(mode='after')
    def validate_user_passwords(self) -> Self:
        """Check that user password is not in forbidden list. Raise a validation error if a forbidden password is encountered."""
        for user in self.users:
            current_pw = user.password
            if current_pw in self.forbidden_passwords:
                raise ValueError(
                    f'Password {current_pw} is forbidden. Please choose another password for user {user.username}.'
                )
        return self


data = {
    'forbidden_passwords': ['123'],
    'users': [
        {'username': 'Spartacat', 'password': '123'},
        {'username': 'Iceburgh', 'password': '87'},
    ],
}
try:
    org = Organization(**data)
except ValidationError as e:
    print(e)
    """
    1 validation error for Organization
      Value error, Password 123 is forbidden. Please choose another password for user Spartacat. [type=value_error, input_value={'forbidden_passwords': [...gh', 'password': '87'}]}, input_type=dict]
    """
```

또는 중첩 모델 클래스(`User`)에서 사용자 정의 검증기를 사용하고, 부모 모델의 금지된 비밀번호 데이터를
[검증 컨텍스트](../concepts/validators.md#validation-context)를 통해 전달할 수 있습니다.

!!! warning
    검증기 안에서 컨텍스트를 변경할 수 있는 능력은 중첩 검증에 많은 힘을 더해 주지만, 혼란스럽거나 디버깅하기 어려운 코드로 이어질 수도 있습니다. 이 접근 방식은 스스로 위험을 감수하고 사용하세요!

```python
from pydantic import BaseModel, ValidationError, ValidationInfo, field_validator


class User(BaseModel):
    username: str
    password: str

    @field_validator('password', mode='after')
    @classmethod
    def validate_user_passwords(
        cls, password: str, info: ValidationInfo
    ) -> str:
        """Check that user password is not in forbidden list."""
        forbidden_passwords = (
            info.context.get('forbidden_passwords', []) if info.context else []
        )
        if password in forbidden_passwords:
            raise ValueError(f'Password {password} is forbidden.')
        return password


class Organization(BaseModel):
    forbidden_passwords: list[str]
    users: list[User]

    @field_validator('forbidden_passwords', mode='after')
    @classmethod
    def add_context(cls, v: list[str], info: ValidationInfo) -> list[str]:
        if info.context is not None:
            info.context.update({'forbidden_passwords': v})
        return v


data = {
    'forbidden_passwords': ['123'],
    'users': [
        {'username': 'Spartacat', 'password': '123'},
        {'username': 'Iceburgh', 'password': '87'},
    ],
}

try:
    org = Organization.model_validate(data, context={})
except ValidationError as e:
    print(e)
    """
    1 validation error for Organization
    users.0.password
      Value error, Password 123 is forbidden. [type=value_error, input_value='123', input_type=str]
    """
```

[`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate)에 context 속성이 포함되지 않으면 [`context`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.context)는 `None`이 되고,
위 구현에서 금지된 비밀번호 목록이 컨텍스트에 추가되지 않는다는 점에 유의하세요. 따라서 `validate_user_passwords()`는 원하는 비밀번호 검증을 수행하지 않습니다.

검증 컨텍스트에 대한 자세한 내용은 [검증기 문서](../concepts/validators.md#validation-context)에서 찾을 수 있습니다.

이러한 `raise ValueError(...)` 호출에 작성하는 메시지는 공들여 쓸 가치가 있습니다. 규칙이 마침내 실제 데이터를
거부할 때 읽게 될 내용이기 때문입니다. 이 메시지는 구조화된 에러를 사용하는 도구에도 그대로 전달됩니다. 예를 들어
[실패한 검증에 대한 Logfire의 설명](../errors/troubleshooting.md)에는
사용자 정의 검증기의 메시지가 포함됩니다.
