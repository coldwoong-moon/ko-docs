<!-- 원문: https://docs.pydantic.dev/2.14/concepts/type_adapter/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

`BaseModel`이 아닌 타입에 대해 데이터를 검증하고 싶을 수 있습니다.
또는 `list[SomeModel]`을 검증하거나 JSON으로 덤프하고 싶을 수도 있습니다.

??? api "API 문서"
    [`pydantic.type_adapter.TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)<br>

이러한 사용 사례를 위해 Pydantic은 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)를 제공합니다.
이를 사용하면 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)을 만들 필요 없이 타입 검증, 직렬화, JSON 스키마 생성을
수행할 수 있습니다.

[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 인스턴스는 그러한 메서드가 없는 타입(데이터클래스, 기본 타입 등)을 위해
[`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel) 인스턴스 메서드의 기능 일부를
노출합니다:

```python
from typing_extensions import TypedDict

from pydantic import TypeAdapter, ValidationError


class User(TypedDict):
    name: str
    id: int


user_list_adapter = TypeAdapter(list[User])
user_list = user_list_adapter.validate_python([{'name': 'Fred', 'id': '3'}])
print(repr(user_list))
#> [{'name': 'Fred', 'id': 3}]

try:
    user_list_adapter.validate_python(
        [{'name': 'Fred', 'id': 'wrong', 'other': 'no'}]
    )
except ValidationError as e:
    print(e)
    """
    1 validation error for list[User]
    0.id
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='wrong', input_type=str]
    """

print(repr(user_list_adapter.dump_json(user_list)))
#> b'[{"name":"Fred","id":3}]'
```

!!! info "`dump_json`은 `bytes`를 반환합니다"
    `TypeAdapter`의 `dump_json` 메서드는 `str`을 반환하는 `BaseModel`의 해당 메서드 `model_dump_json`과 달리 `bytes` 객체를 반환합니다.
    이러한 차이가 있는 이유는, V1에서 모델 덤프가 str 타입을 반환했기 때문에 V2에서도 하위 호환성을 위해 이 동작을 유지하기 때문입니다.
    `BaseModel`의 경우 `bytes`가 `str` 타입으로 강제 변환되지만, 최종적으로 원하는 타입은 `bytes`인 경우가 많습니다.
    따라서 V2의 새로운 `TypeAdapter` 클래스에서는 반환 타입이 단순히 `bytes`이며, 원한다면 `str` 타입으로 쉽게 강제 변환할 수 있습니다.

!!! note
    [`RootModel`](https://docs.pydantic.dev/2.14/api/root_model/#pydantic.root_model.RootModel)과 사용 사례가 일부 겹치지만,
    [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)를 `BaseModel`의 필드 등을 지정하는 타입 어노테이션으로
    사용해서는 안 됩니다.

## 지정된 타입으로 데이터 구문 분석하기

[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)를 사용하면 더 즉석적인 방식으로 구문 분석 로직을 적용하여 Pydantic 모델을
채울 수 있습니다. 이 함수는
[`BaseModel.model_validate`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate)와 비슷하게 동작하지만,
Pydantic과 호환되는 임의의 타입에서 동작합니다.

이는 결과를 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)의 직접적인 서브클래스가 아닌 타입으로 구문 분석하고 싶을 때
특히 유용합니다. 예를 들면 다음과 같습니다:

```python
from pydantic import BaseModel, TypeAdapter


class Item(BaseModel):
    id: int
    name: str


# `item_data` could come from an API call, eg., via something like:
# item_data = requests.get('https://my-api.com/items').json()
item_data = [{'id': 1, 'name': 'My Item'}]

items = TypeAdapter(list[Item]).validate_python(item_data)
print(items)
#> [Item(id=1, name='My Item')]
```

[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)는 Pydantic이 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)의 필드로
처리할 수 있는 모든 타입으로 데이터를 구문 분석할 수 있습니다.

이렇게 구문 분석하는 데이터는 위 예제의 API 호출처럼 직접 제어할 수 없는 소스에서 오는 경우가 많으므로,
코드가 배포되고 한참 후에 검증이 실패할 수 있습니다. `TypeAdapter`는 모델과 같은 구조화된 에러를 발생시키므로,
[Logfire](../integrations/logfire.md)처럼 프로덕션에서 검증 실패를 기록하는 도구는 이 에러도
포착합니다.

!!! info "성능 고려 사항"
    [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)의 인스턴스를 만들 때, 제공된 타입을 분석하여 pydantic-core 스키마로 변환해야
    합니다. 여기에는 무시할 수 없는 오버헤드가 따르므로, 주어진 타입에 대한 `TypeAdapter`는 한 번만 만들고
    반복문이나 성능이 중요한 다른 코드에서 재사용하는 것이 좋습니다.

## `TypeAdapter`의 스키마 다시 빌드하기

*버전 v2.10에서 추가*


[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)는 지연된 스키마 빌드와 수동 재빌드를 지원합니다. 이는 다음과 같은 경우에 유용합니다:

* 전방 참조가 있는 타입
* 코어 스키마 빌드 비용이 큰 타입

[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)를 타입으로 초기화하면 Pydantic은 타입을 분석하여 코어 스키마를 만듭니다.
이 코어 스키마에는 해당 타입의 데이터를 검증하고 직렬화하는 데 필요한 정보가 포함됩니다.
코어 스키마에 대한 자세한 내용은 [아키텍처 문서](../internals/architecture.md)를 참조하세요.

`TypeAdapter`를 초기화할 때 [`defer_build`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.defer_build)를 `True`로 설정하면,
Pydantic은 (검증이나 직렬화를 위해) 처음 필요할 때까지 코어 스키마 빌드를 미룹니다.

코어 스키마의 빌드를 수동으로 트리거하려면 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 인스턴스의
[`rebuild`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.rebuild) 메서드를 호출하면 됩니다:

```python
from pydantic import ConfigDict, TypeAdapter

ta = TypeAdapter('MyInt', config=ConfigDict(defer_build=True))

# some time later, the forward reference is defined
MyInt = int

ta.rebuild()
assert ta.validate_python(1) == 1
```
