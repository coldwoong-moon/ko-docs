<!-- 원문: https://docs.pydantic.dev/2.14/concepts/experimental/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험적 기능

이 섹션에서는 Pydantic의 새로운 실험적 기능에 대한 문서를 찾을 수 있습니다. 이러한 기능은 변경되거나 제거될 수 있으며, Pydantic의 영구적인 일부로 만들기 전에 피드백과 제안을 구하고 있습니다.

실험적 기능에 대한 자세한 내용은 [버전 정책](../version-policy.md#experimental-features)을 참조하세요.

## 피드백

실험적 기능에 대한 피드백을 환영합니다! 생각, 요청, 제안을 공유하려면 [Pydantic GitHub 저장소](https://github.com/pydantic/pydantic/issues/new/choose)에 이슈를 열어 주세요.

기존 피드백을 읽어 보고 기존 이슈에 의견을 추가하는 것도 권장합니다.

## 파이프라인 API

Pydantic v2.8.0에서는 구문 분석(검증), 제약 조건, 변환을 기존 API보다 더 타입 안전한 방식으로 합성할 수 있는 실험적인 "파이프라인" API를 도입했습니다. 이 API는 변경되거나 제거될 수 있으며, Pydantic의 영구적인 일부로 만들기 전에 피드백과 제안을 구하고 있습니다.

??? api "API 문서"
    [`pydantic.experimental.pipeline`](https://docs.pydantic.dev/2.14/api/experimental/#pydantic.experimental.pipeline)<br>

일반적으로 파이프라인 API는 검증 중에 들어오는 데이터에 적용할 일련의 단계를 정의하는 데 사용됩니다. 파이프라인 API는 기존 Pydantic API보다 더 타입 안전하고 합성하기 쉽도록 설계되었습니다.

파이프라인의 각 단계는 다음 중 하나일 수 있습니다:

* 제공된 타입에 대해 pydantic 검증을 실행하는 검증 단계
* 데이터를 수정하는 변환 단계
* 조건에 대해 데이터를 확인하는 제약 조건 단계
* 조건에 대해 데이터를 확인하고 `False`를 반환하면 에러를 발생시키는 술어 단계

<!-- TODO: add more documentation once we solidify the API during the experimental phase -->

다음 예제는 복잡해지는 것을 감수하고 가능한 한 모든 것을 다루려고 한다는 점에 유의하세요. 타입 어노테이션에 이렇게 많은 변환을 작성하고 있다면, (아래 예제의) `UserIn`과 `UserOut` 모델이나 이와 비슷한 것을 두고 관용적인 일반 Python 코드로 변환하는 것을 고려해 볼 수 있습니다.
이러한 API는 코드 절약이 상당하고 추가되는 복잡성이 비교적 작은 상황을 위한 것입니다.

```python
from __future__ import annotations

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel
from pydantic.experimental.pipeline import validate_as


class User(BaseModel):
    name: Annotated[str, validate_as(str).str_lower()]  # (1)!
    age: Annotated[int, validate_as(int).gt(0)]  # (2)!
    username: Annotated[str, validate_as(str).str_pattern(r'[a-z]+')]  # (3)!
    password: Annotated[
        str,
        validate_as(str)
        .transform(str.lower)
        .predicate(lambda x: x != 'password'),  # (4)!
    ]
    favorite_number: Annotated[  # (5)!
        int,
        (validate_as(int) | validate_as(str).str_strip().validate_as(int)).gt(
            0
        ),
    ]
    friends: Annotated[list[User], validate_as(...).len(0, 100)]  # (6)!
    bio: Annotated[
        datetime,
        validate_as(int)
        .transform(lambda x: x / 1_000_000)
        .validate_as(...),  # (7)!
    ]
```

1. 문자열을 소문자로 만듭니다.
2. 정수가 0보다 크도록 제약합니다.
3. 문자열이 정규식 패턴과 일치하도록 제약합니다.
4. 더 저수준의 transform, constrain, predicate 메서드를 사용할 수도 있습니다.
5. `|` 또는 `&` 연산자를 사용하여 단계를 결합합니다(논리 OR 또는 AND와 같습니다).
6. `Ellipsis`, 즉 `...`를 첫 번째 위치 인자로 하여 `validate_as(...)`를 호출하면 `validate_as(<field type>)`를 의미합니다. 모든 타입을 받으려면 `validate_as(Any)`를 사용하세요.
7. 다른 단계의 앞이나 뒤에서 `validate_as()`를 호출하여 사전 또는 사후 처리를 할 수 있습니다.

### `BeforeValidator`, `AfterValidator`, `WrapValidator`에서의 매핑

`validate_as` 메서드는 `BeforeValidator`, `AfterValidator`, `WrapValidator`를 정의하는 더 타입 안전한 방법입니다:

```python
from typing import Annotated

from pydantic.experimental.pipeline import transform, validate_as

# BeforeValidator
Annotated[int, validate_as(str).str_strip().validate_as(...)]  # (1)!
# AfterValidator
Annotated[int, transform(lambda x: x * 2)]  # (2)!
# WrapValidator
Annotated[
    int,
    validate_as(str)
    .str_strip()
    .validate_as(...)
    .transform(lambda x: x * 2),  # (3)!
]
```

1. 문자열을 정수로 구문 분석하기 전에 공백을 제거합니다.
2. 정수를 구문 분석한 후 2를 곱합니다.
3. 문자열에서 공백을 제거하고, 정수로 검증한 다음, 2를 곱합니다.

### 대안 패턴

상황에 따라 사용할 수 있는 대안 패턴이 많이 있습니다.
예를 들어 위에서 언급한 `UserIn`과 `UserOut` 패턴을 살펴보겠습니다:

```python
from __future__ import annotations

from pydantic import BaseModel


class UserIn(BaseModel):
    favorite_number: int | str


class UserOut(BaseModel):
    favorite_number: int


def my_api(user: UserIn) -> UserOut:
    favorite_number = user.favorite_number
    if isinstance(favorite_number, str):
        favorite_number = int(user.favorite_number.strip())

    return UserOut(favorite_number=favorite_number)


assert my_api(UserIn(favorite_number=' 1 ')).favorite_number == 1
```

이 예제는 위의 예제들보다 이해하고 타입 검사하기 등이 더 쉬울 수 있는 평범하고 관용적인 Python 코드를 사용합니다.
선택하는 접근 방식은 전적으로 사용 사례에 따라 달라야 합니다.
올바른 패턴을 선택하려면 장황함, 성능, 사용자에게 의미 있는 에러를 반환하기 쉬운 정도 등을 비교해야 합니다.
단지 할 수 있다는 이유만으로 파이프라인 API 같은 고급 패턴을 남용하지 않도록 주의하세요.

## 부분 검증

*버전 v2.10에서 추가*


부분 검증을 사용하면 불완전한 JSON 문자열이나 불완전한 입력 데이터를 나타내는 Python 객체를 검증할 수 있습니다.

부분 검증은 모델이 구조화된 응답을 스트리밍하는 LLM의 출력을 처리할 때, 그리고 데이터를 아직 받는 중에 스트림 검증을 시작하고 싶을 때(예: 사용자에게 부분 데이터를 보여 주기 위해) 특히 유용합니다.

이와 같은 스트리밍 파이프라인은 사후에 디버깅하기가 까다로울 수 있습니다. 프로덕션에서 실행한다면
[Logfire](../integrations/logfire.md)가 주변 요청의 컨텍스트에서 각 검증을 기록할 수 있으므로,
주어진 스트림이 어떻게 처리되었는지 재구성하기가 더 쉬워집니다.

!!! warning
    부분 검증은 실험적 기능이며 향후 Pydantic 버전에서 변경될 수 있습니다. 현재 구현은 지금 시점에서 개념 증명으로 간주해야 하며 여러 [제한 사항](#limitations-of-partial-validation)이 있습니다.

부분 검증은 `TypeAdapter`의 세 가지 검증 메서드 [`TypeAdapter.validate_json()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter.validate_json), [`TypeAdapter.validate_python()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter.validate_python), [`TypeAdapter.validate_strings()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter.validate_strings)를 사용할 때 활성화할 수 있습니다. 이를 통해 불완전한 JSON을 구문 분석하고 검증할 수 있을 뿐 아니라, 임의 형식의 불완전한 데이터를 구문 분석하여 만든 Python 객체도 검증할 수 있습니다.

이 메서드들에 `experimental_allow_partial` 플래그를 전달하여 부분 검증을 활성화할 수 있습니다.
이 플래그는 다음 값을 가질 수 있습니다(기본값은 `False`입니다):

* `False` 또는 `'off'` - 부분 검증을 비활성화합니다
* `True` 또는 `'on'` - 부분 검증을 활성화하지만, 끝에 오는 문자열은 지원하지 않습니다
* `'trailing-strings'` - 부분 검증을 활성화하고 끝에 오는 문자열을 지원합니다

!!! info "`'trailing-strings'` 모드"
    `'trailing-strings'` 모드는 부분 JSON의 끝에 있는 불완전한 문자열을 출력에 포함할 수 있게 합니다.
    예를 들어 다음 모델에 대해 검증한다면:

    ```python
    from typing import TypedDict


    class Model(TypedDict):
        a: str
        b: str
    ```

    다음 JSON 입력은 끝에 불완전한 문자열이 있음에도 유효한 것으로 간주됩니다:

    ```json
    '{"a": "hello", "b": "wor'
    ```

    그리고 다음과 같이 검증됩니다:

    ```python {test="skip" lint="skip"}
    {'a': 'hello', 'b': 'wor'}
    ```

`experiment_allow_partial`의 동작 예:

```python
from typing import Annotated

from annotated_types import MinLen
from typing_extensions import NotRequired, TypedDict

from pydantic import TypeAdapter


class Foobar(TypedDict):  # (1)!
    a: int
    b: NotRequired[float]
    c: NotRequired[Annotated[str, MinLen(5)]]


ta = TypeAdapter(list[Foobar])

v = ta.validate_json('[{"a": 1, "b"', experimental_allow_partial=True)  # (2)!
print(v)
#> [{'a': 1}]

v = ta.validate_json(
    '[{"a": 1, "b": 1.0, "c": "abcd', experimental_allow_partial=True  # (3)!
)
print(v)
#> [{'a': 1, 'b': 1.0}]

v = ta.validate_json(
    '[{"b": 1.0, "c": "abcde"', experimental_allow_partial=True  # (4)!
)
print(v)
#> []

v = ta.validate_json(
    '[{"a": 1, "b": 1.0, "c": "abcde"},{"a": ', experimental_allow_partial=True
)
print(v)
#> [{'a': 1, 'b': 1.0, 'c': 'abcde'}]

v = ta.validate_python([{'a': 1}], experimental_allow_partial=True)  # (5)!
print(v)
#> [{'a': 1}]

v = ta.validate_python(
    [{'a': 1, 'b': 1.0, 'c': 'abcd'}], experimental_allow_partial=True  # (6)!
)
print(v)
#> [{'a': 1, 'b': 1.0}]

v = ta.validate_json(
    '[{"a": 1, "b": 1.0, "c": "abcdefg',
    experimental_allow_partial='trailing-strings',  # (7)!
)
print(v)
#> [{'a': 1, 'b': 1.0, 'c': 'abcdefg'}]
```

1. TypedDict `Foobar`에는 세 개의 필드가 있지만 `a`만 필수입니다. 즉 `b`와 `c` 필드가 없어도 유효한 `Foobar` 인스턴스를 만들 수 있습니다.
2. JSON을 구문 분석하며, 입력은 문자열이 잘린 지점까지 유효한 JSON입니다.
3. 이 경우 입력이 잘렸기 때문에 `c`의 값(`abcd`)은 `c` 필드의 입력으로 유효하지 않으므로 생략됩니다.
4. `a` 필드는 필수이므로 리스트의 유일한 항목에 대한 검증이 실패하여 버려집니다.
5. 부분 검증은 Python 객체에서도 동작합니다. 물론 진정으로 "불완전한" Python 객체는 있을 수 없다는 점을 제외하면 JSON과 같은 의미론을 가져야 합니다.
6. 위와 같지만 Python 객체를 사용하며, `c`는 필수가 아니고 검증에 실패했으므로 버려집니다.
7. `trailing-strings` 모드는 부분 JSON의 끝에 있는 불완전한 문자열을 출력에 포함할 수 있게 합니다. 이 경우 입력은 문자열이 잘린 지점까지 유효한 JSON이므로 마지막 문자열이 포함됩니다.

### 부분 검증의 동작 방식

부분 검증은 Pydantic의 철학을 따릅니다. 입력 데이터가 무엇이었을지에 대해서는 아무것도 보장하지 않지만, 요구한 타입의 유효한 인스턴스를 반환하거나 검증 에러를 발생시키는 것은 보장합니다.

이를 위해 `experimental_allow_partial` 플래그는 두 가지 동작을 활성화합니다:

#### 1. 부분 JSON 구문 분석

Pydantic이 사용하는 [jiter](https://github.com/pydantic/jiter) JSON 파서는 이미 부분 JSON 구문 분석을 지원하며,
`experimental_allow_partial`은 단순히 `allow_partial` 인자를 통해 jiter에 전달됩니다.

!!! note
    부분 JSON을 지원하는 순수 JSON 구문 분석만 원한다면, [`jiter`](https://pypi.org/project/jiter/) Python 라이브러리를 직접 사용하거나 [`pydantic_core.from_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)을 호출할 때 `allow_partial` 인자를 전달할 수 있습니다.

#### 2. 입력의 마지막 요소에 있는 에러 무시하기 {#2-ignore-errors-in-last}

입력 데이터의 일부에만 접근할 수 있다는 것은 입력 데이터의 마지막 요소에서 에러가 흔히 발생할 수 있음을 의미합니다.

예를 들면 다음과 같습니다:

* 문자열에 `MinLen(5)` 제약 조건이 있는 경우, 입력의 일부만 보이면 문자열의 일부가 없어서 검증이 실패할 수 있습니다(예: `{"name": "Samuel"}` 대신 `{"name": "Sam`)
* `int` 필드에 `Ge(10)` 제약 조건이 있는 경우, 입력의 일부만 보이면 숫자가 너무 작아서 검증이 실패할 수 있습니다(예: `10` 대신 `1`)
* `TypedDict` 필드에 필수 필드가 3개 있지만 부분 입력에는 그중 두 개만 있으면, 일부 필드가 누락되어 검증이 실패합니다
* 기타 등등 — 이와 같은 경우는 훨씬 더 많습니다

요점은 어떤 유효한 입력 데이터의 일부만 보이면, 시퀀스의 마지막 요소나 매핑의 마지막 값에서 검증 에러가 자주 발생할 수 있다는 것입니다.

이러한 에러가 부분 검증을 망가뜨리지 않도록, Pydantic은 입력 데이터의 마지막 요소에 있는 모든 에러를 무시합니다.

```python {title="Errors in last element ignored"}
from typing import Annotated

from annotated_types import MinLen

from pydantic import BaseModel, TypeAdapter


class MyModel(BaseModel):
    a: int
    b: Annotated[str, MinLen(5)]


ta = TypeAdapter(list[MyModel])
v = ta.validate_json(
    '[{"a": 1, "b": "12345"}, {"a": 1,',
    experimental_allow_partial=True,
)
print(v)
#> [MyModel(a=1, b='12345')]
```

### 부분 검증의 제한 사항

#### TypeAdapter 전용

`experiment_allow_partial`은 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter) 메서드에만 전달할 수 있으며, [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel) 같은 다른 Pydantic 진입점을 통해서는 아직 지원되지 않습니다.

#### 지원되는 타입

현재는 컬렉션 검증기 중 일부만 부분 검증을 처리하는 방법을 알고 있습니다:

* `list`
* `set`
* `frozenset`
* `dict`(`dict[X, Y]`와 같은 형태)
* `TypedDict` — 필수가 아닌 필드만 누락될 수 있습니다. 예: [`NotRequired`](../../python/library/typing.md#typing.NotRequired) 또는 [`total=False`](../../python/library/typing.md#typing.TypedDict.__total__) 사용

다른 컬렉션 검증기를 포함하는 타입에 대해 검증할 때도 `experimental_allow_partial`을 사용할 수 있지만, 그러한 타입은 "전부 아니면 전무" 방식으로 검증되며 더 깊이 중첩된 타입에서는 부분 검증이 동작하지 않습니다.

예를 들어 [위](#2-ignore-errors-in-last) 예제에서 부분 검증은 동작하지만, `BaseModel`이 (아직) 부분 검증을 지원하지 않으므로 리스트의 두 번째 항목은 완전히 버려집니다.

그러나 다음 예제에서는 부분 검증이 전혀 동작하지 않습니다. `BaseModel`이 부분 검증을 지원하지 않아서 `allow_partial` 지시를 `b`의 리스트 검증기로 전달하지 않기 때문입니다:

```python
from typing import Annotated

from annotated_types import MinLen

from pydantic import BaseModel, TypeAdapter, ValidationError


class MyModel(BaseModel):
    a: int = 1
    b: list[Annotated[str, MinLen(5)]] = []  # (1)!


ta = TypeAdapter(MyModel)
try:
    v = ta.validate_json(
        '{"a": 1, "b": ["12345", "12"', experimental_allow_partial=True
    )
except ValidationError as e:
    print(e)
    """
    1 validation error for MyModel
    b.1
      String should have at least 5 characters [type=string_too_short, input_value='12', input_type=str]
    """
```

1. `b`의 리스트 검증기는 모델 검증기로부터 `allow_partial` 지시를 전달받지 못하므로, 입력의 마지막 요소에 있는 에러를 무시해야 한다는 것을 알지 못합니다.

#### 유효하지 않지만 완전한 일부 JSON이 허용됨

[jiter](https://github.com/pydantic/jiter)(Pydantic이 사용하는 JSON 파서)의 동작 방식 때문에, 현재 `{"a": 1, "b": "12"}` 같은 완전한 JSON과 `{"a": 1, "b": "12` 같은 불완전한 JSON을 구별할 수 없습니다.

이는 `experimental_allow_partial`을 사용할 때 Pydantic이 유효하지 않은 일부 JSON을 허용한다는 의미입니다. 예를 들면 다음과 같습니다:

```python
from typing import Annotated

from annotated_types import MinLen
from typing_extensions import TypedDict

from pydantic import TypeAdapter


class Foobar(TypedDict, total=False):
    a: int
    b: Annotated[str, MinLen(5)]


ta = TypeAdapter(Foobar)

v = ta.validate_json(
    '{"a": 1, "b": "12', experimental_allow_partial=True  # (1)!
)
print(v)
#> {'a': 1}

v = ta.validate_json(
    '{"a": 1, "b": "12"}', experimental_allow_partial=True  # (2)!
)
print(v)
#> {'a': 1}
```

1. 마지막 필드는 검증에 실패하여 생략되지만, 예상대로 검증을 통과합니다.
2. pydantic-core에 전달된 JSON 데이터의 바이너리 표현이 앞의 경우와 구별되지 않으므로, 이것도 검증을 통과합니다.

#### 입력의 마지막 필드에 있는 모든 에러가 무시됨

[위](#2-ignore-errors-in-last)에서 설명한 것처럼 입력이 잘리면 많은 에러가 발생할 수 있습니다. 잘림으로 인해 발생할 수 있는 에러만 구체적으로 무시하려고 하는 대신, Pydantic은 부분 검증 모드에서 입력의 마지막 요소에 있는 모든 에러를 무시합니다.

이는 에러가 입력의 마지막 필드에 있으면 명백히 유효하지 않은 데이터도 검증을 통과한다는 의미입니다:

```python
from typing import Annotated

from annotated_types import Ge

from pydantic import TypeAdapter

ta = TypeAdapter(list[Annotated[int, Ge(10)]])
v = ta.validate_python([20, 30, 4], experimental_allow_partial=True)  # (1)!
print(v)
#> [20, 30]

ta = TypeAdapter(list[int])

v = ta.validate_python([1, 2, 'wrong'], experimental_allow_partial=True)  # (2)!
print(v)
#> [1, 2]
```

1. 예상할 수 있듯이, Pydantic이 (잘린) 마지막 항목의 에러를 올바르게 무시하므로 검증을 통과합니다.
2. 마지막 항목의 에러가 무시되므로 이것도 검증을 통과합니다.

## 콜러블의 인자 검증

Pydantic은 콜러블에 제공된 인자(그리고 추가로 반환 타입)에 대한 검증을 수행하는 [`@validate_call`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call)
데코레이터를 제공합니다. 그러나 데코레이트된 콜러블을 실제로 호출해야만 인자를 제공할 수
있습니다. 어떤 상황에서는 JSON 데이터 같은 다른 데이터 소스에서 불러올 때처럼
인자를 *검증*만 하고 싶을 수 있습니다.

이러한 이유로 실험적인 [`generate_arguments_schema()`](https://docs.pydantic.dev/2.14/api/experimental/#pydantic.experimental.arguments_schema.generate_arguments_schema)
함수를 사용하여 코어 스키마를 생성할 수 있으며, 이는 나중에 [`SchemaValidator`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.SchemaValidator)와 함께 사용할 수 있습니다.

```python
from pydantic_core import SchemaValidator

from pydantic.experimental.arguments_schema import generate_arguments_schema


def func(p: bool, *args: str, **kwargs: int) -> None: ...


arguments_schema = generate_arguments_schema(func=func)

val = SchemaValidator(arguments_schema, config={'coerce_numbers_to_str': True})

args, kwargs = val.validate_json(
    '{"p": true, "args": ["arg1", 1], "kwargs": {"extra": 1}}'
)
print(args, kwargs)  # (1)!
#> (True, 'arg1', '1') {'extra': 1}
```

1. 검증된 인자를 딕셔너리로 원한다면 [`Signature.bind()`](../../python/library/inspect.md#inspect.Signature.bind)
   메서드를 사용할 수 있습니다:

     ```python {test="skip" lint="skip"}
     from inspect import signature

     signature(func).bind(*args, **kwargs).arguments
     #> {'p': True, 'args': ('arg1', '1'), 'kwargs': {'extra': 1}}
     ```

!!! note
    [`@validate_call`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call)과 달리 이 코어 스키마는 제공된 인자만 검증하며,
    내부의 콜러블은 호출되지 *않습니다*.

추가로, 모든 매개변수에 대해 호출되는 콜백을 제공하여 특정 매개변수를 무시할 수 있습니다:

```python
from typing import Any

from pydantic_core import SchemaValidator

from pydantic.experimental.arguments_schema import generate_arguments_schema


def func(p: bool, *args: str, **kwargs: int) -> None: ...


def skip_first_parameter(index: int, name: str, annotation: Any) -> Any:
    if index == 0:
        return 'skip'


arguments_schema = generate_arguments_schema(
    func=func,
    parameters_callback=skip_first_parameter,
)

val = SchemaValidator(arguments_schema)

args, kwargs = val.validate_json('{"args": ["arg1"], "kwargs": {"extra": 1}}')
print(args, kwargs)
#> ('arg1',) {'extra': 1}
```
