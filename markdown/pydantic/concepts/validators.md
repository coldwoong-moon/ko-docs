<!-- 원문: https://docs.pydantic.dev/2.14/concepts/validators/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic의 [내장 검증 기능](fields.md#field-constraints) 외에도,
필드와 모델 수준에서 사용자 정의 검증기를 활용하여 더 복잡한 제약 조건을 적용하고
데이터의 무결성을 보장할 수 있습니다.

!!! tip
    관련 검증기 섹션으로 바로 이동하고 싶으신가요?

    <div class="grid cards" markdown>

    *   필드 검증기

        ---

        * [필드 *after* 검증기](#field-after-validator)
        * [필드 *before* 검증기](#field-before-validator)
        * [필드 *plain* 검증기](#field-plain-validator)
        * [필드 *wrap* 검증기](#field-wrap-validator)

    *   모델 검증기

        ---

        * [모델 *before* 검증기](#model-before-validator)
        * [모델 *after* 검증기](#model-after-validator)
        * [모델 *wrap* 검증기](#model-wrap-validator)

    </div>

## 필드 검증기

??? api "API 문서"
    [`pydantic.functional_validators.WrapValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.WrapValidator)<br>
    [`pydantic.functional_validators.PlainValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.PlainValidator)<br>
    [`pydantic.functional_validators.BeforeValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.BeforeValidator)<br>
    [`pydantic.functional_validators.AfterValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.AfterValidator)<br>
    [`pydantic.functional_validators.field_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.field_validator)<br>

가장 단순한 형태의 필드 검증기는 검증할 값을 인자로 받아 **검증된 값을 반환**하는 콜러블입니다.
이 콜러블은 특정 조건을 확인하거나([검증 에러 발생시키기](#raising-validation-errors) 참조)
검증된 값을 변경(강제 변환 또는 변형)할 수 있습니다.

**네 가지** 유형의 검증기를 사용할 수 있습니다. 모두 [어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하거나,
[클래스 메서드](../../python/builtins/functions.md#classmethod)에 적용하는 [`@field_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.field_validator) 데코레이터를
사용하여 정의할 수 있습니다:

* ***After* 검증기**: Pydantic의 내부 검증 후에 실행됩니다. 일반적으로 타입 안전성이 더 높으므로 구현하기 더 쉽습니다.
{#field-after-validator}

    === "어노테이션 패턴"

        다음은 검증 검사를 수행하고 값을 변경하지 않고 반환하는 검증기의 예제입니다.

        ```python
        from typing import Annotated

        from pydantic import AfterValidator, BaseModel, ValidationError


        def is_even(value: int) -> int:
            if value % 2 == 1:
                raise ValueError(f'{value} is not an even number')
            return value  # (1)!


        class Model(BaseModel):
            number: Annotated[int, AfterValidator(is_even)]


        try:
            Model(number=1)
        except ValidationError as err:
            print(err)
            """
            1 validation error for Model
            number
              Value error, 1 is not an even number [type=value_error, input_value=1, input_type=int]
            """
        ```

        1. 검증된 값을 반환하는 것이 중요하다는 점에 유의하세요.

    === "데코레이터"

        다음은 검증 검사를 수행하고 값을 변경하지 않고 반환하는 검증기의 예제이며,
        이번에는 [`field_validator()`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.field_validator) 데코레이터를 사용합니다.

        ```python
        from pydantic import BaseModel, ValidationError, field_validator


        class Model(BaseModel):
            number: int

            @field_validator('number', mode='after')  # (1)!
            @classmethod
            def is_even(cls, value: int) -> int:
                if value % 2 == 1:
                    raise ValueError(f'{value} is not an even number')
                return value  # (2)!


        try:
            Model(number=1)
        except ValidationError as err:
            print(err)
            """
            1 validation error for Model
            number
              Value error, 1 is not an even number [type=value_error, input_value=1, input_type=int]
            """
        ```

        1. `'after'`는 데코레이터의 기본 모드이며 생략할 수 있습니다.
        2. 검증된 값을 반환하는 것이 중요하다는 점에 유의하세요.

    ??? example "값을 변경하는 예제"
        다음은 검증된 값을 변경하는 검증기의 예제입니다(예외가 발생하지 않습니다).

        === "어노테이션 패턴"

            ```python
            from typing import Annotated

            from pydantic import AfterValidator, BaseModel


            def double_number(value: int) -> int:
                return value * 2


            class Model(BaseModel):
                number: Annotated[int, AfterValidator(double_number)]


            print(Model(number=2))
            #> number=4
            ```

        === "데코레이터"

            ```python
            from pydantic import BaseModel, field_validator


            class Model(BaseModel):
                number: int

                @field_validator('number', mode='after')  # (1)!
                @classmethod
                def double_number(cls, value: int) -> int:
                    return value * 2


            print(Model(number=2))
            #> number=4
            ```

            1. `'after'`는 데코레이터의 기본 모드이며 생략할 수 있습니다.

* ***Before* 검증기**: Pydantic의 내부 구문 분석과 검증(예: `str`을 `int`로 강제 변환) 전에 실행됩니다.
  [*after* 검증기](#field-after-validator)보다 유연하지만, 이론적으로 임의의 객체일 수 있는 원시 입력도 처리해야
  합니다. 또한 검증기 함수의 뒷부분에서 [검증 에러](#raising-validation-errors)를 발생시킨다면 값을 직접 변경하지
  않아야 합니다. [유니언](unions.md)을 사용하는 경우 변경된 값이 다른 검증기에 전달될 수
  있기 때문입니다.
  {#field-before-validator}

    이 콜러블이 반환한 값은 이후 Pydantic이 제공된 타입 어노테이션에 대해 검증합니다.

    === "어노테이션 패턴"

        ```python
        from typing import Annotated, Any

        from pydantic import BaseModel, BeforeValidator, ValidationError


        def ensure_list(value: Any) -> Any:  # (1)!
            if not isinstance(value, list):  # (2)!
                return [value]
            else:
                return value


        class Model(BaseModel):
            numbers: Annotated[list[int], BeforeValidator(ensure_list)]


        print(Model(numbers=2))
        #> numbers=[2]
        try:
            Model(numbers='str')
        except ValidationError as err:
            print(err)  # (3)!
            """
            1 validation error for Model
            numbers.0
              Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='str', input_type=str]
            """
        ```

        1. `value`의 타입 힌트로 [`Any`](../../python/library/typing.md#typing.Any)를 사용한 점에 주목하세요. *Before* 검증기는 무엇이든 될 수 있는
           원시 입력을 받습니다.

        2. 보통 `list` 타입에 대해 성공적으로 검증될 다른 시퀀스 타입(튜플 등)도 확인하는 것이 좋을 수 있다는 점에
           유의하세요. *Before* 검증기는 더 많은 유연성을 제공하지만, 가능한 모든 경우를
           고려해야 합니다.

        3. `ensure_list` 검증기가 원래 입력 타입에 대해 작업을 수행했는지와 관계없이, Pydantic은 여전히
           `int` 타입에 대해 검증을 수행합니다.

    === "데코레이터"

        ```python
        from typing import Any

        from pydantic import BaseModel, ValidationError, field_validator


        class Model(BaseModel):
            numbers: list[int]

            @field_validator('numbers', mode='before')
            @classmethod
            def ensure_list(cls, value: Any) -> Any:  # (1)!
                if not isinstance(value, list):  # (2)!
                    return [value]
                else:
                    return value


        print(Model(numbers=2))
        #> numbers=[2]
        try:
            Model(numbers='str')
        except ValidationError as err:
            print(err)  # (3)!
            """
            1 validation error for Model
            numbers.0
              Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='str', input_type=str]
            """
        ```

        1. `value`의 타입 힌트로 [`Any`](../../python/library/typing.md#typing.Any)를 사용한 점에 주목하세요. *Before* 검증기는 무엇이든 될 수 있는
           원시 입력을 받습니다.

        2. 보통 `list` 타입에 대해 성공적으로 검증될 다른 시퀀스 타입(튜플 등)도 확인하는 것이 좋을 수 있다는 점에
           유의하세요. *Before* 검증기는 더 많은 유연성을 제공하지만, 가능한 모든 경우를
           고려해야 합니다.

        3. `ensure_list` 검증기가 원래 입력 타입에 대해 작업을 수행했는지와 관계없이, Pydantic은 여전히
           `int` 타입에 대해 검증을 수행합니다.

* ***Plain* 검증기**: *before* 검증기와 비슷하게 동작하지만 반환 후 **즉시 검증을 종료**하므로,
  더 이상 검증기가 호출되지 않으며 Pydantic은 필드 타입에 대한 내부 검증을 전혀 수행하지 않습니다.
  {#field-plain-validator}

    === "어노테이션 패턴"

        ```python
        from typing import Annotated, Any

        from pydantic import BaseModel, PlainValidator


        def val_number(value: Any) -> Any:
            if isinstance(value, int):
                return value * 2
            else:
                return value


        class Model(BaseModel):
            number: Annotated[int, PlainValidator(val_number)]


        print(Model(number=4))
        #> number=8
        print(Model(number='invalid'))  # (1)!
        #> number='invalid'
        ```

        1. `'invalid'`는 `int` 타입에 대해 유효하지 않아야 하지만, Pydantic은 이 입력을 받아들입니다.

    === "데코레이터"

        ```python
        from typing import Any

        from pydantic import BaseModel, field_validator


        class Model(BaseModel):
            number: int

            @field_validator('number', mode='plain')
            @classmethod
            def val_number(cls, value: Any) -> Any:
                if isinstance(value, int):
                    return value * 2
                else:
                    return value


        print(Model(number=4))
        #> number=8
        print(Model(number='invalid'))  # (1)!
        #> number='invalid'
        ```

        1. `'invalid'`는 `int` 타입에 대해 유효하지 않아야 하지만, Pydantic은 이 입력을 받아들입니다.

* ***Wrap* 검증기**: 가장 유연합니다. Pydantic과 다른 검증기가 입력을 처리하기 전이나 후에
  코드를 실행할 수 있고, 값을 일찍 반환하거나 에러를 발생시켜 즉시 검증을
  종료할 수도 있습니다.
  {#field-wrap-validator}

    이러한 검증기는 **필수** 추가 매개변수 *handler*와 함께 정의해야 합니다. 이는 검증할 값을 인자로 받는
    콜러블입니다. 내부적으로 이 핸들러는 값의 검증을 Pydantic에 위임합니다. 핸들러 호출을 [`try..except`][handling exceptions]
    블록으로 감싸거나 아예 호출하지 않아도 됩니다.

    [handling exceptions]: https://docs.python.org/3/tutorial/errors.html#handling-exceptions

    === "어노테이션 패턴"

        ```python {lint="skip"}
        from typing import Any

        from typing import Annotated

        from pydantic import BaseModel, Field, ValidationError, ValidatorFunctionWrapHandler, WrapValidator


        def truncate(value: Any, handler: ValidatorFunctionWrapHandler) -> str:
            try:
                return handler(value)
            except ValidationError as err:
                if err.errors()[0]['type'] == 'string_too_long':
                    return handler(value[:5])
                else:
                    raise


        class Model(BaseModel):
            my_string: Annotated[str, Field(max_length=5), WrapValidator(truncate)]


        print(Model(my_string='abcde'))
        #> my_string='abcde'
        print(Model(my_string='abcdef'))
        #> my_string='abcde'
        ```

    === "데코레이터"

        ```python {lint="skip"}
        from typing import Any

        from typing import Annotated

        from pydantic import BaseModel, Field, ValidationError, ValidatorFunctionWrapHandler, field_validator


        class Model(BaseModel):
            my_string: Annotated[str, Field(max_length=5)]

            @field_validator('my_string', mode='wrap')
            @classmethod
            def truncate(cls, value: Any, handler: ValidatorFunctionWrapHandler) -> str:
                try:
                    return handler(value)
                except ValidationError as err:
                    if err.errors()[0]['type'] == 'string_too_long':
                        return handler(value[:5])
                    else:
                        raise


        print(Model(my_string='abcde'))
        #> my_string='abcde'
        print(Model(my_string='abcdef'))
        #> my_string='abcde'
        ```

!!! note "기본값의 검증"
    [필드 문서](fields.md#validate-default-values)에서 언급했듯이, 필드의 기본값은 그렇게 하도록 설정하지 않는 한
    검증되지 *않으며*, 따라서 사용자 정의 검증기도 적용되지 않습니다.

### 어떤 검증기 패턴을 사용할까

두 방식 모두 같은 일을 할 수 있지만, 각 패턴은 서로 다른 이점을 제공합니다.

#### 어노테이션 패턴 사용하기

[어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하는 주요 이점 중 하나는 검증기를 재사용할 수 있게
만드는 것입니다:

```python
from typing import Annotated

from pydantic import AfterValidator, BaseModel


def is_even(value: int) -> int:
    if value % 2 == 1:
        raise ValueError(f'{value} is not an even number')
    return value


EvenNumber = Annotated[int, AfterValidator(is_even)]


class Model1(BaseModel):
    my_number: EvenNumber


class Model2(BaseModel):
    other_number: Annotated[EvenNumber, AfterValidator(lambda v: v + 2)]


class Model3(BaseModel):
    list_of_even_numbers: list[EvenNumber]  # (1)!
```

1. [어노테이션 패턴](fields.md#the-annotated-pattern) 문서에서 언급했듯이,
   어노테이션의 특정 부분에 검증기를 사용할 수도 있습니다(이 경우
   검증은 리스트 항목에 적용되지만 전체 리스트에는 적용되지 않습니다).

또한 필드 어노테이션만 보고도 타입에 어떤 검증기가 적용되는지 더 쉽게 이해할 수 있습니다.

#### 데코레이터 패턴 사용하기

[`field_validator()`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.field_validator) 데코레이터를 사용하는 주요 이점 중 하나는 함수를 여러 필드에
적용하는 것입니다:

```python
from pydantic import BaseModel, field_validator


class Model(BaseModel):
    f1: str
    f2: str

    @field_validator('f1', 'f2', mode='before')
    @classmethod
    def capitalize(cls, value: str) -> str:
        return value.capitalize()
```

다음은 데코레이터 사용에 대한 몇 가지 추가 참고 사항입니다:

* 검증기를 모든 필드(서브클래스에 정의된 필드 포함)에 적용하려면 필드 이름 인자로
  `'*'`를 전달할 수 있습니다.
* 기본적으로 데코레이터는 제공된 필드 이름이 모델에 정의되어 있는지 확인합니다. 클래스 생성 중에 이 검사를
  비활성화하려면 `check_fields` 인자에 `False`를 전달하면 됩니다.
  이는 필드 검증기가 베이스 클래스에 정의되어 있고 필드가 서브클래스에 있을 것으로 예상되는 경우에
  유용합니다.

## 모델 검증기

??? api "API 문서"
    [`pydantic.functional_validators.model_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.model_validator)<br>

[`model_validator()`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.model_validator) 데코레이터를 사용하여 전체 모델의 데이터에 대해서도 검증을
수행할 수 있습니다.

**세 가지** 유형의 모델 검증기를 사용할 수 있습니다:

* ***After* 검증기**: 전체 모델이 검증된 후에 실행됩니다. 따라서 *인스턴스* 메서드로 정의되며
  초기화 후 훅으로 볼 수 있습니다. 중요한 참고 사항: 검증된 인스턴스를
  반환해야 합니다.
  {#model-after-validator}

    ```python
    from typing_extensions import Self

    from pydantic import BaseModel, model_validator


    class UserModel(BaseModel):
        username: str
        password: str
        password_repeat: str

        @model_validator(mode='after')
        def check_passwords_match(self) -> Self:
            if self.password != self.password_repeat:
                raise ValueError('Passwords do not match')
            return self
    ```

* ***Before* 검증기**: 모델이 인스턴스화되기 전에 실행됩니다. *after* 검증기보다 유연하지만,
  이론적으로 임의의 객체일 수 있는 원시 입력도 처리해야 합니다. 또한 검증기 함수의 뒷부분에서
  [검증 에러](#raising-validation-errors)를 발생시킨다면 값을 직접 변경하지 않아야 합니다.
  [유니언](unions.md)을 사용하는 경우 변경된 값이 다른 검증기에 전달될 수 있기 때문입니다.
  {#model-before-validator}

    ```python
    from typing import Any

    from pydantic import BaseModel, model_validator


    class UserModel(BaseModel):
        username: str

        @model_validator(mode='before')
        @classmethod
        def check_card_number_not_present(cls, data: Any) -> Any:  # (1)!
            if isinstance(data, dict):  # (2)!
                if 'card_number' in data:
                    raise ValueError("'card_number' should not be included")
            return data
    ```

    1. `data`의 타입 힌트로 [`Any`](../../python/library/typing.md#typing.Any)를 사용한 점에 주목하세요. *Before* 검증기는 무엇이든 될 수 있는
       원시 입력을 받습니다.
    2. 대부분의 경우 입력 데이터는 딕셔너리입니다(예: `UserModel(username='...')`를 호출할 때). 하지만
       항상 그런 것은 아닙니다. 예를 들어 [`from_attributes`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.from_attributes)
       설정 값이 설정되어 있으면 `data` 인자로 임의의 클래스 인스턴스를 받을 수 있습니다.

* ***Wrap* 검증기**: 가장 유연합니다. Pydantic과 다른 검증기가 입력 데이터를 처리하기 전이나 후에
  코드를 실행할 수 있고, 데이터를 일찍 반환하거나 에러를 발생시켜 즉시 검증을
  종료할 수도 있습니다.
  {#model-wrap-validator}

    ```python {lint="skip"}
    import logging
    from typing import Any

    from typing_extensions import Self

    from pydantic import BaseModel, ModelWrapValidatorHandler, ValidationError, model_validator


    class UserModel(BaseModel):
        username: str

        @model_validator(mode='wrap')
        @classmethod
        def log_failed_validation(cls, data: Any, handler: ModelWrapValidatorHandler[Self]) -> Self:
            try:
                return handler(data)
            except ValidationError:
                logging.error('Model %s failed to validate with data %s', cls, data)
                raise
    ```

!!! note "상속에 관하여"
    베이스 클래스에 정의된 모델 검증기는 서브클래스 인스턴스를 검증하는 동안 호출됩니다.

    서브클래스에서 모델 검증기를 재정의하면 베이스 클래스의 검증기가 재정의되므로, 해당 검증기의 서브클래스 버전만 호출됩니다.

## 검증 에러 발생시키기

검증 에러를 발생시키기 위해 세 가지 유형의 예외를 사용할 수 있습니다:

* [`ValueError`](../../python/builtins/exceptions.md#ValueError): 검증기 안에서 발생시키는 가장 일반적인 예외입니다.
* [`AssertionError`](../../python/builtins/exceptions.md#AssertionError): [assert](../../python/reference/simple_stmts.md#assert) 문을 사용해도 되지만, Python을 [-O][] 최적화 플래그로 실행하면 이 문이
  건너뛰어진다는 점에 유의하세요.
* [`PydanticCustomError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.PydanticCustomError): 조금 더 장황하지만 추가적인 유연성을 제공합니다:

    ```python
    from pydantic_core import PydanticCustomError

    from pydantic import BaseModel, ValidationError, field_validator


    class Model(BaseModel):
        x: int

        @field_validator('x', mode='after')
        @classmethod
        def validate_x(cls, v: int) -> int:
            if v % 42 == 0:
                raise PydanticCustomError(
                    'the_answer_error',
                    '{number} is the answer!',
                    {'number': v},
                )
            return v


    try:
        Model(x=42 * 2)
    except ValidationError as e:
        print(e)
        """
        1 validation error for Model
        x
          84 is the answer! [type=the_answer_error, input_value=84, input_type=int]
        """
    ```

프로덕션에서 검증기가 데이터를 거부하면 [Logfire](../errors/troubleshooting.md)가 거부된 값을 구조화된
에러에 기록할 수 있으므로, 무엇이 규칙을 어겼는지 확인할 수 있습니다.

## 검증 정보

필드 검증기와 모델 검증기의 콜러블(모든 모드)은 선택적으로 추가 [`ValidationInfo`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo) 인자를
받을 수 있으며, 이 인자는 다음과 같은 유용한 추가 정보를 제공합니다:

* [이미 검증된 데이터](#validation-data)
* [사용자 정의 컨텍스트](#validation-context)
* 현재 [검증 모드](models.md#validating-data): `'python'`, `'json'` 또는 `'strings'` ([`mode`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.mode) 프로퍼티 참조)
* [필드 검증기](#field-validators)를 사용하는 경우 현재 필드 이름([`field_name`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.field_name) 프로퍼티 참조).

### 검증 데이터

필드 검증기의 경우, [`data`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.data) 프로퍼티를 사용하여 이미 검증된 데이터에 접근할 수
있습니다. 다음은 [*after* 모델 검증기](#model-after-validator) 예제의 대안으로 사용할 수 있는
예제입니다:

```python
from pydantic import BaseModel, ValidationInfo, field_validator


class UserModel(BaseModel):
    password: str
    password_repeat: str
    username: str

    @field_validator('password_repeat', mode='after')
    @classmethod
    def check_passwords_match(cls, value: str, info: ValidationInfo) -> str:
        if value != info.data['password']:
            raise ValueError('Passwords do not match')
        return value
```

!!! warning
    검증은 [필드가 정의된 순서](models.md#field-ordering)대로 수행되므로, 아직 검증되지 않은 필드에
    접근하지 않도록 주의해야 합니다. 예를 들어 위 코드에서 `username`은 `password_repeat` *뒤에* 정의되어
    있으므로 검증된 값을 아직 사용할 수 없습니다.

[모델 검증기](#model-validators)의 경우 [`data`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.data) 프로퍼티는 `None`입니다.

### 검증 컨텍스트

[검증 메서드](models.md#validating-data)에 컨텍스트 객체를 전달할 수 있으며, 검증기 함수 안에서
[`context`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic.ValidationInfo.context) 프로퍼티를 사용하여 접근할 수 있습니다:

```python
from pydantic import BaseModel, ValidationInfo, field_validator


class Model(BaseModel):
    text: str

    @field_validator('text', mode='after')
    @classmethod
    def remove_stopwords(cls, v: str, info: ValidationInfo) -> str:
        if isinstance(info.context, dict):
            stopwords = info.context.get('stopwords', set())
            v = ' '.join(w for w in v.split() if w.lower() not in stopwords)
        return v


data = {'text': 'This is an example document'}
print(Model.model_validate(data))  # no context
#> text='This is an example document'
print(Model.model_validate(data, context={'stopwords': ['this', 'is', 'an']}))
#> text='example document'
```

마찬가지로 [직렬화에 컨텍스트를 사용](serialization.md#serialization-context)할 수도 있습니다.

??? note "모델을 직접 인스턴스화할 때 컨텍스트 제공하기"
    현재 모델을 직접 인스턴스화할 때(즉 `Model(...)`을 호출할 때)는 컨텍스트를 제공할 수
    없습니다. [`ContextVar`](../../python/library/contextvars.md#contextvars.ContextVar)와 사용자 정의 `__init__` 메서드를 사용하여
    이를 우회할 수 있습니다:

    ```python
    from __future__ import annotations

    from collections.abc import Generator
    from contextlib import contextmanager
    from contextvars import ContextVar
    from typing import Any

    from pydantic import BaseModel, ValidationInfo, field_validator

    _init_context_var = ContextVar('_init_context_var', default=None)


    @contextmanager
    def init_context(value: dict[str, Any]) -> Generator[None]:
        token = _init_context_var.set(value)
        try:
            yield
        finally:
            _init_context_var.reset(token)


    class Model(BaseModel):
        my_number: int

        def __init__(self, /, **data: Any) -> None:
            self.__pydantic_validator__.validate_python(
                data,
                self_instance=self,
                context=_init_context_var.get(),
            )

        @field_validator('my_number')
        @classmethod
        def multiply_with_context(cls, value: int, info: ValidationInfo) -> int:
            if isinstance(info.context, dict):
                multiplier = info.context.get('multiplier', 1)
                value = value * multiplier
            return value


    print(Model(my_number=2))
    #> my_number=2

    with init_context({'multiplier': 3}):
        print(Model(my_number=2))
        #> my_number=6

    print(Model(my_number=2))
    #> my_number=2
    ```

## 검증기의 순서

[어노테이션 패턴](#using-the-annotated-pattern)을 사용할 때 검증기가 적용되는 순서는 다음과 같이
정의됩니다. [*before*](#field-before-validator) 검증기와 [*wrap*](#field-wrap-validator) 검증기는
오른쪽에서 왼쪽으로 실행되고, 그다음 [*after*](#field-after-validator) 검증기가 왼쪽에서 오른쪽으로 실행됩니다:

```python {lint="skip" test="skip"}
from pydantic import AfterValidator, BaseModel, BeforeValidator, WrapValidator


class Model(BaseModel):
    name: Annotated[
        str,
        AfterValidator(runs_3rd),
        AfterValidator(runs_4th),
        BeforeValidator(runs_2nd),
        WrapValidator(runs_1st),
    ]
```

내부적으로 [데코레이터](#using-the-decorator-pattern)를 사용하여 정의된 검증기는 해당하는 어노테이션 형태로 변환되어
필드의 기존 메타데이터 뒤에 마지막으로 추가됩니다. 즉 같은 순서 로직이
적용됩니다.

## 특수 타입

Pydantic은 검증을 사용자 정의하는 데 사용할 수 있는 몇 가지 특수 유틸리티를 제공합니다.

* [`InstanceOf`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.InstanceOf)를 사용하여 값이 주어진 클래스의 인스턴스인지 검증할 수 있습니다.

    ```python
    from pydantic import BaseModel, InstanceOf, ValidationError


    class Fruit:
        def __repr__(self):
            return self.__class__.__name__


    class Banana(Fruit): ...


    class Apple(Fruit): ...


    class Basket(BaseModel):
        fruits: list[InstanceOf[Fruit]]


    print(Basket(fruits=[Banana(), Apple()]))
    #> fruits=[Banana, Apple]
    try:
        Basket(fruits=[Banana(), 'Apple'])
    except ValidationError as e:
        print(e)
        """
        1 validation error for Basket
        fruits.1
          Input should be an instance of Fruit [type=is_instance_of, input_value='Apple', input_type=str]
        """
    ```

* [`SkipValidation`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.SkipValidation)을 사용하여 필드의 검증을 건너뛸 수 있습니다.

    ```python
    from pydantic import BaseModel, SkipValidation


    class Model(BaseModel):
        names: list[SkipValidation[str]]


    m = Model(names=['foo', 'bar'])
    print(m)
    #> names=['foo', 'bar']

    m = Model(names=['foo', 123])  # (1)!
    print(m)
    #> names=['foo', 123]
    ```

    1. 두 번째 항목의 검증을 건너뛴다는 점에 유의하세요. 타입이 잘못되었다면 직렬화 중에
       경고가 발생합니다.

* [`ValidateAs`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.ValidateAs)를 사용하여 Pydantic이 기본적으로 지원하는 타입으로부터
  사용자 정의 타입을 검증할 수 있습니다. 여러 필드가 있는 사용자 정의 타입을 사용할 때 특히 유용합니다.

    ```python {lint="skip"}
    from typing import Annotated

    from pydantic import BaseModel, TypeAdapter, ValidateAs

    class MyCls:
        def __init__(self, a: int) -> None:
            self.a = a

        def __repr__(self) -> str:
            return f"MyCls(a={self.a})"

    class ValModel(BaseModel):
        a: int


    ta = TypeAdapter(
        Annotated[MyCls, ValidateAs(ValModel, lambda v: MyCls(a=v.a))]
    )

    print(ta.validate_python({'a': 1}))
    #> MyCls(a=1)
    ```

* [`PydanticUseDefault`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.PydanticUseDefault)를 사용하여 기본값을 사용해야 한다고 Pydantic에
  알릴 수 있습니다.

    ```python
    from typing import Annotated, Any

    from pydantic_core import PydanticUseDefault

    from pydantic import BaseModel, BeforeValidator


    def default_if_none(value: Any) -> Any:
        if value is None:
            raise PydanticUseDefault()
        return value


    class Model(BaseModel):
        name: Annotated[str, BeforeValidator(default_if_none)] = 'default_name'


    print(Model(name=None))
    #> name='default_name'
    ```

## JSON 스키마와 필드 검증기

[*before*](#field-before-validator), [*plain*](#field-plain-validator) 또는 [*wrap*](#field-wrap-validator)
필드 검증기를 사용할 때, 허용되는 입력 타입이 필드 어노테이션과 다를 수 있습니다.

다음 예제를 살펴보세요:

```python
from typing import Any

from pydantic import BaseModel, field_validator


class Model(BaseModel):
    value: str

    @field_validator('value', mode='before')
    @classmethod
    def cast_ints(cls, value: Any) -> Any:
        if isinstance(value, int):
            return str(value)
        else:
            return value


print(Model(value='a'))
#> value='a'
print(Model(value=1))
#> value='1'
```

`value`의 타입 힌트는 `str`이지만, `cast_ints` 검증기는 정수도 허용합니다. 올바른 입력 타입을 지정하려면
`json_schema_input_type` 인자를 제공할 수 있습니다:

```python
from typing import Any

from pydantic import BaseModel, field_validator


class Model(BaseModel):
    value: str

    @field_validator('value', mode='before', json_schema_input_type=int | str)
    @classmethod
    def cast_ints(cls, value: Any) -> Any:
        if isinstance(value, int):
            return str(value)
        else:
            return value


print(Model.model_json_schema()['properties']['value'])
#> {'anyOf': [{'type': 'integer'}, {'type': 'string'}], 'title': 'Value'}
```

편의를 위해 이 인자를 제공하지 않으면 Pydantic은 필드 타입을 사용합니다([*plain*](#field-plain-validator) 검증기를
사용하는 경우는 예외입니다. 이 경우 필드 타입이 완전히 무시되므로 `json_schema_input_type`의 기본값은
[`Any`](../../python/library/typing.md#typing.Any)입니다).
