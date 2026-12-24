<!-- 원문: https://docs.pydantic.dev/2.14/concepts/strict_mode/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`pydantic.types.Strict`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Strict)<br>

기본적으로 Pydantic은 가능하면 값을 원하는 타입으로 강제 변환하려고 시도합니다.
예를 들어 문자열 `'123'`을 [`int` 숫자 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/#integers)의 입력으로 전달할 수 있으며,
이는 값 `123`으로 변환됩니다.
이 강제 변환 동작은 UUID, URL 매개변수, HTTP 헤더, 환경 변수, 날짜 등
많은 시나리오에서 유용합니다.

하지만 이것이 바람직하지 않아 Pydantic이 데이터를 강제 변환하는 대신 에러를 내기를 원하는 상황도 있습니다.

이러한 사용 사례를 더 잘 지원하기 위해 Pydantic은 "엄격 모드"를 제공합니다. 엄격 모드가 활성화되면 Pydantic은 데이터를
강제 변환할 때 훨씬 덜 관대해지며, 데이터가 올바른 타입이 아니면 에러를 냅니다.

대부분의 경우 엄격 모드는 해당 타입의 인스턴스만 허용하지만, JSON 입력에는 더 느슨한 규칙이 적용될 수
있습니다(예를 들어 [날짜 및 시간 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/#date-and-time-types)은 엄격 모드에서도
문자열을 허용합니다).

각 타입의 엄격한 동작은 [표준 라이브러리 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/) 문서에서 찾을 수 있으며,
[변환 표](conversion_table.md)에 요약되어 있습니다.

다음은 엄격 모드와 기본 느슨한 모드의 검증 동작 차이를 보여 주는 간단한 예제입니다:

```python
from pydantic import BaseModel, ValidationError


class MyModel(BaseModel):
    x: int


print(MyModel.model_validate({'x': '123'}))  # lax mode
#> x=123

try:
    MyModel.model_validate({'x': '123'}, strict=True)  # strict mode
except ValidationError as exc:
    print(exc)
    """
    1 validation error for MyModel
    x
      Input should be a valid integer [type=int_type, input_value='123', input_type=str]
    """
```

기존 애플리케이션이 의존하는 모델에 엄격 모드를 활성화할 때 한 가지 주의할 점은, 조용히 강제 변환되던
입력이 실패하기 시작한다는 것입니다. 모든 호출자를 점검할 수 없다면, 변경 사항을 배포하는 동안 검증 실패를
지켜보는 것이 도움이 됩니다. [Logfire](../integrations/logfire.md)는 성공한 검증과 실패한 검증의 수를
메트릭으로 집계하며, 구조화된 에러에 포함된 거부된 값을 기록할 수 있습니다.

엄격 모드는 여러 가지 방법으로 활성화할 수 있습니다:

* Pydantic 모델에서 [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_validate)를 사용할 때처럼
  [검증 매개변수로](#as-a-validation-parameter).
* [필드 수준에서](#at-the-field-level).
* [설정 수준에서](#as-a-configuration-value)(필드 수준에서 재정의할 수 있음).

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#strict-mode-in-method-calls}

## 검증 매개변수로 사용

[Pydantic 모델](models.md)과 [타입 어댑터](type_adapter.md)의 [검증 메서드](models.md#validating-data)를 사용할 때
검증 호출마다 엄격 모드를 활성화할 수 있습니다.

```python
from datetime import date

from pydantic import TypeAdapter, ValidationError

print(TypeAdapter(date).validate_python('2000-01-01'))  # OK: lax
#> 2000-01-01

try:
    # Not OK: strict:
    TypeAdapter(date).validate_python('2000-01-01', strict=True)
except ValidationError as exc:
    print(exc)
    """
    1 validation error for date
      Input should be a valid date [type=date_type, input_value='2000-01-01', input_type=str]
    """

TypeAdapter(date).validate_json('"2000-01-01"', strict=True)  # (1)!
#> 2000-01-01
```

1. 앞서 언급했듯이 JSON에서 검증할 때는 엄격 모드가 더 느슨합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#strict-mode-with-field}

## 필드 수준에서 사용

[`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수의 `strict` 매개변수를 `True`로 설정하여 특정 필드에 엄격 모드를 활성화할 수
있습니다. [검증 메서드](models.md#validating-data)를 느슨한 모드로 호출하더라도 해당 필드에는
엄격 모드가 적용됩니다.

```python
from pydantic import BaseModel, Field, ValidationError


class User(BaseModel):
    name: str
    age: int = Field(strict=True)  # (1)!


user = User(name='John', age=42)
print(user)
#> name='John' age=42


try:
    another_user = User(name='John', age='42')
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    age
      Input should be a valid integer [type=int_type, input_value='42', input_type=str]
    """
```

1. 엄격 제약 조건은 [어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하여 적용할 수도 있습니다:
   `Annotated[int, Field(strict=True)]`

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#strict-mode-with-annotated-strict}

### `Strict()` 메타데이터 클래스 사용하기

??? api "API 문서"
    [`pydantic.types.Strict`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Strict)<br>

[`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수의 대안으로, Pydantic은 [어노테이션 패턴](fields.md#the-annotated-pattern)과 함께
사용하도록 만들어진 [`Strict`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Strict) 메타데이터 클래스를 제공합니다. 또한 가장 일반적인 타입을 위한
편의 별칭([`StrictBool`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StrictBool),
[`StrictInt`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StrictInt), [`StrictFloat`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StrictFloat), [`StrictStr`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StrictStr),
[`StrictBytes`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StrictBytes))도 제공합니다.

```python
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Strict, StrictInt


class User(BaseModel):
    id: Annotated[UUID, Strict()]
    age: StrictInt  # (1)!
```

1. `Annotated[int, Strict()]`와 동등합니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#strict-mode-with-configdict}

## 설정 값으로 사용

엄격 모드 동작은 [설정](config.md) 수준에서 제어할 수 있습니다. Pydantic 모델(또는
[데이터클래스](dataclasses.md) 같은 모델과 유사한 클래스)에서 사용할 때도 [필드 수준](#at-the-field-level)에서
엄격성을 재정의할 수 있습니다:

```python
from pydantic import BaseModel, ConfigDict, Field


class User(BaseModel):
    model_config = ConfigDict(strict=True)

    name: str
    age: int = Field(strict=False)


print(User(name='John', age='18'))
#> name='John' age=18
```
