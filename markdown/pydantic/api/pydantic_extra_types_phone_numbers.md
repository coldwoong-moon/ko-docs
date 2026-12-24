<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_phone_numbers/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 전화번호

<a id="pydantic_extra_types.phone_numbers"></a>

`pydantic_extra_types.phone_numbers` 모듈은 [`PhoneNumber`](#pydantic_extra_types.phone_numbers.PhoneNumber) 데이터 타입을 제공합니다.

이 클래스는 Google의 [libphonenumber](https://github.com/google/libphonenumber/)를 Python으로 이식한 [phonenumbers](https://pypi.orgt/phonenumbers/) 패키지에 의존합니다.

## `PhoneNumber` {#pydantic_extra_types.phone_numbers.PhoneNumber}

기반 클래스: `str`

`phonenumbers.PhoneNumber` 객체의 래퍼입니다.

서브클래스를 만들어 변경할 수 있는 클래스 수준의 구성 지점을 제공합니다.

#### 예제

##### 일반적인 사용법:

```python
    from pydantic import BaseModel
    from pydantic_extra_types.phone_numbers import PhoneNumber

    class Contact(BaseModel):
        name: str
        phone: PhoneNumber

    c = Contact(name='Alice', phone='+1 650-253-0000')
    print(c.phone)
    >> tel:+1-650-253-0000 (formatted using RFC3966 by default)
```

##### 서브클래스를 만들어 기본값 변경하기:

```python
    from pydantic_extra_types.phone_numbers import PhoneNumber

    class USPhone(PhoneNumber):
        default_region_code = 'US'
        supported_regions = ['US']
        phone_format = 'NATIONAL'

    # Now parsing will accept national numbers for the US
    p = USPhone('650-253-0000')
    print(p)
    >> 650-253-0000
```

##### 제공되는 검증기 어노테이션을 사용하여 기본값 변경하기:

```python
    from typing import Annotated, Union
    import phonenumbers
    from pydantic import BaseModel
    from pydantic_extra_types.phone_numbers import PhoneNumberValidator

    E164NumberType = Annotated[
        Union[str, phonenumbers.PhoneNumber], PhoneNumberValidator(number_format="E164")
    ]

    class Model(BaseModel):
        phone: E164NumberType

    m = Model(phone="+1 650-253-0000")
    print(m.phone)
    >> +16502530000
```

### `default_region_code` {#pydantic_extra_types.phone_numbers.PhoneNumber.default_region_code}

`class-attribute`

```python
default_region_code: str | None = None
```

국제 접두 번호가 없는 전화번호를 파싱할 때 사용할 기본 지역 코드입니다.

### `supported_regions` {#pydantic_extra_types.phone_numbers.PhoneNumber.supported_regions}

`class-attribute` `instance-attribute`

```python
supported_regions: list[str] = []
```

지원되는 지역입니다. 비어 있으면 모든 지역이 지원됩니다.

### `phone_format` {#pydantic_extra_types.phone_numbers.PhoneNumber.phone_format}

`class-attribute` `instance-attribute`

```python
phone_format: str = 'RFC3966'
```

전화번호의 형식입니다.

## `PhoneNumberValidator` {#pydantic_extra_types.phone_numbers.PhoneNumberValidator}

`dataclass`

```python
PhoneNumberValidator(
    default_region: str | None = None,
    number_format: str = 'RFC3966',
    supported_regions: Sequence[str] | None = None,
)
```

`phonenumbers.PhoneNumber` 객체를 검증하기 위한 어노테이션입니다.

!!! example "Example"
    ```python
    from typing import Annotated, Union

    import phonenumbers
    from pydantic import BaseModel
    from pydantic_extra_types.phone_numbers import PhoneNumberValidator

    MyNumberType = Annotated[Union[str, phonenumbers.PhoneNumber], PhoneNumberValidator()]

    USNumberType = Annotated[
        Union[str, phonenumbers.PhoneNumber], PhoneNumberValidator(supported_regions=['US'], default_region='US')
    ]

    class SomeModel(BaseModel):
        phone_number: MyNumberType
        us_number: USNumberType
    ```

소스 코드: [`pydantic_extra_types/phone_numbers.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/phone_numbers.py)

### `default_region` {#pydantic_extra_types.phone_numbers.PhoneNumberValidator.default_region}

`class-attribute` `instance-attribute`

```python
default_region: str | None = None
```

국제 접두 번호가 없는 전화번호를 파싱할 때 사용할 기본 지역 코드입니다.

`None`(기본값)이면 전화번호에 국제 접두 번호로 지역을 제공해야 합니다.

### `number_format` {#pydantic_extra_types.phone_numbers.PhoneNumberValidator.number_format}

`class-attribute` `instance-attribute`

```python
number_format: str = 'RFC3966'
```

반환할 전화번호의 형식입니다. 유효한 값은 `phonenumbers.PhoneNumberFormat`을 참고하세요.

### `supported_regions` {#pydantic_extra_types.phone_numbers.PhoneNumberValidator.supported_regions}

`class-attribute` `instance-attribute`

```python
supported_regions: Sequence[str] | None = None
```

지원되는 지역입니다. 비어 있으면(기본값) 모든 지역이 지원됩니다.
