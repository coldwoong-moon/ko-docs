<!-- 원문: https://docs.pydantic.dev/2.14/api/standard_library_types/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->


이 절에서는 지원되는 내장 타입과 표준 라이브러리 타입을 열거하며, 허용되는 값, 사용할 수 있는 제약 조건, 엄격성을 구성할 수 있는지 여부를 설명합니다.

각 타입에 허용되는 값의 요약은 [변환 표](../concepts/conversion_table.md)도 참고하세요.

!!! note
    달리 명시하지 않는 한 값은 Python 모드와 JSON 모드 모두에서 있는 그대로 직렬화됩니다.

## 불리언

내장 타입: [`bool`](../../python/builtins/functions.md#bool)

<h3>검증</h3>

* 유효한 [`bool`](../../python/builtins/functions.md#bool) 인스턴스, 즉 `True` 또는 `False`.
* 정수 `0` 또는 `1`, 그리고 `0` 또는 `1`과 같은 float 및 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스(예: `1.0`).
* 소문자로 변환했을 때 `'0'`, `'off'`, `'f'`, `'false'`, `'n'`, `'no'`, `'1'`, `'on'` `'t'`, `'true'`, `'y'`, `'yes'` 중 하나인 문자열.
* 문자열로 디코딩했을 때 앞의 규칙에 따라 유효한 [`bytes`](../../python/builtins/stdtypes.md#bytes) 객체.

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 불리언 값만 유효합니다. Pydantic은 [`Strict()` 메타데이터 클래스 사용](../concepts/strict_mode.md#using-the-strict-metadata-class)을 편리하게 대신하는 [`StrictBool`](types.md#pydantic.types.StrictBool) 타입을 제공합니다.

<h3>예제</h3>

```python
from pydantic import BaseModel, ValidationError


class BooleanModel(BaseModel):
    bool_value: bool


print(BooleanModel(bool_value=False))
#> bool_value=False
print(BooleanModel(bool_value='False'))
#> bool_value=False
print(BooleanModel(bool_value=1))
#> bool_value=True
try:
    BooleanModel(bool_value=[])
except ValidationError as e:
    print(str(e))
    """
    1 validation error for BooleanModel
    bool_value
      Input should be a valid boolean [type=bool_type, input_value=[], input_type=list]
    """
```

## 문자열

내장 타입: [`str`](../../python/builtins/stdtypes.md#str)

<h3>검증</h3>

* 문자열은 있는 그대로 허용됩니다.
* [`bytes`](../../python/builtins/stdtypes.md#bytes)와 [`bytearray`](../../python/builtins/stdtypes.md#bytearray)는 UTF-8 문자열로 디코딩됩니다.
* [열거형](../../python/library/enum.md#module-enum)은 [`value`](../../python/library/enum.md#enum.Enum.value) 어트리뷰트에 [`str()`](../../python/builtins/stdtypes.md#str)을 호출하여
  변환됩니다.
* [`coerce_numbers_to_str`](config.md#pydantic.config.ConfigDict.coerce_numbers_to_str)이 설정되어 있으면 모든 숫자 타입
  ([`int`](../../python/builtins/functions.md#int), [`float`](../../python/builtins/functions.md#float), [`Decimal`](../../python/library/decimal.md#decimal.Decimal))이 문자열로 강제 변환되어 그대로
  허용됩니다.

<h3>제약 조건</h3>

문자열은 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| ------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `pattern` | 문자열이 일치해야 하는 정규식 패턴 | [`pattern`](https://json-schema.org/understanding-json-schema/reference/string#regexp) 키워드(아래 [참고](#pattern-constraint-note)를 보세요). |
| `min_length` | 문자열의 최소 길이 | [`minLength`](https://json-schema.org/understanding-json-schema/reference/string#length) 키워드 |
| `max_length` | 문자열의 최대 길이 | [`maxLength`](https://json-schema.org/understanding-json-schema/reference/string#length) 키워드 |
| `strip_whitespace` | 앞뒤 공백을 제거할지 여부 | N/A |
| `to_upper` | 문자열을 대문자로 변환할지 여부 | N/A |
| `to_lower` | 문자열을 소문자로 변환할지 여부 | N/A |
| `ascii_only` | ASCII 문자만 허용할지 여부 | N/A |

이러한 제약 조건은 [`StringConstraints`](types.md#pydantic.types.StringConstraints) 메타데이터 타입이나 [`Field()`](fields.md#pydantic.fields.Field) 함수(`strip_whitespace`, `to_upper`, `to_lower`, `ascii_only` 제외)를 사용하여 제공할 수 있습니다.

[`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리도 `MinLen`, `MaxLen`, `Len` 메타데이터 타입과 `LowerCase`, `UpperCase`, `IsDigit`, `IsAscii` 술어를 제공합니다(술어는 `str`로 매개변수화해야 합니다. 예: `LowerCase[str]`).

<!-- markdownlint-disable-next-line no-empty-links -->
[](){#pattern-constraint-note}

!!! note "`pattern` 제약 조건"
    기본적으로 Pydantic은 [`regex`](https://docs.rs/regex) Rust 크레이트를 사용하여 `pattern` 제약 조건을 적용합니다. 정규식 엔진은 [`regex_engine`](config.md#pydantic.config.ConfigDict.regex_engine) 구성 값으로 제어할 수 있습니다. 컴파일된 [정규식 객체](../../python/library/re.md#re.Pattern)를 `pattern`에 사용하면 Python 엔진이 자동으로 사용됩니다.

    JSON 스키마 명세는 [ECMA-262](https://262.ecma-international.org/11.0/index.html#sec-patterns)에 설명된 방언에 따라 유효한 패턴을 사용할 것을 [권장](https://json-schema.org/draft/2020-12/json-schema-core#name-regular-expressions)하지만, Pydantic은 이를 강제하지 *않습니다*.

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 문자열 값만 유효합니다. Pydantic은 [`Strict()` 메타데이터 클래스 사용](../concepts/strict_mode.md#using-the-strict-metadata-class)을 편리하게 대신하는 [`StrictStr`](types.md#pydantic.types.StrictStr) 타입을 제공합니다.

<h3>예제</h3>

```python
from typing import Annotated

from pydantic import BaseModel, StringConstraints


class StringModel(BaseModel):
    str_value: str = ""
    constrained_str_value: Annotated[str, StringConstraints(to_lower=True)] = ""


print(StringModel(str_value="test").str_value)
#> test
print(StringModel(constrained_str_value='TEST').constrained_str_value)
#> test
```

## 바이트

내장 타입: [`bytes`](../../python/builtins/stdtypes.md#bytes).

함께 보기: [`ByteSize`](types.md#pydantic.types.ByteSize).

<h3>검증</h3>

* [`bytes`](../../python/builtins/stdtypes.md#bytes) 인스턴스는 그대로 검증됩니다.
* 문자열과 [`bytearray`](../../python/builtins/stdtypes.md#bytearray) 인스턴스는 [`val_json_bytes`](config.md#pydantic.config.ConfigDict.val_json_bytes) 구성 값에 따라 bytes로 변환됩니다
  (이름과 달리 Python 모드와 JSON 모드 모두에 적용됩니다).

<h3>제약 조건</h3>

문자열은 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| ------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `min_length` | bytes의 최소 길이 | [`minLength`](https://json-schema.org/understanding-json-schema/reference/string#length) 키워드 |
| `max_length` | bytes의 최대 길이 | [`maxLength`](https://json-schema.org/understanding-json-schema/reference/string#length) 키워드 |

[`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 [`bytes`](../../python/builtins/stdtypes.md#bytes) 인스턴스만 유효합니다. Pydantic은 [`Strict()` 메타데이터 클래스 사용](../concepts/strict_mode.md#using-the-strict-metadata-class)을 편리하게 대신하는 [`StrictBytes`](types.md#pydantic.types.StrictBytes) 타입을 제공합니다.

JSON 모드에서는 엄격 모드가 효과가 없습니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#number-types}

## 숫자

Pydantic은 Python 표준 라이브러리의 다음 숫자 타입을 지원합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#int}

### 정수

내장 타입: [`int`](../../python/builtins/functions.md#int).

<h4>검증</h4>

* 정수는 그대로 검증됩니다.
* 문자열과 bytes는 정수로 변환을 시도한 후 그대로 검증됩니다
  (자세한 내용은 [jiter 구현](https://docs.rs/jiter/latest/jiter/enum.NumberInt.html#impl-TryFrom%3C%26%5Bu8%5D%3E-for-NumberInt)을 참고하세요).
* float는 입력이 무한대나 NaN(숫자가 아님)이 아니고 소수부가 0이면
  정수로 검증됩니다.
* [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스는 [유한](../../python/library/decimal.md#decimal.Decimal.is_finite)하고
  분모가 1이면 검증됩니다.
* [`Fraction`](../../python/library/fractions.md#fractions.Fraction) 인스턴스는 [정수](../../python/library/fractions.md#fractions.Fraction.is_integer)이면 검증됩니다.
* [열거형](../../python/library/enum.md#module-enum)은 [`value`](../../python/library/enum.md#enum.Enum.value) 어트리뷰트를 사용하여 변환됩니다.

<h4>제약 조건</h4>

정수는 다음 제약 조건을 지원합니다(숫자는 정수로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `le` | 값이 이 수보다 작거나 같아야 합니다. | [`maximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `ge` | 값이 이 수보다 크거나 같아야 합니다. | [`minimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `lt` | 값이 이 수보다 엄격히 작아야 합니다. | [`exclusiveMaximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `gt` | 값이 이 수보다 엄격히 커야 합니다. | [`exclusiveMinimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `multiple_of` | 값이 이 수의 배수여야 합니다. | [`multipleOf`](https://json-schema.org/understanding-json-schema/reference/numeric#multiples) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt`, `MultipleOf` 메타데이터 타입도 사용할 수 있습니다.

Pydantic은 허용되는 정수 값을 더 제약하기 위한 다음 타입도 제공합니다.

* [`PositiveInt`](types.md#pydantic.types.PositiveInt): 입력이 0보다 커야 합니다.
* [`NegativeInt`](types.md#pydantic.types.NegativeInt): 입력이 0보다 작아야 합니다.
* [`NonPositiveInt`](types.md#pydantic.types.NonPositiveInt): 입력이 0보다 작거나 같아야 합니다.
* [`NonNegativeInt`](types.md#pydantic.types.NonNegativeInt): 입력이 0보다 크거나 같아야 합니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 정수 값만 유효합니다. Pydantic은 [`Strict()` 메타데이터 클래스 사용](../concepts/strict_mode.md#using-the-strict-metadata-class)을 편리하게 대신하는 [`StrictInt`](types.md#pydantic.types.StrictInt) 타입을 제공합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#float}

### 부동 소수점 숫자

내장 타입: [`float`](../../python/builtins/functions.md#float).

<h4>검증</h4>

* float는 그대로 검증됩니다.
* 문자열과 bytes는 float로 변환을 시도한 후 그대로 검증됩니다.
  (자세한 내용은 [Rust 구현](https://doc.rust-lang.org/src/core/num/float_parse.rs.html)을 참고하세요.)
* 입력에 [`__float__()`](../../python/reference/datamodel.md#object.__float__) 메서드가 있으면 이를 호출하여 입력을 float로 변환합니다.
  `__float__()`가 정의되어 있지 않으면 [`__index__()`](../../python/reference/datamodel.md#object.__index__)를 대신 사용합니다. 여기에는
  [`Decimal`](../../python/library/decimal.md#decimal.Decimal)과 [`Fraction`](../../python/library/fractions.md#fractions.Fraction) 타입이 포함됩니다(이에 국한되지는 않습니다).

<h4>제약 조건</h4>

float는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| --------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `le` | 값이 이 수보다 작거나 같아야 합니다. | [`maximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `ge` | 값이 이 수보다 크거나 같아야 합니다. | [`minimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `lt` | 값이 이 수보다 엄격히 작아야 합니다. | [`exclusiveMaximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `gt` | 값이 이 수보다 엄격히 커야 합니다. | [`exclusiveMinimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `multiple_of` | 값이 이 수의 배수여야 합니다. | [`multipleOf`](https://json-schema.org/understanding-json-schema/reference/numeric#multiples) 키워드 |
| `allow_inf_nan` | NaN(숫자가 아님)과 무한대 값을 허용할지 여부 | N/A |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다.

[`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리도 `Le`, `Ge`, `Lt`, `Gt`, `MultipleOf` 메타데이터 타입과 `IsFinite`, `IsNotFinite`, `IsNan`, `IsNotNan`, `IsAscii`, `IsInfinite`, `IsNotInfinite` 술어를 제공합니다(술어는 `float`로 매개변수화해야 합니다. 예: `IsFinite[float]`). [`AllowInfNan`](types.md#pydantic.types.AllowInfNan) 타입도 사용할 수 있습니다.

Pydantic은 편의를 위한 별칭으로 다음 타입도 제공합니다.

* [`PositiveFloat`](types.md#pydantic.types.PositiveFloat): 입력이 0보다 커야 합니다.
* [`NegativeFloat`](types.md#pydantic.types.NegativeFloat): 입력이 0보다 작아야 합니다.
* [`NonPositiveFloat`](types.md#pydantic.types.NonPositiveFloat): 입력이 0보다 작거나 같아야 합니다.
* [`NonNegativeFloat`](types.md#pydantic.types.NonNegativeFloat): 입력이 0보다 크거나 같아야 합니다.
* [`FiniteFloat`](types.md#pydantic.types.FiniteFloat): NaN(숫자가 아님)과 무한대 값을 허용하지 않습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 float 값과, [`__float__()`](../../python/reference/datamodel.md#object.__float__) 또는 [`__index__()`](../../python/reference/datamodel.md#object.__index__) 메서드가 있는 입력만 유효합니다. Pydantic은 [`Strict()` 메타데이터 클래스 사용](../concepts/strict_mode.md#using-the-strict-metadata-class)을 편리하게 대신하는 [`StrictFloat`](types.md#pydantic.types.StrictFloat) 타입을 제공합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#enumintenum}

### 정수 열거형

표준 라이브러리 타입: [`enum.IntEnum`](../../python/library/enum.md#enum.IntEnum).

<h4>검증</h4>

* [`enum.IntEnum`](../../python/library/enum.md#enum.IntEnum) 타입을 직접 사용하면 모든 [`enum.IntEnum`](../../python/library/enum.md#enum.IntEnum) 인스턴스가 그대로 검증됩니다
* [`enum.IntEnum`](../../python/library/enum.md#enum.IntEnum) 서브클래스를 타입으로 사용하면 열거형 멤버 또는 열거형 멤버의 값에 해당하는
  값이 그대로 검증됩니다.

자세한 내용은 [열거형](#enums)을 참고하세요.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#decimaldecimal}

### 십진수

표준 라이브러리 타입: [`decimal.Decimal`](../../python/library/decimal.md#decimal.Decimal).

<h4>검증</h4>

* [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스는 그대로 검증됩니다.
* 문자열, 정수, 요소가 세 개인 튜플은 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 생성자를 사용하여 검증됩니다.
* float는 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 생성자에 전달되기 전에 문자열로 변환됩니다.
* 불리언 값은 거부됩니다.

<h4>제약 조건</h4>

십진수는 다음 제약 조건을 지원합니다(숫자는 decimal로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `le` | 값이 이 수보다 작거나 같아야 합니다. | [`maximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `ge` | 값이 이 수보다 크거나 같아야 합니다. | [`minimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `lt` | 값이 이 수보다 엄격히 작아야 합니다. | [`exclusiveMaximum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `gt` | 값이 이 수보다 엄격히 커야 합니다. | [`exclusiveMinimum`](https://json-schema.org/understanding-json-schema/reference/numeric#range) 키워드 |
| `multiple_of` | 값이 이 수의 배수여야 합니다. | [`multipleOf`](https://json-schema.org/understanding-json-schema/reference/numeric#multiples) 키워드 |
| `allow_inf_nan` | NaN(숫자가 아님)과 무한대 값을 허용할지 여부 | N/A |
| `max_digits` | 허용되는 최대 십진 자릿수. 소수점 앞의 0과 뒤쪽의 0은 계산에 포함되지 않습니다. | 해당 없음(아래 참고) |
| `decimal_places` | 허용되는 최대 소수 자릿수. 뒤쪽의 0은 계산에 포함되지 않습니다. | 해당 없음(아래 참고) |

!!! version "버전 v2.12에서 변경"
    JSON 스키마에 `max_digits`와 `decimal_places` 제약 조건과 일치하는 [`pattern`](https://json-schema.org/understanding-json-schema/reference/string#regexp)이 포함됩니다.


!!! version "버전 v2.14에서 변경"
    생성된 패턴은 복잡성 때문에 이를 사용하는 쪽에 문제를 일으킬 수 있으므로, JSON 스키마에 더 이상 기본적으로 [`pattern`](https://json-schema.org/understanding-json-schema/reference/string#regexp)이 포함되지 않습니다.

    [`GenerateJsonSchema`](json_schema.md#pydantic.json_schema.GenerateJsonSchema)의 서브클래스를 만들고 [`get_decimal_pattern()`](json_schema.md#pydantic.json_schema.GenerateJsonSchema.get_decimal_pattern) 메서드를 재정의하여 패턴을 포함할 수 있습니다.

    ```python
    from decimal import Decimal
    from typing import Annotated

    from pydantic import Field, TypeAdapter
    from pydantic.json_schema import GenerateJsonSchema


    class MyGenerateJsonSchema(GenerateJsonSchema):
        def get_decimal_pattern(self, schema):
            return self.build_decimal_pattern(schema)


    ta = TypeAdapter(Annotated[Decimal, Field(max_digits=5, decimal_places=2)])
    print(
        ta.json_schema(schema_generator=MyGenerateJsonSchema, mode='serialization')
    )
    """
    {
        'pattern': '^-?(?:(?:0|[1-9][0-9]{0,2})(?:\\.[0-9]{1,2}0*)?|0E[+-][1-9][0-9]*|[1-9](?:\\.[0-9]+)?E\\+[1-2])$',
        'type': 'string',
    }
    """
    ```

    또한 생성되는 패턴은 더 이상 전방 탐색 단언(lookahead assertion)을 사용하지 않으며, 지수와 `allow_inf_nan`을 고려합니다.


이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt`, `MultipleOf` 메타데이터 타입과 [`AllowInfNan`](types.md#pydantic.types.AllowInfNan) 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`decimal.Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스만 허용됩니다. JSON 모드에서는 엄격 모드가 효과가 없습니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다. [직렬화기](../concepts/serialization.md#field-plain-serializer)를 사용하여 이 동작을 재정의할 수 있습니다.

```python
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, PlainSerializer


class Model(BaseModel):
    f: Annotated[Decimal, PlainSerializer(float, when_used='json')]


my_model = Model(f=Decimal('2.1'))

print(my_model.model_dump())  # (1)!
#> {'f': Decimal('2.1')}
print(my_model.model_dump_json())  # (2)!
#> {"f":2.1}
```

1. Python 모드에서 `f`는 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스로 유지됩니다.
2. JSON 모드에서 `f`는 float로 직렬화됩니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#complex}

### 복소수

*버전 v2.9에서 추가*


내장 타입: [`complex`](../../python/builtins/functions.md#complex).

<h4>검증</h4>

* [`complex`](../../python/builtins/functions.md#complex) 인스턴스는 그대로 검증됩니다.
* Python 모드에서는 [`complex()`](../../python/builtins/functions.md#complex) 생성자를 사용하여 데이터를 검증합니다.
* JSON 모드에서는 [`complex()`](../../python/builtins/functions.md#complex) 생성자를 사용하여 문자열을 검증하고,
   숫자(정수와 float)는 실수부로 사용됩니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`complex`](../../python/builtins/functions.md#complex) 인스턴스만 허용됩니다. JSON 모드에서는 [`complex()`](../../python/builtins/functions.md#complex) 생성자가 받아들이는 문자열만 허용됩니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`complex`](../../python/builtins/functions.md#complex) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#fractionsfraction}

### 분수

*버전 v2.10에서 추가*


표준 라이브러리 타입: [`fractions.Fraction`](../../python/library/fractions.md#fractions.Fraction).

<h4>검증</h4>

* [`Fraction`](../../python/library/fractions.md#fractions.Fraction) 인스턴스는 그대로 검증됩니다.
* 정수, float, 문자열, [`decimal.Decimal`](../../python/library/decimal.md#decimal.Decimal) 인스턴스는 [`Fraction()`](../../python/library/fractions.md#fractions.Fraction) 생성자를
  사용하여 검증됩니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`Fraction`](../../python/library/fractions.md#fractions.Fraction) 인스턴스만 허용됩니다. JSON 모드에서는 엄격 모드가 효과가 없습니다.

<h4>직렬화</h4>

분수는 [Python](../concepts/serialization.md#python-mode) 모드와 [JSON](../concepts/serialization.md#json-mode) 모드 모두에서 문자열로 직렬화됩니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#datetime-types}

## 날짜 및 시간 타입

Pydantic은 표준 라이브러리 [`datetime`](../../python/library/datetime.md#module-datetime)의 다음 [날짜 및 시간](https://docs.python.org/library/datetime.html#available-types) 타입을 지원합니다.

!!! warning "현재 시간 모의하기"
    freezegun은 [`datetime`](../../python/library/datetime.md#module-datetime) 클래스를 자체 서브클래스로 대체하므로 Pydantic은 [freezegun](https://pypi.org/project/freezegun/)과 잘 동작하지 않습니다. 대신 [time-machine](https://pypi.org/project/time-machine/)을 사용하는 것이 좋습니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#datetimedatetime}

### datetime

표준 라이브러리 타입: [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime).

<h4>검증</h4>

* [`datetime`](../../python/library/datetime.md#datetime.datetime) 인스턴스는 그대로 검증됩니다.
* 문자열과 bytes는 두 가지 방식으로 검증됩니다.
    * [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 형식(datetime과 date 모두)을 따르는 문자열.
      자세한 내용은 [speedate](https://docs.rs/speedate/) 문서를 참고하세요.
    * [에포크](https://en.wikipedia.org/wiki/Unix_time) 이후의 초 또는 밀리초로 나타낸 유닉스 타임스탬프.
      자세한 내용은 [`val_temporal_unit`](config.md#pydantic.config.ConfigDict.val_temporal_unit) 구성 값을 참고하세요.
* 정수와 float(또는 정수나 float로 강제 변환할 수 있는 타입)는 문자열과 같은 의미 체계에 따라 유닉스 타임스탬프로
  검증됩니다.
* [`datetime.date`](../../python/library/datetime.md#datetime.date) 인스턴스는 허용되며, [`hour`](../../python/library/datetime.md#datetime.datetime.hour), [`minute`](../../python/library/datetime.md#datetime.datetime.minute),
  [`second`](../../python/library/datetime.md#datetime.datetime.second), [`microsecond`](../../python/library/datetime.md#datetime.datetime.microsecond) 어트리뷰트를 `0`으로,
  [`tzinfo`](../../python/library/datetime.md#datetime.datetime.tzinfo) 어트리뷰트를 `None`으로 설정하여 [`datetime`](../../python/library/datetime.md#datetime.datetime) 인스턴스로 변환됩니다.

!!! note
    ([RFC 9557](https://datatracker.ietf.org/doc/html/rfc9557.html)에 명시된) 이름 있는 시간대의 지원 상황은 [이 이슈](https://github.com/pydantic/pydantic/issues/12252)에서 확인할 수 있습니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`datetime`](../../python/library/datetime.md#datetime.datetime) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

<h4>제약 조건</h4>

datetime은 다음 제약 조건을 지원합니다(제약 조건 값은 [`datetime`](../../python/library/datetime.md#datetime.datetime) 인스턴스로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ---------- | -------------------------------------------------------- | ----------- |
| `le` | 값이 이 datetime보다 이전이거나 같아야 합니다. | N/A |
| `ge` | 값이 이 datetime보다 이후이거나 같아야 합니다. | N/A |
| `lt` | 값이 이 datetime보다 엄격히 이전이어야 합니다. | N/A |
| `gt` | 값이 이 datetime보다 엄격히 이후여야 합니다. | N/A |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt` 메타데이터 타입도 사용할 수 있습니다.

Pydantic은 허용되는 datetime 값을 더 제약하기 위한 다음 타입도 제공합니다.

* [`AwareDatetime`](types.md#pydantic.types.AwareDatetime): 입력에 시간대가 있어야 합니다.
* [`NaiveDatetime`](types.md#pydantic.types.NaiveDatetime): 입력에 시간대가 *없어야* 합니다.
* [`PastDatetime`](types.md#pydantic.types.PastDatetime): 검증 시점에 입력이 과거여야 합니다.
* [`FutureDatetime`](types.md#pydantic.types.FutureDatetime): 검증 시점에 입력이 미래여야 합니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`datetime`](../../python/library/datetime.md#datetime.datetime) 인스턴스만 허용됩니다. JSON 모드에서는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 형식(datetime*만*)을 따르는 문자열 또는 유닉스 타임스탬프만 허용됩니다.

<h4>예제</h4>

```python
from datetime import datetime
from typing import Annotated

from pydantic import AwareDatetime, BaseModel, Field


class Event(BaseModel):
    dt: Annotated[AwareDatetime, Field(gt=datetime(2000, 1, 1))]


event = Event(dt='2032-04-23T10:20:30.400+02:30')

print(event.model_dump())
"""
{'dt': datetime.datetime(2032, 4, 23, 10, 20, 30, 400000, tzinfo=TzInfo(9000))}
"""
print(event.model_dump_json())
#> {"dt":"2032-04-23T10:20:30.400000+02:30"}
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#datetimedate}

### 날짜

표준 라이브러리 타입: [`datetime.date`](../../python/library/datetime.md#datetime.date).

<h4>검증</h4>

* [`date`](../../python/library/datetime.md#datetime.date) 인스턴스는 그대로 검증됩니다.
* 문자열과 bytes는 두 가지 방식으로 검증됩니다.
    * [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 날짜 형식을 따르는 문자열.
      자세한 내용은 [speedate](https://docs.rs/speedate/) 문서를 참고하세요.
    * [에포크](https://en.wikipedia.org/wiki/Unix_time) 이후의 초 또는 밀리초로 나타낸 유닉스 타임스탬프.
      자세한 내용은 [`val_temporal_unit`](config.md#pydantic.config.ConfigDict.val_temporal_unit) 구성 값을 참고하세요.
* 검증에 실패하면, 시간 부분이 0이고 시간대 정보가 없는 경우에 한해 입력을
  (숫자를 포함하여) [datetime으로 검증](#datetimes)할 수 있습니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`date`](../../python/library/datetime.md#datetime.date) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

<h4>제약 조건</h4>

날짜는 다음 제약 조건을 지원합니다(제약 조건 값은 [`date`](../../python/library/datetime.md#datetime.date) 인스턴스로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ---------- | ---------------------------------------------------- | ----------- |
| `le` | 값이 이 날짜보다 이전이거나 같아야 합니다. | N/A |
| `ge` | 값이 이 날짜보다 이후이거나 같아야 합니다. | N/A |
| `lt` | 값이 이 날짜보다 엄격히 이전이어야 합니다. | N/A |
| `gt` | 값이 이 날짜보다 엄격히 이후여야 합니다. | N/A |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt` 메타데이터 타입도 사용할 수 있습니다.

Pydantic은 허용되는 날짜 값을 더 제약하기 위한 다음 타입도 제공합니다.

* [`PastDate`](types.md#pydantic.types.PastDate): 검증 시점에 입력이 과거여야 합니다.
* [`FutureDate`](types.md#pydantic.types.FutureDate): 검증 시점에 입력이 미래여야 합니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`date`](../../python/library/datetime.md#datetime.date) 인스턴스만 허용됩니다. JSON 모드에서는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 형식(날짜*만*)을 따르는 문자열 또는 유닉스 타임스탬프만 허용됩니다.

<h4>예제</h4>

```python
from datetime import date

from pydantic import BaseModel


class Birthday(BaseModel):
    d: date


my_birthday = Birthday(d=1679616000.0)

print(my_birthday.model_dump())
#> {'d': datetime.date(2023, 3, 24)}
print(my_birthday.model_dump_json())
#> {"d":"2023-03-24"}
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#datetimetime}

### 시간

표준 라이브러리 타입: [`datetime.time`](../../python/library/datetime.md#datetime.time).

<h4>검증</h4>

* [`time`](../../python/library/datetime.md#datetime.time) 인스턴스는 그대로 검증됩니다.
* 문자열과 bytes는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 시간 형식에 따라 검증됩니다.
* 정수와 float(또는 이러한 숫자로 강제 변환할 수 있는 값)는 초로 검증됩니다. 값은 86 399를 초과하지 않아야 합니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`time`](../../python/library/datetime.md#datetime.time) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

!!! note
    [IANA 시간대 데이터베이스](https://www.iana.org/time-zones)의 이름 있는 시간대([`zoneinfo`](../../python/library/zoneinfo.md#module-zoneinfo) 모듈 참고)는 time 객체와 함께 직렬화되지 *않습니다*. 이는 [`time.isoformat()`](../../python/library/datetime.md#datetime.time.isoformat) 메서드와 일치합니다.

<h4>제약 조건</h4>

시간은 다음 제약 조건을 지원합니다(제약 조건 값은 [`time`](../../python/library/datetime.md#datetime.time) 인스턴스로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ---------- | ---------------------------------------------------- | ----------- |
| `le` | 값이 이 시각보다 이전이거나 같아야 합니다. | N/A |
| `ge` | 값이 이 시각보다 이후이거나 같아야 합니다. | N/A |
| `lt` | 값이 이 시각보다 엄격히 이전이어야 합니다. | N/A |
| `gt` | 값이 이 시각보다 엄격히 이후여야 합니다. | N/A |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`time`](../../python/library/datetime.md#datetime.time) 인스턴스만 허용됩니다. JSON 모드에서는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 형식을 따르는 문자열만 허용됩니다.

<h4>예제</h4>

```python
from datetime import time

from pydantic import BaseModel


class Meeting(BaseModel):
    t: time


m = Meeting(t=time(4, 8, 16))

print(m.model_dump())
#> {'t': datetime.time(4, 8, 16)}
print(m.model_dump_json())
#> {"t":"04:08:16"}
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#datetimetimedelta}

### timedelta

표준 라이브러리 타입: [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta).

<h4>검증</h4>

* [`timedelta`](../../python/library/datetime.md#datetime.timedelta) 인스턴스는 그대로 검증됩니다.
* 문자열과 bytes는 다음 형식 중 하나의 기간으로 검증됩니다.
    * [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601#Durations) 기간 형식. 예: `P3DT12H30M5S`.
    * 선택적인 일수 다음에 선택적인 `HH:MM[:SS[.ffffff]]` 시간이 오는 형식. 예: `1 day, 01:02:03`,
      `2 days` 또는 `12:30:00`.

    자세한 내용은 [speedate](https://docs.rs/speedate/latest/speedate/struct.Duration.html) 문서를 참고하세요.
* 정수와 float(또는 이러한 숫자로 강제 변환할 수 있는 값)는 초로 검증됩니다.

<h4>제약 조건</h4>

timedelta는 다음 제약 조건을 지원합니다(제약 조건 값은 [`timedata`](../../python/library/datetime.md#datetime.timedelta) 인스턴스로 강제 변환할 수 있어야 합니다).

| 제약 조건 | 설명 | JSON 스키마 |
| ---------- | ---------------------------------------------------- ----- | ----------- |
| `le` | 값이 이 timedelta보다 작거나 같아야 합니다. | N/A |
| `ge` | 값이 이 timedelta보다 크거나 같아야 합니다. | N/A |
| `lt` | 값이 이 timedelta보다 엄격히 작아야 합니다. | N/A |
| `gt` | 값이 이 timedelta보다 엄격히 커야 합니다. | N/A |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `Le`, `Ge`, `Lt`, `Gt` 메타데이터 타입도 사용할 수 있습니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`timedelta`](../../python/library/datetime.md#datetime.timedelta) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`timedelta`](../../python/library/datetime.md#datetime.timedelta) 인스턴스만 허용됩니다. JSON 모드에서는 [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) 형식을 따르는 문자열만 허용됩니다.

<h4>예제</h4>

```python
from datetime import timedelta

from pydantic import BaseModel


class Model(BaseModel):
    td: timedelta


m = Model(td='P3DT12H30M5S')

print(m.model_dump())
#> {'td': datetime.timedelta(days=3, seconds=45005)}
print(m.model_dump_json())
#> {"td":"P3DT12H30M5S"}
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#enum}

## 열거형

표준 라이브러리 타입: [`enum.Enum`](../../python/library/enum.md#enum.Enum).

<h3>검증</h3>

* [`enum.Enum`](../../python/library/enum.md#enum.Enum) 타입을 직접 사용하면 모든 [`enum.Enum`](../../python/library/enum.md#enum.Enum) 인스턴스가 그대로 검증됩니다.
* [`enum.Enum`](../../python/library/enum.md#enum.Enum) 서브클래스를 타입으로 사용하면 열거형 멤버 또는 열거형 멤버의 [값](../../python/library/enum.md#enum.Enum.value)에 해당하는
  값이 그대로 검증됩니다.

<h3>직렬화</h3>

[Python 모드](../concepts/serialization.md#python-mode)에서 열거형 인스턴스는 있는 그대로 직렬화됩니다. [`use_enum_values`](config.md#pydantic.config.ConfigDict.use_enum_values) 구성 값을 설정하면 검증 중에 열거형의 [값](../../python/library/enum.md#enum.Enum.value)을 사용할 수 있습니다(따라서 직렬화 중에도 그 값이 사용됩니다).

[JSON 모드](../concepts/serialization.md#json-mode)에서 열거형 인스턴스는 그 [값](../../python/library/enum.md#enum.Enum.value)을 사용하여 직렬화됩니다.

<h3>예제</h3>

```python
from enum import Enum, IntEnum

from pydantic import BaseModel, ValidationError


class FruitEnum(str, Enum):
    PEAR = 'pear'
    BANANA = 'banana'


class ToolEnum(IntEnum):
    SPANNER = 1
    WRENCH = 2


class CookingModel(BaseModel):
    fruit: FruitEnum = FruitEnum.PEAR
    tool: ToolEnum = ToolEnum.SPANNER


print(CookingModel())
#> fruit=<FruitEnum.PEAR: 'pear'> tool=<ToolEnum.SPANNER: 1>
print(CookingModel(tool=2, fruit='banana'))
#> fruit=<FruitEnum.BANANA: 'banana'> tool=<ToolEnum.WRENCH: 2>
try:
    CookingModel(fruit='other')
except ValidationError as e:
    print(e)
    """
    1 validation error for CookingModel
    fruit
      Input should be 'pear' or 'banana' [type=enum, input_value='other', input_type=str]
    """
```

## None 타입

지원되는 타입: [`None`](../../python/builtins/constants.md#None), [`NoneType`](../../python/library/types.md#types.NoneType) 또는 `Literal[None]`(이들은 [동등합니다](https://typing.readthedocs.io/en/latest/spec/special-types.html#none)).

값으로 `None`만 허용합니다.

## 제네릭 컬렉션 타입

Pydantic은 내장 타입([`list`](../../python/builtins/stdtypes.md#list) 등)과 [`collections.abc`](../../python/library/collections.abc.md#module-collections.abc) 모듈의 추상 기반 클래스([`Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) 등)를 포함하여 다양한 제네릭 컬렉션 타입을 지원합니다.

대부분의 경우 추상 타입보다 내장 타입을 사용하는 것이 권장됩니다. [데이터 강제 변환](../concepts/models.md#data-conversion) 덕분에 [`list`](../../python/builtins/stdtypes.md#list)나 [`tuple`](../../python/builtins/stdtypes.md#tuple)을 사용하면 대부분의 다른 이터러블도 입력으로 허용되며 성능도 더 좋습니다.

!!! note "컬렉션 타입의 엄격성"
    컬렉션 타입에 [엄격 모드](../concepts/strict_mode.md)를 적용해도 내부 타입에는 엄격성이 적용되지 *않습니다*. 이는 앞으로 변경될 수 있습니다. [이 이슈](https://github.com/pydantic/pydantic/issues/12319)를 참고하세요.

!!! warning "신뢰할 수 없는 입력의 해시 충돌"
    CPython에서는 일부 해시(특히 정수의 해시)가 무작위화되지 않으므로, 조작된 값으로 [set](#sets)이나 [딕셔너리](#dictionaries)를 만들면 제곱 시간이 걸릴 수 있습니다. 입력을 신뢰할 수 없고 이것이 우려된다면 `max_length` 제약 조건을 사용하여 항목 수를 제한할 수 있습니다.

    ```python
    from typing import Annotated

    from pydantic import Field, TypeAdapter

    ta = TypeAdapter(Annotated[dict[int, int], Field(max_length=100)])
    ```

### 리스트

내장 타입: [`list`](../../python/builtins/stdtypes.md#list) (사용 중단된 별칭: [`typing.List`](../../python/library/typing.md#typing.List)).

<h4>검증</h4>

* [`list`](../../python/builtins/stdtypes.md#list), [`tuple`](../../python/builtins/stdtypes.md#tuple), [`set`](../../python/builtins/stdtypes.md#set), [`frozenset`](../../python/builtins/stdtypes.md#frozenset) 인스턴스 또는 [문자열](../../python/builtins/stdtypes.md#str), [bytes](../../python/builtins/stdtypes.md#bytes), [bytearray](../../python/builtins/stdtypes.md#bytearray), [dict](../../python/builtins/stdtypes.md#dict), [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping)이
  *아닌* 모든 이터러블을 허용합니다. [`list`](../../python/builtins/stdtypes.md#list) 인스턴스를 만듭니다.
* 제네릭 매개변수를 제공하면 리스트의 모든 항목에 적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

리스트는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `min_length` | 리스트에 항목이 최소 이 개수만큼 있어야 합니다 | [`minItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |
| `max_length` | 리스트에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`list`](../../python/builtins/stdtypes.md#list) 인스턴스만 유효합니다. 엄격 모드는 리스트의 항목에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python
from pydantic import BaseModel, Field


class Model(BaseModel):
    simple_list: list[object] | None = None
    list_of_ints: list[int] | None = Field(default=None, strict=True)


print(Model(simple_list=('1', '2', '3')).simple_list)
#> ['1', '2', '3']
print(Model(list_of_ints=['1', 2, 3]).list_of_ints)
#> [1, 2, 3]
```

### 튜플

내장 타입: [`tuple`](../../python/builtins/stdtypes.md#tuple) (사용 중단된 별칭: [`typing.Tuple`](../../python/library/typing.md#typing.Tuple)).

!!! note
    ([PEP 646](https://peps.python.org/pep-0646/)에 명시된) [언패킹된 튜플 타입](https://typing.python.org/en/latest/spec/generics.html#unpacking-tuple-types)은 아직 지원되지 *않으며*, [이 이슈](https://github.com/pydantic/pydantic/issues/5952)에서 진행 상황을 확인할 수 있습니다.

<h4>검증</h4>

* [`tuple`](../../python/builtins/stdtypes.md#tuple), [`list`](../../python/builtins/stdtypes.md#list), [`set`](../../python/builtins/stdtypes.md#set), [`frozenset`](../../python/builtins/stdtypes.md#frozenset) 인스턴스 또는 [문자열](../../python/builtins/stdtypes.md#str), [bytes](../../python/builtins/stdtypes.md#bytes), [bytearray](../../python/builtins/stdtypes.md#bytearray), [dict](../../python/builtins/stdtypes.md#dict), [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping)이
  *아닌* 모든 이터러블을 허용합니다. [`tuple`](../../python/builtins/stdtypes.md#tuple) 인스턴스를 만듭니다.
* [요소 타입](https://typing.python.org/en/latest/spec/tuples.html#tuple-type-form)이 지정되어 있으면 튜플의 항목에
  적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

리스트는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `min_length` | 튜플에 항목이 최소 이 개수만큼 있어야 합니다 | [`minItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |
| `max_length` | 튜플에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

또한 튜플의 형태에 따라 [`prefixItems`](https://json-schema.org/understanding-json-schema/reference/array#tupleValidation) JSON 스키마 키워드가 사용될 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`tuple`](../../python/builtins/stdtypes.md#tuple) 인스턴스만 유효합니다. 엄격 모드는 튜플의 항목에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python
from pydantic import BaseModel


class Model(BaseModel):
    simple_tuple: tuple | None = None
    tuple_of_different_types: tuple[int, float, bool] | None = None


print(Model(simple_tuple=[1, 2, 3, 4]).simple_tuple)
#> (1, 2, 3, 4)
print(Model(tuple_of_different_types=[3, 2, 1]).tuple_of_different_types)
#> (3, 2.0, True)
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingnamedtuple}

### 네임드 튜플

표준 라이브러리 타입: [`typing.NamedTuple`](../../python/library/typing.md#typing.NamedTuple) (그리고 [`collections.namedtuple()`](../../python/library/collections.md#collections.namedtuple) 팩토리 함수로 만든 타입. 이 경우 각 필드의 타입은 암시적으로 [`Any`](../../python/library/typing.md#typing.Any)가 됩니다).

<h4>검증</h4>

* [`tuple`](../../python/builtins/stdtypes.md#tuple)과 [`list`](../../python/builtins/stdtypes.md#list) 인스턴스를 허용합니다. 필드 정의에 따라 각 항목을 검증합니다.
* [`dict`](../../python/builtins/stdtypes.md#dict) 인스턴스를 허용합니다. 키는 네임드 튜플의 필드 이름과 일치해야 하며, 값은 필드 정의에 따라 검증됩니다.
* 네임드 튜플 클래스의 인스턴스를 허용합니다(필드는 재검증됩니다).

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 네임드 튜플은 튜플로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 배열로 직렬화됩니다.

<h4>예제</h4>

```python
from typing import NamedTuple

from pydantic import BaseModel


class Point(NamedTuple):
    x: int
    y: int


class Model(BaseModel):
    p: Point


model = Model(p=('1', 2))

print(model.model_dump())
#> {'p': (1, 2)}
```

### 집합

타입: [`set`](../../python/builtins/stdtypes.md#set) (또는 [`collections.abc.MutableSet`](../../python/library/collections.abc.md#collections.abc.MutableSet))과 [`frozenset`](../../python/builtins/stdtypes.md#frozenset) (또는 [`collections.abc.Set`](../../python/library/collections.abc.md#collections.abc.Set))(사용 중단된 별칭: [`typing.Set`](../../python/library/typing.md#typing.Set)과 [`typing.FrozenSet`](../../python/library/typing.md#typing.FrozenSet)).

<h4>검증</h4>

* [`set`](../../python/builtins/stdtypes.md#set), [`frozenset`](../../python/builtins/stdtypes.md#frozenset), [`tuple`](../../python/builtins/stdtypes.md#tuple), [`list`](../../python/builtins/stdtypes.md#list) 인스턴스 또는 [문자열](../../python/builtins/stdtypes.md#str), [bytes](../../python/builtins/stdtypes.md#bytes), [bytearray](../../python/builtins/stdtypes.md#bytearray), [dict](../../python/builtins/stdtypes.md#dict), [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping)이
  *아닌* 모든 이터러블을 허용합니다. [`set`](../../python/builtins/stdtypes.md#set) 또는 [`frozenset`](../../python/builtins/stdtypes.md#frozenset) 인스턴스를 만듭니다.
* 제네릭 매개변수를 제공하면 set/frozenset의 모든 항목에 적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

집합은 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `min_length` | 집합에 항목이 최소 이 개수만큼 있어야 합니다 | [`minItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |
| `max_length` | 집합에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`set`](../../python/builtins/stdtypes.md#set)/[`frozenset`](../../python/builtins/stdtypes.md#frozenset) 인스턴스만 유효합니다. 엄격 모드는 집합의 항목에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 집합은 있는 그대로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 배열로 직렬화됩니다.

<h4>예제</h4>

```python
from pydantic import BaseModel


class Model(BaseModel):
    simple_set: set | None = None
    set_of_ints: frozenset[int] | None = None


print(Model(simple_set=['1', '2', '3']).simple_set)
#> {'1', '2', '3'}
print(Model(set_of_ints=['1', '2', '3']).set_of_ints)
#> frozenset({1, 2, 3})
```

<h4>JSON 스키마</h4>

Pydantic은 [`collections.abc.Set`](../../python/library/collections.abc.md#collections.abc.Set) 인스턴스인 기본값을 가능한 한 정렬하려고 합니다.

### 데크

표준 라이브러리 타입: [`collections.deque`](../../python/library/collections.md#collections.deque) (사용 중단된 별칭: [`typing.Deque`](../../python/library/typing.md#typing.Deque)).

<h4>검증</h4>

(문자열, bytes, bytearray, 매핑을 제외한) 모든 이터러블을 받아 [`deque`](../../python/library/collections.md#collections.deque)로 변환하며, 각 항목은 매개변수 타입에 대해 검증됩니다. 입력이 이미 `deque` 인스턴스이면 [`maxlen`](../../python/library/collections.md#collections.deque.maxlen) 어트리뷰트가 유지됩니다.

<h4>제약 조건</h4>

데크는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `min_length` | 데크에 항목이 최소 이 개수만큼 있어야 합니다 | [`minItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |
| `max_length` | 데크에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`deque`](../../python/library/collections.md#collections.deque) 인스턴스만 유효합니다. 엄격 모드는 데크의 항목에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 데크는 있는 그대로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 배열로 직렬화됩니다.

<h4>예제</h4>

```python
from collections import deque

from pydantic import BaseModel


class Model(BaseModel):
    deque: deque[int]


print(Model(deque=[1, 2, 3]).deque)
#> deque([1, 2, 3])
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingsequence}

### 시퀀스

표준 라이브러리 타입: [`collections.abc.Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) (사용 중단된 별칭: [`typing.Sequence`](../../python/library/typing.md#typing.Sequence)).

대부분의 경우 [타입 강제 변환](../concepts/models.md#data-conversion)이 적용되므로 내장 타입([리스트](#lists)나 [튜플](#tuples) 등)을 사용하는 것이 좋습니다. 직렬화 중에 입력 타입을 유지하려는 경우 [`Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) 타입을 사용할 수 있습니다.

<h4>검증</h4>

(문자열, bytes, bytearray를 제외한) 모든 [`collections.abc.Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) 인스턴스가 허용됩니다. [`list()`](../../python/builtins/stdtypes.md#list) 생성자를 사용하여 리스트로 변환한 다음, 다시 원래 입력 타입으로 변환합니다.

!!! warning "문자열은 시퀀스로 취급되지 않습니다"
    문자열은 기술적으로 유효한 시퀀스 인스턴스이지만, 이는 의도하지 않은 경우가 많으며 흔한 버그의 원인입니다.

    따라서 Pydantic은 [`Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) 타입에 문자열과 bytes를 허용하지 *않습니다*(아래 예제 참고).

<h4>제약 조건</h4>

시퀀스는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `min_length` | 시퀀스에 항목이 최소 이 개수만큼 있어야 합니다 | [`minItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |
| `max_length` | 시퀀스에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxItems`](https://json-schema.org/understanding-json-schema/reference/array#length) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>직렬화</h4>

[Python 모드](../concepts/serialization.md#python-mode)에서 시퀀스는 있는 그대로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 배열로 직렬화됩니다.

<h4>예제</h4>

```python
from collections.abc import Sequence

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    sequence_of_strs: Sequence[str]


print(Model(sequence_of_strs=['a', 'bc']).sequence_of_strs)
#> ['a', 'bc']
print(Model(sequence_of_strs=('a', 'bc')).sequence_of_strs)
#> ('a', 'bc')

try:
    Model(sequence_of_strs='abc')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    sequence_of_strs
      'str' instances are not allowed as a Sequence value [type=sequence_str, input_value='abc', input_type=str]
    """
```

### 딕셔너리

내장 타입: [`dict`](../../python/builtins/stdtypes.md#dict).

<h4>검증</h4>

* [`dict`](../../python/builtins/stdtypes.md#dict) 인스턴스는 있는 그대로 허용됩니다.
* [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping) 인스턴스는 허용되며 [`dict`](../../python/builtins/stdtypes.md#dict)로 강제 변환됩니다.
* 키와 값의 제네릭 매개변수를 제공하면 적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

딕셔너리는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `min_length` | 딕셔너리에 항목이 최소 이 개수만큼 있어야 합니다 | [`minProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |
| `max_length` | 딕셔너리에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`dict`](../../python/builtins/stdtypes.md#dict) 인스턴스만 유효합니다. 엄격 모드는 딕셔너리의 키와 값에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: dict[str, int]


m = Model(x={'foo': 1})
print(m.model_dump())
#> {'x': {'foo': 1}}

try:
    Model(x='test')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    x
      Input should be a valid dictionary [type=dict_type, input_value='test', input_type=str]
    """
```

### 동결 딕셔너리

내장 타입: `frozendict`.

!!! version "버전 v2.14에서 추가"
    Python 3.15에 새로 추가된 `frozendict` 타입이 Pydantic에서 지원됩니다.


<h4>검증</h4>

* `frozendict` 인스턴스는 있는 그대로 허용됩니다.
* [`dict`](../../python/builtins/stdtypes.md#dict)와 [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping) 인스턴스는 허용되며 `frozendict`로 강제 변환됩니다.
* 키와 값의 제네릭 매개변수를 제공하면 적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

[딕셔너리](#dictionaries)와 마찬가지로 동결 딕셔너리는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `min_length` | 딕셔너리에 항목이 최소 이 개수만큼 있어야 합니다 | [`minProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |
| `max_length` | 딕셔너리에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 `frozendict` 인스턴스만 유효합니다. 엄격 모드는 동결 딕셔너리의 키와 값에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python {requires="3.15" lint="skip"}
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: frozendict[str, int]


m = Model(x={'foo': 1})
print(m.model_dump())
#> {'x': frozendict({'foo': 1})}

try:
    Model(x='test')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    x
      Input should be a valid frozendict [type=frozen_dict_type, input_value='test', input_type=str]
    """
```

### 순서 있는 딕셔너리

표준 라이브러리 타입: [`collections.OrderedDict`](../../python/library/collections.md#collections.OrderedDict) (사용 중단된 별칭: [`typing.OrderedDict`](../../python/library/typing.md#typing.OrderedDict)).

<h4>검증</h4>

* [`OrderedDict`](../../python/library/collections.md#collections.OrderedDict) 인스턴스는 있는 그대로 허용됩니다.
* [`dict`](../../python/builtins/stdtypes.md#dict)와 [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping) 인스턴스는 허용되며 [`OrderedDict`](../../python/library/collections.md#collections.OrderedDict)로 강제 변환됩니다.
* 키와 값의 제네릭 매개변수를 제공하면 적절한 검증이 적용됩니다.

<h4>제약 조건</h4>

[딕셔너리](#dictionaries)와 마찬가지로 순서 있는 딕셔너리는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `min_length` | 딕셔너리에 항목이 최소 이 개수만큼 있어야 합니다 | [`minProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |
| `max_length` | 딕셔너리에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`OrderedDict`](../../python/library/collections.md#collections.OrderedDict) 인스턴스만 유효합니다. 엄격 모드는 순서 있는 딕셔너리의 키와 값에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python {requires="3.12"}
from collections import OrderedDict

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: OrderedDict[str, int]


m = Model(x={'foo': 1})
print(m.model_dump())
#> {'x': OrderedDict({'foo': 1})}

try:
    Model(x='test')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    x
      Input should be a valid OrderedDict [type=ordered_dict_type, input_value='test', input_type=str]
    """
```

### 카운터

표준 라이브러리 타입: [`collections.Counter`](../../python/library/collections.md#collections.Counter) (사용 중단된 별칭: [`typing.Counter`](../../python/library/typing.md#typing.Counter)).

<h4>검증</h4>

* [`Counter`](../../python/library/collections.md#collections.Counter) 인스턴스는 있는 그대로 허용됩니다.
* [`dict`](../../python/builtins/stdtypes.md#dict)와 [매핑](https://docs.python.org/3.15/c-api/mapping.html#mapping) 인스턴스는 허용되며 [`Counter`](../../python/library/collections.md#collections.Counter)로 강제 변환됩니다.
* 키의 제네릭 매개변수를 제공하면 적절한 검증이 적용됩니다. 값은 항상 [정수](#integers)로 검증됩니다.

<h4>제약 조건</h4>

[딕셔너리](#dictionaries)와 마찬가지로 카운터는 다음 제약 조건을 지원합니다.

| 제약 조건 | 설명 | JSON 스키마 |
| -------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `min_length` | 카운터에 항목이 최소 이 개수만큼 있어야 합니다 | [`minProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |
| `max_length` | 카운터에 항목이 최대 이 개수만큼 있어야 합니다 | [`maxProperties`](https://json-schema.org/understanding-json-schema/reference/object#size) 키워드 |

이러한 제약 조건은 [`Field()`](fields.md#pydantic.fields.Field) 함수를 사용하여 제공할 수 있습니다. [`annotated-types`](https://github.com/annotated-types/annotated-types) 라이브러리의 `MinLen`과 `MaxLen` 메타데이터 타입도 사용할 수 있습니다.

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`Counter`](../../python/library/collections.md#collections.Counter) 인스턴스만 유효합니다. 엄격 모드는 카운터의 키와 값에는 적용되지 *않습니다*. 이를 적용하려면 매개변수 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python
from collections import Counter

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: Counter[str]


m = Model(x={'foo': '1'})
print(m.model_dump())
#> {'x': Counter({'foo': 1})}

try:
    Model(x='test')
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    x
      Input should be a valid Counter [type=counter_type, input_value='test', input_type=str]
    """
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typeddict}

### TypedDict

표준 라이브러리 타입: [`typing.TypedDict`](../../python/library/typing.md#typing.TypedDict) ([타이핑 명세](https://typing.python.org/en/latest/spec/typeddict.html)도 참고하세요).

!!! note
    런타임 제한으로 인해 Python 3.12 이하를 사용할 때 Pydantic은 [`typing_extensions`](https://typing-extensions.readthedocs.io/en/latest/)의 [`TypedDict`](https://typing-extensions.readthedocs.io/en/latest/#typing_extensions.TypedDict) 타입을 사용할 것을 요구합니다.

[`TypedDict`](../../python/library/typing.md#typing.TypedDict)는 모든 인스턴스가 특정 키 집합을 가질 것으로 예상되고, 각 키가 일관된 타입의 값과 연관되는 딕셔너리 타입을 선언합니다.

이 타입은 [구성을 지원합니다](../concepts/config.md#configuration-on-other-supported-types).

<h4>엄격성</h4>

[엄격 모드](../concepts/strict_mode.md)에서는 [`dict`](../../python/builtins/stdtypes.md#dict) 인스턴스만 유효합니다(느슨한 모드에서는 매핑도 유효합니다). 엄격 모드는 TypedDict의 값에는 적용되지 *않습니다*. 이를 적용하려면 값 타입에 엄격 제약 조건을 적용해야 합니다.

<h4>예제</h4>

```python
from typing_extensions import TypedDict

from pydantic import TypeAdapter, ValidationError


class User(TypedDict):
    name: str
    id: int


ta = TypeAdapter(User)

print(ta.validate_python({'name': 'foo', 'id': 1}))
#> {'name': 'foo', 'id': 1}

try:
    ta.validate_python({'name': 'foo'})
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    id
      Field required [type=missing, input_value={'name': 'foo'}, input_type=dict]
    """
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingiterable}

### 이터러블

표준 라이브러리 타입: [`collections.abc.Iterable`](../../python/library/collections.abc.md#collections.abc.Iterable) (사용 중단된 별칭: [`typing.Iterable`](../../python/library/typing.md#typing.Iterable)).

<h4>검증</h4>

이터러블은 지연 검증되며, 순회할 수 있는 내부 데이터 구조로 감싸집니다(순회하면서 항목의 타입을 검증합니다). 즉 리스트 같은 구체적인 컨테이너를 제공하더라도 검증된 타입은 [`list`](../../python/builtins/stdtypes.md#list)가 *아닙니다*. 하지만 Pydantic은 입력 값에서 [이터레이터](https://docs.python.org/3.15/c-api/iter.html#iterator)를 가져와(값에 [`iter()`](../../python/builtins/functions.md#iter)를 호출하여) 입력 값이 이터러블인지 확인합니다.

무한 이터레이터를 사용하는 경우(이 경우 입력을 즉시 검증하면 무한 루프가 됩니다)가 아니라면, 대신 구체적인 컬렉션 타입([리스트](#lists) 등)을 사용하는 것이 권장됩니다.

<h4>예제</h4>

```python
from collections.abc import Iterable

from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    f: Iterable[str]


m = Model(f=[1, 2])  # Validates fine

try:
    next(m.f)
except ValidationError as e:
    print(e)
    """
    1 validation error for ValidatorIterator
    0
      Input should be a valid string [type=string_type, input_value=1, input_type=int]
    """
```

## 콜러블

표준 라이브러리 타입: [`collections.abc.Callable`](../../python/library/collections.abc.md#collections.abc.Callable) (사용 중단된 별칭: [`typing.Callable`](../../python/library/typing.md#typing.Callable)).

<h3>검증</h3>

Pydantic은 입력이 [콜러블](../../python/builtins/functions.md#callable)인지만 ([`callable()`](https://docs.python.org/3/library/functions.html#callable) 함수를 사용하여) 검증합니다. 매개변수의 수나 타입, 반환값의 타입은 검증하지 *않습니다*.

```python
from collections.abc import Callable

from pydantic import BaseModel


class Foo(BaseModel):
    callback: Callable[[int], int]


m = Foo(callback=lambda x: x)
print(m)
#> callback=<function <lambda> at 0x0123456789ab>
```

<h3>직렬화</h3>

콜러블은 있는 그대로 직렬화됩니다. 콜러블은 [JSON 모드](../concepts/serialization.md#json-mode)에서 직렬화할 수 없습니다([`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)가 발생합니다).

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#ip-address-types}

## IP 주소

표준 라이브러리 타입:

* [`ipaddress.IPv4Address`](../../python/library/ipaddress.md#ipaddress.IPv4Address)
* [`ipaddress.IPv4Interface`](../../python/library/ipaddress.md#ipaddress.IPv4Interface)
* [`ipaddress.IPv4Network`](../../python/library/ipaddress.md#ipaddress.IPv4Network)
* [`ipaddress.IPv6Address`](../../python/library/ipaddress.md#ipaddress.IPv6Address)
* [`ipaddress.IPv6Interface`](../../python/library/ipaddress.md#ipaddress.IPv6Interface)
* [`ipaddress.IPv6Network`](../../python/library/ipaddress.md#ipaddress.IPv6Network)

함께 보기: Pydantic 타입 [`IPvAnyAddress`](networks.md#pydantic.networks.IPvAnyAddress), [`IPvAnyInterface`](networks.md#pydantic.networks.IPvAnyInterface), [`IPvAnyNetwork`](networks.md#pydantic.networks.IPvAnyNetwork).

<h3>검증</h3>

* 인스턴스는 그대로 검증됩니다.
* 그 밖의 입력 값은 해당 주소 타입의 생성자에 전달됩니다.

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 주소 타입만 허용됩니다. JSON 모드에서는 엄격 모드일 때 문자열만 허용되고, 느슨한 모드에서는 정수도 허용됩니다(예: `3232235521`은 `IPv4Address('192.168.0.1')`로 검증됩니다).

<h3>직렬화</h3>

[Python 모드](../concepts/serialization.md#python-mode)에서 IP 주소는 있는 그대로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

## UUID

표준 라이브러리 타입: [`uuid.UUID`](../../python/library/uuid.md#uuid.UUID).

<h3>검증</h3>

* [`UUID`](../../python/library/uuid.md#uuid.UUID) 인스턴스는 그대로 검증됩니다.
* 문자열과 bytes는 UUID로 검증되고 [`UUID`](../../python/library/uuid.md#uuid.UUID) 인스턴스로 변환됩니다.

<h3>제약 조건</h3>

[`UUID`](../../python/library/uuid.md#uuid.UUID) 타입은 `version` 제약 조건을 지원합니다. [`UuidVersion`](types.md#pydantic.types.UuidVersion) 메타데이터 타입을 사용할 수 있습니다.

Pydantic은 편의를 위한 별칭으로 다음 타입도 제공합니다: [`UUID1`](types.md#pydantic.types.UUID1), [`UUID3`](types.md#pydantic.types.UUID3), [`UUID4`](types.md#pydantic.types.UUID4), [`UUID5`](types.md#pydantic.types.UUID5), [`UUID6`](types.md#pydantic.types.UUID6), [`UUID7`](types.md#pydantic.types.UUID7), [`UUID8`](types.md#pydantic.types.UUID8).

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 [`UUID`](../../python/library/uuid.md#uuid.UUID) 인스턴스만 허용됩니다. JSON 모드에서는 엄격 모드가 효과가 없습니다.

<h3>직렬화</h3>

[Python 모드](../concepts/serialization.md#python-mode)에서 UUID는 있는 그대로 직렬화됩니다. [JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.

<h3>예제</h3>

```python
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel
from pydantic.types import UUID7, UuidVersion


class Model(BaseModel):
    u1: UUID7
    u2: Annotated[UUID, UuidVersion(4)]


print(
    Model(
        u1='01999b2c-8353-749b-8dac-859307fae22b',
        u2=UUID('125725f3-e1b4-44e3-90c3-1a20eab12da5'),
    )
)
"""
u1=UUID('01999b2c-8353-749b-8dac-859307fae22b') u2=UUID('125725f3-e1b4-44e3-90c3-1a20eab12da5')
"""
```

## 타입

내장 타입: [`type`](../../python/builtins/functions.md#type) (사용 중단된 별칭: [`typing.Type`](../../python/library/typing.md#typing.Type)).

<h3>검증</h3>

타입 인수의 서브클래스인 모든 타입을 허용합니다. 예를 들어 `type[str]`을 사용하면 [`str`](../../python/builtins/stdtypes.md#str) 클래스 또는 [`str`](../../python/builtins/stdtypes.md#str)의 모든 서브클래스를 입력으로 허용합니다. 타입 인수를 제공하지 않으면(즉 `type`을 어노테이션으로 사용하면) 모든 클래스를 허용합니다.

<h3>직렬화</h3>

타입은 있는 그대로 직렬화됩니다. 타입은 [JSON 모드](../concepts/serialization.md#json-mode)에서 직렬화할 수 없습니다([`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)가 발생합니다).

```python
from pydantic import BaseModel, ValidationError


class Foo:
    pass


class Bar(Foo):
    pass


class Other:
    pass


class SimpleModel(BaseModel):
    just_subclasses: type[Foo]


SimpleModel(just_subclasses=Foo)
SimpleModel(just_subclasses=Bar)
try:
    SimpleModel(just_subclasses=Other)
except ValidationError as e:
    print(e)
    """
    1 validation error for SimpleModel
    just_subclasses
      Input should be a subclass of Foo [type=is_subclass_of, input_value=<class '__main__.Other'>, input_type=type]
    """
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingliteral}

## 리터럴

타이핑 구문: [`typing.Literal`](../../python/library/typing.md#typing.Literal) ([타이핑 명세](https://typing.python.org/en/latest/spec/literal.html#literal)도 참고하세요).

리터럴을 사용하면 특정 리터럴 값만 허용할 수 있습니다.

Pydantic은 리터럴 값을 검증할 때 [엄격 모드](../concepts/strict_mode.md) 동작을 적용한다는 점에 유의하세요([이 이슈](https://github.com/pydantic/pydantic/issues/9991) 참고).

<h3>예제</h3>

```python
from typing import Literal

from pydantic import BaseModel, ValidationError


class Pie(BaseModel):
    flavor: Literal['apple', 'pumpkin']
    quantity: Literal[1, 2] = 1


Pie(flavor='apple')
Pie(flavor='pumpkin')
try:
    Pie(flavor='cherry')
except ValidationError as e:
    print(str(e))
    """
    1 validation error for Pie
    flavor
      Input should be 'apple' or 'pumpkin' [type=literal_error, input_value='cherry', input_type=str]
    """

try:
    Pie(flavor='apple', quantity='1')
except ValidationError as e:
    print(str(e))
    """
    1 validation error for Pie
    quantity
      Input should be 1 or 2 [type=literal_error, input_value='1', input_type=str]
    """
```

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingany}

## Any

타입: [`typing.Any`](../../python/library/typing.md#typing.Any) 또는 [`object`](../../python/builtins/functions.md#object).

`None`을 포함한 모든 값을 허용합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typinghashable}

## 해시 가능 객체

표준 라이브러리 타입: [`collections.abc.Hashable`](../../python/library/collections.abc.md#collections.abc.Hashable) (사용 중단된 별칭: [`typing.Hashable`](../../python/library/typing.md#typing.Hashable)).

<h3>검증</h3>

해시 가능한 모든 값(`isinstance(value, Hashable)`을 사용).

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#typingpattern}

## 정규식 패턴

표준 라이브러리 타입: [`re.Pattern`](../../python/library/re.md#re.Pattern) (사용 중단된 별칭: [`typing.Pattern`](../../python/library/typing.md#typing.Pattern)).

<h3>검증</h3>

* [`Pattern`](../../python/library/re.md#re.Pattern) 인스턴스의 경우, [`pattern`](../../python/library/re.md#re.Pattern.pattern) 어트리뷰트가 올바른 타입인지 확인합니다
  ([`Pattern`](../../python/library/re.md#re.Pattern) 타입 매개변수에 따라 [`str`](../../python/builtins/stdtypes.md#str) 또는
  [`bytes`](../../python/builtins/stdtypes.md#bytes)).
* 타입 매개변수가 [`str`](../../python/builtins/stdtypes.md#str) 또는 [`bytes`](../../python/builtins/stdtypes.md#bytes)이면, [`str`](../../python/builtins/stdtypes.md#str) (또는 각각 [`bytes`](../../python/builtins/stdtypes.md#bytes)) 타입의 입력 값을
  [`re.compile()`](../../python/library/re.md#re.compile)로 컴파일하려고 시도합니다.

<h3>직렬화</h3>

[Python 모드](../concepts/serialization.md#python-mode)에서 [`Pattern`](../../python/library/re.md#re.Pattern) 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다(플래그는 현재 유지되지 *않는다는* 점에 유의하세요).

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#pathlibpath}

## 경로

표준 라이브러리 타입:

* [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path).
* [`pathlib.PurePath`](../../python/library/pathlib.md#pathlib.PurePath).
* [`pathlib.PosixPath`](../../python/library/pathlib.md#pathlib.PosixPath).
* [`pathlib.WindowsPath`](../../python/library/pathlib.md#pathlib.WindowsPath).
* [`pathlib.PurePosixPath`](../../python/library/pathlib.md#pathlib.PurePosixPath).
* [`pathlib.PureWindowsPath`](../../python/library/pathlib.md#pathlib.PureWindowsPath).
* [`os.PathLike`](../../python/library/os.md#os.PathLike) ([`str`](../../python/builtins/stdtypes.md#str), [`bytes`](../../python/builtins/stdtypes.md#bytes) 또는 [`Any`](../../python/library/typing.md#typing.Any)로 매개변수화해야 합니다).

<h3>검증</h3>

* Path 인스턴스는 그대로 검증됩니다.
* 문자열은 허용되며 타입 생성자에 전달됩니다. [`os.PathLike`](../../python/library/os.md#os.PathLike)를 사용한 경우,
  [`bytes`](../../python/builtins/stdtypes.md#bytes) 타입으로 매개변수화했다면 bytes도 허용됩니다.

<h3>엄격성</h3>

[엄격 모드](../concepts/strict_mode.md)에서는 Path 인스턴스만 허용됩니다. JSON 모드에서는 엄격 모드가 효과가 없습니다.

<h3>직렬화</h3>

[Python 모드](../concepts/serialization.md#python-mode)에서 Path 인스턴스는 있는 그대로 직렬화됩니다.

[JSON 모드](../concepts/serialization.md#json-mode)에서는 문자열로 직렬화됩니다.
