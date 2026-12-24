<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_payment/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 결제

<a id="pydantic_extra_types.payment"></a>

`pydantic_extra_types.payment` 모듈은 [`PaymentCardNumber`](#pydantic_extra_types.payment.PaymentCardNumber) 데이터 타입을 제공합니다.

## `PaymentCardBrand` {#pydantic_extra_types.payment.PaymentCardBrand}

기반 클래스: `str`, `Enum`

[`PaymentCardNumber`](#pydantic_extra_types.payment.PaymentCardNumber)가 지원하는 결제 카드 브랜드입니다.

## `PaymentCardNumber` {#pydantic_extra_types.payment.PaymentCardNumber}

```python
PaymentCardNumber(card_number: str)
```

기반 클래스: `str`

[결제 카드 번호](https://en.wikipedia.org/wiki/Payment_card_number)입니다.

소스 코드: [`pydantic_extra_types/payment.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/payment.py#L51-L58)

### `strip_whitespace` {#pydantic_extra_types.payment.PaymentCardNumber.strip_whitespace}

`class-attribute`

```python
strip_whitespace: bool = True
```

입력 값에서 공백을 제거할지 여부입니다.

### `min_length` {#pydantic_extra_types.payment.PaymentCardNumber.min_length}

`class-attribute`

```python
min_length: int = 12
```

카드 번호의 최소 길이입니다.

### `max_length` {#pydantic_extra_types.payment.PaymentCardNumber.max_length}

`class-attribute`

```python
max_length: int = 19
```

카드 번호의 최대 길이입니다.

### `bin` {#pydantic_extra_types.payment.PaymentCardNumber.bin}

`instance-attribute`

```python
bin: str = card_number[:6]
```

카드 번호의 처음 6자리입니다.

### `last4` {#pydantic_extra_types.payment.PaymentCardNumber.last4}

`instance-attribute`

```python
last4: str = card_number[-4:]
```

카드 번호의 마지막 4자리입니다.

### `brand` {#pydantic_extra_types.payment.PaymentCardNumber.brand}

`instance-attribute`

```python
brand: PaymentCardBrand = self.validate_brand(card_number)
```

카드의 브랜드입니다.

### `masked` {#pydantic_extra_types.payment.PaymentCardNumber.masked}

`property`

```python
masked: str
```

가려진 카드 번호입니다.

### `validate` {#pydantic_extra_types.payment.PaymentCardNumber.validate}

`classmethod`

```python
validate(__input_value: str, _: core_schema.ValidationInfo) -> PaymentCardNumber
```

`PaymentCardNumber` 인스턴스를 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `__input_value` | `str` | 검증할 입력 값입니다. | *필수* |
| `_` | `core_schema.ValidationInfo` | 검증 정보입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `PaymentCardNumber` | 검증된 `PaymentCardNumber` 인스턴스입니다. |

소스 코드: [`pydantic_extra_types/payment.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/payment.py#L69-L80)

### `validate_digits` {#pydantic_extra_types.payment.PaymentCardNumber.validate_digits}

`classmethod`

```python
validate_digits(card_number: str) -> None
```

카드 번호가 모두 숫자인지 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `card_number` | `str` | 검증할 카드 번호입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 카드 번호가 모두 숫자가 아닌 경우입니다. |

소스 코드: [`pydantic_extra_types/payment.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/payment.py#L88-L99)

### `validate_luhn_check_digit` {#pydantic_extra_types.payment.PaymentCardNumber.validate_luhn_check_digit}

`classmethod`

```python
validate_luhn_check_digit(card_number: str) -> str
```

결제 카드 번호를 검증합니다. [룬 알고리즘](https://en.wikipedia.org/wiki/Luhn_algorithm)을 기반으로 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `card_number` | `str` | 검증할 카드 번호입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 검증된 카드 번호입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 카드 번호가 유효하지 않은 경우입니다. |

소스 코드: [`pydantic_extra_types/payment.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/payment.py#L101-L128)

### `validate_brand` {#pydantic_extra_types.payment.PaymentCardNumber.validate_brand}

`staticmethod`

```python
validate_brand(card_number: str) -> PaymentCardBrand
```

주요 브랜드의 [BIN](https://en.wikipedia.org/wiki/Payment_card_number#Issuer_identification_number_(IIN))을 기반으로 길이를 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `card_number` | `str` | 검증할 카드 번호입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `PaymentCardBrand` | 검증된 카드 브랜드입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 카드 번호가 유효하지 않은 경우입니다. |

소스 코드: [`pydantic_extra_types/payment.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/payment.py#L201-L227)
