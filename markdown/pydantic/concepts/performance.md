<!-- 원문: https://docs.pydantic.dev/2.14/concepts/performance/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 성능 팁

대부분의 경우 Pydantic은 병목이 되지 않으므로, 필요하다고 확신하는 경우에만 이 내용을 따르세요.

실행 중인 애플리케이션에서 검증 시간이 실제로 어디에 쓰이는지 찾기 위해, [Logfire](../integrations/logfire.md)는
각 Pydantic 검증의 소요 시간을 스팬으로 기록합니다.

## 일반적으로 `model_validate(json.loads(...))`가 아니라 `model_validate_json()`을 사용하세요

`model_validate(json.loads(...))`에서는 JSON이 Python에서 구문 분석된 다음 딕셔너리로 변환되고, 그런 다음 내부적으로 검증됩니다.
반면 `model_validate_json()`은 이미 내부적으로 검증을 수행합니다.

`model_validate(json.loads(...))`가 더 빠를 수 있는 몇 가지 경우가 있습니다. 구체적으로, 모델에 `'before'` 또는 `'wrap'` 검증기를
사용할 때는 두 단계 방법이 검증 속도가 더 빠를 수 있습니다. 이러한 특수한 경우에 대한 자세한 내용은
[이 논의](https://github.com/pydantic/pydantic/discussions/6388#discussioncomment-8193105)에서 읽을 수 있습니다.

현재 `pydantic-core`에 대한 많은 성능 개선 작업이 진행 중입니다.
[이 논의](https://github.com/pydantic/pydantic/discussions/6388#discussioncomment-8194048)를 참조하세요.
이러한 변경 사항이 병합되면 `model_validate_json()`이 항상 `model_validate(json.loads(...))`보다 빨라지는 시점에 도달할 것입니다.

## `TypeAdapter`는 한 번만 인스턴스화하기

여기서의 핵심은 필요 이상으로 검증기와 직렬화기를 생성하지 않는 것입니다. `TypeAdapter`가 인스턴스화될 때마다
새로운 검증기와 직렬화기가 생성됩니다. 함수 안에서 `TypeAdapter`를 사용하면 함수가 호출될 때마다
인스턴스화됩니다. 대신 한 번만 인스턴스화하고 재사용하세요.

=== ":x: 나쁜 예"

    ```python {lint="skip"}
    from pydantic import TypeAdapter


    def my_func():
        adapter = TypeAdapter(list[int])
        # do something with adapter
    ```

=== ":white_check_mark: 좋은 예"

    ```python {lint="skip"}
    from pydantic import TypeAdapter

    adapter = TypeAdapter(list[int])

    def my_func():
        ...
        # do something with adapter
    ```

## `Sequence`와 `list` 또는 `tuple`, `Mapping`과 `dict`

`Sequence`를 사용하면 Pydantic은 값이 시퀀스인지 확인하기 위해 `isinstance(value, Sequence)`를 호출합니다.
또한 Pydantic은 `list`와 `tuple` 같은 여러 시퀀스 타입에 대해 검증을 시도합니다.
값이 `list`나 `tuple`이라는 것을 알고 있다면 `Sequence` 대신 `list`나 `tuple`을 사용하세요.

`Mapping`과 `dict`에도 똑같이 적용됩니다.
값이 `dict`라는 것을 알고 있다면 `Mapping` 대신 `dict`를 사용하세요.

## 필요하지 않을 때는 검증하지 말고, `Any`를 사용하여 값을 그대로 유지하기

값을 검증할 필요가 없다면 `Any`를 사용하여 값을 그대로 유지하세요.

```python
from typing import Any

from pydantic import BaseModel


class Model(BaseModel):
    a: Any


model = Model(a=1)
```

## 기본 타입의 서브클래스를 통한 추가 정보 피하기

=== "이렇게 하지 마세요"

    ```python
    class CompletedStr(str):
        def __init__(self, s: str):
            self.s = s
            self.done = False
    ```

=== "이렇게 하세요"

    ```python
    from pydantic import BaseModel


    class CompletedModel(BaseModel):
        s: str
        done: bool = False
    ```

## 유니언이 아니라 태그된 유니언 사용하기

태그된 유니언(또는 판별 유니언)은 어떤 타입인지 나타내는 필드가 있는 유니언입니다.

```python {test="skip"}
from typing import Any, Literal

from pydantic import BaseModel, Field


class DivModel(BaseModel):
    el_type: Literal['div'] = 'div'
    class_name: str | None = None
    children: list[Any] | None = None


class SpanModel(BaseModel):
    el_type: Literal['span'] = 'span'
    class_name: str | None = None
    contents: str | None = None


class ButtonModel(BaseModel):
    el_type: Literal['button'] = 'button'
    class_name: str | None = None
    contents: str | None = None


class InputModel(BaseModel):
    el_type: Literal['input'] = 'input'
    class_name: str | None = None
    value: str | None = None


class Html(BaseModel):
    contents: DivModel | SpanModel | ButtonModel | InputModel = Field(
        discriminator='el_type'
    )
```

자세한 내용은 [판별 유니언][Discriminated Unions]을 참조하세요.

## 중첩 모델 대신 `TypedDict` 사용하기

중첩 모델을 사용하는 대신 `TypedDict`를 사용하여 데이터의 구조를 정의하세요.

??? info "성능 비교"
    간단한 벤치마크에서 `TypedDict`는 중첩 모델보다 약 ~2.5배 빠릅니다:

    ```python {test="skip"}
    from timeit import timeit

    from typing_extensions import TypedDict

    from pydantic import BaseModel, TypeAdapter


    class A(TypedDict):
        a: str
        b: int


    class TypedModel(TypedDict):
        a: A


    class B(BaseModel):
        a: str
        b: int


    class Model(BaseModel):
        b: B


    ta = TypeAdapter(TypedModel)
    result1 = timeit(
        lambda: ta.validate_python({'a': {'a': 'a', 'b': 2}}), number=10000
    )
    result2 = timeit(
        lambda: Model.model_validate({'b': {'a': 'a', 'b': 2}}), number=10000
    )
    print(result2 / result1)
    ```

## 성능이 정말로 중요하다면 wrap 검증기 피하기

wrap 검증기는 일반적으로 다른 검증기보다 느립니다. 검증 중에 데이터가 Python에서
구체화되어야 하기 때문입니다. wrap 검증기는 복잡한 검증 로직에 매우 유용할 수 있지만,
최고의 성능을 원한다면 피해야 합니다.

## `FailFast`로 일찍 실패하기

v2.8+부터 시퀀스 타입에 `FailFast` 어노테이션을 적용하여, 시퀀스의 항목 중 하나라도 검증에 실패하면 일찍 실패하게 할 수 있습니다.
이 어노테이션을 사용하면 하나가 실패했을 때 시퀀스의 나머지 항목에 대한 검증 에러를 얻지 못하므로, 사실상
가시성을 성능과 맞바꾸는 것입니다.

```python
from typing import Annotated

from pydantic import FailFast, TypeAdapter, ValidationError

ta = TypeAdapter(Annotated[list[bool], FailFast()])
try:
    ta.validate_python([True, 'invalid', False, 'also invalid'])
except ValidationError as exc:
    print(exc)
    """
    1 validation error for list[bool]
    1
      Input should be a valid boolean, unable to interpret input [type=bool_parsing, input_value='invalid', input_type=str]
    """
```

`FailFast`에 대한 자세한 내용은 [여기](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.FailFast)에서 읽어 보세요.

[Discriminated Unions]: unions.md#discriminated-unions
